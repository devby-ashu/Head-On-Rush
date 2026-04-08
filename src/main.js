import Phaser from 'phaser';
import Boot from './scenes/Boot';
import Preloader from './scenes/Preloader';
import MainMenu from './scenes/MainMenu';
import Game from './scenes/Game';
import GameOver from './scenes/GameOver';
import CarSelection from './scenes/CarSelection';

const config = {
    type: Phaser.AUTO,
    title: 'Head-On Rush',
    version: '1.0.0',
    parent: 'game-container',
    width: 720,
    height: 1280,
    backgroundColor: 'transparent',
    transparent: true,
    pixelArt: false,
    scale: {
        mode: Phaser.Scale.FIT
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    dom: {
        createContainer: true
    },
    scene: [Boot, Preloader, MainMenu, CarSelection, Game, GameOver]
};

window.addEventListener('load', () => {
    const game = new Phaser.Game(config);
});
