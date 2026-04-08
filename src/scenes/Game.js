import Phaser from 'phaser';
import PlatformSDK from '../PlatformSDK';
import SoundManager from '../SoundManager';

export default class Game extends Phaser.Scene {
    constructor() {
        super('Game');
        this.laneWidth = 120;
        this.lanes = [0, 0, 0];
        this.playerLane = 1;
        this.score = 0;
        this.lastScoreUpdate = 0;
        this.speedMultiplier = 0;
        this.gameActive = false;
        this.restarts = 0;
        this.lastSpawnTime = 0;
        this.spawnDelay = 2000;
        this.minSpawnDelay = 1000;
        this.isMoving = false;
        this.nearMissCount = 0;
    }

    init(data) {
        this.score = 0;
        this.speedMultiplier = 0;
        this.gameActive = false;
        this.playerLane = 1;
        this.spawnDelay = 2000;
        this.restarts++;
        this.isPaused = false;
        this.lastSpawnTime = 0;
        this.lastScoreUpdate = 0;
        this.playerCarKey = data.playerCarKey || 'mercedes';
        this.playerCarTint = data.playerCarTint || 0xFFFFFF;
    }

    create(data) {
        if (window.setPageBackground) window.setPageBackground('game');

        // Ensure high-fidelity music is playing
        SoundManager.startMusic(this);

        // CRITICAL: Block any pointer event interference from the overlay
        const overlay = document.getElementById('ui-overlay');
        overlay.style.pointerEvents = 'none';
        overlay.innerHTML = '';

        this.playerCarKey = data.playerCarKey || 'mercedes';
        const { width, height } = this.scale;

        // Base background for the whole viewport area
        this.add.rectangle(width / 2, height / 2, width, height, 0x020205).setDepth(-20);

        this.score = 0;
        this.isGameOver = false;
        this.gameStarted = false;

        // Notify SDK
        PlatformSDK.gameplayStart();

        // Dynamic lanes based on screen width
        this.laneWidth = 120;
        const centerX = width / 2;
        this.lanes = [
            centerX - this.laneWidth,
            centerX,
            centerX + this.laneWidth
        ];

        // Scenery groups for decoration
        this.sceneryGroup = this.add.group();

        // Road Background
        this.roadContainer = this.add.container(0, 0);
        this.drawRoad(width, height);

        // Score HUD (Sidebar util in FIT mode)
        this.scoreContainer = this.add.container(60, 60).setDepth(100);
        const hudBg = this.add.rectangle(0, 0, 110, 50, 0x0a0a0f, 0.6)
            .setStrokeStyle(2, 0x00f2ff, 0.3);

        // Add a secondary glow behind the HUD
        this.add.rectangle(60, 60, 120, 60, 0x00f2ff, 0.05).setDepth(99);

        this.scoreText = this.add.text(0, -10, 'SCORE', {
            fontFamily: '"Outfit", sans-serif',
            fontSize: '9px',
            fontWeight: '600',
            color: '#00f2ff',
            letterSpacing: 2
        }).setOrigin(0.5);

        this.scoreVal = this.add.text(0, 8, '0', {
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: '22px',
            fontWeight: '900',
            color: '#FFFFFF'
        }).setOrigin(0.5);
        this.scoreContainer.add([hudBg, this.scoreText, this.scoreVal]);

        // Best Score (Adjacent to score for safe viewing)
        const bestScore = localStorage.getItem('headon-rush-highscore') || 0;
        this.bestText = this.add.text(60, 100, `BEST: ${bestScore}`, {
            fontFamily: '"Outfit", sans-serif',
            fontSize: '11px',
            color: '#00f2ff',
            alpha: 0.6,
            letterSpacing: 1
        }).setOrigin(0.5).setDepth(100);

        // SPEEDOMETER UI
        this.speedContainer = this.add.container(width - 70, height - 70).setDepth(100);

        // Speedometer background arc
        const speedArcBg = this.add.graphics();
        speedArcBg.lineStyle(4, 0x00f2ff, 0.1);
        speedArcBg.strokeCircleShape(new Phaser.Geom.Circle(0, 0, 45));

        // Speedometer dynamic arc
        this.speedBar = this.add.graphics();

        this.speedText = this.add.text(0, -4, '0', {
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: '28px',
            fontWeight: '900',
            color: '#FFFFFF'
        }).setOrigin(0.5);

        this.kmhText = this.add.text(0, 15, 'KM/H', {
            fontFamily: '"Outfit", sans-serif',
            fontSize: '10px',
            fontWeight: '600',
            color: '#00f2ff',
            letterSpacing: 1
        }).setOrigin(0.5);

        this.speedContainer.add([speedArcBg, this.speedBar, this.speedText, this.kmhText]);

        // Under-car shadow
        this.playerShadow = this.add.ellipse(0, 0, 80, 140, 0x000000, 0.3).setDepth(9);

        // Physics Initialization
        this.player = this.physics.add.sprite(this.lanes[this.playerLane], height - 150, this.playerCarKey);
        this.player.setDepth(10).setCollideWorldBounds(true);
        this.player.setAngle(0); 

        // Full-length hitboxes for robust detection
        this.player.setDisplaySize(95, 190);
        this.player.body.setSize(80, 185);
        this.player.body.setOffset(7.5, 0);

        // Apply Custom Tint
        if (this.playerCarTint && this.playerCarTint !== 0xFFFFFF) {
            this.player.setTint(this.playerCarTint);
        }

        // Traffic Group
        this.traffic = this.physics.add.group();
        this.physics.add.overlap(this.player, this.traffic, this.onCollision, null, this);

        // ROBUST MOBILE INPUT
        this.input.on('pointerdown', (pointer) => {
            if (this.isPaused) return;
            if (!this.gameStarted) return;

            if (pointer.x < width / 2) {
                this.moveLeftLanes();
            } else {
                this.moveRightLanes();
            }
        });

        // Keyboard
        this.cursors = this.input.keyboard.createCursorKeys();

        // SPEED LINES FX Group (Procedural particles for speed)
        this.speedLines = this.add.group();

        // Start countdown
        this.startCountdown();
        this.createPauseButton(width, height);
        this.createSoundButton(width, height);
    }

