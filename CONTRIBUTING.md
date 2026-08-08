# 贡献指南

感谢你对小番茄助手项目的关注！我们欢迎任何形式的贡献。

## 如何贡献

### 报告 Bug

1. 确保 Bug 尚未在 [Issues](https://github.com/YOUR_USERNAME/tomato-pet-memo/issues) 中报告
2. 创建一个新的 Issue，包含：
   - 清晰的标题和描述
   - 复现步骤
   - 预期行为和实际行为
   - 截图（如适用）
   - 环境信息（浏览器版本、操作系统等）

### 功能建议

1. 在 Issues 中创建功能请求
2. 描述你希望添加的功能
3. 说明使用场景和动机
4. 如果可能，提供设计草图或示例

### 提交代码

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature-name`
3. 编写代码并确保符合代码规范
4. 添加或更新测试（如适用）
5. 提交更改：`git commit -m 'feat: add your feature'`
6. 推送到你的 Fork：`git push origin feature/your-feature-name`
7. 创建 Pull Request

## 开发规范

### 代码风格

- 使用 2 空格缩进
- 使用单引号字符串
- 使用 ES6+ 语法
- 函数和变量使用 camelCase
- 常量使用 UPPER_SNAKE_CASE
- 文件名使用 kebab-case

### 提交信息规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

类型（type）：
- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档更新
- `style`: 代码格式调整（不影响逻辑）
- `refactor`: 重构
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建/工具链更新

示例：
```
feat(todo): add priority filter
fix(pet): prevent click after drag
docs(readme): update installation guide
```

### 分支命名

- `feature/description` - 新功能
- `fix/description` - Bug 修复
- `docs/description` - 文档更新
- `refactor/description` - 重构

## 项目结构

```
src/
├── main.js              # 入口文件
├── style/               # 样式文件
├── pet/                 # 宠物相关模块
├── actions/             # 动作系统
├── todo/                # 待办系统
└── editor/              # 编辑器
```

## 开发环境

### 推荐工具

- VS Code
- ESLint 扩展
- Prettier 扩展

### 调试技巧

1. 打开浏览器开发者工具
2. 在 Console 中查看日志
3. 使用 `localStorage` 查看存储数据：
   ```javascript
   // 查看待办
   JSON.parse(localStorage.getItem('tomato-todos'))
   
   // 查看宠物状态
   JSON.parse(localStorage.getItem('tomato-pet-state'))
   
   // 查看自定义动作
   JSON.parse(localStorage.getItem('tomato-custom-actions'))
   ```

## Pull Request 流程

1. 确保代码通过所有检查
2. 更新文档（如需要）
3. 填写 PR 模板
4. 等待代码审查
5. 根据反馈修改代码
6. 合并到主分支

## 行为准则

- 尊重所有参与者
- 接受建设性批评
- 专注于对社区最有利的事情
- 对他人表示同理心

## 问题？

如有任何问题，请在 Issues 中提问或联系维护者。

感谢你的贡献！🍅
