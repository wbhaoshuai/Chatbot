# 🤖 Dify ChatBot - AI 智能助手

基于 [Dify API](https://dify.ai) 构建的智能聊天机器人 Web 应用，支持流式对话、会话管理、历史记录等功能。

## 功能特性

- ✅ **流式响应**：基于 SSE 实时逐字显示 AI 回复
- ✅ **会话管理**：conversation_id 自动管理，localStorage 持久化
- ✅ **对话历史**：侧边栏查看和切换历史会话
- ✅ **停止生成**：可随时中断 AI 回复
- ✅ **复制消息**：一键复制 AI 回复内容
- ✅ **清空聊天**：保留会话但清空当前消息
- ✅ **新建对话**：开启全新对话
- ✅ **响应式设计**：适配桌面端和移动端

## 快速开始

### 方式一：直接打开（推荐，无需安装任何环境）

1. 下载项目后，直接用浏览器打开 `chatbot.html`
2. 开始对话！

### 方式二：React 开发模式

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问 http://localhost:5173
```

### 方式三：Python HTTP 服务器

```bash
cd dify-chatbot
python -m http.server 8080
# 访问 http://localhost:8080/chatbot.html
```

## API 配置

项目默认使用以下 Dify API 配置：

| 配置项 | 说明 |
|--------|------|
| Base URL | `https://api.dify.ai/v1` |
| 接口 | `POST /chat-messages`（流式 / 阻塞模式） |
| 会话管理 | `GET /conversations` / `GET /messages` |

> 如需更换为自己的 API Key，请修改 `chatbot.html` 或 `src/services/difyApi.js` 中的 `API_KEY` 变量。

## 项目结构

```
dify-chatbot/
├── chatbot.html              # 纯 HTML 单文件版本（开箱即用）
├── index.html                # React 应用入口
├── package.json              # 项目依赖
├── vite.config.js            # Vite 构建配置
├── src/
│   ├── main.jsx              # React 入口
│   ├── App.jsx               # 主应用组件
│   ├── App.css               # 全局样式
│   ├── index.css             # 基础重置样式
│   ├── components/
│   │   ├── ChatPanel.jsx     # 聊天主面板（消息列表 + 输入框 + 流式显示）
│   │   └── ConversationList.jsx  # 会话历史侧边栏
│   └── services/
│       └── difyApi.js        # Dify API 服务层（SSE 流式 + 会话管理）
├── verify-api.cjs            # API 连接验证脚本
└── README.md
```

## 技术栈

- **前端框架**：React 18 / 原生 JavaScript
- **构建工具**：Vite 5
- **API 通信**：Fetch API + SSE（Server-Sent Events）
- **样式**：纯 CSS（渐变、动画、响应式）

## 许可证

MIT
