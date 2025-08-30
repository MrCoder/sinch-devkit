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

  p.outro("Goodbye!");
}

main().catch(console.error);
