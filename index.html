<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quay Hũ 5 Cột x 3 Hàng Giải Trí</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: radial-gradient(circle, #2b1055, #120428);
            color: #ffffff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
        }
        .game-container {
            background-color: #1f0c3d;
            padding: 25px 35px;
            border-radius: 20px;
            box-shadow: 0 10px 35px rgba(0, 0, 0, 0.7);
            text-align: center;
            border: 3px solid #f7b731;
            max-width: 550px;
            width: 90%;
        }
        h1 {
            color: #fed330;
            margin: 0 0 15px 0;
            text-shadow: 0 2px 10px rgba(254, 211, 48, 0.5);
            font-size: 26px;
        }
        .stats {
            display: flex;
            justify-content: space-between;
            background: #120428;
            padding: 12px 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            border: 1px solid #4b2c82;
            font-size: 18px;
        }
        .grid-board {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 10px;
            background-color: #0d021f;
            padding: 15px;
            border-radius: 12px;
            border: 2px solid #8854d0;
            margin-bottom: 20px;
        }
        .column {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .cell {
            height: 70px;
            background: linear-gradient(180deg, #ffffff, #e6e6e6);
            color: #000;
            font-size: 38px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            border: 2px solid #d1d8e0;
            box-shadow: inset 0 -3px 5px rgba(0,0,0,0.2);
            transition: transform 0.2s, border-color 0.2s;
        }
        .cell.win {
            border: 3px solid #20bf6b;
            background: #e3fcef;
            transform: scale(1.06);
            box-shadow: 0 0 15px #20bf6b;
        }
        .controls {
            display: flex;
            gap: 15px;
            justify-content: center;
        }
        button {
            background: linear-gradient(180deg, #eb3b5a, #fc5c65);
            color: white;
            border: none;
            padding: 14px 35px;
            font-size: 18px;
            font-weight: bold;
            border-radius: 30px;
            cursor: pointer;
            box-shadow: 0 5px 15px rgba(235, 59, 90, 0.4);
            transition: 0.2s;
        }
        button:hover:not(:disabled) {
            transform: translateY(-2px);
            filter: brightness(1.1);
        }
        button:disabled {
            background: #57606f;
            box-shadow: none;
            cursor: not-allowed;
        }
        .btn-refill {
            background: linear-gradient(180deg, #20bf6b, #26de81);
            box-shadow: 0 5px 15px rgba(32, 191, 107, 0.4);
            padding: 14px 20px;
            font-size: 15px;
        }
        #message {
            margin-top: 18px;
            font-size: 17px;
            min-height: 24px;
            color: #45aaf2;
            font-weight: bold;
        }
        .disclaimer {
            margin-top: 20px;
            font-size: 12px;
            color: #a5b1c2;
        }
    </style>
</head>
<body>

<div class="game-container">
    <h1>🎰 QUAY HŨ 5 CỘT GIẢI TRÍ</h1>
    
    <div class="stats">
        <span>Điểm ảo: <strong id="points" style="color: #fed330;">2000</strong></span>
        <span>Mức quay: <strong>200 điểm</strong></span>
    </div>

    <!-- Lưới 5 cột x 3 hàng -->
    <div class="grid-board" id="gridBoard">
        <!-- Cột 1 -->
        <div class="column">
            <div class="cell" id="c0-r0">🍒</div>
            <div class="cell" id="c0-r1">💎</div>
            <div class="cell" id="c0-r2">🍋</div>
        </div>
        <!-- Cột 2 -->
        <div class="column">
            <div class="cell" id="c1-r0">🍇</div>
            <div class="cell" id="c1-r1">💎</div>
            <div class="cell" id="c1-r2">🍉</div>
        </div>
        <!-- Cột 3 -->
        <div class="column">
            <div class="cell" id="c2-r0">🔔</div>
            <div class="cell" id="c2-r1">7️⃣</div>
            <div class="cell" id="c2-r2">🍒</div>
        </div>
        <!-- Cột 4 -->
        <div class="column">
            <div class="cell" id="c3-r0">🍋</div>
            <div class="cell" id="c3-r1">💎</div>
            <div class="cell" id="c3-r2">🍇</div>
        </div>
        <!-- Cột 5 -->
        <div class="column">
            <div class="cell" id="c4-r0">🍉</div>
            <div class="cell" id="c4-r1">🔔</div>
            <div class="cell" id="c4-r2">7️⃣</div>
        </div>
    </div>

    <div class="controls">
        <button id="spinBtn" onclick="startSpin()">QUAY NGAY</button>
        <button class="btn-refill" onclick="refillPoints()">+1000 Điểm Free</button>
    </div>

    <div id="message">Trúng 3, 4 hoặc 5 hình giống nhau trên cùng hàng ngang để nhận điểm!</div>
    <div class="disclaimer">*Trò chơi giải trí thuần túy, điểm số chỉ dùng trong game và không có giá trị quy đổi.</div>
</div>

<script>
    const symbols = ['🍒', '🍋', '🍇', '🍉', '🔔', '💎', '7️⃣'];
    let points = 2000;
    let isSpinning = false;
    const betCost = 200;

    function getRandomSymbol() {
        return symbols[Math.floor(Math.random() * symbols.length)];
    }

    function updatePointsUI() {
        document.getElementById('points').innerText = points;
    }

    function refillPoints() {
        if (isSpinning) return;
        points += 1000;
        updatePointsUI();
        document.getElementById('message').innerText = "🎁 Đã nhận thêm 1000 điểm giải trí miễn phí!";
        document.getElementById('message').style.color = "#26de81";
    }

    function clearHighlights() {
        for (let c = 0; c < 5; c++) {
            for (let r = 0; r < 3; r++) {
                document.getElementById(`c${c}-r${r}`).classList.remove('win');
            }
        }
    }

    function startSpin() {
        if (isSpinning) return;
        if (points < betCost) {
            document.getElementById('message').innerText = "⚠️ Không đủ điểm! Nhấn nút '+1000 Điểm Free' để chơi tiếp.";
            document.getElementById('message').style.color = "#fc5c65";
            return;
        }

        isSpinning = true;
        points -= betCost;
        updatePointsUI();
        clearHighlights();
        document.getElementById('spinBtn').disabled = true;
        document.getElementById('message').innerText = "Đang quay các cột...";
        document.getElementById('message').style.color = "#45aaf2";

        // Hiệu ứng dừng lần lượt từng cột từ trái sang phải
        const stopTicks =;
        let tick = 0;
        let finalGrid = Array.from({ length: 5 }, () => Array(3).fill(''));

        const interval = setInterval(() => {
            tick++;
            for (let c = 0; c < 5; c++) {
                if (tick < stopTicks[c]) {
                    for (let r = 0; r < 3; r++) {
                        document.getElementById(`c${c}-r${r}`).innerText = getRandomSymbol();
                    }
                } else if (tick === stopTicks[c]) {
                    for (let r = 0; r < 3; r++) {
                        const sym = getRandomSymbol();
                        finalGrid[c][r] = sym;
                        document.getElementById(`c${c}-r${r}`).innerText = sym;
                    }
                }
            }

            if (tick >= stopTicks[4]) {
                clearInterval(interval);
                checkWin(finalGrid);
            }
        }, 70);
    }

    function checkWin(grid) {
        let totalWin = 0;

        // Kiểm tra 3 hàng ngang (r = 0, 1, 2)
        for (let r = 0; r < 3; r++) {
            const firstSym = grid[0][r];
            let matchCount = 1;

            for (let c = 1; c < 5; c++) {
                if (grid[c][r] === firstSym) {
                    matchCount++;
                } else {
                    break;
                }
            }

            // Nếu có từ 3 hình giống nhau liên tiếp từ cột 1 sang phải
            if (matchCount >= 3) {
                let multiplier = (firstSym === '7️⃣' || firstSym === '💎') ? 3 : 1;
                let rowWin = 0;
                if (matchCount === 3) rowWin = 300 * multiplier;
                if (matchCount === 4) rowWin = 1000 * multiplier;
                if (matchCount === 5) rowWin = 5000 * multiplier;

                totalWin += rowWin;

                // Tô sáng các ô trúng thưởng
                for (let c = 0; c < matchCount; c++) {
                    document.getElementById(`c${c}-r${r}`).classList.add('win');
                }
            }
        }

        if (totalWin > 0) {
            points += totalWin;
            updatePointsUI();
            document.getElementById('message').innerText = `🎉 CHÚC MỪNG! Bạn thắng +${totalWin} điểm ảo!`;
            document.getElementById('message').style.color = "#fed330";
        } else {
            document.getElementById('message').innerText = "Chưa trúng hàng nào, thử lại nhé!";
            document.getElementById('message').style.color = "#a5b1c2";
        }

        isSpinning = false;
        document.getElementById('spinBtn').disabled = false;
    }
</script>

</body>
</html>
