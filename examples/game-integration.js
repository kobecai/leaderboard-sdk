/**
 * Game Integration Example
 * 游戏集成示例
 * 
 * 这个示例展示了如何在实际游戏中集成排行榜功能
 */

import { createLeaderboardSDK } from '../leaderboard-sdk.js';

/**
 * 游戏主类
 */
class MyGame {
    constructor(options = {}) {
        // 游戏状态
        this.score = 0;
        this.isGameRunning = false;
        this.level = 1;

        // 排行榜SDK
        this.leaderboard = createLeaderboardSDK({
            debug: options.debug || false,
            envId: options.envId
        });

        // 游戏配置
        this.config = {
            maxLevel: 10,
            pointsPerLevel: 100,
            ...options
        };

        // 初始化游戏
        this.init();
    }

    /**
     * 游戏初始化
     */
    async init() {
        console.log('🎮 初始化游戏...');

        try {
            // 初始化排行榜
            const result = await this.leaderboard.init();
            if (!result.success) {
                console.warn('⚠️ 排行榜初始化失败，游戏将在离线模式下运行:', result.error);
            }

            // 显示游戏开始前的排行榜
            await this.showPreGameInfo();

            console.log('✅ 游戏初始化完成！');

        } catch (error) {
            console.error('❌ 游戏初始化失败:', error);
        }
    }

    /**
     * 显示游戏开始前的信息
     */
    async showPreGameInfo() {
        console.log('\n=== 游戏开始前信息 ===');

        try {
            // 获取用户当前排名
            const userRank = await this.leaderboard.getUserRank();
            if (userRank.success) {
                console.log(`👤 你当前排名: 第 ${userRank.rank} 名`);
                console.log(`🏆 你的最高分: ${userRank.userRecord?.highScore || 0}`);
            } else {
                console.log('👤 首次游戏，暂无排名记录');
            }

            // 显示排行榜前5名
            const topPlayers = await this.leaderboard.getLeaderboard();
            if (topPlayers.success && topPlayers.data.length > 0) {
                console.log('\n🏆 当前排行榜 TOP 5:');
                topPlayers.data.slice(0, 5).forEach((player, index) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    const rank = medals[index] || `${index + 1}.`;
                    console.log(`${rank} ${player.nickname}: ${player.highScore}分`);
                });
            }

        } catch (error) {
            console.warn('获取排行榜信息失败:', error);
        }

