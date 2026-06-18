# 究极绿宝石 修改器 (Modern UI)

现代化 Electron UI，基于原始 C++ 控制台修改器重构。

## 快速开始

```bash
cd mod-ui
npm install
npm start
```

## 功能

- 连接到 VisualBoyAdvance 模拟器进程
- 读取当前宝可森性格
- 修改为任意 25 种性格之一
- 深色现代化 UI，渐变色卡片风格

## 项目结构

```
mod-ui/
  src/
    main.js          # Electron 主进程 + IPC handlers
    preload.js       # 安全桥接 (contextIsolation)
    helper.ps1       # PowerShell Windows API 调用
    renderer/
      index.html     # UI 页面
      styles.css     # 样式
      renderer.js    # 渲染逻辑
  package.json
```

## 技术栈

- Electron (UI 框架)
- PowerShell + Add-Type (Windows API 调用)
- 无需编译器，开箱即用

## 原理

1. Electron 主进程通过 IPC 接收渲染进程的操作请求
2. 主进程调用 PowerShell 脚本 (helper.ps1)
3. PowerShell 通过 Add-Type 调用 Windows API:
   - FindWindow → 查找模拟器窗口
   - OpenProcess → 打开进程句柄
   - ReadProcessMemory → 读取性格值
   - WriteProcessMemory → 写入新性格值

## 注意事项

- 需要以管理员权限运行才能访问其他进程内存
- 当前支持 VisualBoyAdvance 模拟器
- 基址地址 0x005A8F50 和偏移 0x244EC 来自原始修改器源码

## 开源协议

MIT
