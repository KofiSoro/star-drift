const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const star = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 17,
  color: "#faf0a2",
  speed: 5.45,
  dx: 0,
  dy: 0,
};

let paused = false;
let gameOver = false;
let collectedOrbs = 0;
let timeLeft = 60; 

let orbs = [];

function createOrb() {
  return {
    x: Math.random() * (canvas.width - 20) + 10,
    y: Math.random() * (canvas.height - 20) + 10,
    radius: 10,
    color: "#88CCEE",
  };
}

for (let i = 0; i < 7; i++) {
  orbs.push(createOrb());
}

// 🎮 Keyboard controls
document.addEventListener("keydown", (e) => {
  if (e.key === "p" || e.key === "P") {
    paused = !paused;
  }

  if (!paused) {
    if (e.key === "ArrowUp") star.dy = -star.speed;
    if (e.key === "ArrowDown") star.dy = star.speed;
    if (e.key === "ArrowLeft") star.dx = -star.speed;
    if (e.key === "ArrowRight") star.dx = star.speed;
  }
});

document.addEventListener("keyup", (e) => {
  if (!paused) {
    if (["ArrowUp", "ArrowDown"].includes(e.key)) star.dy = 0;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) star.dx = 0;
  }
});

// 🖐️ Touch controls (for iPad and phones)
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", (e) => {
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
  e.preventDefault();
});

canvas.addEventListener("touchend", (e) => {
  const touch = e.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;

  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  const threshold = 30; // Minimum swipe distance

  if (paused || gameOver) return;

  if (Math.max(absX, absY) > threshold) {
    // Horizontal swipe
    if (absX > absY) {
      if (deltaX > 0) {
        // Swipe right
        star.dx = star.speed;
        star.dy = 0;
      } else {
        // Swipe left
        star.dx = -star.speed;
        star.dy = 0;
      }
    } else {
      // Vertical swipe
      if (deltaY > 0) {
        // Swipe down
        star.dy = star.speed;
        star.dx = 0;
      } else {
        // Swipe up
        star.dy = -star.speed;
        star.dx = 0;
      }
    }
  }

  e.preventDefault();
});

// 🚫 Prevent accidental scrolling while playing
document.body.style.touchAction = "none";

function drawStar() {
  ctx.save();
  ctx.shadowColor = "white";
  ctx.shadowBlur = 40;
  ctx.fillStyle = star.color;
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function update() {
  star.x += star.dx;
  star.y += star.dy;

  if (star.x < star.radius) star.x = star.radius;
  if (star.x > canvas.width - star.radius) star.x = canvas.width - star.radius;
  if (star.y < star.radius) star.y = star.radius;
  if (star.y > canvas.height - star.radius) star.y = canvas.height - star.radius;
}

function drawOrb(orb) {
  ctx.save();
  ctx.shadowColor = orb.color;
  ctx.shadowBlur = 15;
  ctx.fillStyle = orb.color;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function checkCollisions() {
  for (let i = orbs.length - 1; i >= 0; i--) {
    const orb = orbs[i];
    const dx = star.x - orb.x;
    const dy = star.y - orb.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < star.radius + orb.radius) {
      orbs.splice(i, 1); 
      collectedOrbs++; 
      orbs.push(createOrb()); 
    }
  }
}

function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText(`Orbs Collected: ${collectedOrbs}`, 20, 30);
}

function drawTimer() {
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText(`Time Left: ${timeLeft}s`, canvas.width - 130, 30);
}

function drawPauseMenu() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = "24px Arial";
  ctx.fillText("Press 'P' to resume", canvas.width / 2, canvas.height / 2 + 30);
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Time's Up!", canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = "28px Arial";
  ctx.fillText(`You collected ${collectedOrbs} orbs`, canvas.width / 2, canvas.height / 2 + 30);
}

function drawBackground() {
  if (typeof drawBackground.bgHue === "undefined") {
    drawBackground.bgHue = 200;
  }
  const hue = drawBackground.bgHue;
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, `hsl(${hue}, 70%, 10%)`);
  gradient.addColorStop(1, `hsl(${(hue + 60) % 360}, 70%, 15%)`);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawBackground.bgHue = (hue + 0.1) % 360;
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameOver) {
    drawGameOver();
    return;
  }

  drawBackground();

  if (!paused) {
    update();
    checkCollisions();
  }

  orbs.forEach(drawOrb);
  drawStar();
  drawScore();
  drawTimer();

  if (paused) {
    drawPauseMenu();
  }

  requestAnimationFrame(gameLoop);
}

function startTimer() {
  const timerInterval = setInterval(() => {
    if (!paused && !gameOver) {
      timeLeft--;
      if (timeLeft <= 0) {
        gameOver = true;
        clearInterval(timerInterval);
      }
    }
  }, 1000);
}

startTimer();
gameLoop();
