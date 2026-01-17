# Excel Manager - 智能 Excel 管理与分析工具

Excel Manager 是一个基于 Vue 3 和 AI 技术的现代化 Excel 数据管理应用。它允许用户在浏览器中直接导入 Excel 文件，利用本地数据库（SQLite）进行高性能存储，并通过 AI 辅助（自然语言转 SQL）实现智能数据查询与分析。

## ✨ 核心功能

- **📊 Excel 数据导入**：支持拖拽上传或选择 Excel 文件，自动解析表头与数据结构。
- **💾 本地数据库引擎**：内置 `sql.js` (WebAssembly SQLite)，所有数据存储在本地浏览器中，保障数据隐私安全。
- **🤖 AI 智能查询**：
  - 集成 OpenAI 兼容接口（支持 ChatGPT, DeepSeek 等）。
  - 支持自然语言对话查询数据（例如："帮我查一下上个月销售额最高的产品"）。
  - 自动将自然语言转换为 SQL 语句并在本地执行。
- **⚙️ 自定义配置**：支持自定义配置 AI 模型 API 地址、Key 和模型名称。
- **💻 现代化 UI**：基于 Element Plus 构建的响应式界面，支持暗黑模式与全屏操作。

## 🛠️ 技术栈

- **前端框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **UI 组件库**: Element Plus
- **状态管理**: Pinia
- **样式预处理**: Sass
- **核心依赖**:
  - `xlsx`: Excel 文件解析与生成
  - `sql.js`: 浏览器端 SQLite 数据库
  - `axios`: 网络请求

## 📦 环境要求

- Node.js >= 20.19.0 (推荐)

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd excleManager
```

### 2. 安装依赖

```bash
npm install
```

### 3. 本地开发运行

```bash
npm run dev
```

### 4. 构建生产版本

```bash
npm run build
```

## 📖 使用说明

1.  **导入数据**：进入 "导入数据" 页面，上传你的 Excel 文件。系统会自动分析表结构并导入到本地数据库。
2.  **配置 AI**：进入 "设置" 页面，填入你的 LLM API 配置（如 OpenAI/DeepSeek 的 API Key 和 Base URL）。
3.  **智能对话**：进入 "智能对话" 页面，像与人聊天一样提问关于数据的问题，AI 会自动帮你查询数据库并返回结果。

## 🤝 贡献规范

欢迎提交 Pull Request 或 Issue 改进本项目。

## 📄 许可证

MIT License
