const PLAYER_SPEED = 6;
const BULLET_SPEED = 10;
const ENEMY_SPEED = 2.5;
const FIRE_INTERVAL = 400; // ms

Page({
  data: {
    score: 0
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
    this.setData({ score: 0 });
  },
  onTouch(e) {
    const touch = e.touches[0];
    this.player.x = touch.x;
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
    // spawn enemy
    if (now - this.lastSpawn > 800) {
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
        this.resetGame();
        break;
      }
    }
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
