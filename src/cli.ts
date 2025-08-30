import * as p from "@clack/prompts";
import color from "picocolors";

async function main() {
  p.intro(color.cyan("Sinch DevKit"));

  const choice = await p.select({
    message: "What would you like to do?",
    options: [
      { value: "start", label: "Start Simulator" },
      { value: "stop", label: "Stop Simulator" },
      { value: "status", label: "Show Status" },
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
  } else {
    p.outro("Goodbye!");
  }
}

main().catch(console.error);
