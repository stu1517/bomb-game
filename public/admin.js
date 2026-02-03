const socket = io();

const startBtn = document.getElementById('start-btn');
const secretBomb = document.getElementById('secret-bomb');
const adminMin = document.getElementById('admin-min');
const adminMax = document.getElementById('admin-max');
const gameStatus = document.getElementById('game-status');

startBtn.addEventListener('click', () => {
    socket.emit('admin-start');
});

// 監聽遊戲更新
socket.on('game-update', (data) => {
    adminMin.innerText = data.min;
    adminMax.innerText = data.max;
    gameStatus.innerText = data.msg;
    secretBomb.innerText = '?'; // 新的一局，先隱藏
});

// 接收炸彈答案 (只有管理員看得到)
socket.on('admin-info', (data) => {
    secretBomb.innerText = data.bomb;
});

// 爆炸監聽
socket.on('game-over', (data) => {
    gameStatus.innerText = `${data.loser} 引爆了！炸彈是 ${data.bomb}`;
    secretBomb.innerText = data.bomb;
});