    createSoundButton(width, height) {
        const soundBtn = this.add.container(width / 2 + 200, 40).setDepth(200);
        const circle = this.add.circle(0, 0, 30, 0x00f2ff, 0.2).setStrokeStyle(2, 0x00f2ff);
        const icon = this.add.text(0, 0, SoundManager.isMuted ? '🔇' : '🔊', { fontSize: '24px' }).setOrigin(0.5);

        soundBtn.add([circle, icon]);
        soundBtn.setInteractive(new Phaser.Geom.Circle(0, 0, 30), Phaser.Geom.Circle.Contains);
        soundBtn.on('pointerdown', () => {
            const muted = SoundManager.toggleMute();
            icon.setText(muted ? '🔇' : '🔊');
        });
    }

    createPauseButton(width, height) {
        // Move slightly inward from top-right corner
        const pauseBtn = this.add.container(width - 80, 80).setDepth(200);
        const circle = this.add.circle(0, 0, 30, 0x00f2ff, 0.2).setStrokeStyle(2, 0x00f2ff);
        const bar1 = this.add.rectangle(-8, 0, 6, 20, 0xffffff);
        const bar2 = this.add.rectangle(8, 0, 6, 20, 0xffffff);

        pauseBtn.add([circle, bar1, bar2]);
        pauseBtn.setInteractive(new Phaser.Geom.Circle(0, 0, 30), Phaser.Geom.Circle.Contains);
        pauseBtn.on('pointerdown', () => this.togglePause());
    }

    startCountdown(callback) {
        const { width, height } = this.scale;
        this.gameActive = false;
        this.physics.pause();

        if (this.countdownText) this.countdownText.destroy();
        this.countdownText = this.add.text(width / 2, height / 2, '3', {
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: '120px',
            fontWeight: '900',
            color: '#FFFFFF',
            textShadow: '0 0 30px #00f2ff'
        }).setOrigin(0.5).setDepth(300);

        let count = 3;
        const timer = this.time.addEvent({
            delay: 1000,
            callback: () => {
                count--;
                if (count <= 0) {
                    this.countdownText.setText('GO!');
                    this.tweens.add({
                        targets: this.countdownText,
                        alpha: 0,
                        scale: 2,
                        duration: 500,
                        onComplete: () => {
                            if (this.countdownText) this.countdownText.destroy();
                            this.countdownText = null;
                            this.gameActive = true;
                            this.gameStarted = true;
                            this.lastSpawnTime = this.time.now;
                            this.lastScoreUpdate = Math.floor(this.time.now / 100);
                            this.physics.resume();
                            // Start engine sound and resume music after countdown
                            SoundManager.startEngine();
                            SoundManager.resumeMusic();
                            if (callback) callback();
                        }
                    });
                    timer.remove();
                } else {
                    this.countdownText.setText(count.toString());
                    this.countdownText.setScale(1.5);
                    this.tweens.add({
                        targets: this.countdownText,
                        scale: 1,
                        duration: 200,
                        ease: 'Back.easeOut'
                    });
                }
            },
            repeat: 3
        });
    }

