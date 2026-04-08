import Phaser from 'phaser';

export default class CarSelection extends Phaser.Scene {
    constructor() {
        super('CarSelection');
        this.vehiclePool = [
            { key: 'player', name: 'BMW M4', preview: 'select_bmw_m4_3d', tint: 0xFFFFFF },
            { key: 'traffic_thar', name: 'Thar 4x4', preview: 'select_thar_3d', tint: 0xFF5500 },
            { key: 'traffic_bmw', name: 'BMW M3', preview: 'select_bmw_m3_3d', tint: 0x00A2FF },
            { key: 'traffic_lambo', name: 'Aventador', preview: 'select_lambo_3d', tint: 0xFFD700 },
            { key: 'traffic_mercedes', name: 'G-Wagon', preview: 'select_mercedes_3d', tint: 0x555555 },
            { key: 'traffic_audi', name: 'Audi R8', preview: 'select_audi_3d', tint: 0xFF0055 },
            { key: 'traffic_porsche', name: 'Porsche 911', preview: 'select_porsche_3d', tint: 0x00FF88 },
            { key: 'traffic_ferrari', name: 'Ferrari F8', preview: 'select_ferrari_3d', tint: 0xFF0000 },
            { key: 'traffic_tesla', name: 'Tesla Mod S', preview: 'select_tesla_3d', tint: 0x00FFFF },
            { key: 'traffic_truck_real', name: 'The Beast', preview: 'select_truck_3d', tint: 0x7700FF }
        ];
    }

    create() {
        if (window.setPageBackground) window.setPageBackground('menu');
        const { width, height } = this.scale;

        const overlay = document.getElementById('ui-overlay');
        overlay.style.pointerEvents = 'auto';
        overlay.innerHTML = '';

        const bg = this.add.image(width / 2, height / 2, 'menu_bg');
        const scale = Math.max(width / bg.width, height / bg.height);
        bg.setScale(scale).setAlpha(0.1).setTint(0x00f2ff);

        const selectionUI = document.createElement('div');
        selectionUI.style.transition = 'opacity 0.5s ease';
        selectionUI.style.width = '100%';
        selectionUI.style.height = '100%';
        selectionUI.style.display = 'flex';
        selectionUI.style.flexDirection = 'column';
        selectionUI.style.alignItems = 'center';
        selectionUI.style.padding = '60px 20px';
        selectionUI.style.overflowY = 'auto';
        selectionUI.style.boxSizing = 'border-box';

        selectionUI.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px; flex-shrink: 0;">
                <div style="font-size: 11px; letter-spacing: 6px; color: #00f2ff; text-transform: uppercase; font-weight: 700; margin-bottom: 5px;">GARAGE</div>
                <div style="font-size: 38px; font-weight: 900; color: #fff; letter-spacing: 4px; text-transform: uppercase;">SELECT RIDE</div>
                <div style="height: 2px; width: 60px; background: linear-gradient(90deg, transparent, #00f2ff, transparent); margin: 15px auto;"></div>
            </div>

            <div id="cars-grid" style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 20px;
                width: 100%;
                max-width: 1000px;
                padding-bottom: 60px;
            ">
                ${this.vehiclePool.map((car, index) => {
                    // Get the clean texture data URL from Phaser texture cache
                    const texture = this.textures.get(car.preview);
                    const dataUrl = texture.getSourceImage().toDataURL();
                    
                    return `
                    <div class="car-card" data-key="${car.key}" style="
                        background: linear-gradient(135deg, rgba(20, 20, 30, 0.4) 0%, rgba(10, 10, 20, 0.6) 100%);
                        backdrop-filter: blur(20px);
                        border: 1px solid rgba(255, 255, 255, 0.05);
                        border-left: 3px solid ${car.tint ? '#' + car.tint.toString(16).padStart(6, '0') : '#00f2ff'};
                        border-radius: 20px;
                        padding: 20px;
                        display: flex;
                        align-items: center;
                        gap: 15px;
                        cursor: pointer;
                        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                        position: relative;
                        overflow: hidden;
                    ">
                        <div style="
                            width: 80px;
                            height: 80px;
                            background: radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%);
                            padding: 5px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            border-radius: 50%;
                            flex-shrink: 0;
                            border: 1px solid rgba(255, 255, 255, 0.03);
                            overflow: hidden;
                        ">
                            <img src="${dataUrl}" style="max-width: 100%; max-height: 100%; object-fit: contain; transform: rotate(-15deg); filter: drop-shadow(0 0 10px rgba(0,0,0,0.5));" />
                        </div>
                        <div style="flex-grow: 1;">
                            <div style="font-size: 9px; color: rgba(255, 255, 255, 0.3); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 2px;">MODEL</div>
                            <div style="font-size: 20px; font-weight: 900; color: #fff; letter-spacing: 1px; text-transform: uppercase;">${car.name}</div>
                            <div style="display: flex; gap: 4px; margin-top: 8px;">
                                <div style="width: 20px; height: 3px; background: ${car.tint ? '#' + car.tint.toString(16).padStart(6, '0') : '#00f2ff'}; border-radius: 2px;"></div>
                                <div style="width: 8px; height: 3px; background: rgba(255,255,255,0.1); border-radius: 2px;"></div>
                            </div>
                        </div>
                        <div class="card-glow" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.02), transparent); transform: translateX(-100%); transition: transform 0.6s;"></div>
                    </div>
                `;}).join('')}
            </div>

            <style>
                .car-card:hover {
                    background: linear-gradient(135deg, rgba(30, 30, 45, 0.6) 0%, rgba(20, 20, 35, 0.7) 100%);
                    border-color: rgba(255, 255, 255, 0.15);
                    transform: translateY(-8px) scale(1.02);
                    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
                }
                .car-card:hover .card-glow { transform: translateX(100%); }
                .car-card:active { transform: scale(0.98); }
                
                #cars-grid::-webkit-scrollbar { width: 6px; }
                #cars-grid::-webkit-scrollbar-thumb { background: rgba(0, 242, 255, 0.3); border-radius: 10px; }
                #cars-grid::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); }
            </style>
        `;
        overlay.appendChild(selectionUI);

        document.querySelectorAll('.car-card').forEach(card => {
            card.addEventListener('click', () => {
                const key = card.getAttribute('data-key');
                selectionUI.style.opacity = '0';
                this.cameras.main.fadeOut(500);
                this.time.delayedCall(500, () => {
                    overlay.innerHTML = '';
                    this.selectCar(key);
                });
            });
        });
    }

    selectCar(key) {
        const chosenCar = this.vehiclePool.find(c => c.key === key);
        this.scene.start('Game', {
            playerCarKey: key,
            playerCarTint: chosenCar ? chosenCar.tint : 0xFFFFFF
        });
    }
}
