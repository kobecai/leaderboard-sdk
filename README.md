# 排行榜 SDK 使用文档

## 简介

这是一个用于微信小游戏的排行榜SDK，提供完整的排行榜功能，包括分数提交、排行榜获取、用户排名查询等。

## 文件说明

- `leaderboard-sdk.js` - 排行榜SDK核心文件
- `examples/` - 示例代码
- `README.md` - 使用文档（本文件）
- `QUICK_START.md` - 快速启动指南
- `CLOUD_FUNCTIONS.md` - 云函数接口规范

## 快速开始

### 1. 环境准备

确保你的微信小游戏项目已启用云开发功能：

1. 在微信开发者工具中打开你的小游戏项目
2. 点击工具栏中的 "云开发" 按钮
3. 开通云开发服务
4. 记下你的环境ID（或使用动态环境）

### 2. 集成SDK

```javascript
// 导入SDK
import LeaderboardSDK, { createLeaderboardSDK } from './sdk/leaderboard-sdk.js';

// 方式一：创建单例实例（推荐）
const leaderboard = createLeaderboardSDK({
  envId: 'your-env-id', // 可选，不传则使用动态环境
  debug: true // 开发阶段建议开启调试
});

// 方式二：直接创建实例
const leaderboard = new LeaderboardSDK({
  envId: 'your-env-id',
  debug: true
});

// 初始化
await leaderboard.init();
```

### 3. 基本使用

#### 提交分数

```javascript
// 游戏结束时提交分数
async function gameOver(score) {
  try {
    const result = await leaderboard.submitScore(score);
    if (result.success) {
      console.log('分数提交成功！');
      if (result.isNewRecord) {
        console.log('🎉 新纪录！');
      }
    }
  } catch (error) {
    console.error('分数提交失败:', error);
  }
}
```

#### 获取排行榜

```javascript
// 获取排行榜数据
async function showLeaderboard() {
  try {
    const result = await leaderboard.getLeaderboard(); // 获取排行榜（最多100条）
    if (result.success) {
      // 只显示前10名
      result.data.slice(0, 10).forEach((player, index) => {
        console.log(`${index + 1}. ${player.nickname}: ${player.highScore}`);
      });
    }
  } catch (error) {
    console.error('获取排行榜失败:', error);
  }
}
```

#### 获取用户排名

```javascript
// 获取当前用户排名
async function showUserRank() {
  try {
    const result = await leaderboard.getUserRank();
    if (result.success) {
      console.log(`你的排名: ${result.rank}`);
      console.log(`最高分: ${result.userRecord.highScore}`);
    }
  } catch (error) {
    console.error('获取用户排名失败:', error);
  }
}
```

## API 参考

### LeaderboardSDK

#### 构造函数

```javascript
new LeaderboardSDK(options)
```

**参数:**
- `options.envId` (string, 可选) - 云开发环境ID
- `options.debug` (boolean, 可选) - 是否开启调试日志，默认false
- `options.functionNames.leaderboard` (string, 可选) - 云函数名称，默认'leaderboard'

#### 方法

##### init()

初始化SDK

```javascript
const result = await leaderboard.init();
```

**返回:** `Promise<{success: boolean, error?: string}>` - 初始化结果

##### submitScore(score, options)

提交玩家分数

```javascript
const result = await leaderboard.submitScore(100, {
  nickname: 'PlayerName', // 可选
  avatarUrl: 'https://...' // 可选
});
```

**参数:**
- `score` (number) - 玩家分数
- `options` (object, 可选) - 可选参数
  - `nickname` (string) - 自定义昵称
  - `avatarUrl` (string) - 自定义头像URL

**返回:** 
```javascript
{
  success: boolean,
  message: string,
  isNewRecord?: boolean,
  oldScore?: number,
  newScore?: number,
  userRecord?: object
}
```

##### getLeaderboard()

获取排行榜数据

```javascript
const result = await leaderboard.getLeaderboard();
```

**参数:** 无

**返回:**
```javascript
{
  success: boolean,
  data: [
    {
      nickname: string,
      highScore: number,
      avatarUrl: string,
      updateTime: string,
      createTime: string,
      openid: string
    }
  ]
  // 失败时返回:
  // message: string,
  // error: object
}
```

##### getUserRank()

获取用户排名

```javascript
const result = await leaderboard.getUserRank();
```

**返回:**
```javascript
{
  success: boolean,
  rank: number,      // 用户排名
  userRecord: {      // 用户记录
    nickname: string,
    highScore: number,
    avatarUrl: string,
    updateTime: string,
    createTime: string,
    openid: string
  }
  // 失败时返回:
  // message: string
}
```

## 完整示例

### 游戏集成示例

