import Phaser from 'phaser';

export default class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    preload() {
        this.load.setPath('assets');

        // Main Menu & UI
        this.load.image('menu_bg', 'menu_bg.png');
        this.load.audio('game_music', 'game_music.mp3');
        this.load.audio('game_over', 'game_over.mp3');

        // Realistic Game Assets
        this.load.image('player', 'player_sports.png');
        this.load.image('traffic_thar', 'traffic_thar.png');
        this.load.image('traffic_bmw', 'traffic_bmw.png');
        this.load.image('traffic_lambo', 'traffic_lambo.png');
        this.load.image('traffic_mercedes', 'traffic_mercedes.png');
        this.load.image('traffic_audi', 'traffic_audi.png');
        this.load.image('traffic_porsche', 'traffic_porsche.png');
        this.load.image('traffic_ferrari', 'traffic_ferrari.png');
        this.load.image('traffic_tesla', 'traffic_tesla.png');
        this.load.image('traffic_truck_real', 'traffic_truck_real.png');

        // Selection 3D Previews
        this.load.image('select_bmw_m4_3d', 'select_bmw_m4_3d.png');
        this.load.image('select_thar_3d', 'select_thar_3d.png');
        this.load.image('select_bmw_m3_3d', 'select_bmw_m3_3d.png');
        this.load.image('select_lambo_3d', 'select_lambo_3d.png');
        this.load.image('select_mercedes_3d', 'select_mercedes_3d.png');
        this.load.image('select_audi_3d', 'select_audi_3d.png');
        this.load.image('select_porsche_3d', 'select_porsche_3d.png');
        this.load.image('select_ferrari_3d', 'select_ferrari_3d.png');
        this.load.image('select_tesla_3d', 'select_tesla_3d.png');
        this.load.image('select_truck_3d', 'select_truck_3d.png');

        // Progress Bar (Simple Graphics)
        let width = this.cameras.main.width;
        let height = this.cameras.main.height;

        this.load.on('progress', (value) => {
            // console.log(value);
        });

        this.load.on('complete', () => {
            // Mapping for orientation normalization (Corrected based on visual feedback)
            const assetOrientation = {
                'player': 'N', 'traffic_thar': 'S', 'traffic_bmw': 'N', 'traffic_lambo': 'S',
                'traffic_mercedes': 'N', 'traffic_audi': 'L', 'traffic_porsche': 'N',
                'traffic_ferrari': 'N', 'traffic_tesla': 'L', 'traffic_truck_real': 'L',
                'select_bmw_m4_3d': 'N', 'select_thar_3d': 'N', 'select_bmw_m3_3d': 'N',
                'select_lambo_3d': 'N', 'select_mercedes_3d': 'N', 'select_audi_3d': 'N',
                'select_porsche_3d': 'N', 'select_ferrari_3d': 'N', 'select_tesla_3d': 'N', 'select_truck_3d': 'N'
            };

            const vehicleKeys = Object.keys(assetOrientation);
            vehicleKeys.forEach(key => {
                this.removeBg(key, assetOrientation[key]);
            });

            // Notify SDK
            import('../PlatformSDK').then(SDK => {
                SDK.default.gameLoadingFinished();
            });

            // Remove the HTML loader
            const loader = document.getElementById('loading-screen');
            if (loader) {
                loader.style.opacity = '0';
                setTimeout(() => loader.remove(), 500);
            }
        });
    }

    removeBg(key, originalOrientation) {
        let texture = this.textures.get(key);
        let source = texture.getSourceImage();

        // Determine if we need to swap dimensions for horizontal assets
        const isHorizontal = originalOrientation === 'L';
        const canvasW = isHorizontal ? source.height : source.width;
        const canvasH = isHorizontal ? source.width : source.width * (source.height / source.width); // Fallback to maintain aspect ratio

        // Use a temporary canvas to process
        let tempCanvas = document.createElement('canvas');
        tempCanvas.width = source.width;
        tempCanvas.height = source.height;
        let tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(source, 0, 0);

        let imageData = tempCtx.getImageData(0, 0, source.width, source.height);
        let data = imageData.data;

        // Magenta Removal
        for (let i = 0; i < data.length; i += 4) {
            let r = data[i], g = data[i + 1], b = data[i + 2];
            const isMagenta = (r > 120 && b > 120 && g < 150);
            if (isMagenta) data[i + 3] = 0;
        }
        tempCtx.putImageData(imageData, 0, 0);

        // Now create the final normalized texture canvas (Facing North)
        // Adjust final dimensions based on rotation
        let finalW = source.width;
        let finalH = source.height;
        if (isHorizontal) { finalW = source.height; finalH = source.width; }

        let finalCanvas = this.textures.createCanvas(key + '_final', finalW, finalH);
        let ctx = finalCanvas.getContext('2d');

        ctx.save();
        ctx.translate(finalW / 2, finalH / 2);

        // Rotate to face North ('N')
        if (originalOrientation === 'S') ctx.rotate(Math.PI); // Flip South to North
        else if (originalOrientation === 'L') ctx.rotate(Math.PI / 2); // Rotate Left to North

        ctx.drawImage(tempCanvas, -source.width / 2, -source.height / 2);
        ctx.restore();

        texture.destroy();
        this.textures.addImage(key, finalCanvas.canvas);
    }

    create() {
        this.scene.start('MainMenu');
    }
}
