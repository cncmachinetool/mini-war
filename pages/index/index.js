const PLAYER_SPEED = 6; // 每帧最大移动距离
const BULLET_SPEED = 10;
const ENEMY_SPEED = 2.5;
const FIRE_INTERVAL = 400; // ms
const SPAWN_INTERVAL = 800; // ms

Page({
  data: {
    score: 0,
    best: 0,
    status: "loading",
    message: ""
  },
  onLoad() {
    this.canvas = tt.createCanvasContext("gameCanvas", this);
    this.width = 0;
    this.height = 0;
    tt.createSelectorQuery()
      .select("#gameCanvas")
      .boundingClientRect(rect => {
        this.width = rect.width;
        this.height = rect.height;
        this.resetGame();
        this.setData({ status: "menu", message: "点击开始游戏" });
        this.loop();
      })
      .exec();
  },
  resetGame() {
    this.player = { x: this.width / 2, y: this.height - 60, r: 16 };
    this.bullets = [];
    this.enemies = [];
    this.lastFire = Date.now();
    this.lastSpawn = Date.now();
    this.touchX = this.player.x;
    this.setData({ score: 0 });
  },
  onTouch(e) {
    if (this.data.status !== "playing") return;
    const touch = e.touches[0];
    this.touchX = this.clampX(touch.x);
  },
  clampX(x) {
    const min = this.player.r;
    const max = this.width - this.player.r;
    if (x < min) return min;
    if (x > max) return max;
    return x;
  },
  handleStart() {
    if (this.data.status === "loading") return;
    this.startGame();
  },
  startGame() {
    this.resetGame();
    this.setData({ status: "playing", message: "" });
  },
  spawnEnemy() {
    const x = Math.random() * (this.width - 30) + 15;
    this.enemies.push({ x, y: -20, r: 16 });
  },
  fire() {
    const now = Date.now();
    if (now - this.lastFire < FIRE_INTERVAL) return;
    this.lastFire = now;
    this.bullets.push({ x: this.player.x, y: this.player.y - 20, r: 6 });
  },
  update() {
    const now = Date.now();
    if (this.data.status !== "playing") return;

    // 玩家缓动移动
    if (this.touchX !== undefined) {
      const dx = this.touchX - this.player.x;
      const step = Math.abs(dx) < PLAYER_SPEED ? dx : Math.sign(dx) * PLAYER_SPEED;
      this.player.x = this.clampX(this.player.x + step);
    }

    // spawn enemy
    if (now - this.lastSpawn > SPAWN_INTERVAL) {
      this.spawnEnemy();
      this.lastSpawn = now;
    }
    // move bullets
    this.bullets.forEach(b => (b.y -= BULLET_SPEED));
    this.bullets = this.bullets.filter(b => b.y > -10);
    // move enemies
    this.enemies.forEach(en => (en.y += ENEMY_SPEED));
    this.enemies = this.enemies.filter(en => en.y < this.height + 20);
    // auto fire
    this.fire();
    // collision
    const hit = [];
    this.bullets.forEach((b, bi) => {
      this.enemies.forEach((en, ei) => {
        const dx = b.x - en.x;
        const dy = b.y - en.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < b.r + en.r) {
          hit.push({ bi, ei });
        }
      });
    });
    if (hit.length) {
      const bulletSet = new Set();
      const enemySet = new Set();
      hit.forEach(h => {
        bulletSet.add(h.bi);
        enemySet.add(h.ei);
      });
      this.bullets = this.bullets.filter((_, idx) => !bulletSet.has(idx));
      this.enemies = this.enemies.filter((_, idx) => !enemySet.has(idx));
      this.setData({ score: this.data.score + hit.length * 10 });
    }
    // player collision check
    for (const en of this.enemies) {
      const dx = this.player.x - en.x;
      const dy = this.player.y - en.y;
      if (Math.sqrt(dx * dx + dy * dy) < this.player.r + en.r) {
        this.finishGame();
        break;
      }
    }
  },
  finishGame() {
    const best = Math.max(this.data.best, this.data.score);
    this.setData({
      best,
      status: "over",
      message: "游戏结束，点击重新开始"
    });
  },
  draw() {
    const ctx = this.canvas;
    ctx.clearRect(0, 0, this.width, this.height);
    // player
    ctx.setFillStyle("#4dd0e1");
    ctx.beginPath();
    ctx.moveTo(this.player.x, this.player.y - this.player.r);
    ctx.lineTo(this.player.x - this.player.r, this.player.y + this.player.r);
    ctx.lineTo(this.player.x + this.player.r, this.player.y + this.player.r);
    ctx.closePath();
    ctx.fill();
    // bullets
    ctx.setFillStyle("#ffeb3b");
    this.bullets.forEach(b => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    // enemies
    ctx.setFillStyle("#ef5350");
    this.enemies.forEach(en => {
      ctx.beginPath();
      ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.draw();
  },
  loop() {
    this.update();
    this.draw();
    this._raf = setTimeout(() => this.loop(), 16); // ~60fps
  },
  onUnload() {
    clearTimeout(this._raf);
  }
});
