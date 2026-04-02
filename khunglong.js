const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("current-score");
const highScoreDisplay = document.getElementById("high-score");
const gameOverScreen = document.getElementById("game-over-screen");

canvas.width = 800;
canvas.height = 200;

// Cấu hình game
let score = 0;
let highScore = localStorage.getItem("dinoHighScore") || 0;
highScoreDisplay.innerText = highScore.toString().padStart(5, '0');

let gameSpeed = 6;
let isGameOver = false;
let animationId;

const dino = {
    x: 50,
    y: 150,
    w: 44,
    h: 48,
    dy: 0,
    jumpForce: 13,
    gravity: 0.7,
    grounded: false,
    draw() {
        ctx.fillStyle = "#535353"; // Màu xám chuẩn Google
        ctx.fillRect(this.x, this.y, this.w, this.h);
    }
};

let obstacles = [];

function spawnObstacle() {
    const height = Math.floor(Math.random() * 30) + 20;
    obstacles.push({
        x: canvas.width,
        y: canvas.height - height,
        w: 20,
        h: height
    });
}

function update() {
    if (isGameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Xử lý Dino
    dino.dy += dino.gravity;
    dino.y += dino.dy;

    if (dino.y + dino.h > canvas.height) {
        dino.y = canvas.height - dino.h;
        dino.dy = 0;
        dino.grounded = true;
    }

    dino.draw();

    // Xử lý Vật cản
    if (Math.random() < 0.015 && (obstacles.length === 0 || obstacles[obstacles.length - 1].x < canvas.width - 350)) {
        spawnObstacle();
    }

    obstacles.forEach((obs, index) => {
        obs.x -= gameSpeed;
        ctx.fillStyle = "#2ecc71"; // Xương rồng xanh cho hiện đại
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        // Check va chạm
        if (dino.x < obs.x + obs.w && dino.x + dino.w > obs.x &&
            dino.y < obs.y + obs.h && dino.y + dino.h > obs.y) {
            endGame();
        }

        if (obs.x + obs.w < 0) {
            obstacles.splice(index, 1);
            score++;
            scoreDisplay.innerText = score.toString().padStart(5, '0');
            if (score % 10 === 0) gameSpeed += 0.3;
        }
    });

    animationId = requestAnimationFrame(update);
}

function endGame() {
    isGameOver = true;
    cancelAnimationFrame(animationId);
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("dinoHighScore", highScore);
        highScoreDisplay.innerText = highScore.toString().padStart(5, '0');
    }
    gameOverScreen.classList.add("show");
}

function resetGame() {
    score = 0;
    gameSpeed = 6;
    isGameOver = false;
    obstacles = [];
    dino.y = 150;
    scoreDisplay.innerText = "00000";
    gameOverScreen.classList.remove("show");
    update();
}

// Điều khiển
window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
        if (dino.grounded && !isGameOver) {
            dino.dy = -dino.jumpForce;
            dino.grounded = false;
        } else if (isGameOver) {
            resetGame();
        }
    }
});

update();