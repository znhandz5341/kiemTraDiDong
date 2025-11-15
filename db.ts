import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('expense_notes.db');

// Tạo bảng nếu chưa có
export async function initDB(): Promise<void> {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT,
        paid INTEGER DEFAULT 1,
        created_at INTEGER
      );
    `);

    // gọi seed
    await seedSampleData();

  } catch (error) {
    console.log("DB init error:", error);
  }
}

// Seed chỉ chạy 1 lần
async function seedSampleData() {
  try {
    const result: any = await db.getFirstAsync(`
      SELECT COUNT(*) as total FROM expenses;
    `);

    const count = result?.total ?? 0;

    if (count === 0) {
      console.log("Seeding sample data...");
      const now = Date.now();

      await db.execAsync(`
        INSERT INTO expenses (title, amount, category, paid, created_at)
        VALUES
        ('Cà phê', 30000, 'Đồ uống', 1, ${now}),
        ('Ăn trưa', 50000, 'Ăn uống', 1, ${now}),
        ('Gửi xe', 5000, 'Khác', 1, ${now});
      `);
    } else {
      console.log("Sample data already exists, skipping seed.");
    }
  } catch (e) {
    console.log("Seed error:", e);
  }
}

export default db;
