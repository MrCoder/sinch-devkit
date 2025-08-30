function startServer(port: number) {
  const server = Bun.serve({
    port: port,
    fetch(req) {
      return new Response(`Hello from Sinch Simulator on port ${port}!`);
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

  // The error handler can be called before the server is fully initialized,
  // so we check if the server object has a port.
  if (server.port) {
    console.log(`Sinch Simulator listening on http://localhost:${server.port}`);
  }
}

// Start with the default port 5000
startServer(5000);
