# 云函数配置文档

## 概述

排行榜SDK依赖后端提供的云函数服务。本文档说明了云函数的接口规范和配置要求。

## 云函数信息

**函数名称**: `leaderboard`  
**运行环境**: Node.js 16  
**超时时间**: 60秒  
**内存**: 256MB

## 接口规范

### 调用方式

```javascript
wx.cloud.callFunction({
  name: 'leaderboard',
  data: {
    action: 'ACTION_NAME',
    // 其他参数...
  }
})
```

### 支持的Actions

#### 1. submitScore - 提交分数

**功能**: 提交玩家分数到排行榜

**请求参数**:
```javascript
{
  action: 'submitScore',
  score: number,        // 玩家分数（必需）
  nickname: string,     // 玩家昵称（必需）
  avatarUrl: string     // 头像URL（可选）
}
```

**返回格式**:
```javascript
{
  success: boolean,           // 是否成功
  message: string,            // 返回消息
  isNewRecord: boolean,       // 是否新纪录
  oldScore: number,           // 旧分数（如果是新纪录）
  newScore: number,           // 新分数（如果是新纪录）
  userRecord: {               // 用户记录
    nickname: string,
    highScore: number,
    avatarUrl: string,
    lastUpdateTime: string
  }
}
```

**示例调用**:
```javascript
const result = await wx.cloud.callFunction({
  name: 'leaderboard',
  data: {
    action: 'submitScore',
    score: 150,
    nickname: 'Player1',
    avatarUrl: 'https://example.com/avatar.jpg'
  }
});
```

#### 2. getLeaderboard - 获取排行榜

**功能**: 获取排行榜数据（固定返回前100条）

**请求参数**:
```javascript
{
  action: 'getLeaderboard'
}
```

**返回格式**:
```javascript
{
  success: boolean,
  data: [
    {
      nickname: string,
      highScore: number,
      avatarUrl: string,
      updateTime: Date,
      createTime: Date,
      openid: string
    }
  ]
  // 失败时返回:
  // message: string,
  // error: object
}
```

**示例调用**:
```javascript
const result = await wx.cloud.callFunction({
  name: 'leaderboard',
  data: {
    action: 'getLeaderboard'
  }
});
```

#### 3. getUserRank - 获取用户排名

**功能**: 获取当前用户的排名信息

**请求参数**:
```javascript
{
  action: 'getUserRank'
}
```

**返回格式**:
```javascript
{
  success: boolean,
  rank: number,         // 用户排名
  userRecord: {         // 用户记录
    nickname: string,
    highScore: number,
    avatarUrl: string,
    updateTime: Date,
    createTime: Date,
    openid: string
  }
  // 失败时返回:
  // message: string
}
```

**示例调用**:
```javascript
const result = await wx.cloud.callFunction({
  name: 'leaderboard',
  data: {
    action: 'getUserRank'
  }
});
```

## 数据库结构

### leaderboard 集合

```javascript
{
  _id: string,              // 微信openid
  nickname: string,         // 玩家昵称
  highScore: number,        // 最高分数
  avatarUrl: string,        // 头像URL
  totalGames: number,       // 总游戏次数
  lastUpdateTime: Date,     // 最后更新时间
  createTime: Date          // 创建时间
}
```

## 错误处理

### 错误代码

| 错误码 | 说明 | 处理建议 |
|--------|------|----------|
| `INVALID_ACTION` | 无效的action参数 | 检查action参数是否正确 |
| `MISSING_PARAMETER` | 缺少必需参数 | 检查请求参数 |
| `INVALID_SCORE` | 无效分数 | 分数必须是正整数 |
| `DATABASE_ERROR` | 数据库操作失败 | 重试或联系后端 |
| `PERMISSION_DENIED` | 权限不足 | 检查用户授权 |
| `NETWORK_ERROR` | 网络错误 | 检查网络连接 |

### 错误响应格式

```javascript
{
  success: false,
  message: string,          // 错误描述
  error: string,            // 错误码
  details?: any             // 详细错误信息（开发环境）
}
```

## 性能优化

### 缓存策略

1. **排行榜缓存**: 前100名数据缓存5分钟
2. **用户排名缓存**: 用户排名数据缓存2分钟
3. **分数提交**: 实时更新，无缓存

### 请求限制

1. **分数提交**: 每用户每分钟最多10次
2. **排行榜查询**: 每用户每分钟最多30次
3. **用户排名查询**: 每用户每分钟最多20次

## 安全机制

### 分数验证

1. **范围检查**: 分数必须在合理范围内（0-999999）
2. **频率限制**: 防止短时间内大量提交
3. **异常检测**: 检测异常高分并标记

### 数据保护

1. **openid隐私**: 不暴露用户openid
2. **昵称过滤**: 过滤敏感词汇
3. **头像验证**: 验证头像URL有效性

## 环境配置

### 开发环境

```json
{
  "envId": "dev-environment-id",
  "functionName": "leaderboard",
  "timeout": 60000,
  "memory": 256
}
```

### 生产环境

```json
{
  "envId": "prod-environment-id", 
  "functionName": "leaderboard",
  "timeout": 30000,
  "memory": 512
}
```

## 监控和日志

### 关键指标

1. **调用量**: 每日云函数调用次数
2. **成功率**: 请求成功率
3. **响应时间**: 平均响应时间
4. **错误率**: 各类错误的发生率

### 日志格式

```javascript
{
  timestamp: string,
  action: string,
  openid: string,
  success: boolean,
  duration: number,
  error?: string
}
```

## 版本更新

### v1.0.0 (当前版本)
- ✅ 基础排行榜功能
- ✅ 分数提交和查询
- ✅ 用户排名查询
- ✅ 基础安全防护

### v1.1.0 (计划中)
- 🔄 支持多个排行榜
- 🔄 时间段排行榜
- 🔄 好友排行榜
- 🔄 更强的反作弊机制

## 故障排查

### 常见问题

#### 1. 云函数调用失败

**症状**: 
```javascript
{
  errCode: -1,
  errMsg: "cloud function execution fail"
}
```

**可能原因**:
- 云函数未部署或部署失败
- 环境ID配置错误
- 网络连接问题

**解决方案**:
1. 检查云函数是否正确部署
2. 验证环境ID配置
3. 检查网络连接状态

#### 2. 权限错误

**症状**:
```javascript
{
  success: false,
  error: "PERMISSION_DENIED"
}
```

**可能原因**:
- 用户未授权
- 云函数权限配置错误

**解决方案**:
1. 确保用户已授权
2. 检查云函数权限设置

#### 3. 数据库操作失败

**症状**:
```javascript
{
  success: false,
  error: "DATABASE_ERROR"
}
```

**可能原因**:
- 数据库连接失败
- 数据格式错误
- 并发冲突

**解决方案**:
1. 检查数据库状态
2. 验证数据格式
3. 实现重试机制

## 联系方式

如果在集成过程中遇到问题，请联系后端开发团队：

**技术支持**: backend-team@company.com  
**文档更新**: 2024-01-XX  
**SDK版本**: v1.0.0
