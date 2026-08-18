# Puzzle — AI 驱动的交互式编程学习平台

[English](README.md) | [简体中文](README.zh-CN.md)

Puzzle 是一个全栈编程学习平台，将能力评估、个性化学习计划、交互式代码练习、知识掌握度追踪、AI 反馈和智能调试整合为完整学习闭环。当前 MVP 聚焦 Python，同时为后续扩展 C、C++ 和 Java 保留清晰的技术接口。

**在线演示：** [puzzle-ai-learning.vercel.app](https://puzzle-ai-learning.vercel.app/)

> 公开地址目前提供可交互的前端产品演示。若要使用 FastAPI 后端、持久化数据库、可切换 LLM 服务和 Docker Python 代码沙箱，请在本地运行完整项目。

![Puzzle 学习主页](design/implementation-dashboard-final.png)

## 产品流程

1. 选择编程语言、学习目标和当前水平。
2. 完成 AI 辅助的能力诊断测试。
3. 查看已掌握知识、薄弱知识和个性化学习计划。
4. 在交互式学习空间中阅读内容并回答问题。
5. 使用内置 Monaco Editor 编写和执行 Python 代码。
6. 获取反馈并更新知识点掌握度。
7. 在 AI Debug 页面分析报错并改进代码。

## 核心功能

- **自适应能力评估**：分析学习者当前水平并定位知识缺口。
- **个性化学习计划**：根据目标、水平和评估结果生成学习路径。
- **知识掌握度追踪**：记录知识点进度和错误次数。
- **交互式学习**：结合教学内容、示例、问题与即时反馈。
- **在线代码练习**：使用 Monaco Editor 和受控 Python 执行环境。
- **AI 智能调试**：解释错误原因、定位问题、提出修改方案和优化建议。
- **可切换 AI 服务**：通过统一后端接口支持 OpenAI、DeepSeek 和 Qwen。
- **规则引擎回退**：没有配置 API Key 时，核心学习流程仍然可以演示。

## 系统架构

~~~mermaid
flowchart LR
    A[Next.js Web 应用] -->|/api/v1| B[FastAPI API]
    B --> C[(PostgreSQL / SQLite)]
    B --> D[LLM 适配层]
    D --> E[OpenAI]
    D --> F[DeepSeek]
    D --> G[Qwen]
    B --> H[Docker Python 沙箱]
~~~

前端通过同源 <code>/api/v1</code> 访问 API，再由 Next.js 将请求代理至 <code>BACKEND_URL</code>。这样浏览器无需直接访问后端端口，也能避免 HTTPS 页面调用 HTTP API 所产生的混合内容问题。

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | Next.js 16、React 19、TypeScript、Tailwind CSS 4、Monaco Editor |
| 后端 | FastAPI、Pydantic、SQLAlchemy |
| 数据库 | PostgreSQL 16；本地开发支持 SQLite 回退 |
| AI | OpenAI、DeepSeek、Qwen、确定性 Mock Provider |
| 代码执行 | 带资源和超时限制的独立 Docker Python Runner |
| 工程工具 | Docker Compose、Pytest、ESLint、TypeScript |

## 项目结构

~~~text
Puzzle/
├── frontend/          # Next.js 应用与交互式学习界面
├── backend/           # FastAPI、学习逻辑、AI 适配器和代码沙箱
├── design/            # 选定视觉方案与设计 QA 记录
├── .env.example       # 安全的环境变量模板
├── docker-compose.yml # 完整本地运行环境
└── design-qa.md       # 视觉实现检查记录
~~~

## 快速开始

### 方式一：使用 Docker 运行完整项目

需要安装 Docker 和 Docker Compose。

~~~bash
git clone https://github.com/HongziXu/Hz-X-Puzzle-ai-learning.git
cd Hz-X-Puzzle-ai-learning
cp .env.example .env
docker compose up --build
~~~

启动后访问：

- Web 应用：<code>http://localhost:3000</code>
- FastAPI 文档：<code>http://localhost:8000/docs</code>

默认使用 <code>LLM_PROVIDER=mock</code>，不需要外部 API Key。

### 方式二：分别运行前后端

后端：

~~~bash
cd backend
python -m venv .venv
.venv/bin/pip install -r requirements.txt
CODE_RUNNER=local .venv/bin/uvicorn app.main:app --reload
~~~

在另一个终端运行前端：

~~~bash
cd frontend
npm install
npm run dev
~~~

<code>CODE_RUNNER=local</code> 仅适合在本地运行可信代码。需要隔离执行时应使用 Docker Runner。

## AI 配置

将 <code>.env.example</code> 复制为 <code>.env</code>，选择服务商，并只填写对应的 Key：

~~~dotenv
LLM_PROVIDER=openai
OPENAI_API_KEY=your_key_here
~~~

可选服务商包括 <code>mock</code>、<code>openai</code>、<code>deepseek</code> 和 <code>qwen</code>。请勿提交真实 API Key 或填写完成的 <code>.env</code> 文件。

## 项目验证

~~~bash
cd backend
.venv/bin/pytest -q

cd ../frontend
npm run lint
npm run typecheck
npm run build
~~~

## 安全说明

Docker 执行模式会在独立 Python 容器中运行学习者代码，并启用无网络、只读文件系统、CPU、内存、进程数和执行时间限制。本地 Runner 仅适用于可信的开发环境，不应在生产环境中启用。

## 当前范围与后续计划

当前 MVP 已覆盖 Python 学习闭环：用户初始化、能力评估、计划生成、学习任务、答案提交、AI 反馈、掌握度更新、在线编程和 Debug。后续计划包括用户认证、更完善的生产数据持久化、更丰富的课程内容、更多编程语言，以及完整后端流程的生产级部署。

## 许可证

本项目暂未指定开源许可证，所有权利由仓库所有者保留。