```javascript
// game.js
import LeaderboardSDK, { createLeaderboardSDK } from './sdk/leaderboard-sdk.js';

class Game {
  constructor() {
    this.score = 0;
    this.leaderboard = createLeaderboardSDK({
      debug: true
    });
    this.init();
  }

  async init() {
    // 初始化排行榜
    const result = await this.leaderboard.init();
    if (!result.success) {
      console.error('排行榜初始化失败:', result.error);
      return;
    }
    
    // 开始游戏
    this.startGame();
  }

  startGame() {
    console.log('游戏开始！');
    // 游戏逻辑...
  }

  // 游戏结束处理
  async gameOver() {
    console.log(`游戏结束！得分: ${this.score}`);
    
    // 提交分数
    if (this.score > 0) {
      const result = await this.leaderboard.submitScore(this.score);
      if (result.success) {
        console.log('分数提交成功！');
        
        // 显示排行榜
        this.showLeaderboard();
      }
    }
  }

  // 显示排行榜
  async showLeaderboard() {
    const [leaderboardResult, userRankResult] = await Promise.all([
      this.leaderboard.getLeaderboard(),
      this.leaderboard.getUserRank()
    ]);

    if (leaderboardResult.success) {
      console.log('=== 排行榜 ===');
      // 只显示前10名
      leaderboardResult.data.slice(0, 10).forEach((player, index) => {
        console.log(`${index + 1}. ${player.nickname}: ${player.highScore}`);
      });
    }

    if (userRankResult.success) {
      console.log(`你的排名: ${userRankResult.rank}`);
    }
  }

  // 增加分数
  addScore(points) {
    this.score += points;
    console.log(`当前分数: ${this.score}`);
  }
}

// 启动游戏
const game = new Game();
```

### 并行操作示例

```javascript
// parallel-operations.js
import { createLeaderboardSDK } from './sdk/leaderboard-sdk.js';

class LeaderboardManager {
  constructor() {
    this.sdk = createLeaderboardSDK({ debug: true });
    this.init();
  }

  async init() {
    const result = await this.sdk.init();
    if (!result.success) {
      console.error('SDK初始化失败:', result.error);
      return;
    }
    
    console.log('排行榜管理器初始化成功！');
  }

  // 并行操作示例
  async performParallelOperations() {
    try {
      console.log('开始并行操作...');
      
      // 使用Promise.all并行执行多个操作
      const [leaderboardResult, userRankResult] = await Promise.all([
        this.sdk.getLeaderboard(),
        this.sdk.getUserRank()
      ]);
      
      console.log('排行榜获取:', leaderboardResult.success ? '成功' : '失败');
      console.log('用户排名获取:', userRankResult.success ? '成功' : '失败');

      return { leaderboardResult, userRankResult };
    } catch (error) {
      console.error('并行操作失败:', error);
    }
  }

  // 详细统计示例
  async showDetailedStats() {
    try {
      // 获取排行榜和用户排名信息
      const [topPlayers, userRank] = await Promise.all([
        this.sdk.getLeaderboard(),
        this.sdk.getUserRank()
      ]);

      console.log('=== 详细统计 ===');
      
      if (topPlayers.success) {
        console.log('排行榜数据:', topPlayers.data.length, '条记录');
        console.log('前5名:');
        topPlayers.data.slice(0, 5).forEach((player, index) => {
          console.log(`${index + 1}. ${player.nickname}: ${player.highScore}`);
        });
      }
      
      if (userRank.success) {
        console.log('你的排名:', userRank.rank);
        console.log('你的记录:', userRank.userRecord);
      } else {
        console.log('你还没有排名记录，快去游戏吧！');
      }

    } catch (error) {
      console.error('获取详细统计失败:', error);
    }
  }
}

// 初始化管理器
const leaderboardManager = new LeaderboardManager();
```

## 错误处理

### 常见错误

1. **初始化失败**
   ```javascript
   // 检查云开发是否开启
   if (!wx.cloud) {
     console.error('云开发未启用');
   }
   ```

2. **网络错误**
   ```javascript
   try {
     const result = await leaderboard.submitScore(score);
   } catch (error) {
     if (error.message.includes('network')) {
       console.log('网络连接失败，请稍后重试');
     }
   }
   ```

3. **权限错误**
   ```javascript
   const result = await leaderboard.submitScore(score);
   if (!result.success && result.error.includes('permission')) {
     console.log('没有权限，请检查云函数配置');
   }
   ```

## 调试建议

1. **开启调试模式**
   ```javascript
   const leaderboard = new LeaderboardClient({ debug: true });
   ```

2. **检查网络连接**
   ```javascript
   wx.getNetworkType({
     success: (res) => {
       console.log('网络类型:', res.networkType);
     }
   });
   ```

3. **查看云函数日志**
   - 在微信开发者工具中打开云开发控制台
   - 查看云函数调用日志

## 云函数部署

确保后端提供的云函数已正确部署：

1. 云函数名称: `leaderboard`
2. 支持的actions:
   - `submitScore` - 提交分数
   - `getLeaderboard` - 获取排行榜
   - `getUserRank` - 获取用户排名

## 注意事项

1. **环境ID配置**: 确保使用正确的云开发环境ID
2. **用户授权**: 首次使用需要用户授权获取用户信息
3. **网络环境**: 确保设备可以正常访问微信云服务
4. **分数验证**: 建议在客户端进行基本的分数合法性检查

## 技术支持

如果在集成过程中遇到问题，请联系后端开发团队，并提供：

1. 错误信息
2. 调试日志
3. 云函数调用记录
4. 设备和网络环境信息

## 更新日志

### v1.0.0
- 初始版本发布
- 支持基本的排行榜功能
- 提供简化版和完整版SDK
