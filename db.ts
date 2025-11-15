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

    console.log("✅ Database initialized successfully");

    // Gọi seed
    await seedSampleData();

  } catch (error) {
    console.log("❌ DB init error:", error);
    throw error;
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
      console.log("🌱 Seeding sample data...");
      const now = Date.now();

      await db.execAsync(`
        INSERT INTO expenses (title, amount, category, paid, created_at)
        VALUES
        ('Cà phê', 30000, 'Đồ uống', 1, ${now}),
        ('Ăn trưa', 50000, 'Ăn uống', 1, ${now}),
        ('Gửi xe', 5000, 'Khác', 1, ${now});
      `);
      
      console.log("✅ Sample data seeded successfully");
    } else {
      console.log("ℹ️ Sample data already exists, skipping seed.");
    }
  } catch (e) {
    console.log("❌ Seed error:", e);
  }
}

// Thêm các helper functions để dễ sử dụng
export const dbHelpers = {
  // Lấy tất cả expenses
  async getAllExpenses() {
    try {
      const result: any = await db.getAllAsync(
        "SELECT * FROM expenses ORDER BY created_at DESC"
      );
      return result || [];
    } catch (error) {
      console.log("❌ Get all expenses error:", error);
      return [];
    }
  },

  // Thêm expense mới
  async addExpense(title: string, amount: number, category: string = '') {
    try {
      const now = Date.now();
      const result = await db.runAsync(
        `INSERT INTO expenses (title, amount, category, paid, created_at) 
         VALUES (?, ?, ?, 1, ?)`,
        [title, amount, category, now]
      );
      console.log("✅ Expense added with ID:", result.lastInsertRowId);
      return result.lastInsertRowId;
    } catch (error) {
      console.log("❌ Add expense error:", error);
      throw error;
    }
  },

  // Xóa expense
  async deleteExpense(id: number) {
    try {
      await db.runAsync("DELETE FROM expenses WHERE id = ?", [id]);
      console.log("✅ Expense deleted:", id);
      return true;
    } catch (error) {
      console.log("❌ Delete expense error:", error);
      throw error;
    }
  },

//   // Cập nhật expense
//   async updateExpense(id: number, title: string, amount: number, category: string = '') {
//     try {
//       await db.runAsync(
//         `UPDATE expenses SET title = ?, amount = ?, category = ? WHERE id = ?`,
//         [title, amount, category, id]
//       );
//       console.log("✅ Expense updated:", id);
//       return true;
//     } catch (error) {
//       console.log("❌ Update expense error:", error);
//       throw error;
//     }
//   },

  // Toggle paid status
  async togglePaid(id: number, currentPaidStatus: number) {
    try {
      const newStatus = currentPaidStatus ? 0 : 1;
      await db.runAsync(
        "UPDATE expenses SET paid = ? WHERE id = ?",
        [newStatus, id]
      );
      console.log("✅ Paid status toggled:", id);
      return true;
    } catch (error) {
      console.log("❌ Toggle paid error:", error);
      throw error;
    }
  },

  // Lấy tổng chi tiêu
  async getTotalAmount() {
    try {
      const result: any = await db.getFirstAsync(
        "SELECT SUM(amount) as total FROM expenses WHERE paid = 1"
      );
      return result?.total || 0;
    } catch (error) {
      console.log("❌ Get total amount error:", error);
      return 0;
    }
  },

  // Lấy chi tiêu theo category
  async getExpensesByCategory() {
    try {
      const result: any = await db.getAllAsync(`
        SELECT 
          COALESCE(category, 'Khác') as category,
          SUM(amount) as total,
          COUNT(*) as count
        FROM expenses
        WHERE paid = 1
        GROUP BY category
        ORDER BY total DESC
      `);
      return result || [];
    } catch (error) {
      console.log("❌ Get expenses by category error:", error);
      return [];
    }
  }
};

export default db;