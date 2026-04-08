export default class PlatformSDK {
    static init() {
        return new Promise((resolve) => {
            // Check for Poki
            if (window.PokiSDK) {
                window.PokiSDK.init().then(() => {
                    console.log("Poki SDK initialized");
                    resolve("poki");
                }).catch(() => {
                    console.log("Poki SDK initialized (with adblock)");
                    resolve("poki");
                });
            } else if (window.CrazyGames && window.CrazyGames.SDK) {
                console.log("CrazyGames SDK detected");
                resolve("crazygames");
            } else {
                console.log("No platform SDK detected, running in local mode");
                resolve("local");
            }
        });
    }

    static gameLoadingFinished() {
        if (window.PokiSDK) {
            window.PokiSDK.gameLoadingFinished();
        }
        if (window.CrazyGames && window.CrazyGames.SDK) {
            window.CrazyGames.SDK.game.loadingFinished();
        }
    }

    static gameplayStart() {
        if (window.PokiSDK) {
            window.PokiSDK.gameplayStart();
        }
        if (window.CrazyGames && window.CrazyGames.SDK) {
            window.CrazyGames.SDK.game.gameplayStart();
        }
    }

    static gameplayStop() {
        if (window.PokiSDK) {
            window.PokiSDK.gameplayStop();
        }
        if (window.CrazyGames && window.CrazyGames.SDK) {
            window.CrazyGames.SDK.game.gameplayStop();
        }
    }

    /**
     * Request a mid-game ad (commercial break)
     * @param {Object} callbacks 
     */
    static requestAd(callbacks = {}) {
        const { onStart, onFinish, onError } = callbacks;

        if (window.PokiSDK) {
            if (onStart) onStart();
            window.PokiSDK.commercialBreak().then(() => {
                if (onFinish) onFinish();
            });
        } else if (window.CrazyGames && window.CrazyGames.SDK) {
            window.CrazyGames.SDK.ad.requestAd('midgame', {
                adStarted: () => { if (onStart) onStart(); },
                adFinished: () => { if (onFinish) onFinish(); },
                adError: (error) => { 
                    console.error("CrazyGames Ad Error:", error);
                    if (onError) onError(error);
                    if (onFinish) onFinish(); // Continue game even on error
                }
            });
        } else {
            console.log("Local mode: Skipping ad");
            if (onStart) onStart();
            setTimeout(() => {
                if (onFinish) onFinish();
            }, 500);
        }
    }

    /**
     * Request a rewarded ad
     * @param {Object} callbacks 
     */
    static requestRewardedAd(callbacks = {}) {
        const { onStart, onReward, onFinish, onError } = callbacks;

        if (window.PokiSDK) {
            if (onStart) onStart();
            window.PokiSDK.rewardedBreak().then((success) => {
                if (success) {
                    if (onReward) onReward();
                }
                if (onFinish) onFinish();
            });
        } else if (window.CrazyGames && window.CrazyGames.SDK) {
            window.CrazyGames.SDK.ad.requestAd('rewarded', {
                adStarted: () => { if (onStart) onStart(); },
                adFinished: () => { 
                    if (onReward) onReward();
                    if (onFinish) onFinish(); 
                },
                adError: (error) => { 
                    console.error("CrazyGames Rewarded Ad Error:", error);
                    if (onError) onError(error);
                    if (onFinish) onFinish();
                }
            });
        } else {
            console.log("Local mode: Simulating rewarded ad");
            if (onStart) onStart();
            setTimeout(() => {
                const success = confirm("Local Mode: Did you watch the ad? (Simulating Reward)");
                if (success && onReward) onReward();
                if (onFinish) onFinish();
            }, 500);
        }
    }
}
