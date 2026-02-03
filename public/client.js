const socket = io();

// DOM
const loginScreen = document.getElementById('login-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const container = document.getElementById('game-container');

const minSpan = document.getElementById('min-val');
const maxSpan = document.getElementById('max-val');
const statusMsg = document.getElementById('status-msg');
const guessInput = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-btn');

let myName = '';

// 1. 登入
document.getElementById('join-btn').addEventListener('click', () => {
    const input = document.getElementById('username').value;
    if (input) {
        myName = input;
        loginScreen.style.display = 'none';
        gameScreen.style.display = 'flex';
    }
});

// 2. 監聽：遊戲更新 (範圍變更)
socket.on('game-update', (data) => {
    // 恢復正常畫面
    container.classList.remove('exploded');
    resultScreen.style.display = 'none';
    if(myName) gameScreen.style.display = 'flex';

    // 更新數值
    minSpan.innerText = data.min;
    maxSpan.innerText = data.max;
    statusMsg.innerText = data.msg;

    // 清空輸入框
    guessInput.value = '';
});

// 3. 送出猜測
submitBtn.addEventListener('click', sendGuess);

function sendGuess() {
    const val = guessInput.value;
    if (!val) return;
    socket.emit('player-guess', { name: myName, number: val });
}

// 4. 監聽：爆炸了！
socket.on('game-over', (data) => {
    // 震動特效
    if (navigator.vibrate) navigator.vibrate([500, 100, 500]);
    
    // 背景變紅
    container.classList.add('exploded');
    
    // 切換到結果頁
    gameScreen.style.display = 'none';
    resultScreen.style.display = 'block';
    
    document.getElementById('loser-name').innerText = `💥 ${data.loser} 引爆了炸彈！`;
    document.getElementById('bomb-reveal').innerText = data.bomb;
});

// 5. 錯誤提示
socket.on('error-msg', (msg) => {
    alert(msg);
});