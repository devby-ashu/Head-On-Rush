import Phaser from 'phaser';
import PlatformSDK from '../PlatformSDK';

export default class GameOver extends Phaser.Scene {
    constructor() {
        super('GameOver');
    }

    init(data) {
        this.score = data.score || 0;
        this.restarts = data.restarts || 1;
        this.playerCarKey = data.playerCarKey || 'player';
    }

    create() {
        if (window.setPageBackground) window.setPageBackground('menu');
        const { width, height } = this.scale;

        // Ensure the overlay is visible and empty
        const overlay = document.getElementById('ui-overlay');
        overlay.style.pointerEvents = 'auto';
        overlay.innerHTML = '';

        // Background in Phaser (for consistent game visual)
        const bg = this.add.image(width / 2, height / 2, 'menu_bg');
        const scale = Math.max(width / bg.width, height / bg.height);
        bg.setScale(scale).setAlpha(0.2).setTint(0xff0055);

        const highScore = parseInt(localStorage.getItem('headon-rush-highscore') || 0);
        const isNewBest = this.score > highScore;
        if (isNewBest) {
            localStorage.setItem('headon-rush-highscore', this.score);
        }

        const gameOverUI = document.createElement('div');
        gameOverUI.style.transition = 'opacity 0.5s ease';
        gameOverUI.style.width = '100%';
        gameOverUI.style.display = 'flex';
        gameOverUI.style.justifyContent = 'center';
        gameOverUI.style.alignItems = 'center';
        gameOverUI.innerHTML = `
            <div id="game-over" style="
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 25px;
                width: 90%;
                max-width: 420px;
                padding: 40px 25px;
                border-radius: 35px;
                background: linear-gradient(135deg, rgba(15, 5, 10, 0.8) 0%, rgba(10, 5, 5, 0.9) 100%);
                backdrop-filter: blur(30px);
                border: 1px solid rgba(255, 0, 85, 0.2);
                box-shadow: 0 0 80px rgba(0, 0, 0, 0.9);
                font-family: 'Space Grotesk', sans-serif;
                user-select: none;
                position: relative;
                overflow: hidden;
            ">
                <!-- Glitch Effect Lines -->
                <div style="position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: rgba(255, 0, 85, 0.3); animation: glitch 4s infinite;"></div>
                
                <div style="text-align: center; z-index: 1;">
                    <div style="font-size: 11px; letter-spacing: 8px; color: #ff0055; text-transform: uppercase; margin-bottom: 8px; font-weight: 800;">SESSION TERMINATED</div>
                    <div style="font-size: 56px; font-weight: 900; color: #fff; text-transform: uppercase; letter-spacing: 6px; text-shadow: 0 0 20px rgba(255, 0, 85, 0.6);">CRASHED</div>
                </div>

                <div style="
                    background: rgba(255, 255, 255, 0.02); 
                    border: 1px solid rgba(255, 255, 255, 0.05); 
                    border-radius: 25px; 
                    padding: 30px 20px; 
                    width: 100%; 
                    text-align: center; 
                    position: relative; 
                    box-sizing: border-box;
                    z-index: 1;
                ">
                    ${isNewBest ? '<div style="position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: #00f2ff; color: #0a0a10; padding: 6px 15px; border-radius: 20px; font-size: 10px; font-weight: 900; letter-spacing: 2px; box-shadow: 0 5px 15px rgba(0, 242, 255, 0.4); white-space: nowrap;">NEW RECORD</div>' : ''}
                    <div style="font-size: 10px; color: rgba(255, 255, 255, 0.3); letter-spacing: 3px; text-transform: uppercase; margin-bottom: 10px;">DISTANCE</div>
                    <div style="font-size: 72px; font-weight: 900; color: #fff; line-height: 1; margin-bottom: 15px;">${this.score}</div>
                    
                    <div style="display: flex; align-items: center; justify-content: center; gap: 15px; border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 20px;">
                        <div>
                            <div style="font-size: 9px; color: rgba(255, 255, 255, 0.3); letter-spacing: 1px;">PREVIOUS BEST</div>
                            <div style="font-size: 18px; font-weight: 700; color: #00f2ff;">${highScore}</div>
                        </div>
                    </div>
                </div>

                <div style="display: flex; flex-direction: column; gap: 15px; width: 100%; max-width: 320px; z-index: 1;">
                    <button id="restart-btn" style="
                        height: 80px; 
                        border-radius: 20px; 
                        background: #fff; 
                        color: #0a0a10; 
                        font-size: 24px; 
                        font-weight: 900; 
                        font-family: 'Space Grotesk', sans-serif; 
                        letter-spacing: 3px; 
                        border: none; 
                        cursor: pointer; 
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
                        text-transform: uppercase;
                        box-shadow: 0 10px 40px rgba(255, 255, 255, 0.2);
                    ">RETRY DRIVE</button>
                    
                    <button id="menu-btn" style="
                        height: 55px; 
                        border-radius: 20px; 
                        background: rgba(255, 255, 255, 0.03); 
                        color: rgba(255, 255, 255, 0.6); 
                        font-size: 14px; 
                        font-weight: 700; 
                        font-family: 'Space Grotesk', sans-serif; 
                        letter-spacing: 3px; 
                        border: 1px solid rgba(255, 255, 255, 0.1); 
                        cursor: pointer; 
                        transition: all 0.3s; 
                        text-transform: uppercase;
                    ">RETURN TO HUB</button>
                </div>
            </div>

            <style>
                @keyframes glitch {
                    0% { transform: translateY(0); opacity: 0; }
                    10% { opacity: 0.5; }
                    20% { transform: translateY(100px); opacity: 0; }
                    100% { transform: translateY(0); opacity: 0; }
                }
                #restart-btn:hover { 
                    background: #ff0055; 
                    color: #fff;
                    transform: translateY(-5px); 
                    box-shadow: 0 20px 50px rgba(255, 0, 85, 0.4); 
                }
                #restart-btn:active { transform: translateY(0) scale(0.98); }
                #menu-btn:hover { background: rgba(255, 255, 255, 0.1); color: #fff; }
            </style>
        `;
        overlay.appendChild(gameOverUI);

        document.getElementById('restart-btn').addEventListener('click', () => {
            gameOverUI.style.opacity = '0';
            this.time.delayedCall(300, () => {
                overlay.innerHTML = '';
                this.scene.start('Game', { playerCarKey: this.playerCarKey });
            });
        });

        document.getElementById('menu-btn').addEventListener('click', () => {
            gameOverUI.style.opacity = '0';
            this.time.delayedCall(300, () => {
                overlay.innerHTML = '';
                this.scene.start('MainMenu');
            });
        });
    }
}
