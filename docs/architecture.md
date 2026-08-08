# 项目架构

本文档描述小番茄助手的技术架构和设计决策。

## 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                        index.html                           │
├─────────────────────────────────────────────────────────────┤
│                        main.js (入口)                        │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   pet/       │   actions/   │   todo/      │   editor/      │
│   番茄模块    │   动作系统    │   待办系统    │   编辑器       │
├──────────────┼──────────────┼──────────────┼────────────────┤
│ tomato-svg   │ builtin-     │ todo-store   │ action-        │
│ pet-         │ actions      │ todo-panel   │ editor         │
│ controller   │ action-      │ reminder     │                │
│ expression   │ engine       │              │                │
│              │ action-      │              │                │
│              │ store        │              │                │
├──────────────┴──────────────┴──────────────┴────────────────┤
│                    style/ (CSS 样式)                         │
├─────────────────────────────────────────────────────────────┤
│                   localStorage (持久化)                      │
└─────────────────────────────────────────────────────────────┘
```

## 模块职责

### pet/ - 番茄宠物模块

| 文件 | 职责 |
|------|------|
| `tomato-svg.js` | 生成番茄 SVG DOM，包含身体、叶子、眼睛、腮红、嘴巴 |
| `pet-controller.js` | 处理拖拽、缩放、位置持久化 |
| `expression.js` | 控制微表情（眨眼、开心、悲伤等） |

### actions/ - 动作系统

| 文件 | 职责 |
|------|------|
| `builtin-actions.js` | 定义 5 个内置动作的关键帧和参数 |
| `action-engine.js` | 使用 Web Animations API 执行动作 |
| `action-store.js` | 自定义动作的 CRUD 和 localStorage 存储 |

### todo/ - 待办系统

| 文件 | 职责 |
|------|------|
| `todo-store.js` | 待办数据层（增删改查、优先级、提醒） |
| `todo-panel.js` | 待办面板 UI（便签纸风格、拖拽、吸附） |
| `reminder.js` | 提醒调度器（每秒检查到期提醒） |

### editor/ - 编辑器

| 文件 | 职责 |
|------|------|
| `action-editor.js` | 设置面板、动作工坊、数据管理 |

## 数据流

### 待办管理

```
用户输入 → todo-panel.js → todo-store.js → localStorage
                ↓
            reminder.js (每秒检查)
                ↓
            main.js (触发动画)
                ↓
            pet-controller.js + expression.js
```

### 动作系统

```
用户编辑 → action-editor.js → action-store.js → localStorage
                                    ↓
                            action-engine.js (执行动画)
                                    ↓
                            Web Animations API
```

### 拖拽/缩放

```
用户操作 → pet-controller.js → localStorage
              ↓
         更新 DOM 位置/大小
              ↓
         同步面板位置（如吸附）
```

## 状态管理

所有状态都存储在 localStorage 中：

| 键名 | 类型 | 说明 |
|------|------|------|
| `tomato-todos` | Array | 待办列表 |
| `tomato-pet-state` | Object | 宠物位置和缩放 |
| `tomato-custom-actions` | Array | 自定义动作列表 |
| `tomato-settings` | Object | 用户设置 |

## 动画系统

### CSS Keyframes

用于循环动画（如摇摆、跳动）：

```css
@keyframes sway {
  0%, 100% { transform: rotate(-10deg); }
  50% { transform: rotate(10deg); }
}
```

### Web Animations API

用于动态触发动画（如点击、提醒）：

```javascript
element.animate([
  { transform: 'rotate(0deg)', offset: 0 },
  { transform: 'rotate(360deg)', offset: 1 }
], {
  duration: 800,
  iterations: 1,
  easing: 'ease-in-out'
});
```

### 动作定义格式

```javascript
{
  id: 'sway',
  name: '左右摇摆',
  type: 'builtin',
  keyframes: [
    { transform: 'rotate(-10deg)', offset: 0 },
    { transform: 'rotate(10deg)', offset: 0.5 },
    { transform: 'rotate(-10deg)', offset: 1 }
  ],
  options: { duration: 600, iterations: 2, easing: 'ease-in-out' },
  triggers: ['idle', 'click']
}
```

## 事件系统

### 点击番茄

```
click → 检查是否拖拽 → 检查动画状态 → togglePanel()
```

### 提醒触发

```
setInterval(1s) → getDueReminders() → 回调 main.js
                                      ↓
                              showReminderBubble()
                              playAction(reminderPulse)
```

### 空闲动作

```
setTimeout(30s) → 检查面板状态 → playRandomAction('idle')
                                      ↓
                              scheduleNextIdle()
```

## 性能考虑

1. **懒加载**：动画仅在需要时执行
2. **事件委托**：待办列表使用事件委托减少监听器
3. **requestAnimationFrame**：复杂动画使用 rAF 优化
4. **节流**：拖拽事件使用 pointer events 原生支持

## 浏览器兼容性

- Chrome 80+
- Firefox 80+
- Safari 14+
- Edge 80+

主要依赖：
- Web Animations API
- Pointer Events
- CSS Custom Properties
- ES Modules
