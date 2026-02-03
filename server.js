const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- 關鍵修正：強制指定靜態檔案目錄 ---
app.use(express.static(path.join(__dirname, 'public')));

// --- 路由設定 ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// --- 遊戲變數 ---
let minRange = 0;
let maxRange = 100;
let bombNumber = -1;
let gameState = 'WAITING'; // WAITING, PLAYING, EXPLODED
let lastPlayer = ''; // 紀錄上一位輸入的人

io.on('connection', (socket) => {
    // 傳送初始狀態
    socket.emit('init-game', { min: minRange, max: maxRange, state: gameState });

    // --- 主控端指令 ---
    socket.on('admin-start', () => {
        minRange = 0;
        maxRange = 100;
        // 隨機產生炸彈 (1 ~ 99)
        bombNumber = Math.floor(Math.random() * 99) + 1;
        gameState = 'PLAYING';
        lastPlayer = '';
        
        io.emit('game-update', { 
            min: minRange, 
            max: maxRange, 
            state: gameState,
            msg: '遊戲開始！範圍 0 ~ 100'
        });
        
        // 偷偷告訴管理員炸彈是多少
        socket.emit('admin-info', { bomb: bombNumber });
    });

    // --- 玩家端指令 ---
    socket.on('player-guess', (data) => {
        if (gameState !== 'PLAYING') return;

        const guess = parseInt(data.number);
        const playerName = data.name || '神秘客';

        // 驗證輸入是否有效
        if (isNaN(guess) || guess <= minRange || guess >= maxRange) {
            socket.emit('error-msg', '無效的數字！請輸入範圍內的數字。');
            return;
        }

        lastPlayer = playerName;

        // 1. 中獎 (爆炸)
        if (guess === bombNumber) {
            gameState = 'EXPLODED';
            io.emit('game-over', { 
                loser: playerName, 
                bomb: bombNumber 
            });
        } 
        // 2. 沒中，更新範圍
        else {
            if (guess > minRange && guess < bombNumber) {
                minRange = guess;
            } else if (guess < maxRange && guess > bombNumber) {
                maxRange = guess;
            }
            
            io.emit('game-update', {
                min: minRange,
                max: maxRange,
                state: 'PLAYING',
                msg: `${playerName} 猜了 ${guess}`
            });
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Bomb Server running on port ${PORT}`));