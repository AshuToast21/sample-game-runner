// BASIC SETTINGS
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 400;

// GAME VARIABLES
let running = true;
let score = 0;
let groundHeight = 100;
let gravity = 0.85;            // Reduced for slower falling (longer air time)
let motorcycle = {
  x: 100,
  y: canvas.height - groundHeight - 40,
  width: 70,
  height: 40,
  yVelocity: 0,
  jumping: false
};
let obstacles = [];
let roadOffset = 0;

// OBSTACLE CONTROL
let obstacleSpawnCooldown = 0;  // Frames left until next obstacle is allowed
const MIN_OBSTACLE_GAP = 90;    // Adjust gap (higher = more space between obstacles)

// PERLIN-NOISE-LIKE FUNCTION FOR HILLS
function pseudoNoise(x) {
  return Math.sin(x * 0.015) * 12 + Math.sin((x + 500) * 0.007) * 18;
}

// CONTROLS
document.addEventListener('keydown', e => {
  if ((e.code === 'Space' || e.code === 'ArrowUp') && !motorcycle.jumping) {
    motorcycle.yVelocity = -22; // Increased for higher/longer jumps
    motorcycle.jumping = true;
  }
});

// SPAWN OBSTACLE FUNCTION
function spawnObstacle() {
  const size = 28 + Math.random() * 28;
  obstacles.push({
    x: canvas.width + 20,
    y: canvas.height - groundHeight - size + pseudoNoise(roadOffset + canvas.width),
    width: size,
    height: size
  });
}

// GAME LOOP
function update() {
  // MOVE MOTORCYCLE
  motorcycle.y += motorcycle.yVelocity;
  motorcycle.yVelocity += gravity;

  // CHECK IF ON GROUND
  const roadY = canvas.height - groundHeight + pseudoNoise(roadOffset + motorcycle.x) - 12;
  if (motorcycle.y > roadY - motorcycle.height) {
    motorcycle.y = roadY - motorcycle.height;
    motorcycle.yVelocity = 0;
    motorcycle.jumping = false;
  }

  // MOVE OBSTACLES (slower speed)
  for (let obs of obstacles) obs.x -= 4;

  // REMOVE OFF-SCREEN
  obstacles = obstacles.filter(obs => obs.x > -obs.width);

  // SPAWN (fewer obstacles, min gap)
  if (obstacleSpawnCooldown <= 0) {
    if (Math.random() < 0.012) {
      spawnObstacle();
      obstacleSpawnCooldown = MIN_OBSTACLE_GAP;
    }
  } else {
    obstacleSpawnCooldown--;
  }

  // COLLISION
  for (let obs of obstacles) {
    if (
      motorcycle.x < obs.x + obs.width &&
      motorcycle.x + motorcycle.width > obs.x &&
      motorcycle.y < obs.y + obs.height &&
      motorcycle.y + motorcycle.height > obs.y
    ) {
      running = false;
    }
  }

  // SCORING
  if (running) score += 1;

  // ROAD "MOVEMENT"
  roadOffset += 4;
}

// DRAW EVERYTHING
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // DRAW road/terrain
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - groundHeight + pseudoNoise(roadOffset));
  for (let x = 0; x <= canvas.width; x += 10) {
    ctx.lineTo(
      x,
      canvas.height - groundHeight + pseudoNoise(roadOffset + x)
    );
  }
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fillStyle = '#4E9F3D';
  ctx.fill();

  // DRAW motorcycle (simple shape)
  ctx.save();
  ctx.fillStyle = "#212d40";
  ctx.fillRect(motorcycle.x, motorcycle.y, motorcycle.width, motorcycle.height);
  ctx.beginPath();
  ctx.arc(motorcycle.x + 15, motorcycle.y + motorcycle.height, 12, 0, 2 * Math.PI);
  ctx.arc(motorcycle.x + motorcycle.width - 15, motorcycle.y + motorcycle.height, 12, 0, 2 * Math.PI);
  ctx.fillStyle = "#777";
  ctx.fill();
  ctx.restore();

  // DRAW obstacles
  for (let obs of obstacles) {
    ctx.save();
    ctx.fillStyle = "#6b0707ff";
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.restore();
  }

  // SCORE
  ctx.font = "24px Arial";
  ctx.fillStyle = "#222";
  ctx.fillText("Score: " + score, 20, 50);

  // GAME OVER
  if (!running) {
    ctx.font = "bold 38px Arial";
    ctx.fillStyle = "#c0392b";
    ctx.fillText("Game Over", canvas.width/2 - 110, canvas.height/2);
    ctx.font = "24px Arial";
    ctx.fillStyle = "#222";
    ctx.fillText("Press F5 to Restart", canvas.width/2 - 85, canvas.height/2 + 36);
  }
}

// MAIN LOOP
function gameLoop() {
  if (running) update();
  draw();
  requestAnimationFrame(gameLoop);
}
gameLoop();
