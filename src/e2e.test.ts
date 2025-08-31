import { test, expect, describe, beforeAll, afterAll } from "bun:test";
import type { Subprocess } from "bun";

const E2E_TEST_PORT = 5555;

describe("E2E - Sinch Simulator Server", () => {
  let serverProcess: Subprocess;

  beforeAll(async () => {
    console.log(`Starting server on port ${E2E_TEST_PORT} for E2E tests...`);
    serverProcess = Bun.spawn(["bun", "run", "src/server.ts"], {
      env: { ...process.env, PORT: E2E_TEST_PORT.toString() },
    });
    // A more robust way to wait for the server to be ready
    for await (const chunk of serverProcess.stdout) {
      const text = new TextDecoder().decode(chunk);
      if (text.includes("Sinch Simulator listening on")) {
        break;
      }
    }
    console.log("Server started and ready.");
  });

  afterAll(() => {
    console.log("Stopping server...");
    serverProcess.kill();
  });

  test("POST /v1/messages should return 200 OK", async () => {
    const response = await fetch(
      `http://localhost:${E2E_TEST_PORT}/v1/messages`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: "+1E2E", body: "E2E test" }),
      },
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.messageId).toBeString();
  });

  test("GET /some-other-path should return 404 Not Found", async () => {
    const response = await fetch(
      `http://localhost:${E2E_TEST_PORT}/some-other-path`,
    );
    expect(response.status).toBe(404);
  });
});
