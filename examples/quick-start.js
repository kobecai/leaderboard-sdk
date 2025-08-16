/**
 * Quick Start Example
 * 快速开始示例
 * 
 * 这个示例演示了如何快速集成排行榜功能
 */

import { createLeaderboardSDK } from '../leaderboard-sdk.js';

// 创建排行榜SDK实例
const leaderboard = createLeaderboardSDK({
    debug: true, // 开发阶段建议开启
    envId: 'your-cloud-env-id' // 替换为你的云开发环境ID（可选）
});

/**
 * 初始化排行榜
 */
async function initLeaderboard() {
    console.log('正在初始化排行榜...');

    const result = await leaderboard.init();
    if (result.success) {
        console.log('✅ 排行榜初始化成功！');
        return true;
    } else {
        console.error('❌ 排行榜初始化失败:', result.error);
        return false;
    }
}

/**
 * 提交分数示例
 */
async function submitPlayerScore(score) {
    try {
        console.log(`正在提交分数: ${score}`);

        const result = await leaderboard.submitScore(score);

        if (result.success) {
            console.log('✅ 分数提交成功！');

            if (result.isNewRecord) {
                console.log('🎉 恭喜！这是你的新纪录！');
                console.log(`旧纪录: ${result.oldScore} → 新纪录: ${result.newScore}`);
            } else {
                console.log(`当前分数: ${score}, 最高纪录: ${result.userRecord?.highScore || 'N/A'}`);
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
 * 获取并显示排行榜
 */
async function showTopPlayers(limit = 10) {
    try {
        console.log(`正在获取排行榜...`);

        const result = await leaderboard.getLeaderboard();

        if (result.success && result.data.length > 0) {
            console.log('🏆 排行榜:');
            console.log('排名 | 玩家名称 | 最高分数');
            console.log('---|---|---');

            // 只显示指定数量的记录
            const displayData = result.data.slice(0, limit);
            displayData.forEach((player, index) => {
                const rank = index + 1;
                const medal = rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : `${rank}`;
                console.log(`${medal} | ${player.nickname} | ${player.highScore}`);
            });

            return displayData;
        } else {
            console.log('📝 排行榜暂无数据');
            return [];
        }
    } catch (error) {
        console.error('❌ 获取排行榜时发生错误:', error);
        return [];
    }
}

/**
 * 获取用户排名
 */
async function showUserRanking() {
    try {
        console.log('正在获取你的排名...');

        const result = await leaderboard.getUserRank();

        if (result.success) {
            console.log('👤 你的排名信息:');
            console.log(`排名: ${result.rank}`);
            console.log(`最高分: ${result.userRecord?.highScore || 0}`);
            console.log(`昵称: ${result.userRecord?.nickname || 'Anonymous'}`);

            return result;
        } else {
            console.log('⚠️ 暂无排名信息（可能还没有提交过分数）');
            return null;
        }
    } catch (error) {
        console.error('❌ 获取排名时发生错误:', error);
        return null;
    }
}

/**
 * 完整的游戏流程示例
 */
async function gameFlowExample() {
    console.log('🎮 开始游戏流程示例...\n');

    // 1. 初始化
    const initialized = await initLeaderboard();
    if (!initialized) {
        console.error('初始化失败，无法继续');
        return;
    }

    console.log('\n--- 游戏开始前 ---');

    // 2. 显示当前用户排名
    await showUserRanking();

    // 3. 显示排行榜
    await showTopPlayers(5);

    console.log('\n--- 模拟游戏进行 ---');
    console.log('游戏进行中...');

    // 模拟游戏结束，获得分数
    const gameScore = Math.floor(Math.random() * 1000) + 1;
    console.log(`游戏结束！获得分数: ${gameScore}`);

    console.log('\n--- 游戏结束后 ---');

    // 4. 提交分数
    const submitResult = await submitPlayerScore(gameScore);

    if (submitResult) {
        // 5. 显示更新后的排名
        console.log('\n--- 更新后的数据 ---');
        await showUserRanking();
        await showTopPlayers(5);
    }

    console.log('\n🎮 游戏流程示例完成！');
}

/**
 * 并行操作示例
 */
async function parallelOperationsExample() {
    console.log('🔄 并行操作示例...\n');

    // 使用Promise.all并行获取多个数据
    const [leaderboardResult, userRankResult] = await Promise.all([
        leaderboard.getLeaderboard(),
        leaderboard.getUserRank()
    ]);

    console.log('📊 并行获取结果:');

    if (leaderboardResult.success) {
        console.log(`✅ 排行榜数据: ${leaderboardResult.data.length} 条记录`);
    }

    if (userRankResult.success) {
        console.log(`✅ 用户排名: 第 ${userRankResult.rank} 名`);
    }
}

// 导出示例函数供外部调用
export {
    initLeaderboard,
    submitPlayerScore,
    showTopPlayers,
    showUserRanking,
    gameFlowExample,
    parallelOperationsExample
};

// 如果直接运行此文件，执行完整示例
if (typeof window !== 'undefined') {
    // 浏览器环境
    window.leaderboardExample = {
        gameFlow: gameFlowExample,
        parallelOps: parallelOperationsExample,
        submitScore: submitPlayerScore,
        showTop: showTopPlayers,
        showRank: showUserRanking
    };

    console.log('💡 你可以在控制台中调用以下方法:');
    console.log('- window.leaderboardExample.gameFlow() // 完整游戏流程');
    console.log('- window.leaderboardExample.submitScore(100) // 提交分数');
    console.log('- window.leaderboardExample.showTop() // 显示排行榜');
    console.log('- window.leaderboardExample.showRank() // 显示排名');
    console.log('- window.leaderboardExample.parallelOps() // 并行操作示例');
}
