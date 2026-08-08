import { defineConfig } from 'vite'

export default defineConfig({
  // 开发服务器配置
  server: {
    port: 5173,
    open: true, // 自动打开浏览器
  },

  // 构建配置
  build: {
    outDir: 'dist',
    sourcemap: false, // 生产环境不生成 sourcemap
    minify: 'terser', // 使用 terser 压缩
    rollupOptions: {
      output: {
        // 分包策略
        manualChunks: {
          'pet': ['./src/pet/tomato-svg.js', './src/pet/pet-controller.js', './src/pet/expression.js'],
          'actions': ['./src/actions/builtin-actions.js', './src/actions/action-engine.js', './src/actions/action-store.js'],
          'todo': ['./src/todo/todo-store.js', './src/todo/todo-panel.js', './src/todo/reminder.js'],
        }
      }
    }
  },

  // 路径别名
  resolve: {
    alias: {
      '@': '/src',
    }
  }
})
