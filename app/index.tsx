import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import db, { initDB } from '../db';

export default function HomeScreen() {
  const [ready, setReady] = useState(false);
  const [expenses, setExpenses] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      try {
        await initDB();

        const data: any = await db.getAllAsync("SELECT * FROM expenses ORDER BY created_at DESC");
        setExpenses(data);
        setReady(true);
      } catch (e) {
        console.log("Error loading DB:", e);
      }
    }

    load();
  }, []);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Initializing DB...</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.item}>
      <Text style={styles.itemText}>{item.title} - {formatAmount(item.amount)}</Text>
      <Text style={styles.category}>{item.category || 'Khác'}</Text>
      <Text style={{ color: item.paid ? 'green' : 'red' }}>
        {item.paid ? 'Paid' : 'Unpaid'}
      </Text>
    </View>
  );

  const formatAmount = (amount: number) => {
    // format 30000 -> "30.000₫"
    return amount.toLocaleString('vi-VN') + '₫';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense Notes</Text>

      {expenses.length === 0 ? (
        <Text style={styles.emptyText}>Chưa có khoản chi tiêu nào.</Text>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20
  },
  item: {
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 6
  },
  itemText: {
    fontSize: 16,
    fontWeight: '500'
  },
  category: {
    fontSize: 14,
    color: '#666'
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#888'
  }
});
