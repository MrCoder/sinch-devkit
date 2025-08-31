import { test, expect, describe, mock, beforeEach, afterEach } from "bun:test";
import { Database } from "bun:sqlite";
import { createServer } from "./server";

mock.module("./database", () => {
  const db = new Database(":memory:");
  return { db };
});

const { db } = await import("./database");

describe("Sinch Simulator Server", () => {
  const app = createServer();

  beforeEach(() => {
    db.run("DROP TABLE IF EXISTS messages");
    db.run("DROP TABLE IF EXISTS webhooks");
    db.run(
      `CREATE TABLE messages (id TEXT PRIMARY KEY, to_number TEXT NOT NULL, content TEXT NOT NULL, callback_url TEXT, status TEXT DEFAULT 'Accepted', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`,
    );
    db.run(
      `CREATE TABLE webhooks (id INTEGER PRIMARY KEY AUTOINCREMENT, message_id TEXT NOT NULL, url TEXT NOT NULL, payload TEXT NOT NULL, status TEXT DEFAULT 'Pending', response_code INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (message_id) REFERENCES messages(id));`,
    );
  });

  test("POST /v1/messages should save message and return 200", async () => {
    const req = new Request("http://localhost/v1/messages", {
      method: "POST",
      body: JSON.stringify({ to: "+123", body: "test" }),
    });

    const res = await app.fetch(req);
    expect(res.status).toBe(200);
    const { messageId } = await res.json();
    expect(messageId).toBeString();

    const msg = db.query("SELECT * FROM messages WHERE id = ?").get(messageId);
    expect(msg).not.toBeNull();
    expect(msg.content).toBe("test");
  });

  test("POST /v1/messages with callback should log a webhook attempt", async () => {
    const callbackUrl = "http://localhost:9999/nonexistent-webhook";
    const req = new Request("http://localhost/v1/messages", {
      method: "POST",
      body: JSON.stringify({
        to: "+456",
        body: "webhook db test",
        callback_url: callbackUrl,
      }),
    });

    const res = await app.fetch(req);
    const { messageId } = await res.json();

    // Give the async webhook call a moment to run and fail
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verify that the webhook attempt was logged, even if it failed
    const log = db
      .query("SELECT * FROM webhooks WHERE message_id = ?")
      .get(messageId);
    expect(log).not.toBeNull();
    expect(log.url).toBe(callbackUrl);
    expect(log.status).toBe("Failed"); // It's expected to fail as nothing is listening
  });

  test("POST /v1/messages with missing body should return 400", async () => {
    const req = new Request("http://localhost/v1/messages", {
      method: "POST",
      body: JSON.stringify({ to: "+123" }),
    });

    const res = await app.fetch(req);
    expect(res.status).toBe(400);
  });
});
