import { db } from "./database";

function generateDashboardHTML(data: {
  messages: any[];
  webhooks: any[];
  stats: {
    messages_sent: number;
    webhooks_sent: number;
    webhooks_successful: number;
    port?: number;
    uptime: number;
  };
}) {
  const { messages, webhooks, stats } = data;
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sinch DevKit</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
            background: #fafafa;
            color: #333;
            line-height: 1.5;
        }
        
        .container {
            max-width: 1100px;
            margin: 0 auto;
            background: white;
            min-height: 100vh;
        }
        
        .header {
            background: white;
            border-bottom: 1px solid #e0e0e0;
            padding: 20px 30px;
        }
        
        .header h1 {
            font-size: 1.75rem;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 4px;
        }
        
        .header p {
            color: #666;
            font-size: 0.95rem;
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            border-bottom: 1px solid #e0e0e0;
        }
        
        .stat-item {
            padding: 20px 30px;
            border-right: 1px solid #e0e0e0;
        }
        
        .stat-item:last-child {
            border-right: none;
        }
        
        .stat-value {
            font-size: 1.5rem;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 2px;
        }
        
        .stat-label {
            font-size: 0.85rem;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .content {
            padding: 30px;
        }
        
        .section {
            margin-bottom: 50px;
        }
        
        .section:last-child {
            margin-bottom: 0;
        }
        
        .section h2 {
            font-size: 1.25rem;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 20px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .table {
            border: 1px solid #e0e0e0;
            border-radius: 0;
        }
        
        .table-header {
            background: #f5f5f5;
            padding: 12px 16px;
            font-size: 0.8rem;
            font-weight: 600;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-bottom: 1px solid #e0e0e0;
        }
        
        .table-row {
            padding: 16px;
            border-bottom: 1px solid #f0f0f0;
            display: grid;
            gap: 16px;
        }
        
        .table-row:last-child {
            border-bottom: none;
        }
        
        .table-row:hover {
            background: #fafafa;
        }
        
        .message-row {
            grid-template-columns: 2fr 1fr 3fr 1fr 1.5fr;
        }
        
        .webhook-row {
            grid-template-columns: 2fr 3fr 1fr 1fr 1.5fr;
        }
        
        .message-id {
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
            font-size: 0.8rem;
            color: #666;
        }
        
        .phone-number {
            font-weight: 500;
            color: #333;
        }
        
        .message-content {
            color: #333;
        }
        
        .status {
            font-size: 0.75rem;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .status.accepted {
            color: #2d7d32;
        }
        
        .status.success {
            color: #2d7d32;
        }
        
        .status.failed {
            color: #d32f2f;
        }
        
        .timestamp {
            color: #666;
            font-size: 0.85rem;
        }
        
        .callback-url {
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
            font-size: 0.75rem;
            color: #666;
            word-break: break-all;
        }
        
        .empty-state {
            text-align: center;
            padding: 60px 20px;
            color: #999;
        }
        
        .empty-state h3 {
            font-size: 1rem;
            font-weight: 500;
            margin-bottom: 8px;
            color: #666;
        }
        
        .empty-state p {
            font-size: 0.9rem;
        }
        
        .refresh-btn {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #333;
            color: white;
            border: none;
            border-radius: 4px;
            width: 48px;
            height: 48px;
            font-size: 1rem;
            cursor: pointer;
            transition: background-color 0.2s ease;
        }
        
        .refresh-btn:hover {
            background: #555;
        }
        
        @media (max-width: 768px) {
            .header, .content {
                padding: 20px;
            }
            
            .stats {
                grid-template-columns: repeat(2, 1fr);
            }
            
            .stat-item {
                padding: 15px 20px;
                text-align: center;
            }
            
            .message-row, .webhook-row {
                grid-template-columns: 1fr;
                gap: 8px;
            }
            
            .table-header {
                display: none;
            }
            
            .table-row {
                padding: 20px 16px;
                border-left: 3px solid transparent;
            }
            
            .message-id, .callback-url {
                font-size: 0.7rem;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Sinch DevKit</h1>
            <p>Message simulator monitoring</p>
        </div>
        
        <div class="stats">
            <div class="stat-item">
                <div class="stat-value">${stats.messages_sent}</div>
                <div class="stat-label">Messages</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${stats.webhooks_sent}</div>
                <div class="stat-label">Webhooks</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${stats.webhooks_successful}</div>
                <div class="stat-label">Successful</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${stats.port}</div>
                <div class="stat-label">Port</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${Math.round(stats.uptime)}s</div>
                <div class="stat-label">Uptime</div>
            </div>
        </div>
        
        <div class="content">
            <div class="section">
                <h2>Messages</h2>
                <div class="table">
                    <div class="table-header message-row">
                        <div>Message ID</div>
                        <div>To</div>
                        <div>Content</div>
                        <div>Status</div>
                        <div>Created</div>
                    </div>
                    ${messages.length === 0 ? `
                        <div class="empty-state">
                            <h3>No messages</h3>
                            <p>Send your first message to see it appear here</p>
                        </div>
                    ` : messages.map(msg => `
                        <div class="table-row message-row">
                            <div class="message-id">${msg.id}</div>
                            <div class="phone-number">${msg.to_number}</div>
                            <div class="message-content">${msg.content}</div>
                            <div class="status accepted">${msg.status}</div>
                            <div class="timestamp">${new Date(msg.created_at).toLocaleString()}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="section">
                <h2>Webhooks</h2>
                <div class="table">
                    <div class="table-header webhook-row">
                        <div>Message ID</div>
                        <div>URL</div>
                        <div>Status</div>
                        <div>Response</div>
                        <div>Created</div>
                    </div>
                    ${webhooks.length === 0 ? `
                        <div class="empty-state">
                            <h3>No webhooks</h3>
                            <p>Webhooks appear when messages with callback URLs are sent</p>
                        </div>
                    ` : webhooks.map(webhook => `
                        <div class="table-row webhook-row">
                            <div class="message-id">${webhook.message_id}</div>
                            <div class="callback-url">${webhook.url}</div>
                            <div class="status ${webhook.status.toLowerCase()}">${webhook.status}</div>
                            <div>${webhook.response_code || '—'}</div>
                            <div class="timestamp">${new Date(webhook.created_at).toLocaleString()}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    </div>
    
    <button class="refresh-btn" onclick="location.reload()" title="Refresh">⟲</button>
</body>
</html>
  `;
}

async function scheduleWebhook(params: {
  messageId: string;
  callbackUrl: string;
}) {
  const { messageId, callbackUrl } = params;
  console.log(
    `Scheduling auto-webhook for message ${messageId} to ${callbackUrl}`,
  );

  const payload = {
    message_id: messageId,
    status: "DELIVERED",
    timestamp: new Date().toISOString(),
  };

  const payloadString = JSON.stringify(payload);
  let responseCode: number | null = null;
  let status: string = "Pending";

  try {
    const response = await fetch(callbackUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payloadString,
    });
    responseCode = response.status;
    status = response.ok ? "Success" : "Failed";
    console.log(
      `Webhook for ${messageId} sent to ${callbackUrl}. Response: ${response.status}`,
    );
  } catch (error) {
    status = "Failed";
    console.error(
      `Failed to send webhook for ${messageId} to ${callbackUrl}:`,
      error,
    );
  }

  db.query(
    `INSERT INTO webhooks (message_id, url, payload, status, response_code) VALUES (?, ?, ?, ?, ?)`,
  ).run(messageId, callbackUrl, payloadString, status, responseCode);
}

export function createServer(serverPort?: number) {
  return {
    async fetch(req: Request) {
      const url = new URL(req.url);

      if (url.pathname === "/v1/messages" && req.method === "POST") {
        try {
          const body = await req.json();
          if (!body.to || !body.body) {
            return new Response("Missing 'to' or 'body' in request", {
              status: 400,
            });
          }

          const messageId = crypto.randomUUID();
          db.query(
            `INSERT INTO messages (id, to_number, content, callback_url) VALUES (?, ?, ?, ?)`,
          ).run(messageId, body.to, body.body, body.callback_url);

          console.log(
            `Received message for ${body.to}, assigned ID: ${messageId}`,
          );

          if (body.callback_url) {
            scheduleWebhook({ messageId, callbackUrl: body.callback_url });
          }

          return new Response(JSON.stringify({ messageId }), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          console.error("Failed to process message:", e);
          return new Response("Invalid request body", { status: 400 });
        }
      }

      // Internal management API endpoints
      if (url.pathname === "/internal/messages" && req.method === "GET") {
        try {
          const messages = db.query(`
            SELECT id, to_number, content, callback_url, status, created_at 
            FROM messages 
            ORDER BY created_at DESC
          `).all();
          
          return new Response(JSON.stringify(messages), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          console.error("Failed to fetch messages:", e);
          return new Response("Internal error", { status: 500 });
        }
      }

      if (url.pathname === "/internal/webhooks" && req.method === "GET") {
        try {
          const webhooks = db.query(`
            SELECT w.id, w.message_id, w.url, w.payload, w.status, w.response_code, w.created_at,
                   m.to_number, m.content
            FROM webhooks w
            LEFT JOIN messages m ON w.message_id = m.id
            ORDER BY w.created_at DESC
          `).all();
          
          return new Response(JSON.stringify(webhooks), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          console.error("Failed to fetch webhooks:", e);
          return new Response("Internal error", { status: 500 });
        }
      }

      if (url.pathname === "/internal/status" && req.method === "GET") {
        try {
          const messageCount = db.query("SELECT COUNT(*) as count FROM messages").get() as { count: number };
          const webhookCount = db.query("SELECT COUNT(*) as count FROM webhooks").get() as { count: number };
          const successfulWebhooks = db.query("SELECT COUNT(*) as count FROM webhooks WHERE status = 'Success'").get() as { count: number };
          
          const status = {
            running: true,
            port: serverPort || "unknown",
            messages_sent: messageCount.count,
            webhooks_sent: webhookCount.count,
            webhooks_successful: successfulWebhooks.count,
            uptime: process.uptime(),
          };
          
          return new Response(JSON.stringify(status), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          console.error("Failed to fetch status:", e);
          return new Response("Internal error", { status: 500 });
        }
      }

      // Web UI dashboard
      if (url.pathname === "/" && req.method === "GET") {
        try {
          const messages = db.query(`
            SELECT id, to_number, content, callback_url, status, created_at 
            FROM messages 
            ORDER BY created_at DESC
          `).all();

          const webhooks = db.query(`
            SELECT w.id, w.message_id, w.url, w.payload, w.status, w.response_code, w.created_at
            FROM webhooks w
            ORDER BY w.created_at DESC
          `).all();

          const messageCount = db.query("SELECT COUNT(*) as count FROM messages").get() as { count: number };
          const webhookCount = db.query("SELECT COUNT(*) as count FROM webhooks").get() as { count: number };
          const successfulWebhooks = db.query("SELECT COUNT(*) as count FROM webhooks WHERE status = 'Success'").get() as { count: number };

          const html = generateDashboardHTML({
            messages,
            webhooks,
            stats: {
              messages_sent: messageCount.count,
              webhooks_sent: webhookCount.count,
              webhooks_successful: successfulWebhooks.count,
              port: serverPort,
              uptime: process.uptime(),
            }
          });
          
          return new Response(html, {
            headers: { "Content-Type": "text/html" },
          });
        } catch (e) {
          console.error("Failed to generate dashboard:", e);
          return new Response("Internal error", { status: 500 });
        }
      }

      return new Response(
        "Sinch Simulator is running. Use POST /v1/messages to send a message.",
        { status: 404 },
      );
    },
  };
}

function startServer(port: number) {
  const server = Bun.serve({
    port: port,
    fetch: createServer(port).fetch,
    error(error: Error & { code?: string }) {
      if (error.code === "EADDRINUSE") {
        console.log(`Port ${port} is in use. Trying next port...`);
        startServer(port + 1);
        return;
      }
      console.error("An unexpected error occurred:", error);
    },
  });

  if (server.port) {
    console.log(`Sinch Simulator listening on http://localhost:${server.port}`);
  }
}

if (import.meta.main) {
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
  startServer(port);
}
