document.addEventListener("DOMContentLoaded", function () {

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 20;
const speed = 120;

let snake = [];
let direction = "RIGHT";
let food;
let game = null;
let score = 0;
let playerName = "";
let isGameOver = false;

/* ================= SOUND ================= */
const bgMusic = new Audio("background music.mp3");
const eatSound = new Audio("makan.mp3");
const hitSound = new Audio("Tabrakan.mp3");
const clickSound = new Audio("click.mp3");

bgMusic.loop = true;
bgMusic.volume = 0.4;

eatSound.volume = 0.7;
hitSound.volume = 0.8;
clickSound.volume = 0.5;

/* ================= SOUND CLICK TANPA MERUSAK ONCLICK ================= */
document.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", function () {
        clickSound.currentTime = 0;
        clickSound.play();
    });
});

/* ================= START GAME ================= */
window.startGame = function () {

    const nameInput = document.getElementById("playerName").value.trim();
    if (!nameInput) {
        alert("Nama wajib diisi!");
        return;
    }

    playerName = nameInput;
    document.getElementById("playerLabel").innerText = playerName;

    document.getElementById("landing").style.display = "none";
    document.getElementById("gamePage").style.display = "block";

    bgMusic.play().catch(()=>{});

    initGame();
};

/* ================= INIT GAME ================= */
window.initGame = function () {

    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 },
        { x: 140, y: 200 }
    ];

    direction = "RIGHT";
    score = 0;
    isGameOver = false;

    document.getElementById("score").innerText = score;

    food = spawnFood();

    if (game) clearInterval(game);
    game = setInterval(draw, speed);
};

/* ================= GO BACK ================= */
window.goBack = function () {

    if (game) clearInterval(game);

    bgMusic.pause();
    bgMusic.currentTime = 0;

    document.getElementById("gamePage").style.display = "none";
    document.getElementById("landing").style.display = "block";
};

/* ================= FOOD ================= */
function spawnFood() {
    return {
        x: Math.floor(Math.random() * (canvas.width / box)) * box,
        y: Math.floor(Math.random() * (canvas.height / box)) * box
    };
}

/* ================= CONTROL ================= */
document.addEventListener("keydown", function (e) {

    if (isGameOver) return;

    const key = e.key;

    if ((key === "ArrowUp" || key === "w" || key === "W") && direction !== "DOWN")
        direction = "UP";

    if ((key === "ArrowDown" || key === "s" || key === "S") && direction !== "UP")
        direction = "DOWN";

    if ((key === "ArrowLeft" || key === "a" || key === "A") && direction !== "RIGHT")
        direction = "LEFT";

    if ((key === "ArrowRight" || key === "d" || key === "D") && direction !== "LEFT")
        direction = "RIGHT";
});

/* ================= GAME OVER ================= */
function gameOver() {

    clearInterval(game);
    isGameOver = true;

    hitSound.currentTime = 0;
    hitSound.play();

    saveScore();

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("GAME OVER", canvas.width / 2 - 75, canvas.height / 2);
}

/* ================= DRAW ================= */
function draw() {

    if (isGameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawApple(food.x, food.y);

    /* ===== ULAR HALUS MEMANJANG ===== */
    ctx.strokeStyle = "#2E8B57";
    ctx.lineWidth = box - 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    snake.forEach((segment, index) => {
        if (index === 0)
            ctx.moveTo(segment.x + box/2, segment.y + box/2);
        else
            ctx.lineTo(segment.x + box/2, segment.y + box/2);
    });
    ctx.stroke();

    /* ===== MATA ===== */
    let head = snake[0];

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(head.x + 6, head.y + 6, 3, 0, Math.PI*2);
    ctx.arc(head.x + 14, head.y + 6, 3, 0, Math.PI*2);
    ctx.fill();

    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(head.x + 6, head.y + 6, 1.5, 0, Math.PI*2);
    ctx.arc(head.x + 14, head.y + 6, 1.5, 0, Math.PI*2);
    ctx.fill();

    /* ===== GERAK ===== */
    let newHead = { ...snake[0] };

    if (direction === "LEFT") newHead.x -= box;
    if (direction === "RIGHT") newHead.x += box;
    if (direction === "UP") newHead.y -= box;
    if (direction === "DOWN") newHead.y += box;

    /* ===== MATI PAS KENA GARIS ===== */
    if (
        newHead.x < 0 ||
        newHead.y < 0 ||
        newHead.x + box > canvas.width ||
        newHead.y + box > canvas.height
    ) {
        gameOver();
        return;
    }

    /* ===== MATI NABRAK BADAN ===== */
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === newHead.x && snake[i].y === newHead.y) {
            gameOver();
            return;
        }
    }

    /* ===== MAKAN ===== */
    if (newHead.x === food.x && newHead.y === food.y) {
        score++;
        eatSound.currentTime = 0;
        eatSound.play();
        document.getElementById("score").innerText = score;
        food = spawnFood();
    } else {
        snake.pop();
    }

    snake.unshift(newHead);
}

/* ================= DRAW APPLE ================= */
function drawApple(x, y) {
    ctx.fillStyle = "red";
    ctx.beginPath();
    ctx.arc(x + box/2, y + box/2, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "green";
    ctx.beginPath();
    ctx.ellipse(x + box/2 + 4, y + box/2 - 8, 6, 3, Math.PI/4, 0, Math.PI*2);
    ctx.fill();
}

/* ================= SCORE ================= */
function saveScore() {
    const data = JSON.parse(localStorage.getItem("snakeScores")) || [];
    data.push({ name: playerName, score: score });
    localStorage.setItem("snakeScores", JSON.stringify(data));
    loadScores();
}

function loadScores() {
    const list = document.getElementById("scoreHistory");
    if (!list) return;

    list.innerHTML = "";
    const data = JSON.parse(localStorage.getItem("snakeScores")) || [];
    data.forEach(d => {
        const li = document.createElement("li");
        li.textContent = d.name + " : " + d.score;
        list.appendChild(li);
    });
}

window.resetHistory = function () {
    localStorage.removeItem("snakeScores");
    loadScores();
};

loadScores();

});