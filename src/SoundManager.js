/**
 * Sound Manager for 'Head-On Rush'
 * Manages high-fidelity MP3 music, Game Over themes, and procedural engine sounds
 */
class SoundManager {
    constructor() {
        this.ctx = null;
        this.masterVolume = 0.5;
        this.isMuted = false;
        
        // Music State (Phaser Sound instances)
        this.music = null;
        this.gameOverTrack = null;
        
        // Engine State (Web Audio API)
        this.engineOsc = null;
        this.engineGain = null;
        this.engineFilter = null;
        this.lfoGain = null;
    }

    init(scene) {
        // Initialize Web Audio Context for Engine sounds
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);
        }

        // Initialize Phaser Music if scene is provided
        if (scene) {
            if (!this.music) this.music = scene.sound.add('game_music', { loop: true, volume: 0.6 });
            if (!this.gameOverTrack) this.gameOverTrack = scene.sound.add('game_over', { loop: false, volume: 0.8 });
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        
        // Mute Engine
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
        }
        
        // Mute Phaser Music
        if (this.music) this.music.setMute(this.isMuted);
        if (this.gameOverTrack) this.gameOverTrack.setMute(this.isMuted);
        
        return this.isMuted;
    }

    startMusic(scene) {
        this.init(scene);
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        
        if (this.gameOverTrack && this.gameOverTrack.isPlaying) this.gameOverTrack.stop();
        
        if (this.music && !this.music.isPlaying) {
            this.music.play();
        }
    }

    pauseMusic() {
        if (this.music && this.music.isPlaying) {
            this.music.pause();
        }
        this.stopEngine();
    }

    resumeMusic() {
        if (this.music && this.music.isPaused) {
            this.music.resume();
        }
    }

    stopMusic() {
        if (this.music) this.music.stop();
        if (this.gameOverTrack) this.gameOverTrack.stop();
        this.stopEngine();
    }

    playGameOver(scene) {
        this.init(scene);
        this.stopEngine();
        if (this.music) this.music.stop();
        
        if (this.gameOverTrack && !this.gameOverTrack.isPlaying) {
            this.gameOverTrack.play();
        }
    }

    // --- ENGINE SOUND (Procedural) ---
    startEngine() {
        if (!this.ctx) return;
        if (this.engineOsc) return;

        const time = this.ctx.currentTime;
        this.engineOsc = this.ctx.createOscillator();
        this.engineLFO = this.ctx.createOscillator();
        this.engineGain = this.ctx.createGain();
        this.engineFilter = this.ctx.createBiquadFilter();
        this.lfoGain = this.ctx.createGain();

        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.setValueAtTime(30, time);

        this.engineLFO.type = 'sine';
        this.engineLFO.frequency.setValueAtTime(30, time);
        this.lfoGain.gain.setValueAtTime(5, time);

        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.setValueAtTime(200, time);

        this.engineGain.gain.setValueAtTime(0, time);
        this.engineGain.gain.linearRampToValueAtTime(0.08, time + 0.5);

        this.engineLFO.connect(this.lfoGain);
        this.lfoGain.connect(this.engineOsc.frequency);
        
        this.engineOsc.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.masterGain);

        this.engineOsc.start(time);
        this.engineLFO.start(time);
    }

    updateEngine(speedMultiplier) {
        if (!this.engineOsc) return;
        const time = this.ctx.currentTime;
        const baseFreq = 30 + (speedMultiplier * 15);
        const filterFreq = 180 + (speedMultiplier * 100);
        
        this.engineOsc.frequency.setTargetAtTime(baseFreq, time, 0.1);
        this.engineFilter.frequency.setTargetAtTime(filterFreq, time, 0.1);
        this.engineLFO.frequency.setTargetAtTime(30 + speedMultiplier * 10, time, 0.1);
    }

    stopEngine() {
        if (!this.engineOsc) return;
        const time = this.ctx.currentTime;
        this.engineGain.gain.linearRampToValueAtTime(0, time + 0.2);
        
        const osc = this.engineOsc;
        const lfo = this.engineLFO;
        setTimeout(() => {
            try {
                osc.stop();
                lfo.stop();
            } catch(e) {}
        }, 250);

        this.engineOsc = null;
        this.engineLFO = null;
    }

    playCrash() {
        if (!this.ctx) return;
        const time = this.ctx.currentTime;
        
        // Impact sound
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.frequency.setValueAtTime(80, time);
        g.gain.setValueAtTime(0.6, time);
        g.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.5);

        this.stopEngine();
    }
}

export default new SoundManager();
