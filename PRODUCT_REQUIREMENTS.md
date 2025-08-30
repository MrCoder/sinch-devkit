### **1. 产品需求文档 (Product Requirements Document - PRD)**

#### **1.1. 项目愿景 (Vision)**
为使用 Sinch SDK 的开发者提供一个功能强大、易于使用的本地模拟与调试工具，通过模拟Sinch核心功能（消息发送、状态报告、Webhook回调）和提供AI辅助编程，显著降低集成门槛，提升开发与测试效率。

#### **1.2. 目标用户 (Target Audience)**
*   **后端开发者**：需要在其应用程序中集成Sinch消息发送功能。
*   **测试/QA工程师**：需要验证Sinch集成的正确性与健壮性。
*   **技术支持/解决方案工程师**：需要快速复现客户遇到的集成问题。

#### **1.3. 核心功能 (Core Features)**

**1.3.1. 命令行工具 (CLI)**
*   **启动/停止服务**: `sinch-devkit start` 和 `sinch-devkit stop`。启动后，后台会运行一个本地服务器作为模拟器。
*   **状态查询**: `sinch-devkit status`，显示模拟器运行状态、监听端口、已接收消息数等。
*   **数据查看**:
    *   `sinch-devkit messages list`: 查看已发送消息的列表和摘要。
    *   `sinch-devkit webhooks list`: 查看已触发或待处理的Webhook事件。
*   **手动交互**:
    *   `sinch-devkit webhooks trigger [message_id]`: 手动触发一个指定消息的Webhook回调。

**1.3.2. Sinch API 模拟器 (Simulator)**
*   **模拟消息发送接口**:
    *   提供一个与Sinch真实API（例如 `/v1/messages`）签名一致的本地RESTful API端点。
    *   能接收来自Sinch SDK的HTTP请求，并进行基本的请求验证（如API Key/Secret，虽然可以是任意值）。
    *   成功接收后，记录消息详情（收件人、内容、格式等）并返回一个模拟的 `messageId`。
*   **消息统计与存储**:
    *   在内存或本地轻量级数据库中存储所有通过模拟器发送的消息记录。
    *   提供基础统计功能，如总发送量、成功/失败数量等。

**1.3.3. Webhook 回调模拟 (Webhook Simulation)**
*   **可配置的回调模式**: 开发者可以通过配置文件或CLI参数设置回调行为：
    *   `auto`: 接收到消息后，立即向开发者应用配置的 `callback_url` 发送一个“已送达”状态的Webhook。
    *   `delayed`: 接收到消息后，延迟一段可配置的时间（如30秒）再发送Webhook。
    *   `manual`: 仅在用户通过CLI手动触发时才发送Webhook。
*   **回调内容模拟**: Webhook的HTTP POST请求体结构应与Sinch官方文档保持一致，包含 `message_id`, `status`, `timestamp` 等关键字段。
*   **回调历史记录**: 记录每一次尝试发送的Webhook及其响应（成功、失败、目标服务器返回的状态码）。

**1.3.4. AI 辅助编程 (AI-Assisted Programming)**
*   **环境检测**:
    *   工具在执行AI辅助功能时，首先检查当前环境是否存在已知的AI编程助手标识（如 `CURSOR_PROMPT` 等环境变量，或命令行中的特定关键字）。
*   **动态指令生成**:
    *   如果检测到AI助手，工具将不会直接执行代码，而是生成一段为AI优化过的、上下文丰富的**指令文本 (Instruction/Prompt)**。
*   **指令内容**: 生成的指令应包含：
    *   **目标**: "请在当前项目中创建一个REST API端点来接收Sinch的Webhook回调。"
    *   **技术栈提示**: "根据项目文件（如 `package.json` 或 `pom.xml`）判断，这似乎是一个 [Node.js/Express, Python/FastAPI, Java/Spring] 项目。"
    *   **接口要求**: "端点路径应为 `/sinch-webhook`，HTTP方法为 `POST`。"
    *   **数据结构**: "这是Sinch Webhook请求体的示例JSON，请为此创建对应的数据模型或直接解析：`{ '''message_id''': '...', '''status''': '''DELIVERED''', ... }`"
    *   **核心逻辑**: "在端点内部，请简单地将接收到的请求体打印到控制台，并返回HTTP 200 OK。"
    *   **输出**: "请将生成的文件命名为 `webhook_handler.js` (或.py/.java) 并放入 `src/` 目录。"
