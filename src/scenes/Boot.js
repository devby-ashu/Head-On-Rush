import Phaser from 'phaser';
import PlatformSDK from '../PlatformSDK';

export default class Boot extends Phaser.Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        // Here you load only essential assets for the preloader (e.g. logo, progress bar background)
        // Since we are using a custom HTML loader, we skip this and jump directly to Preloader
    }

    async create() {
        // Initialize SDKs
        await PlatformSDK.init();
        this.scene.start('Preloader');
    }
}
