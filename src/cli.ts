import * as p from "@clack/prompts";
import color from "picocolors";

async function makeApiRequest(endpoint: string) {
  try {
    const response = await fetch(`http://localhost:5000${endpoint}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof Error && error.message.includes("ECONNREFUSED")) {
      throw new Error("Simulator is not running. Please start it first.");
    }
    throw error;
  }
}

async function showStatus() {
  try {
    const status = await makeApiRequest("/internal/status");
    p.log.success("Simulator Status:");
    console.log(color.cyan(`  Running: ${status.running}`));
    console.log(color.cyan(`  Port: ${status.port}`));
    console.log(color.cyan(`  Messages sent: ${status.messages_sent}`));
    console.log(color.cyan(`  Webhooks sent: ${status.webhooks_sent}`));
    console.log(color.cyan(`  Webhooks successful: ${status.webhooks_successful}`));
    console.log(color.cyan(`  Uptime: ${Math.round(status.uptime)}s`));
  } catch (error) {
    p.log.error(`Failed to get status: ${error instanceof Error ? error.message : error}`);
  }
}

async function listMessages() {
  try {
    const messages = await makeApiRequest("/internal/messages");
    if (messages.length === 0) {
      p.log.info("No messages found.");
      return;
    }
    
    p.log.success(`Found ${messages.length} messages:`);
    messages.forEach((msg: any, index: number) => {
      console.log(color.cyan(`\n  ${index + 1}. Message ID: ${msg.id}`));
      console.log(color.gray(`     To: ${msg.to_number}`));
      console.log(color.gray(`     Content: ${msg.content}`));
      console.log(color.gray(`     Status: ${msg.status}`));
      console.log(color.gray(`     Callback URL: ${msg.callback_url || "None"}`));
      console.log(color.gray(`     Created: ${new Date(msg.created_at).toLocaleString()}`));
    });
  } catch (error) {
    p.log.error(`Failed to list messages: ${error instanceof Error ? error.message : error}`);
  }
}

async function listWebhooks() {
  try {
    const webhooks = await makeApiRequest("/internal/webhooks");
    if (webhooks.length === 0) {
      p.log.info("No webhooks found.");
      return;
    }
    
    p.log.success(`Found ${webhooks.length} webhooks:`);
    webhooks.forEach((webhook: any, index: number) => {
      console.log(color.cyan(`\n  ${index + 1}. Webhook ID: ${webhook.id}`));
      console.log(color.gray(`     Message ID: ${webhook.message_id}`));
      console.log(color.gray(`     URL: ${webhook.url}`));
      console.log(color.gray(`     Status: ${webhook.status}`));
      console.log(color.gray(`     Response Code: ${webhook.response_code || "N/A"}`));
      console.log(color.gray(`     Created: ${new Date(webhook.created_at).toLocaleString()}`));
      if (webhook.to_number) {
        console.log(color.gray(`     Message To: ${webhook.to_number}`));
        console.log(color.gray(`     Message Content: ${webhook.content}`));
      }
    });
  } catch (error) {
    p.log.error(`Failed to list webhooks: ${error instanceof Error ? error.message : error}`);
  }
}

async function main() {
  p.intro(color.cyan("Sinch DevKit"));

  const choice = await p.select({
    message: "What would you like to do?",
    options: [
      { value: "start", label: "Start Simulator" },
      { value: "stop", label: "Stop Simulator" },
      { value: "status", label: "Show Status" },
      { value: "messages", label: "List Messages" },
      { value: "webhooks", label: "List Webhooks" },
    ],
  });

  if (p.isCancel(choice)) {
    p.outro("Goodbye!");
    return;
  }

  if (choice === "start") {
    p.log.info("Starting Sinch Simulator with --hot (HMR enabled)...");

    const proc = Bun.spawn(["bun", "--hot", "src/server.ts"], {
      stdout: "inherit", // Show server output directly
      stderr: "inherit", // Show server errors directly
    });

    // The CLI will now wait here until the user stops the server (e.g., with CTRL+C)
    await proc.exited;

    p.outro("Simulator stopped.");
  } else if (choice === "status") {
    await showStatus();
  } else if (choice === "messages") {
    await listMessages();
  } else if (choice === "webhooks") {
    await listWebhooks();
  } else {
    p.outro("Goodbye!");
  }
}

main().catch(console.error);
