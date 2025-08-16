# 排行榜 SDK 快速启动指南

## 📦 文件清单

请确保你收到以下文件：

```
sdk/
├── leaderboard-sdk.js          # 排行榜SDK核心文件
├── README.md                   # 详细使用文档
├── CLOUD_FUNCTIONS.md          # 云函数接口文档
├── QUICK_START.md              # 快速启动指南（本文件）
└── examples/
    ├── quick-start.js          # 快速开始示例
    └── game-integration.js     # 游戏集成示例
```

## ⚡ 5分钟快速集成

### 第一步：复制SDK文件

将 `leaderboard-sdk.js` 复制到你的项目中，例如：
```
your-game/
├── js/
│   ├── game.js
│   └── sdk/
│       └── leaderboard-sdk.js  # 复制到这里
```

### 第二步：导入并初始化

在你的游戏入口文件中添加：

```javascript
// 导入SDK
import LeaderboardSDK, { createLeaderboardSDK } from './sdk/leaderboard-sdk.js';

// 创建实例（推荐使用单例模式）
const leaderboard = createLeaderboardSDK({
  debug: true  // 开发阶段建议开启
});

// 初始化
leaderboard.init().then(result => {
  if (result.success) {
    console.log('✅ 排行榜初始化成功');
  } else {
    console.log('❌ 排行榜初始化失败:', result.error);
  }
});
```

### 第三步：游戏结束时提交分数

```javascript
// 游戏结束处理函数
async function gameOver(finalScore) {
  try {
    const result = await leaderboard.submitScore(finalScore);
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

### 第四步：显示排行榜

```javascript
// 显示排行榜
async function showLeaderboard() {
  try {
    const result = await leaderboard.getLeaderboard();
    if (result.success) {
      console.log('排行榜数据:', result.data);
      // 只显示前10名
      const top10 = result.data.slice(0, 10);
      // 在这里更新你的UI显示排行榜
    }
  } catch (error) {
    console.error('获取排行榜失败:', error);
  }
}
```

## 🎮 完整游戏示例

```javascript
import { createLeaderboardSDK } from './sdk/leaderboard-sdk.js';

class Game {
  constructor() {
    this.score = 0;
    this.leaderboard = createLeaderboardSDK({ debug: true });
    this.init();
  }

  async init() {
    // 初始化排行榜
    const result = await this.leaderboard.init();
    if (result.success) {
      console.log('游戏准备就绪！');
    } else {
      console.error('排行榜初始化失败:', result.error);
    }
  }

  // 游戏开始
  startGame() {
    this.score = 0;
    console.log('游戏开始！');
    // 你的游戏逻辑...
  }

  // 增加分数
  addScore(points) {
    this.score += points;
    console.log(`当前分数: ${this.score}`);
  }

  // 游戏结束
  async gameOver() {
    console.log(`游戏结束！最终分数: ${this.score}`);
    
    // 提交分数
    if (this.score > 0) {
      const result = await this.leaderboard.submitScore(this.score);
      if (result.success && result.isNewRecord) {
        console.log('🎉 恭喜创造新纪录！');
      }
    }
    
    // 显示排行榜
    this.showLeaderboard();
  }

  // 显示排行榜
  async showLeaderboard() {
    const result = await this.leaderboard.getLeaderboard();
    if (result.success) {
      console.log('=== 排行榜 ===');
      // 只显示前5名
      result.data.slice(0, 5).forEach((player, index) => {
        console.log(`${index + 1}. ${player.nickname}: ${player.highScore}`);
      });
    }
  }
}