        console.log('========================\n');
    }

    /**
     * 开始游戏
     */
    startGame() {
        if (this.isGameRunning) {
            console.log('⚠️ 游戏已在进行中');
            return;
        }

        console.log('🚀 游戏开始！');
        this.isGameRunning = true;
        this.score = 0;
        this.level = 1;

        // 开始游戏循环
        this.gameLoop();
    }

    /**
     * 游戏主循环（模拟）
     */
    gameLoop() {
        if (!this.isGameRunning) return;

        // 模拟游戏进行
        console.log(`🎯 第 ${this.level} 关开始`);

        // 模拟关卡完成
        setTimeout(() => {
            if (this.isGameRunning) {
                this.completeLevel();
            }
        }, 2000); // 2秒后完成一关
    }

    /**
     * 完成关卡
     */
    completeLevel() {
        const levelScore = this.config.pointsPerLevel * this.level;
        this.addScore(levelScore);

        console.log(`✅ 第 ${this.level} 关完成！获得 ${levelScore} 分`);

        this.level++;

        // 检查游戏是否结束
        if (this.level > this.config.maxLevel || Math.random() < 0.3) {
            // 30%概率游戏结束，或者达到最大关卡
            this.endGame();
        } else {
            // 继续下一关
            this.gameLoop();
        }
    }

    /**
     * 增加分数
     */
    addScore(points) {
        this.score += points;
        console.log(`📊 当前分数: ${this.score}`);

        // 触发分数更新事件
        this.onScoreUpdate(this.score);
    }

    /**
     * 分数更新回调（可以在这里更新UI）
     */
    onScoreUpdate(newScore) {
        // 这里可以更新游戏UI显示分数
        // 例如：document.getElementById('score').textContent = newScore;
    }

    /**
     * 游戏结束
     */
    async endGame() {
        console.log(`\n🏁 游戏结束！最终分数: ${this.score}`);
        this.isGameRunning = false;

        // 提交分数到排行榜
        await this.submitFinalScore();

        // 显示游戏结束后的信息
        await this.showPostGameInfo();
    }

    /**
     * 提交最终分数
     */
    async submitFinalScore() {
        if (this.score <= 0) {
            console.log('分数为0，不提交排行榜');
            return;
        }

        try {
            console.log('📤 正在提交分数到排行榜...');

            const result = await this.leaderboard.submitScore(this.score);

            if (result.success) {
                console.log('✅ 分数提交成功！');

                if (result.isNewRecord) {
                    console.log('🎉🎉🎉 恭喜！这是你的新纪录！🎉🎉🎉');
                    console.log(`📈 从 ${result.oldScore} 分提升到 ${result.newScore} 分`);

                    // 触发新纪录事件
                    this.onNewRecord(result.oldScore, result.newScore);
                } else {
                    console.log(`💡 当前分数: ${this.score}，你的最高纪录: ${result.userRecord?.highScore || 'N/A'}`);
                }

                return result;
            } else {
                console.error('❌ 分数提交失败:', result.message);
                return null;
            }

        } catch (error) {
            console.error('❌ 提交分数时发生错误:', error);
            return null;
        }
    }

    /**
     * 新纪录回调
     */
    onNewRecord(oldScore, newScore) {
        // 这里可以播放庆祝动画、音效等
        console.log('🎊 触发新纪录庆祝效果！');
    }

    /**
     * 显示游戏结束后的信息
     */
    async showPostGameInfo() {
        console.log('\n=== 游戏结束信息 ===');

        try {
            // 获取更新后的用户排名
            const userRank = await this.leaderboard.getUserRank();
            if (userRank.success) {
                console.log(`🏆 你的最新排名: 第 ${userRank.rank} 名`);
                console.log(`📊 你的最高分: ${userRank.userRecord?.highScore || 0}`);
            }

            // 显示最新排行榜
            const topPlayers = await this.leaderboard.getLeaderboard();
            if (topPlayers.success && topPlayers.data.length > 0) {
                console.log('\n🏆 最新排行榜 TOP 10:');
                topPlayers.data.slice(0, 10).forEach((player, index) => {
                    const rank = index + 1;
                    const isCurrentUser = player.nickname === userRank.userRecord?.nickname;
                    const marker = isCurrentUser ? '👈 你' : '';
                    console.log(`${rank}. ${player.nickname}: ${player.highScore}分 ${marker}`);
                });
            }

        } catch (error) {
            console.warn('获取游戏结束信息失败:', error);
        }

        console.log('====================\n');

        // 询问是否重新开始
        this.promptRestart();
    }

    /**
     * 重新开始游戏
     */
    restartGame() {
        console.log('🔄 重新开始游戏...\n');
        this.startGame();
    }

    /**
     * 提示重新开始
     */
    promptRestart() {
        console.log('💡 想要重新开始游戏吗？');
        console.log('调用 game.restartGame() 来重新开始');

        // 在实际游戏中，这里应该显示重新开始按钮
        // 例如：showRestartButton();
    }

    /**
     * 暂停游戏
     */
    pauseGame() {
        if (this.isGameRunning) {
            this.isGameRunning = false;
            console.log('⏸️ 游戏已暂停');
        }
    }

    /**
     * 恢复游戏
     */
    resumeGame() {
        if (!this.isGameRunning && this.score >= 0) {
            this.isGameRunning = true;
            console.log('▶️ 游戏已恢复');
            this.gameLoop();
        }
    }

    /**
     * 获取游戏状态
     */
    getGameStatus() {
        return {
            score: this.score,
            level: this.level,
            isRunning: this.isGameRunning,
            maxLevel: this.config.maxLevel
        };
    }

    /**
     * 强制结束游戏
     */
    forceEndGame() {
        if (this.isGameRunning) {
            console.log('⏹️ 强制结束游戏');
            this.endGame();
        }
    }
}

/**
 * 游戏管理器
 */
class GameManager {
    constructor() {
        this.currentGame = null;
    }

    /**
     * 创建新游戏
     */
    createGame(options = {}) {
        this.currentGame = new MyGame(options);
        return this.currentGame;
    }

    /**
     * 开始游戏
     */
    startGame() {
        if (this.currentGame) {
            this.currentGame.startGame();
        } else {
            console.error('请先创建游戏实例');
        }
    }

    /**
     * 获取当前游戏
     */
    getCurrentGame() {
        return this.currentGame;
    }
}

// 导出
export { MyGame, GameManager };

// 如果在浏览器环境中，创建全局实例
if (typeof window !== 'undefined') {
    const gameManager = new GameManager();

    // 创建演示游戏
    const game = gameManager.createGame({
        debug: true,
        maxLevel: 5
    });

    // 添加到全局对象
    window.gameExample = {
        game: game,
        manager: gameManager,
        start: () => game.startGame(),
        restart: () => game.restartGame(),
        pause: () => game.pauseGame(),
        resume: () => game.resumeGame(),
        status: () => game.getGameStatus(),
        forceEnd: () => game.forceEndGame()
    };

    console.log('🎮 游戏示例已加载！');
    console.log('💡 你可以在控制台中调用以下方法:');
    console.log('- window.gameExample.start() // 开始游戏');
    console.log('- window.gameExample.pause() // 暂停游戏');
    console.log('- window.gameExample.resume() // 恢复游戏');
    console.log('- window.gameExample.restart() // 重新开始');
    console.log('- window.gameExample.status() // 查看状态');
    console.log('- window.gameExample.forceEnd() // 强制结束');
}
