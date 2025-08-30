import { db } from "./database";

function startServer(port: number) {
  const server = Bun.serve({
    port: port,
    async fetch(req) {
      const url = new URL(req.url);

      // Route for receiving messages
      if (url.pathname === "/v1/messages" && req.method === "POST") {
        try {
          const body = await req.json();
          // Basic validation
          if (!body.to || !body.body) {
            return new Response("Missing 'to' or 'body' in request", {
              status: 400,
            });
          }

          const messageId = crypto.randomUUID();
          const insertMessage = db.query(
            `INSERT INTO messages (id, to_number, content, callback_url) VALUES (?, ?, ?, ?)`,
          );
          insertMessage.run(messageId, body.to, body.body, body.callback_url);

          console.log(
            `Received message for ${body.to}, assigned ID: ${messageId}`,
          );

          // Respond like the real Sinch API
          return new Response(JSON.stringify({ messageId }), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          console.error("Failed to process message:", e);
          return new Response("Invalid request body", { status: 400 });
        }
      }

      // Default response for other routes
      return new Response(
        "Sinch Simulator is running. Use POST /v1/messages to send a message.",
        { status: 404 },
      );
    },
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

// Start with the default port 5000
startServer(5000);
