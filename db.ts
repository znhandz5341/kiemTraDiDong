import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('expense_notes.db');

export function initDB(): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      db.execAsync(`
        CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          amount REAL NOT NULL,
          category TEXT,
          paid INTEGER DEFAULT 1,
          created_at INTEGER
        );
      `).then(() => resolve())
        .catch(err => reject(err));
    } catch (error) {
      reject(error);
    }
  });
}

export default db;
