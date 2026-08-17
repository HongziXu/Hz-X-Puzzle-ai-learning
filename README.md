# Puzzle

AI 驱动的交互式编程学习平台 MVP。首期支持 Python，并保留 C/C++/Java 的扩展接口。

## 目录

- `frontend/`：Next.js、React、TypeScript、TailwindCSS、Monaco Editor
- `backend/`：FastAPI、SQLAlchemy、PostgreSQL、可切换 LLM、Docker Python Sandbox
- `design/`：选定的方案 1 视觉参考与设计 QA 证据

## 本地启动

复制 `.env.example` 为 `.env`。无 LLM Key 时会使用确定性的规则引擎，完整流程仍可演示。

```bash
docker compose up --build
```

也可以分别启动：

```bash
cd backend
python -m venv .venv
.venv/bin/pip install -r requirements.txt
CODE_RUNNER=local .venv/bin/uvicorn app.main:app --reload
```

```bash
cd frontend
npm install
npm run dev
```

默认前端端口 3000，后端 OpenAPI 文档位于 8000/docs。

前端默认通过同源的 `/api/v1` 访问后端，再由 Next.js 服务端代理到 `BACKEND_URL`。因此远程开发时只需转发网页端口 3000，不需要把后端端口暴露给浏览器，也不会因为 HTTPS 页面请求 HTTP API 而产生混合内容问题。

`CODE_RUNNER=local` 仅用于可信代码的本地开发。`docker compose` 模式默认通过独立、无网络、限时、限 CPU/内存、只读文件系统的 Python 容器执行用户代码；生产环境不要启用本地执行模式。