// 启动游戏
const game = new Game();
```

## 🔧 环境配置

### 云开发设置

1. **开通云开发**
   - 在微信开发者工具中打开你的小游戏项目
   - 点击"云开发"按钮开通服务

2. **环境ID配置**（可选）
   ```javascript
   const leaderboard = createLeaderboardSDK({
     envId: 'your-env-id', // 不传则使用动态环境
     debug: true
   });
   ```

### 项目配置

确保你的 `project.config.json` 包含云开发配置：

```json
{
  "setting": {
    "urlCheck": false
  },
  "cloudfunctionRoot": "cloud/functions/",
  "cloudbaseRoot": "cloud/database/"
}
```

## ✅ 测试验证

### 1. 在微信开发者工具中测试

1. 在开发者工具中运行你的小游戏
2. 打开调试控制台
3. 测试以下功能：
   - SDK初始化
   - 分数提交
   - 排行榜获取
   - 用户排名查询

### 2. 真机测试

1. 预览你的小游戏
2. 在手机上测试完整流程
3. 验证数据是否正确存储

## 📋 API 速查表

### 基本方法

```javascript
// 初始化
await leaderboard.init()

// 提交分数
await leaderboard.submitScore(score, options?)

// 获取排行榜（最多100条）
await leaderboard.getLeaderboard()

// 获取用户排名
await leaderboard.getUserRank()
```

### 返回数据格式

```javascript
// 提交分数返回
{
  success: true,
  message: "分数提交成功",
  isNewRecord: true,
  oldScore: 80,
  newScore: 120
}

// 排行榜返回
{
  success: true,
  data: [
    {
      nickname: "Player1",
      highScore: 150,
      avatarUrl: "...",
      lastUpdateTime: "2024-01-01T12:00:00Z"
    }
  ]
}

// 用户排名返回
{
  success: true,
  rank: 5,
  userRecord: {
    nickname: "PlayerName",
    highScore: 120,
    avatarUrl: "..."
  }
}
```

## 🚨 常见问题

### 1. 初始化失败

**问题**: SDK初始化返回 false
**解决**: 检查云开发是否正确开通和配置

### 2. 分数提交失败

**问题**: 提交分数时返回失败
**解决**: 
- 检查网络连接
- 确认用户已授权
- 验证分数是否为正整数

### 3. 获取排行榜失败

**问题**: 无法获取排行榜数据
**解决**:
- 检查云函数是否正确部署
- 确认环境ID配置正确

### 4. 在开发者工具中无法调用

**问题**: 在微信开发者工具中提示云函数错误
**解决**:
- 确保已开通云开发
- 检查云函数部署状态
- 确认project.config.json配置正确

## 📞 技术支持

如果遇到问题，请按以下步骤处理：

### 1. 自检清单

- [ ] 云开发是否已开通
- [ ] SDK是否正确导入
- [ ] 是否调用了init()方法
- [ ] 网络连接是否正常
- [ ] 控制台是否有错误信息

### 2. 收集信息

请准备以下信息：
- 错误信息截图
- 控制台日志
- 代码片段
- 设备信息（型号、系统版本、微信版本）

### 3. 联系后端团队

发送邮件至：`backend-team@company.com`

邮件标题：`[排行榜SDK] 问题描述`

## 🔄 版本更新

### 当前版本：v1.0.0

**功能特性**:
- ✅ 分数提交和验证
- ✅ 排行榜查询（支持限制数量）
- ✅ 用户排名查询
- ✅ 新纪录检测
- ✅ 错误处理和重试机制
- ✅ 调试模式支持

**已知限制**:
- 单个排行榜（暂不支持多排行榜）
- 分数范围：0-999999
- 昵称长度：最多20字符

### 更新计划

**v1.1.0**（预计发布时间：待定）:
- 🔄 多排行榜支持
- 🔄 时间段排行榜
- 🔄 好友排行榜
- 🔄 更强的防作弊机制

## 📚 更多资源

- [详细文档](README.md) - 完整的API文档和使用说明
- [云函数文档](CLOUD_FUNCTIONS.md) - 后端接口规范
- [示例代码](examples/) - 更多集成示例
- [测试页面](test.html) - 在线测试工具

---

**最后更新**: 2024-01-XX  
**SDK版本**: v1.0.0  
**文档版本**: v1.0.0
