 // ========================================
        // パーティクルクラス
        // ========================================
        class Particle {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.vx = (Math.random() - 0.5) * 5;
                this.vy = (Math.random() - 0.5) * 5;
                this.life = 1;
                this.color = color;
                this.size = Math.random() * 4 + 2;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.vy += 0.2; // 重力
                this.life -= 0.02;
            }

            draw(ctx) {
                ctx.save();
                ctx.globalAlpha = this.life;
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            isAlive() {
                return this.life > 0;
            }
        }

        // ========================================
        // 食べ物クラス
        // ========================================
        class Food {
            constructor(tileCount, gridSize) {
                this.tileCount = tileCount;
                this.gridSize = gridSize;
                this.position = { x: 0, y: 0 };
                this.points = 10;
            }

            spawn(snake, obstacles, goldenApple) {
                let attempts = 0;
                do {
                    this.position = {
                        x: Math.floor(Math.random() * this.tileCount),
                        y: Math.floor(Math.random() * this.tileCount)
                    };
                    attempts++;
                } while (
                    (snake.collidesWith(this.position) ||
                    obstacles.some(o => o.position.x === this.position.x && o.position.y === this.position.y) ||
                    (goldenApple && goldenApple.position.x === this.position.x && goldenApple.position.y === this.position.y)) &&
                    attempts < 100
                );
            }

            draw(ctx) {
                const x = this.position.x * this.gridSize;
                const y = this.position.y * this.gridSize;
                
                // グロー
                const gradient = ctx.createRadialGradient(
                    x + this.gridSize / 2, y + this.gridSize / 2, 0,
                    x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize
                );
                gradient.addColorStop(0, 'rgba(255, 255, 0, 0.8)');
                gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - this.gridSize / 2, y - this.gridSize / 2, this.gridSize * 2, this.gridSize * 2);
                
                // 本体
                ctx.fillStyle = '#ffff00';
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#ffff00';
                ctx.beginPath();
                ctx.arc(x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize / 2 - 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }

        // ========================================
        // ゴールデンアップルクラス
        // ========================================
        class GoldenApple {
            constructor(tileCount, gridSize) {
                this.tileCount = tileCount;
                this.gridSize = gridSize;
                this.position = { x: 0, y: 0 };
                this.life = 200;
                this.maxLife = 200;
                this.points = 50;
            }

            spawn(snake, obstacles, food) {
                let attempts = 0;
                do {
                    this.position = {
                        x: Math.floor(Math.random() * this.tileCount),
                        y: Math.floor(Math.random() * this.tileCount)
                    };
                    this.life = this.maxLife;
                    attempts++;
                } while (
                    (snake.collidesWith(this.position) ||
                    obstacles.some(o => o.position.x === this.position.x && o.position.y === this.position.y) ||
                    (food.position.x === this.position.x && food.position.y === this.position.y)) &&
                    attempts < 100
                );
            }

            update() {
                this.life--;
            }

            isAlive() {
                return this.life > 0;
            }

            draw(ctx) {
                const x = this.position.x * this.gridSize;
                const y = this.position.y * this.gridSize;
                const pulse = Math.sin(Date.now() / 100) * 0.3 + 0.7;
                
                // グロー
                const gradient = ctx.createRadialGradient(
                    x + this.gridSize / 2, y + this.gridSize / 2, 0,
                    x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize * 1.5
                );
                gradient.addColorStop(0, `rgba(255, 215, 0, ${0.8 * pulse})`);
                gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - this.gridSize, y - this.gridSize, this.gridSize * 3, this.gridSize * 3);
                
                // 本体
                const appleGradient = ctx.createLinearGradient(x, y, x + this.gridSize, y + this.gridSize);
                appleGradient.addColorStop(0, '#ffd700');
                appleGradient.addColorStop(0.5, '#ffed4e');
                appleGradient.addColorStop(1, '#ff8c00');
                ctx.fillStyle = appleGradient;
                ctx.shadowBlur = 25 * pulse;
                ctx.shadowColor = '#ffd700';
                ctx.beginPath();
                ctx.arc(x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize / 2 - 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 星マーク
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('★', x + this.gridSize / 2, y + this.gridSize / 2);
                ctx.shadowBlur = 0;
            }
        }

        // ========================================
        // 障害物クラス
        // ========================================
        class Obstacle {
            constructor(x, y, gridSize) {
                this.position = { x, y };
                this.gridSize = gridSize;
            }

            draw(ctx) {
                const x = this.position.x * this.gridSize;
                const y = this.position.y * this.gridSize;
                
                // グロー
                const gradient = ctx.createRadialGradient(
                    x + this.gridSize / 2, y + this.gridSize / 2, 0,
                    x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize
                );
                gradient.addColorStop(0, 'rgba(255, 0, 0, 0.6)');
                gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - this.gridSize / 2, y - this.gridSize / 2, this.gridSize * 2, this.gridSize * 2);
                
                // 本体
                ctx.fillStyle = '#ff0000';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#ff0000';
                ctx.fillRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
                
                // X印
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(x + 4, y + 4);
                ctx.lineTo(x + this.gridSize - 4, y + this.gridSize - 4);
                ctx.moveTo(x + this.gridSize - 4, y + 4);
                ctx.lineTo(x + 4, y + this.gridSize - 4);
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
        }

        // ========================================
        // 蛇クラス
        // ========================================
        class Snake {
            constructor(gridSize) {
                this.gridSize = gridSize;
                this.body = [{ x: 10, y: 10 }];
                this.direction = { x: 1, y: 0 };
            }

            move() {
                const head = {
                    x: this.body[0].x + this.direction.x,
                    y: this.body[0].y + this.direction.y
                };
                this.body.unshift(head);
            }

            removeTail() {
                this.body.pop();
            }

            grow(times = 1) {
                for (let i = 0; i < times; i++) {
                    this.body.push({ ...this.body[this.body.length - 1] });
                }
            }

            setDirection(dx, dy) {
                // 現在の方向と逆方向には行けない
                if (this.direction.x === 0 || dx === 0) {
                    this.direction = { x: dx, y: dy };
                }
            }

            collidesWith(position) {
                return this.body.some(segment => 
                    segment.x === position.x && segment.y === position.y
                );
            }

            collidesWithSelf() {
                const head = this.body[0];
                return this.body.slice(1).some(segment => 
                    segment.x === head.x && segment.y === head.y
                );
            }

            isOutOfBounds(tileCount) {
                const head = this.body[0];
                return head.x < 0 || head.x >= tileCount || 
                       head.y < 0 || head.y >= tileCount;
            }

            getHead() {
                return this.body[0];
            }

            draw(ctx) {
                this.body.forEach((segment, index) => {
                    const x = segment.x * this.gridSize;
                    const y = segment.y * this.gridSize;
                    
                    if (index === 0) {
                        // 頭
                        ctx.fillStyle = '#ff00ff';
                        ctx.shadowBlur = 15;
                        ctx.shadowColor = '#ff00ff';
                        ctx.fillRect(x + 1, y + 1, this.gridSize - 2, this.gridSize - 2);
                        
                        // 目
                        ctx.fillStyle = '#fff';
                        ctx.shadowBlur = 5;
                        ctx.shadowColor = '#fff';
                        const eyeSize = 3;
                        if (this.direction.x !== 0) {
                            ctx.fillRect(x + this.gridSize / 2 + (this.direction.x > 0 ? 3 : -8), y + 5, eyeSize, eyeSize);
                            ctx.fillRect(x + this.gridSize / 2 + (this.direction.x > 0 ? 3 : -8), y + this.gridSize - 8, eyeSize, eyeSize);
                        } else {
                            ctx.fillRect(x + 5, y + this.gridSize / 2 + (this.direction.y > 0 ? 3 : -8), eyeSize, eyeSize);
                            ctx.fillRect(x + this.gridSize - 8, y + this.gridSize / 2 + (this.direction.y > 0 ? 3 : -8), eyeSize, eyeSize);
                        }
                    } else {
                        // 体
                        const alpha = 1 - (index / this.body.length) * 0.5;
                        ctx.fillStyle = `rgba(255, 0, 255, ${alpha})`;
                        ctx.shadowBlur = 10;
                        ctx.shadowColor = '#ff00ff';
                        ctx.fillRect(x + 1, y + 1, this.gridSize - 2, this.gridSize - 2);
                    }
                    
                    // 枠線
                    ctx.strokeStyle = '#00ffff';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x + 1, y + 1, this.gridSize - 2, this.gridSize - 2);
                });
                
                ctx.shadowBlur = 0;
            }
        }

        // ========================================
        // レンダラークラス
        // ========================================
        class Renderer {
            constructor(canvas, gridSize, tileCount) {
                this.canvas = canvas;
                this.ctx = canvas.getContext('2d');
                this.gridSize = gridSize;
                this.tileCount = tileCount;
            }

            clear() {
                // 背景
                this.ctx.fillStyle = 'rgba(10, 0, 30, 0.3)';
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            }

            drawGrid() {
                this.ctx.strokeStyle = 'rgba(255, 0, 255, 0.05)';
                this.ctx.lineWidth = 1;
                for (let i = 0; i <= this.tileCount; i++) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(i * this.gridSize, 0);
                    this.ctx.lineTo(i * this.gridSize, this.canvas.height);
                    this.ctx.stroke();
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(0, i * this.gridSize);
                    this.ctx.lineTo(this.canvas.width, i * this.gridSize);
                    this.ctx.stroke();
                }
            }
        }

        // ========================================
        // ゲームクラス
        // ========================================
        class Game {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.gridSize = 20;
                this.tileCount = this.canvas.width / this.gridSize;
                
                this.renderer = new Renderer(this.canvas, this.gridSize, this.tileCount);
                this.snake = new Snake(this.gridSize);
                this.food = new Food(this.tileCount, this.gridSize);
                this.goldenApple = null;
                this.obstacles = [];
                this.particles = [];
                
                this.score = 0;
                this.level = 1;
                this.gameRunning = false;
                this.gamePaused = false;
                this.gameSpeed = 100;
                this.goldenAppleTimer = 0;
                
                this.scoreElement = document.getElementById('score');
                this.levelElement = document.getElementById('level');
                this.gameOverScreen = document.getElementById('gameOver');
                this.finalScoreElement = document.getElementById('finalScore');
                
                this.setupEventListeners();
            }

            setupEventListeners() {
                document.addEventListener('keydown', (e) => this.handleKeyPress(e));
            }

            handleKeyPress(e) {
                if (!this.gameRunning) {
                    if (e.code === 'Space') {
                        this.restart();
                    }
                    return;
                }

                if (e.code === 'Space') {
                    this.gamePaused = !this.gamePaused;
                    if (!this.gamePaused) {
                        this.gameLoop();
                    }
                    e.preventDefault();
                    return;
                }

                switch (e.code) {
                    case 'ArrowUp':
                        this.snake.setDirection(0, -1);
                        break;
                    case 'ArrowDown':
                        this.snake.setDirection(0, 1);
                        break;
                    case 'ArrowLeft':
                        this.snake.setDirection(-1, 0);
                        break;
                    case 'ArrowRight':
                        this.snake.setDirection(1, 0);
                        break;
                }
                e.preventDefault();
            }

            init() {
                this.snake = new Snake(this.gridSize);
                this.food = new Food(this.tileCount, this.gridSize);
                this.goldenApple = null;
                this.obstacles = [];
                this.particles = [];
                this.score = 0;
                this.level = 1;
                this.gameRunning = true;
                this.gamePaused = false;
                this.gameSpeed = 100;
                this.goldenAppleTimer = 0;
                
                this.scoreElement.textContent = this.score;
                this.levelElement.textContent = this.level;
                this.gameOverScreen.style.display = 'none';
                
                this.food.spawn(this.snake, this.obstacles, this.goldenApple);
                this.generateObstacles();
            }

            generateObstacles() {
                this.obstacles = [];
                if (this.level === 1) return;
                
                const obstacleCount = Math.min((this.level - 1) * 2, 15);
                
                for (let i = 0; i < obstacleCount; i++) {
                    let valid = false;
                    let attempts = 0;
                    let x, y;
                    
                    while (!valid && attempts < 50) {
                        x = Math.floor(Math.random() * this.tileCount);
                        y = Math.floor(Math.random() * this.tileCount);
                        
                        valid = !this.snake.collidesWith({ x, y }) &&
                                !(x === this.food.position.x && y === this.food.position.y) &&
                                !this.obstacles.some(o => o.position.x === x && o.position.y === y) &&
                                (Math.abs(x - 10) > 3 || Math.abs(y - 10) > 3);
                        
                        attempts++;
                    }
                    
                    if (valid) {
                        this.obstacles.push(new Obstacle(x, y, this.gridSize));
                    }
                }
            }

            createParticles(x, y, color, count = 15) {
                for (let i = 0; i < count; i++) {
                    this.particles.push(new Particle(x, y, color));
                }
            }

            spawnGoldenApple() {
                if (this.goldenApple) return;
                
                this.goldenApple = new GoldenApple(this.tileCount, this.gridSize);
                this.goldenApple.spawn(this.snake, this.obstacles, this.food);
            }

            levelUp() {
                this.level++;
                this.levelElement.textContent = this.level;
                this.generateObstacles();
                
                const head = this.snake.getHead();
                this.createParticles(
                    head.x * this.gridSize + this.gridSize / 2,
                    head.y * this.gridSize + this.gridSize / 2,
                    '#00ffff',
                    30
                );
                
                if (this.gameSpeed > 50) {
                    this.gameSpeed = Math.max(50, 100 - this.level * 5);
                }
            }

            update() {
                if (!this.gameRunning || this.gamePaused) return;

                // パーティクル更新
                this.particles = this.particles.filter(p => p.isAlive());
                this.particles.forEach(p => p.update());

                // 蛇を移動
                this.snake.move();
                const head = this.snake.getHead();

                // 衝突判定
                if (this.snake.isOutOfBounds(this.tileCount) || 
                    this.snake.collidesWithSelf() ||
                    this.obstacles.some(o => o.position.x === head.x && o.position.y === head.y)) {
                    this.gameOver();
                    return;
                }

                // ゴールデンアップルの判定
                if (this.goldenApple && head.x === this.goldenApple.position.x && head.y === this.goldenApple.position.y) {
                    this.score += this.goldenApple.points;
                    this.scoreElement.textContent = this.score;
                    this.createParticles(
                        this.goldenApple.position.x * this.gridSize + this.gridSize / 2,
                        this.goldenApple.position.y * this.gridSize + this.gridSize / 2,
                        '#ffd700',
                        25
                    );
                    this.goldenApple = null;
                    this.snake.grow(2);
                } else if (head.x === this.food.position.x && head.y === this.food.position.y) {
                    // 通常の食べ物
                    this.score += this.food.points;
                    this.scoreElement.textContent = this.score;
                    this.createParticles(
                        this.food.position.x * this.gridSize + this.gridSize / 2,
                        this.food.position.y * this.gridSize + this.gridSize / 2,
                        '#ffff00',
                        10
                    );
                    this.food.spawn(this.snake, this.obstacles, this.goldenApple);
                    
                    if (this.score % 30 === 0 && this.score > 0) {
                        this.levelUp();
                    }
                } else {
                    this.snake.removeTail();
                }

                // ゴールデンアップル管理
                this.goldenAppleTimer++;
                if (this.goldenAppleTimer > 150 && !this.goldenApple && Math.random() < 0.01) {
                    this.spawnGoldenApple();
                    this.goldenAppleTimer = 0;
                }

                if (this.goldenApple) {
                    this.goldenApple.update();
                    if (!this.goldenApple.isAlive()) {
                        this.goldenApple = null;
                    }
                }
            }

            draw() {
                this.renderer.clear();
                this.renderer.drawGrid();
                
                // パーティクル描画
                this.particles.forEach(p => p.draw(this.renderer.ctx));
                
                // 障害物描画
                this.obstacles.forEach(o => o.draw(this.renderer.ctx));
                
                // 食べ物描画
                this.food.draw(this.renderer.ctx);
                
                // ゴールデンアップル描画
                if (this.goldenApple) {
                    this.goldenApple.draw(this.renderer.ctx);
                }
                
                // 蛇描画
                this.snake.draw(this.renderer.ctx);
            }

            gameOver() {
                this.gameRunning = false;
                this.finalScoreElement.textContent = this.score;
                
                const head = this.snake.getHead();
                this.createParticles(
                    head.x * this.gridSize + this.gridSize / 2,
                    head.y * this.gridSize + this.gridSize / 2,
                    '#ff00ff',
                    30
                );
                
                this.gameOverScreen.style.display = 'block';
            }

            restart() {
                this.init();
                this.gameLoop();
            }

            gameLoop() {
                if (!this.gameRunning || this.gamePaused) return;
                
                this.update();
                this.draw();
                setTimeout(() => this.gameLoop(), this.gameSpeed);
            }

            start() {
                this.init();
                this.gameLoop();
            }
        }

        // ========================================
        // ゲーム開始
        // ========================================
        const game = new Game();
        
        // 再スタートボタンのイベントリスナー
        document.getElementById('restartBtn').addEventListener('click', () => {
            game.restart();
        });
        
        game.start();