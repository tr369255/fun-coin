const express = require("express");
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");

const app = express();
app.set("trust proxy", 1); // Render sits behind one trusted reverse proxy
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || "");
const INITIAL_COINS = Math.max(0, Number(process.env.INITIAL_COINS || 1000));
const DAILY_REWARD = Math.max(0, Number(process.env.DAILY_REWARD || 100));

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error("ERROR: Set JWT_SECRET to a random secret of at least 32 characters.");
  process.exit(1);
}
if (!ADMIN_EMAIL || ADMIN_PASSWORD.length < 12) {
  console.error("ERROR: Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).");
  process.exit(1);
}

const dataDir = path.join(__dirname, "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "funcoin.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT NOT NULL,
 email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL,
 role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('member','admin')),
 coins INTEGER NOT NULL DEFAULT 0 CHECK(coins >= 0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 last_daily TEXT,
 full_name TEXT NOT NULL DEFAULT '',
 phone TEXT
);
CREATE TABLE IF NOT EXISTS coin_transactions (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id),
 amount INTEGER NOT NULL,
 reason TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS game_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id),
 game TEXT NOT NULL,
 result TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`);
// Safe additive migration: preserve existing users, balances and transactions.
const userColumns = db.prepare("PRAGMA table_info(users)").all().map(c => c.name);
if (!userColumns.includes("full_name")) db.exec("ALTER TABLE users ADD COLUMN full_name TEXT NOT NULL DEFAULT ''");
if (!userColumns.includes("phone")) db.exec("ALTER TABLE users ADD COLUMN phone TEXT");
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique ON users(phone) WHERE phone IS NOT NULL AND phone <> ''");

const existingAdmin = db.prepare("SELECT id FROM users WHERE email=?").get(ADMIN_EMAIL);
if (!existingAdmin) {
  const hash = bcrypt.hashSync(ADMIN_PASSWORD, 12);
  db.prepare("INSERT INTO users(username,email,password_hash,role,coins) VALUES(?,?,?,?,?)")
    .run("Administrator", ADMIN_EMAIL, hash, "admin", 0);
}

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: "draft-7", legacyHeaders: false });
function makeToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
}
function setAuthCookie(res, user) {
  res.cookie("fc_session", makeToken(user), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000, path: "/"
  });
}
function requireAuth(req, res, next) {
  try {
    const token = req.cookies.fc_session;
    if (!token) return res.status(401).json({ error: "Vui lòng đăng nhập." });
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.prepare("SELECT id,username,email,role,coins,created_at,last_daily,full_name,phone FROM users WHERE id=?").get(decoded.id);
    if (!user) return res.status(401).json({ error: "Phiên đăng nhập không hợp lệ." });
    req.user = user;
    next();
  } catch (_) { return res.status(401).json({ error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." }); }
}
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Bạn không có quyền quản trị." });
  next();
}
function todayUTC() { return new Date().toISOString().slice(0, 10); }
function addCoins(userId, amount, reason) {
  const tx = db.transaction(() => {
    const user = db.prepare("SELECT coins FROM users WHERE id=?").get(userId);
    if (!user) throw new Error("Không tìm thấy tài khoản.");
    const next = user.coins + amount;
    if (next < 0) throw new Error("Bạn không đủ xu.");
    db.prepare("UPDATE users SET coins=? WHERE id=?").run(next, userId);
    db.prepare("INSERT INTO coin_transactions(user_id,amount,reason) VALUES(?,?,?)").run(userId, amount, reason);
    return next;
  });
  return tx();
}
function safeUser(user) {
  return { id: user.id, username: user.username, full_name: user.full_name || "", phone: user.phone || "", email: user.email, role: user.role, coins: user.coins, created_at: user.created_at };
}

app.post("/api/register", authLimiter, (req, res) => {
  const fullName = String(req.body.fullName || "").trim();
  const username = String(req.body.username || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const phone = String(req.body.phone || "").replace(/[\s().-]/g, "");
  const password = String(req.body.password || "");
  if (fullName.length < 2 || fullName.length > 80) return res.status(400).json({ error: "Vui lòng nhập họ tên thật (2–80 ký tự)." });
  if (username.length < 2 || username.length > 24) return res.status(400).json({ error: "Tên đăng nhập phải từ 2 đến 24 ký tự." });
  if (!/^[a-zA-Z0-9_.-]+$/.test(username)) return res.status(400).json({ error: "Tên đăng nhập chỉ dùng chữ, số, dấu chấm, gạch ngang hoặc gạch dưới." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) return res.status(400).json({ error: "Gmail/email không hợp lệ." });
  if (!/^\+?[0-9]{8,15}$/.test(phone)) return res.status(400).json({ error: "Số điện thoại phải có 8–15 chữ số, có thể bắt đầu bằng +." });
  if (password.length < 8 || password.length > 72) return res.status(400).json({ error: "Mật khẩu phải từ 8 đến 72 ký tự." });
  if (db.prepare("SELECT id FROM users WHERE email=?").get(email)) return res.status(409).json({ error: "Email này đã được đăng ký." });
  if (db.prepare("SELECT id FROM users WHERE phone=?").get(phone)) return res.status(409).json({ error: "Số điện thoại này đã được đăng ký." });
  if (db.prepare("SELECT id FROM users WHERE username=?").get(username)) return res.status(409).json({ error: "Tên đăng nhập này đã được sử dụng." });
  const hash = bcrypt.hashSync(password, 12);
  const info = db.prepare("INSERT INTO users(username,email,password_hash,coins,full_name,phone) VALUES(?,?,?,?,?,?)").run(username, email, hash, INITIAL_COINS, fullName, phone);
  addCoins(info.lastInsertRowid, INITIAL_COINS, "Quà chào mừng");
  const user = db.prepare("SELECT id,username,email,role,coins,created_at,full_name,phone FROM users WHERE id=?").get(info.lastInsertRowid);
  setAuthCookie(res, user);
  res.json({ user: safeUser(user), message: `Chào mừng! Bạn nhận ${INITIAL_COINS} FC xu ảo.` });
});

app.post("/api/login", authLimiter, (req, res) => {
  const identifier = String(req.body.identifier || req.body.email || "").trim();
  const password = String(req.body.password || "");
  const normalized = identifier.toLowerCase();
  // Admins continue to use email. Members use phone; legacy accounts may use email until they add a phone.
  const row = db.prepare("SELECT * FROM users WHERE (role='admin' AND lower(email)=?) OR (role='member' AND (phone=? OR (phone IS NULL AND lower(email)=?)))").get(normalized, identifier.replace(/[\s().-]/g, ""), normalized);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) return res.status(401).json({ error: "Số điện thoại/email hoặc mật khẩu không đúng." });
  setAuthCookie(res, row);
  res.json({ user: safeUser(row), message: "Đăng nhập thành công." });
});
app.post("/api/logout", (req, res) => {
  res.clearCookie("fc_session", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  res.json({ message: "Đã đăng xuất." });
});
app.get("/api/me", requireAuth, (req, res) => res.json({ user: safeUser(req.user), dailyClaimed: req.user.last_daily === todayUTC() }));

app.post("/api/daily", requireAuth, (req, res) => {
  if (req.user.last_daily === todayUTC()) return res.status(409).json({ error: "Bạn đã nhận xu điểm danh hôm nay." });
  const tx = db.transaction(() => {
    db.prepare("UPDATE users SET last_daily=?, coins=coins+? WHERE id=?").run(todayUTC(), DAILY_REWARD, req.user.id);
    db.prepare("INSERT INTO coin_transactions(user_id,amount,reason) VALUES(?,?,?)").run(req.user.id, DAILY_REWARD, "Điểm danh hàng ngày");
  });
  tx();
  const user = db.prepare("SELECT id,username,email,role,coins,created_at,full_name,phone FROM users WHERE id=?").get(req.user.id);
  res.json({ user: safeUser(user), message: `Bạn nhận ${DAILY_REWARD} FC.` });
});

app.get("/api/history", requireAuth, (req, res) => {
  const rows = db.prepare("SELECT amount,reason,created_at FROM coin_transactions WHERE user_id=? ORDER BY id DESC LIMIT 30").all(req.user.id);
  res.json({ history: rows });
});
app.post("/api/game/quiz", requireAuth, (req, res) => {
  const correct = String(req.body.answer || "") === "mars";
  const reward = correct ? 20 : 0;
  if (reward) addCoins(req.user.id, reward, "Trả lời đúng câu đố");
  db.prepare("INSERT INTO game_events(user_id,game,result) VALUES(?,?,?)").run(req.user.id, "Đố vui", correct ? "Đúng" : "Sai");
  const user = db.prepare("SELECT id,username,email,role,coins,created_at,full_name,phone FROM users WHERE id=?").get(req.user.id);
  res.json({ correct, reward, user: safeUser(user), message: correct ? "Chính xác! +20 FC." : "Chưa đúng. Đáp án là Sao Hỏa." });
});
app.post("/api/game/math", requireAuth, (req, res) => {
  if (Number(req.body.answer) !== 8) return res.status(400).json({ error: "Đáp án chưa đúng." });
  const already = db.prepare("SELECT id FROM game_events WHERE user_id=? AND game='Thử thách nhanh' AND date(created_at)=date('now')").get(req.user.id);
  if (already) return res.status(409).json({ error: "Bạn đã nhận thưởng thử thách này hôm nay." });
  addCoins(req.user.id, 10, "Hoàn thành thử thách nhanh");
  db.prepare("INSERT INTO game_events(user_id,game,result) VALUES(?,?,?)").run(req.user.id, "Thử thách nhanh", "Đúng");
  const user = db.prepare("SELECT id,username,email,role,coins,created_at,full_name,phone FROM users WHERE id=?").get(req.user.id);
  res.json({ user: safeUser(user), message: "Chính xác! Bạn nhận +10 FC." });
});

app.post("/api/game/guess", requireAuth, (req, res) => {
  const guess = Number(req.body.guess);
  if (!Number.isInteger(guess) || guess < 1 || guess > 5) return res.status(400).json({ error: "Nhập số nguyên từ 1 đến 5." });
  const secret = cryptoRandomInt(1, 6);
  const correct = guess === secret;
  const reward = correct ? 10 : 0;
  if (reward) addCoins(req.user.id, reward, "Đoán số chính xác");
  db.prepare("INSERT INTO game_events(user_id,game,result) VALUES(?,?,?)").run(req.user.id, "Đoán số", correct ? "Đúng" : "Sai");
  const user = db.prepare("SELECT id,username,email,role,coins,created_at,full_name,phone FROM users WHERE id=?").get(req.user.id);
  res.json({ correct, secret, reward, user: safeUser(user), message: correct ? "Bạn đoán đúng! +10 FC." : `Chưa đúng. Số bí mật là ${secret}.` });
});
function cryptoRandomInt(min, max) { return require("crypto").randomInt(min, max); }

app.get("/api/leaderboard", (req, res) => {
  const rows = db.prepare("SELECT username,coins FROM users WHERE role='member' ORDER BY coins DESC, id ASC LIMIT 10").all();
  res.json({ leaderboard: rows });
});

// Admin: dashboard, user management and audited coin adjustments.
app.get("/api/admin/summary", requireAuth, requireAdmin, (req, res) => {
  const users = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='member'").get().n;
  const coins = db.prepare("SELECT COALESCE(SUM(coins),0) AS n FROM users WHERE role='member'").get().n;
  const events = db.prepare("SELECT COUNT(*) AS n FROM game_events").get().n;
  res.json({ users, coins, events });
});
app.get("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  const rows = db.prepare("SELECT id,username,full_name,phone,email,role,coins,created_at FROM users ORDER BY id DESC LIMIT 200").all();
  res.json({ users: rows });
});
app.post("/api/admin/coins", requireAuth, requireAdmin, (req, res) => {
  const userId = Number(req.body.userId), amount = Number(req.body.amount), reason = String(req.body.reason || "").trim().slice(0,100);
  if (!Number.isInteger(userId) || !Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 100000 || reason.length < 3)
    return res.status(400).json({ error: "Thông tin điều chỉnh xu không hợp lệ." });
  try {
    const balance = addCoins(userId, amount, "Quản trị: " + reason);
    res.json({ balance, message: "Đã cập nhật xu và lưu lịch sử." });
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.get("/api/admin/transactions", requireAuth, requireAdmin, (req, res) => {
  const rows = db.prepare(`SELECT t.id,u.username,u.email,t.amount,t.reason,t.created_at
    FROM coin_transactions t JOIN users u ON u.id=t.user_id ORDER BY t.id DESC LIMIT 100`).all();
  res.json({ transactions: rows });
});

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`FUN COIN is running on port ${PORT}`));
