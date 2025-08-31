import { db } from "./database";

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

export function createServer() {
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
    fetch: createServer().fetch,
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
