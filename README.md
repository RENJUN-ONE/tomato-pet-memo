# 🍅 小番茄助手 — 桌面宠物备忘录

一个可爱的番茄小人桌面宠物，集待办管理、提醒、自定义动作为一体的单页 Web 应用。

![小番茄助手](https://img.shields.io/badge/小番茄助手-v0.1.0-red?style=for-the-badge&logo=tomato)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

## ✨ 功能亮点

### 🐾 桌面宠物
- **可爱卡通风**：圆润大眼睛、粉色腮红、绿色叶子，纯 SVG 绘制
- **自由拖拽**：按住番茄拖到任意位置，记住位置
- **灵活缩放**：右下角手柄或滚轮调整大小（50%-200%）
- **自动眨眼**：每 3-6 秒随机眨眼，生动可爱
- **空闲动作**：每 30 秒随机执行一个小动作

### 📋 待办管理
- 最多同时 5 条待办
- 三级优先级：🔴 紧急 / 🟠 普通 / ⚪ 随便
- **精确到秒的提醒时间**
- 快捷选择：30分钟后、1小时后、明早9点
- 重复提醒：每天、每周、自定义间隔

### 🎬 动作系统
- 5 个内置动作：左右摇摆、上下跳动、旋转一圈、眨眼、点头
- **动作工坊**：可视化编辑自定义动作
- 支持平移、旋转、缩放等动画类型
- 实时预览效果
- 导入/导出动作配置（JSON）

### 🔔 智能提醒
- 页面内气泡提示，不依赖浏览器权限
- 提醒时番茄放大 + 指定动作 + 文字气泡
- 完成任务播放庆祝动画
- 长期未完成进入"枯萎"状态

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0

### 安装

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/tomato-pet-memo.git
cd tomato-pet-memo

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 构建

```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 📖 使用指南

### 基本操作

| 操作 | 说明 |
|------|------|
| 点击番茄 | 打开/关闭待办面板 |
| 拖拽番茄 | 移动位置 |
| 右下角绿色手柄 | 调整大小 |
| 滚轮 | 缩放大小 |
| `Ctrl+Shift+T` | 快捷打开待办面板 |
| `Ctrl+,` | 打开设置面板 |
| `Esc` | 关闭面板 |

### 添加待办

1. 点击番茄打开面板
2. 输入待办内容
3. 选择优先级（紧急/普通/随便）
4. 设置提醒时间（可选）
5. 选择重复方式（可选）
6. 点击"添加待办"

### 自定义动作

1. 打开设置面板（⚙ 按钮或 `Ctrl+,`）
2. 切换到"动作工坊"标签
3. 点击"+ 创建新动作"
4. 设置动画类型、参数、时长
5. 点击"预览"查看效果
6. 保存后即可使用

## 🛠️ 技术栈

- **构建工具**：Vite 5
- **语言**：原生 JavaScript (ES Modules)
- **样式**：CSS3 + CSS Variables
- **动画**：CSS Keyframes + Web Animations API
- **存储**：localStorage
- **图形**：内联 SVG

## 📁 项目结构

```
tomato-pet-memo/
├── index.html                  # 主页面
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg             # 番茄图标
└── src/
    ├── main.js                 # 入口文件
    ├── style/
    │   ├── global.css          # 全局样式
    │   ├── pet.css             # 番茄样式
    │   ├── todo-panel.css      # 待办面板样式
    │   └── action-editor.css   # 设置面板样式
    ├── pet/
    │   ├── tomato-svg.js       # SVG 渲染
    │   ├── pet-controller.js   # 拖拽/缩放
    │   └── expression.js       # 表情控制
    ├── actions/
    │   ├── builtin-actions.js  # 内置动作
    │   ├── action-engine.js    # 动画引擎
    │   └── action-store.js     # 动作存储
    ├── todo/
    │   ├── todo-store.js       # 待办数据
    │   ├── todo-panel.js       # 面板 UI
    │   └── reminder.js         # 提醒调度
    └── editor/
        └── action-editor.js    # 设置面板
```

## 📝 开发计划

- [ ] 音效支持
- [ ] 多种宠物皮肤
- [ ] 番茄钟专注模式
- [ ] 数据云同步
- [ ] Electron 桌面版
- [ ] 移动端适配优化

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'feat: add amazing feature'`
4. 推送分支：`git push origin feature/amazing-feature`
5. 提交 Pull Request

## 📄 许可证

本项目基于 [MIT License](LICENSE) 开源。

## 🙏 致谢

- 感谢所有贡献者
- 灵感来源：桌面宠物、番茄工作法

---

**Made with 🍅 by Tomato Pet Team**
