import { Database } from "bun:sqlite";

// Initialize the database. It will be created if it doesn't exist.
export const db = new Database("sinch_devkit.sqlite");

// Function to set up the initial database schema
function setupDatabase() {
  // Create messages table
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      to_number TEXT NOT NULL,
      content TEXT NOT NULL,
      callback_url TEXT,
      status TEXT DEFAULT 'Accepted',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create webhooks table
  db.run(`
    CREATE TABLE IF NOT EXISTS webhooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL,
      url TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT DEFAULT 'Pending',
      response_code INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (message_id) REFERENCES messages(id)
    );
  `);
  console.log("Database setup complete.");
}

// Run the setup
setupDatabase();
