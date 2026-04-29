# 道御僵尸 3D - 微信小游戏版本

## 项目结构

```
taoist-zombie-wechat/
├── game.js                 # 游戏入口文件
├── game.json              # 小游戏配置
├── project.config.json    # 项目配置
├── package.json           # 项目信息
├── js/
│   ├── game.js            # 游戏主逻辑
│   └── libs/
│       ├── weapp-adapter.js  # 微信适配层
│       └── three.min.js      # Three.js 库 (需下载)
├── images/                # 图片资源
└── assets/                # 其他资源
```

## 快速开始

### 1. 下载 Three.js

从 https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js 下载 Three.js 库，放到 `js/libs/` 目录下。

### 2. 微信开发者工具

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开微信开发者工具
3. 导入本项目文件夹
4. 在 `project.config.json` 中修改 `appid` 为你的小程序 AppID
5. 编译并预览

### 3. 游戏说明

- **前 4 夜**: 准备阶段，无僵尸进攻，抓紧时间建设
- **第 5 夜起**: 僵尸开始进攻
- **目标**: 抵御 40 夜僵尸进攻

## 操作方式

- **触摸点击**: 选择建筑/放置建筑
- **触摸拖动**: 移动视角
- **暂停按钮**: 暂停/继续游戏

## 建筑类型

### 资源建筑
- 🏛️ 道观 - 产出香火和道法点
- 🏠 民居 - 产出香火
- 💎 灵石矿 - 产出灵石
- 📜 符纸坊 - 产出符纸
- 🔴 朱砂矿 - 产出朱砂
- 🪵 伐木场 - 产出木材
- 🪨 采石场 - 产出石材

### 防御建筑
- 🚧 木栅栏 - 基础防御
- 🧱 石墙 - 坚固防御
- ☯️ 八卦阵 - 范围减速
- 🏹 桃木箭塔 - 远程攻击
- ⚡ 雷法塔 - 范围雷电伤害
- 💣 符咒陷阱 - 触发爆炸

### 道士
- 🧙 符箓道士 - 远程攻击
- ⚡ 雷法道士 - 范围伤害
- 🗡️ 剑修道士 - 近战高攻
- 🧪 丹修道士 - 治疗辅助

## 配置说明

### game.json
```json
{
    "deviceOrientation": "landscape",
    "showStatusBar": false
}
```

### project.config.json
需要修改 `appid` 字段为你的微信小程序 AppID。

## 发布流程

1. 在微信开发者工具中完成开发
2. 点击"上传"按钮上传代码
3. 登录 [微信公众平台](https://mp.weixin.qq.com/)
4. 提交审核
5. 审核通过后发布

## 技术栈

- **渲染引擎**: Three.js r128
- **开发语言**: JavaScript (ES6+)
- **目标平台**: 微信小游戏

## 注意事项

1. 微信小游戏包体限制为 4MB，超过部分需要使用分包
2. 真机调试需要绑定开发者
3. 发布前需要进行性能优化

## License

MIT

## 作者

HePeng