    togglePause() {
        if (!this.gameActive && !this.isPaused) return;
        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.physics.pause();
            SoundManager.pauseMusic();
            this.showPauseOverlay();
        } else {
            this.resumeGame();
        }
    }

    showPauseOverlay() {
        const { width, height } = this.scale;
        this.pauseOverlay = this.add.container(0, 0).setDepth(500);
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
        const pauseText = this.add.text(width / 2, height / 2 - 100, 'PAUSED', {
            fontFamily: '"Space Grotesk", sans-serif', fontSize: '60px', fontWeight: '900', color: '#FFFFFF', letterSpacing: 10
        }).setOrigin(0.5);

        const resumeBtn = this.add.container(width / 2, height / 2 + 50);
        const btnBg = this.add.rectangle(0, 0, 260, 80, 0x00f2ff, 1).setInteractive({ useHandCursor: true });
        const btnText = this.add.text(0, 0, 'RESUME', {
            fontFamily: '"Space Grotesk", sans-serif', fontSize: '28px', fontWeight: '900', color: '#0a0a0c'
        }).setOrigin(0.5);

        resumeBtn.add([btnBg, btnText]);
        btnBg.on('pointerdown', () => this.resumeGame());
        this.pauseOverlay.add([overlay, pauseText, resumeBtn]);
    }

    resumeGame() {
        if (this.pauseOverlay) {
            this.pauseOverlay.destroy();
            this.pauseOverlay = null;
        }
        this.startCountdown(() => {
            this.isPaused = false;
        });
    }

    drawRoad(width, height) {
        const roadWidth = this.laneWidth * 3 + 40;
        // Drawing an extremely tall road to cover gaps on any tall smartphone
        const road = this.add.rectangle(width / 2, height / 2, roadWidth, 5000, 0x1a1a1f);
        this.roadContainer.add(road);

        this.dashes = [];
        const dashCount = Math.ceil(height / 80) + 2; // Extra dash for smooth scroll
        for (let i = 0; i < dashCount; i++) {
            const dashL = this.add.rectangle(width / 2 - this.laneWidth / 2, i * 80, 4, 40, 0x00F2FF, 0.4);
            const dashR = this.add.rectangle(width / 2 + this.laneWidth / 2, i * 80, 4, 40, 0x00F2FF, 0.4);
            this.dashes.push(dashL, dashR);
        }
    }

    update(time, delta) {
        if (!this.gameActive || this.isPaused) return;

        // Shadow follows player with slight lag for smoothness
        if (this.playerShadow && this.player) {
            this.playerShadow.x = this.player.x;
            this.playerShadow.y = this.player.y + 10;
        }

        // Update Engine Sound (RPM proportional to speed)
        SoundManager.updateEngine(this.speedMultiplier);

        if (Phaser.Input.Keyboard.JustDown(this.cursors.left)) this.moveLeftLanes();
        else if (Phaser.Input.Keyboard.JustDown(this.cursors.right)) this.moveRightLanes();

        // Base & Continuous Acceleration
        if (this.speedMultiplier < 1.0) {
            this.speedMultiplier += 0.005; // Quick ramp up to base speed
        } else {
            this.speedMultiplier += 0.0001; // Constant smooth growth (approx 1 KM/H every 2 seconds)
        }

        const scrollSpeed = 5 * this.speedMultiplier;
        this.dashes.forEach(dash => {
            dash.y += scrollSpeed;
            if (dash.y > this.scale.height) dash.y -= this.scale.height + 40;
        });

        // Move and Spawn scenery
        this.sceneryGroup.children.iterate(item => {
            if (item) {
                item.y += scrollSpeed;
                if (item.y > this.scale.height + 100) item.destroy();
            }
        });

        if (Phaser.Math.Between(0, 100) < 10) this.spawnScenery();

        if (time > this.lastSpawnTime + this.spawnDelay) {
            this.spawnTraffic();
            this.lastSpawnTime = time;
            // More gradual decrease for fairer gameplay
            this.spawnDelay = Math.max(this.minSpawnDelay, this.spawnDelay - 15);
        }

        if (Math.floor(time / 100) > this.lastScoreUpdate) {
            this.score += 1;
            this.scoreVal.setText(`${this.score}`);
            this.lastScoreUpdate = Math.floor(time / 100);
        }

        // Update Speedometer UI
        const displaySpeed = Math.floor(80 * this.speedMultiplier);
        this.speedText.setText(displaySpeed.toString());

        // Update speed bar (arc)
        this.speedBar.clear();
        const startAngle = Phaser.Math.DegToRad(120);
        const endAngle = Phaser.Math.DegToRad(120 + (displaySpeed / 200) * 300);
        this.speedBar.lineStyle(6, 0x00f2ff, 1);
        this.speedBar.beginPath();
        this.speedBar.arc(0, 0, 45, startAngle, endAngle, false);
        this.speedBar.strokePath();

        // Speed distortion effect at high speeds
        if (displaySpeed > 150) {
            this.cameras.main.shake(100, 0.001 * (displaySpeed / 200));
        }

        // Update Speed Lines
        if (displaySpeed > 100 && Phaser.Math.Between(0, 100) < (displaySpeed / 20)) {
            this.createSpeedLine(this.scale.width, this.scale.height);
        }
        this.speedLines.children.iterate(line => {
            if (line) {
                line.y += scrollSpeed * 2;
                if (line.y > this.scale.height) line.destroy();
            }
        });

        this.traffic.children.iterate((child) => {
            if (child) {
                // NEAR MISS LOGIC
                if (!child.nearMissTriggered && this.gameActive) {
                    const distCheck = Phaser.Math.Distance.Between(this.player.x, this.player.y, child.x, child.y);
                    if (distCheck < 130 && child.y > this.player.y + 10) {
                        this.showNearMiss(child.x, child.y);
                        child.nearMissTriggered = true;
                    }
                }

                if (child.shadow) {
                    child.shadow.x = child.x;
                    child.shadow.y = child.y + 10;
                }

                // DYNAMIC VELOCITY: Ensure traffic speed scales with global speed multiplier
                if (child.body) {
                    child.setVelocityY(400 * this.speedMultiplier);
                }

                if (child.y > this.scale.height + 200) {
                    if (child.shadow) child.shadow.destroy();
                    child.destroy();
                }
            }
        });
    }

    createSpeedLine(width, height) {
        const x = Phaser.Math.Between(width / 2 - 300, width / 2 + 300);
        const line = this.add.rectangle(x, -50, 2, Phaser.Math.Between(40, 100), 0x00f2ff, 0.3);
        this.speedLines.add(line);
    }

    showNearMiss(x, y) {
        this.nearMissCount++;
        this.score += 50; // Bonus points for skill

        const txt = this.add.text(x, y, 'NEAR MISS', {
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: '24px',
            fontWeight: '900',
            color: '#00f2ff',
            fontStyle: 'italic',
            textShadow: '0 0 10px #00f2ff'
        }).setOrigin(0.5).setDepth(200);

        this.tweens.add({
            targets: txt,
            y: y - 100,
            alpha: 0,
            scale: 1.5,
            duration: 800,
            ease: 'Cubic.easeOut',
            onComplete: () => txt.destroy()
        });

        this.cameras.main.shake(100, 0.005);
        SoundManager.playNearMiss?.(); // If implemented
    }

    spawnScenery() {
        const { width } = this.scale;
        const side = Phaser.Math.Between(0, 1);
        const x = side === 0 ? Phaser.Math.Between(0, 120) : Phaser.Math.Between(width - 120, width);

        // Advanced Cyber-Scenery
        const config = Phaser.Math.RND.pick([
            { w: 30, h: 200, color: 0x00f2ff, name: 'TOWER' },
            { w: 60, h: 80, color: 0xff0055, name: 'HUB' },
            { w: 10, h: 300, color: 0x00f2ff, name: 'PILLAR' }
        ]);

        const box = this.add.rectangle(x, -500, config.w, config.h, 0x0a0a0f)
            .setStrokeStyle(2, config.color, 0.2)
            .setDepth(-5);

        // Add a pulsing light on top
        if (Phaser.Math.Between(0, 10) > 7) {
            const light = this.add.circle(x, -500 - config.h / 2, 5, config.color, 0.8).setDepth(-4);
            this.tweens.add({
                targets: light, alpha: 0.2, duration: 500, yoyo: true, repeat: -1
            });
            this.sceneryGroup.add(light);
        }

        this.sceneryGroup.add(box);
    }

    moveLeftLanes() {
        if (this.playerLane > 0 && !this.isMoving) {
            this.playerLane--;
            this.movePlayerToLane();
        }
    }

    moveRightLanes() {
        if (this.playerLane < 2 && !this.isMoving) {
            this.playerLane++;
            this.movePlayerToLane();
        }
    }

    movePlayerToLane() {
        this.isMoving = true;

        // CAMERA TILT EFFECT
        const tiltAngle = (this.playerLane === 1) ? 0 : (this.playerLane === 0 ? -0.02 : 0.02);
        this.tweens.add({
            targets: this.cameras.main,
            rotation: tiltAngle,
            duration: 150,
            ease: 'Cubic.easeOut',
            yoyo: true
        });

        this.tweens.add({
            targets: this.player,
            x: this.lanes[this.playerLane],
            duration: 150,
            ease: 'Cubic.easeOut',
            onComplete: () => {
                this.isMoving = false;
            }
        });
    }

    spawnTraffic() {
        const { width, height } = this.scale;
        const vehicleKeys = ['traffic_thar', 'traffic_bmw', 'traffic_lambo', 'traffic_mercedes', 'traffic_audi', 'traffic_porsche', 'traffic_ferrari', 'traffic_tesla', 'traffic_truck_real'];

        // --- FAIRNESS LOGIC ---
        // Check if existing traffic is creating a "wall" near the top
        let occupiedLanesAtTop = new Set();
        this.traffic.children.iterate(child => {
            if (child && child.y < 150) { // If vehicle is near the spawn point
                // Find which lane this child is in
                for (let i = 0; i < this.lanes.length; i++) {
                    if (Math.abs(child.x - this.lanes[i]) < 10) {
                        occupiedLanesAtTop.add(i);
                    }
                }
            }
        });

        // If 2 lanes are already occupied near the top, force the 3rd lane to be empty
        let availableLanes = [0, 1, 2];
        if (occupiedLanesAtTop.size >= 2) {
            // Pick a lane that is NOT in the occupied list
            availableLanes = availableLanes.filter(l => !occupiedLanesAtTop.has(l));
        }

        if (availableLanes.length === 0) return; // Skip spawning this time for safety

        const laneIdx = Phaser.Math.RND.pick(availableLanes);

        // Avoid spawning a traffic car that is exactly the same as the player's model to avoid confusion
        let key = Phaser.Math.RND.pick(vehicleKeys);
        if (key === this.playerCarKey) {
            key = vehicleKeys.find(k => k !== this.playerCarKey);
        }

        let vehicle = this.traffic.create(this.lanes[laneIdx], -200, key);

        // Increased sizes and tightened hitboxes (All textures normalized to North)
        // Full-length hitboxes: Instant collision on any overlap
        if (key === 'traffic_truck_real') {
            vehicle.setDisplaySize(120, 260);
            vehicle.body.setSize(95, 255); 
            vehicle.body.setOffset(12.5, 0);
        } else if (key === 'traffic_thar' || key === 'traffic_mercedes') {
            vehicle.setDisplaySize(100, 180);
            vehicle.body.setSize(85, 175);
            vehicle.body.setOffset(7.5, 0);
        } else {
            vehicle.setDisplaySize(95, 190);
            vehicle.body.setSize(80, 185);
            vehicle.body.setOffset(7.5, 0);
        }

        // Add under-car shadow for traffic too
        const tShadow = this.add.ellipse(vehicle.x, vehicle.y, 80, 140, 0x000000, 0.3).setDepth(9);
        vehicle.shadow = tShadow;

        vehicle.setVelocityY(400 * this.speedMultiplier);

        // Always 180 as textures are normalized to face North
        vehicle.setAngle(180);
    }

    onCollision(player, traffic) {
        if (!this.gameActive) return;
        this.gameActive = false;

        // Play crash sound and game over music
        SoundManager.playCrash();
        SoundManager.playGameOver(this);

        PlatformSDK.gameplayStop();
        this.physics.pause();
        this.player.setTint(0xff0000);
        this.cameras.main.shake(500, 0.02);

        this.time.delayedCall(1000, () => {
            this.scene.start('GameOver', { score: this.score, restarts: this.restarts, playerCarKey: this.playerCarKey });
        });
    }
}
