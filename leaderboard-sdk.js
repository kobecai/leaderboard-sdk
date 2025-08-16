/**
 * WeChat Mini Game Leaderboard SDK
 * 微信小游戏排行榜SDK
 * 
 * Author: Backend Team
 * Version: 1.0.0
 * Description: Provides cloud function integration for leaderboard functionality
 */

/**
 * Leaderboard SDK Class
 * 排行榜SDK类
 */
export default class LeaderboardSDK {
    constructor(options = {}) {
        this.options = {
            // 云开发环境ID（可选，如果不传则使用动态环境）
            envId: options.envId || null,
            // 是否启用调试日志
            debug: options.debug || false,
            // 云函数名称配置
            functionNames: {
                leaderboard: options.functionNames?.leaderboard || 'leaderboard'
            },
            ...options
        };

        this.userInfo = null;
        this.isInitialized = false;
    }

    /**
     * Initialize cloud development
     * 初始化云开发
     */
    async init() {
        try {
            if (this.isInitialized) {
                this.log('SDK already initialized');
                return { success: true };
            }

            if (!wx.cloud) {
                throw new Error('WeChat Cloud SDK not available. Please ensure cloud development is enabled.');
            }

            // 初始化云开发
            wx.cloud.init({
                env: this.options.envId || wx.cloud.DYNAMIC_CURRENT_ENV,
                traceUser: true
            });

            this.isInitialized = true;
            this.log('✅ Leaderboard SDK initialized successfully');

            return { success: true };
        } catch (error) {
            this.log('❌ SDK initialization failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get user information
     * 获取用户信息
     */
    async getUserInfo() {
        if (this.userInfo) {
            return this.userInfo;
        }

        try {
            // 获取用户授权
            const authResult = await this.requestUserAuth();
            if (!authResult.success) {
                // 返回默认用户信息
                this.userInfo = {
                    nickname: 'Guest Player',
                    avatarUrl: '',
                    openid: null
                };
                return this.userInfo;
            }

            // 获取用户信息
            const userInfoResult = await wx.getUserInfo();
            this.userInfo = {
                nickname: userInfoResult.userInfo.nickName,
                avatarUrl: userInfoResult.userInfo.avatarUrl,
                openid: null // 将在云函数中获取
            };

            return this.userInfo;
        } catch (error) {
            this.log('获取用户信息失败:', error);
            // 使用默认用户信息
            this.userInfo = {
                nickname: 'Guest Player',
                avatarUrl: '',
                openid: null
            };
            return this.userInfo;
        }
    }

    /**
     * Request user authorization
     * 请求用户授权
     */
    requestUserAuth() {
        return new Promise((resolve) => {
            wx.getSetting({
                success: (res) => {
                    if (res.authSetting['scope.userInfo']) {
                        resolve({ success: true });
                    } else {
                        wx.authorize({
                            scope: 'scope.userInfo',
                            success: () => resolve({ success: true }),
                            fail: () => resolve({ success: false })
                        });
                    }
                },
                fail: () => resolve({ success: false })
            });
        });
    }

    /**
     * Submit score to leaderboard
     * 提交分数到排行榜
     * 
     * @param {number} score - User's score
     * @param {object} options - Optional parameters
     * @param {string} options.nickname - Custom nickname (optional)
     * @param {string} options.avatarUrl - Custom avatar URL (optional)
     * @returns {Promise<object>} Result object
     */
    async submitScore(score, options = {}) {
        try {
            if (!this.isInitialized) {
                throw new Error('SDK not initialized. Please call init() first.');
            }

            this.log('📊 Submitting score:', { score });

            // 获取用户信息
            const userInfo = await this.getUserInfo();
            const nickname = options.nickname || userInfo.nickname || 'Guest Player';
            const avatarUrl = options.avatarUrl || userInfo.avatarUrl || '';

            // 调用云函数
            const result = await wx.cloud.callFunction({
                name: this.options.functionNames.leaderboard,
                data: {
                    action: 'submitScore',
                    score: score,
                    nickname: nickname,
                    avatarUrl: avatarUrl
                }
            });

            this.log('✅ Score submitted successfully:', result.result);

            // 添加额外信息以便客户端使用
            const response = {
                ...result.result,
                userRecord: {
                    nickname: nickname,
                    highScore: score,
                    avatarUrl: avatarUrl
                }
            };

            return response;

        } catch (error) {
            this.log('❌ Score submission failed:', error);
            return {
                success: false,
                message: 'Score submission failed: ' + error.message,
                error: error.message
            };
        }
    }

    /**
 * Get leaderboard data
 * 获取排行榜数据
 * 
 * @returns {Promise<object>} Leaderboard data (fixed at top 100)
 */
    async getLeaderboard() {
        try {
            if (!this.isInitialized) {
                throw new Error('SDK not initialized. Please call init() first.');
            }

            this.log('📋 Fetching leaderboard data...');

            const result = await wx.cloud.callFunction({
                name: this.options.functionNames.leaderboard,
                data: {
                    action: 'getLeaderboard'
                }
            });

            this.log('✅ Leaderboard data fetched:', {
                success: result.result.success,
                dataCount: result.result.data ? result.result.data.length : 0
            });

            return result.result;

        } catch (error) {
            this.log('❌ Failed to fetch leaderboard:', error);
            return {
                success: false,
                message: 'Failed to fetch leaderboard: ' + error.message,
                error: error.message,
                data: []
            };
        }
    }

    /**
     * Get user ranking
     * 获取用户排名
     * 
     * @returns {Promise<object>} User ranking data
     */
    async getUserRank() {
        try {
            if (!this.isInitialized) {
                throw new Error('SDK not initialized. Please call init() first.');
            }

            this.log('🏆 Fetching user rank...');

            const result = await wx.cloud.callFunction({
                name: this.options.functionNames.leaderboard,
                data: {
                    action: 'getUserRank'
                }
            });

            this.log('✅ User rank fetched:', result.result);
            return result.result;

        } catch (error) {
            this.log('❌ Failed to fetch user rank:', error);
            return {
                success: false,
                message: 'Failed to fetch user rank: ' + error.message,
                error: error.message
            };
        }
    }



    /**
     * Log helper method
     * 日志辅助方法
     */
    log(...args) {
        if (this.options.debug) {
            console.log('[LeaderboardSDK]', ...args);
        }
    }

    /**
     * Get SDK version
     * 获取SDK版本
     */
    getVersion() {
        return '1.0.0';
    }

    /**
     * Get SDK status
     * 获取SDK状态
     */
    getStatus() {
        return {
            version: this.getVersion(),
            initialized: this.isInitialized,
            hasUserInfo: !!this.userInfo,
            options: this.options
        };
    }
}

// 便捷方法：创建单例实例
let globalSDKInstance = null;

/**
 * Create singleton SDK instance
 * 创建单例SDK实例
 */
export function createLeaderboardSDK(options = {}) {
    if (!globalSDKInstance) {
        globalSDKInstance = new LeaderboardSDK(options);
    }
    return globalSDKInstance;
}

/**
 * Get global SDK instance
 * 获取全局SDK实例
 */
export function getLeaderboardSDK() {
    if (!globalSDKInstance) {
        throw new Error('SDK not created. Please call createLeaderboardSDK() first.');
    }
    return globalSDKInstance;
}
