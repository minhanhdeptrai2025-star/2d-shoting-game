const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Load saved scores
let score = localStorage.getItem("score")
  ? parseInt(localStorage.getItem("score"))
  : 0;

let highScore = localStorage.getItem("highScore")
  ? parseInt(localStorage.getItem("highScore"))
  : 0;

// Player object
let player = {
  x: 180,
  y: 440,
  width: 40,
  height: 40,
  speed: 5,
  hp: 3
};

let bullets = [];
let enemies = [];
let keys = {};
let gameOver = false;

// Shoot bullet
function shoot() {
  if (!gameOver) {
    bullets.push({
      x: player.x + player.width / 2 - 2,
      y: player.y
    });
  }
}

// Spawn enemy
function spawnEnemy() {
  if (!gameOver) {
    enemies.push({
      x: Math.random() * (canvas.width - 40),
      y: -40,
      width: 40,
      height: 40,
      speed: 2
    });
  }
}
setInterval(spawnEnemy, 1000);

// Keyboard input
document.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.code === "Space") shoot();
  if (e.key.toLowerCase() === "r" && gameOver) restartGame();
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

// Restart game
function restartGame() {
  score = 0;
  player.hp = 3;
  bullets = [];
  enemies = [];
  gameOver = false;
  localStorage.setItem("score", score);
  requestAnimationFrame(update);
}

// Main update loop
function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // WASD movement
  if (keys["a"] && player.x > 0) player.x -= player.speed;
  if (keys["d"] && player.x + player.width < canvas.width) player.x += player.speed;
  if (keys["w"] && player.y > 0) player.y -= player.speed;
  if (keys["s"] && player.y + player.height < canvas.height) player.y += player.speed;

  // Draw player
  ctx.fillStyle = "blue";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Bullets
  ctx.fillStyle = "yellow";
  bullets.forEach((b, bi) => {
    b.y -= 8;
    ctx.fillRect(b.x, b.y, 4, 10);
    if (b.y < 0) bullets.splice(bi, 1);
  });

  // Enemies
  ctx.fillStyle = "red";
  enemies.forEach((e, ei) => {
    e.y += e.speed;
    ctx.fillRect(e.x, e.y, e.width, e.height);
    if (e.y > canvas.height) enemies.splice(ei, 1);
  });

  // Bullet collision
  bullets.forEach((b, bi) => {
    enemies.forEach((e, ei) => {
      if (
        b.x < e.x + e.width &&
        b.x + 4 > e.x &&
        b.y < e.y + e.height &&
        b.y + 10 > e.y
      ) {
        bullets.splice(bi, 1);
        enemies.splice(ei, 1);
        score++;
        localStorage.setItem("score", score);

        if (score > highScore) {
          highScore = score;
          localStorage.setItem("highScore", highScore);
        }
      }
    });
  });

  // Player collision
  enemies.forEach((e, ei) => {
    if (
      player.x < e.x + e.width &&
      player.x + player.width > e.x &&
      player.y < e.y + e.height &&
      player.y + player.height > e.y
    ) {
      enemies.splice(ei, 1);
      player.hp--;
      if (player.hp <= 0) gameOver = true;
    }
  });

  // HUD
  ctx.fillStyle = "white";
  ctx.font = "16px Arial";
  ctx.fillText("Score: " + score, 10, 20);
  ctx.fillText("High Score: " + highScore, 10, 40);
  ctx.fillText("HP: " + player.hp, 330, 20);

  // Game over screen
  if (gameOver) {
    ctx.font = "30px Arial";
    ctx.fillText("GAME OVER", 90, 250);
    ctx.font = "16px Arial";
    ctx.fillText("Press R to restart", 120, 280);
    return;
  }

  requestAnimationFrame(update);
}

// Start game
update();
