const server = Bun.serve({
  port: 3000,
  fetch(req) {
    return new Response("Hello from Sinch Simulator!");
  },
});

console.log(`Sinch Simulator listening on http://localhost:${server.port}`);
