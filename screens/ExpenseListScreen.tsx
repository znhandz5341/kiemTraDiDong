import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import db, { initDB } from '../db'; // giả sử file DB bạn đã tạo

interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  paid: number;
  created_at: number;
}

const ExpenseListScreen = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function loadExpenses() {
      try {
        await initDB(); // tạo bảng + seed nếu cần

        const data: Expense[] = await db.getAllAsync("SELECT * FROM expenses");
        setExpenses(data);
        setReady(true);
      } catch (e) {
        console.log("Error loading expenses:", e);
      }
    }

    loadExpenses();
  }, []);

  const renderItem = ({ item }: { item: Expense }) => (
    <View style={styles.item}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.amount}>{item.amount.toLocaleString()}đ</Text>
      <Text style={styles.category}>{item.category}</Text>
      <Text style={[styles.paid, { color: item.paid ? 'green' : 'red' }]}>
        {item.paid ? 'Đã chi' : 'Chưa chi'}
      </Text>
    </View>
  );

  if (!ready) {
    return (
      <View style={styles.container}>
        <Text>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {expenses.length === 0 ? (
        <Text style={styles.emptyText}>Chưa có khoản chi tiêu nào.</Text>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  title: { fontSize: 16, fontWeight: 'bold' },
  amount: { fontSize: 14, marginTop: 4 },
  category: { fontSize: 12, color: '#666', marginTop: 2 },
  paid: { fontSize: 12, marginTop: 2 },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#888' },
});

export default ExpenseListScreen;
