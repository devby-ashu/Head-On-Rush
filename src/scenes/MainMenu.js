import Phaser from 'phaser';
import PlatformSDK from '../PlatformSDK';
import SoundManager from '../SoundManager';

export default class MainMenu extends Phaser.Scene {
    constructor() {
        super('MainMenu');
    }

    create() {
        // Notify SDK
        PlatformSDK.gameplayStop();

        if (window.setPageBackground) window.setPageBackground('menu');
        
        // Ensure sound is ready
        this.input.once('pointerdown', () => SoundManager.startMusic(this));
        this.input.keyboard.once('keydown', () => SoundManager.startMusic(this));

        const { width, height } = this.scale;

        // Ensure the overlay is visible and empty
        const overlay = document.getElementById('ui-overlay');
        overlay.style.pointerEvents = 'auto';
        overlay.innerHTML = '';

        // Background in Phaser (for consistent game visual)
        const bg = this.add.image(width / 2, height / 2, 'menu_bg');
        const scale = Math.max(width / bg.width, height / bg.height);
        bg.setScale(scale).setAlpha(0.2).setTint(0x00f2ff);

        // HTML UI as a standalone element in the overlay
        const menuUI = document.createElement('div');
        menuUI.style.transition = 'opacity 0.5s ease';
        menuUI.style.width = '100%';
        menuUI.style.display = 'flex';
        menuUI.style.justifyContent = 'center';
        menuUI.style.alignItems = 'center';
        menuUI.innerHTML = `
            <div id="main-menu" style="
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 30px;
                width: 90%;
                max-width: 450px;
                padding: 40px 25px;
                border-radius: 35px;
                background: linear-gradient(135deg, rgba(10, 10, 20, 0.8) 0%, rgba(5, 5, 10, 0.9) 100%);
                backdrop-filter: blur(30px);
                border: 1px solid rgba(0, 242, 255, 0.2);
                box-shadow: 0 0 80px rgba(0, 0, 0, 0.8);
                font-family: 'Space Grotesk', sans-serif;
                user-select: none;
                position: relative;
                overflow: hidden;
            ">
                <!-- Decorative Glows -->
                <div style="position: absolute; top: -100px; left: -100px; width: 200px; height: 200px; background: radial-gradient(circle, rgba(0, 242, 255, 0.1) 0%, transparent 70%);"></div>
                
                <div style="text-align: center; z-index: 1;">
                    <div style="font-size: 11px; letter-spacing: 8px; color: #00f2ff; text-transform: uppercase; margin-bottom: 15px; font-weight: 700; opacity: 0.8;">STREET SURVIVAL</div>
                    <div style="
                        font-size: 64px;
                        font-weight: 900;
                        line-height: 0.9;
                        color: #fff;
                        text-transform: uppercase;
                        letter-spacing: 6px;
                        text-shadow: 0 0 20px rgba(0, 242, 255, 0.3);
                        margin-bottom: 15px;
                    ">
                        HEAD-ON<br/><span style="color: #00f2ff;">RUSH</span>
                    </div>
                    <div style="font-size: 13px; letter-spacing: 3px; color: rgba(255, 255, 255, 0.4); font-family: 'Outfit', sans-serif; text-transform: uppercase;">Precision Driving Experience</div>
                </div>

                <div style="display: flex; flex-direction: column; gap: 20px; width: 100%; max-width: 320px; z-index: 1;">
                    <button id="start-btn" style="
                        height: 85px;
                        border-radius: 20px;
                        background: #00f2ff;
                        color: #0a0a10;
                        font-size: 28px;
                        font-weight: 900;
                        font-family: 'Space Grotesk', sans-serif;
                        letter-spacing: 4px;
                        border: none;
                        cursor: pointer;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                        box-shadow: 0 10px 40px rgba(0, 242, 255, 0.4);
                        text-transform: uppercase;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 15px;
                    ">
                        START RACE
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <div style="padding: 20px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; text-align: center;">
                            <div style="font-size: 10px; color: rgba(255, 255, 255, 0.3); letter-spacing: 2px; margin-bottom: 5px; text-transform: uppercase;">BEST</div>
                            <div style="font-size: 24px; font-weight: 900; color: #fff;">${localStorage.getItem('headon-rush-highscore') || 0}</div>
                        </div>
                        <div style="padding: 20px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; text-align: center;">
                            <div style="font-size: 10px; color: rgba(255, 255, 255, 0.3); letter-spacing: 2px; margin-bottom: 5px; text-transform: uppercase;">CARS</div>
                            <div style="font-size: 24px; font-weight: 900; color: #fff;">10</div>
                        </div>
                    </div>
                </div>
            </div>

            <style>
                #start-btn:hover { 
                    background: #fff; 
                    transform: translateY(-5px); 
                    box-shadow: 0 20px 50px rgba(255, 255, 255, 0.3); 
                }
                #start-btn:active { transform: translateY(0) scale(0.98); }
            </style>
        `;
        overlay.appendChild(menuUI);

        document.getElementById('start-btn').addEventListener('click', () => {
            menuUI.style.opacity = '0';
            this.cameras.main.fadeOut(500);
            this.time.delayedCall(500, () => {
                overlay.innerHTML = '';
                this.scene.start('CarSelection');
            });
        });
    }
}
