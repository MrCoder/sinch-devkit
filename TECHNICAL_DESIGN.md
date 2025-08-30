### **2. 技术设计文档 (Technical Design Document - TDD)**

#### **2.1. 系统架构**
本工具采用C/S（客户端/服务器）架构，但在用户的本地环境中运行。
*   **客户端 (Client)**: 即CLI工具本身。负责解析用户命令、与后台模拟器通信、生成AI指令。
*   **服务器 (Server)**: 即后台运行的Sinch模拟器。一个轻量级的HTTP服务器，负责模拟Sinch API和发送Webhook。

```
+-----------------------+      +--------------------------------+      +----------------------+
|      Developer        |----->|         Sinch DevKit CLI       |----->|  Developer's App     |
+-----------------------+      +--------------------------------+      +----------+-----------+
                               | (start, stop, status, ai-gen)  |                 ^
                               +--------------+-----------------+                 | (SDK Integration)
                                              | (HTTP API Call)                  |
                                              v                                  |
+--------------------------------------------------------------------------------+--+
|                               Sinch Simulator (Backend)                        |  |
|                                                                                |  |
|  +------------------------+      +---------------------+      +---------------+  |
|  |  Mock API Endpoint     |<-----|    Sinch SDK Call   |      | Webhook Sender|  |
|  |  (/v1/messages)        |      +---------------------+      | (auto/delay/..|  |
|  +------------------------+                                   +-------+-------+  |
|  |  Data Store            |                                           |          |
|  |  (Messages, Webhooks)  |                                           | (HTTP POST)
|  +------------------------+                                           |          |
|                                                                       v          |
|                                                           [ Developer's Webhook Endpoint ]
|                                                              (/sinch-webhook)    |
+----------------------------------------------------------------------------------+
```

#### **2.2. 技术选型 (Technology Stack)**
*   **语言/运行时**: **Bun / TypeScript**。
    *   **理由**: Bun 提供一个高性能的 JavaScript/TypeScript 运行时，并集成了包管理器、打包器和测试工具，极大简化了项目配置和开发流程。
*   **CLI框架**: **@clack/prompts**。
    *   **理由**: 用于构建现代、美观、交互性强的命令行界面，提供比传统参数解析更好的用户体验。
*   **HTTP服务器框架**: **Bun 内置 HTTP 服务器**。
    *   **理由**: Bun 原生提供，性能极高，无需引入 Express 或 Fastify 等外部依赖，使应用更轻量。
*   **数据持久化**: **bun:sqlite**。
    *   **理由**: Bun 内置了对 SQLite 的高性能支持，无需外部库即可轻松实现本地数据存储，完美契合项目需求。

#### **2.3. 核心组件设计**

**2.3.1. CLI (`cli.ts`)**
*   使用 `@clack/prompts` 的 `intro`, `group`, `select`, `outro` 等函数构建交互式命令流。
*   `start` 命令: 使用 `Bun.spawn` 以分离模式启动后台服务器进程，并将PID存入一个 `.pid` 文件。
*   `stop` 命令: 读取 `.pid` 文件，终止对应的进程。
*   `status`, `list` 等命令: 通过向模拟器服务器的内部管理API（如 `http://localhost:PORT/status`）发送HTTP请求来获取数据并格式化输出。
*   `ai-gen-webhook` 命令:
    1.  执行环境检测逻辑（检查 `process.env`）。
    2.  如果检测到AI环境，则读取预定义的模板，填入项目特有的信息（如技术栈猜测），然后将生成的指令打印到标准输出。
    3.  如果未检测到，则可以提供一个引导，告诉用户如何将这些指令与他们选择的AI工具一起使用。

**2.3.2. 模拟器服务器 (`server.ts`)**
*   **Bun HTTP Server**:
    *   使用 `Bun.serve()` 创建服务器。
    *   在 `fetch` 处理函数中，通过 `request.url` 和 `request.method` 实现路由，处理 `POST /v1/messages` 请求。
    *   处理函数接收请求，验证（可选），生成 `messageId` (e.g., `crypto.randomUUID()`)，将消息存入 `bun:sqlite` 数据库，然后根据配置决定如何处理Webhook。
    *   注册内部管理API路由，如 `GET /internal/status`, `GET /internal/messages` 等，供CLI调用。
*   **数据库模块 (`database.ts`)**:
    *   使用 `import { Database } from "bun:sqlite"` 封装所有SQLite操作。
    *   定义表结构：`messages` (id, to, content, callback_url, timestamp), `webhooks` (id, message_id, status, response_code, timestamp)。
*   **Webhook调度器 (`webhook_scheduler.ts`)**:
    *   `scheduleWebhook(message)`:
        *   如果模式是 `auto`，立即调用 `sendWebhook(message)`。
        *   如果模式是 `delayed`，使用 `setTimeout` 延迟调用 `sendWebhook(message)`。
    *   `sendWebhook(message)`:
        *   构造符合Sinch规范的请求体。
        *   使用 `fetch()` 向 `message.callback_url` 发送POST请求。
        *   记录发送结果到数据库。

#### **2.4. 部署与分发**
*   使用 `bun build ./src/index.ts --compile --outfile sinch-devkit` 将应用打包成单个可执行文件。
*   发布到npm，允许开发者通过 `bun install -g sinch-devkit` 进行全局安装。
