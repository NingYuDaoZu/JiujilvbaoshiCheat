# 究极绿宝石 修改器 (Modern UI)

现代化 Electron UI 原型，基于原始 C++ 控制台修改器重构。

## 快速开始

```bash
cd mod-ui
npm install
npm start
```

## 项目结构

```
mod-ui/
  src/
    main.js          # Electron 主进程
    preload.js       # 预加载脚本 (安全桥接)
    renderer/
      index.html     # UI 页面
      styles.css     # 样式
      renderer.js    # 渲染逻辑
  index.html         # 备用纯 HTML 版本 (可直接浏览器打开)
  styles.css
  app.js
```

## 原始功能

从 `main.cpp` 移植的核心逻辑：
- 附着到 VisualBoyAdvance 模拟器进程
- 修改宝可梦性格值（25 种性格）

## 当前状态

UI 原型阶段，界面已可运行。内存读写功能待接入 Windows API（需 Node native addon 或 child_process 调用外部工具）。

## 开源协议

MIT
