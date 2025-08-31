import { existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

export interface Config {
  webhook: {
    mode: 'auto' | 'delayed' | 'manual';
    delayMs: number;
  };
  server: {
    port: number;
  };
}

const DEFAULT_CONFIG: Config = {
  webhook: {
    mode: 'auto',
    delayMs: 30000, // 30 seconds
  },
  server: {
    port: 5000,
  },
};

const CONFIG_FILE = join(process.cwd(), 'sinch-devkit.config.json');

export function loadConfig(): Config {
  if (!existsSync(CONFIG_FILE)) {
    saveConfig(DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
  }

  try {
    const configData = readFileSync(CONFIG_FILE, 'utf8');
    const userConfig = JSON.parse(configData);
    
    // Merge with defaults to ensure all fields exist
    return {
      webhook: {
        ...DEFAULT_CONFIG.webhook,
        ...userConfig.webhook,
      },
      server: {
        ...DEFAULT_CONFIG.server,
        ...userConfig.server,
      },
    };
  } catch (error) {
    console.warn("Failed to load config file, using defaults:", error);
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: Config): void {
  try {
    writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  } catch (error) {
    console.error("Failed to save config file:", error);
  }
}

export function getConfigPath(): string {
  return CONFIG_FILE;
}