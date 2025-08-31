import * as p from "@clack/prompts";
import color from "picocolors";
import { existsSync, writeFileSync, readFileSync, unlinkSync } from "fs";
import { join } from "path";

const PID_FILE = join(process.cwd(), '.sinch-devkit.pid');

function savePid(pid: number) {
  writeFileSync(PID_FILE, pid.toString());
}

function getPid(): number | null {
  if (!existsSync(PID_FILE)) {
    return null;
  }
  try {
    const pidStr = readFileSync(PID_FILE, 'utf8').trim();
    return parseInt(pidStr);
  } catch (error) {
    return null;
  }
}

function removePidFile() {
  if (existsSync(PID_FILE)) {
    unlinkSync(PID_FILE);
  }
}

function isProcessRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return false;
  }
}

async function startBackgroundServer() {
  const existingPid = getPid();
  if (existingPid && isProcessRunning(existingPid)) {
    p.log.warn(`Server is already running (PID: ${existingPid})`);
    return;
  }

  if (existingPid) {
    p.log.info("Cleaning up stale PID file...");
    removePidFile();
  }

  p.log.info("Starting Sinch Simulator in background...");
  
  const proc = Bun.spawn(["bun", "src/server.ts"], {
    stdout: "pipe",
    stderr: "pipe",
    stdin: "ignore",
  });

  savePid(proc.pid);
  
  // Wait a moment to see if the process starts successfully
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  if (isProcessRunning(proc.pid)) {
    p.log.success(`Server started successfully (PID: ${proc.pid})`);
    p.log.info("Check status with: bun src/cli.ts -> status");
    p.log.info("View dashboard at: http://localhost:5000");
  } else {
    p.log.error("Failed to start server");
    removePidFile();
  }
}

async function stopBackgroundServer() {
  const pid = getPid();
  if (!pid) {
    p.log.warn("No server PID found. Server may not be running.");
    return;
  }

  if (!isProcessRunning(pid)) {
    p.log.warn(`Server process (PID: ${pid}) is not running.`);
    removePidFile();
    return;
  }

  try {
    process.kill(pid, 'SIGTERM');
    p.log.info(`Stopping server (PID: ${pid})...`);
    
    // Wait for process to stop gracefully
    let attempts = 0;
    while (isProcessRunning(pid) && attempts < 10) {
      await new Promise(resolve => setTimeout(resolve, 500));
      attempts++;
    }
    
    if (isProcessRunning(pid)) {
      p.log.warn("Process didn't stop gracefully, force killing...");
      process.kill(pid, 'SIGKILL');
    }
    
    removePidFile();
    p.log.success("Server stopped successfully");
  } catch (error) {
    p.log.error(`Failed to stop server: ${error}`);
  }
}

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
  const pid = getPid();
  
  if (!pid) {
    p.log.warn("No server process found. Server is not running.");
    return;
  }
  
  if (!isProcessRunning(pid)) {
    p.log.warn(`Server process (PID: ${pid}) is not running. Cleaning up...`);
    removePidFile();
    return;
  }
  
  try {
    const status = await makeApiRequest("/internal/status");
    p.log.success("Simulator Status:");
    console.log(color.cyan(`  Process ID: ${pid}`));
    console.log(color.cyan(`  Running: ${status.running}`));
    console.log(color.cyan(`  Port: ${status.port}`));
    console.log(color.cyan(`  Messages sent: ${status.messages_sent}`));
    console.log(color.cyan(`  Webhooks sent: ${status.webhooks_sent}`));
    console.log(color.cyan(`  Webhooks successful: ${status.webhooks_successful}`));
    console.log(color.cyan(`  Uptime: ${Math.round(status.uptime)}s`));
    console.log(color.gray(`  Dashboard: http://localhost:${status.port}`));
  } catch (error) {
    p.log.error(`Server process is running (PID: ${pid}) but not responding.`);
    p.log.error(`Error: ${error instanceof Error ? error.message : error}`);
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
    await startBackgroundServer();
  } else if (choice === "stop") {
    await stopBackgroundServer();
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
