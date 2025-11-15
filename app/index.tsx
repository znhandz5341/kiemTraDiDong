import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import db, { initDB } from '../db';

export default function HomeScreen() {
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        // Tạo bảng + seed nếu cần
        await initDB();

        // Lấy dữ liệu expenses
        const data: any = await db.getAllAsync("SELECT * FROM expenses");
        console.log("Expenses:", data);

        setRows(data);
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense Notes</Text>

      {rows.length === 0 ? (
        <Text>No data found</Text>
      ) : (
        rows.map((item: any) => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.itemText}>
              {item.title} - {item.amount}₫
            </Text>
          </View>
        ))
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
    fontSize: 16
  }
});
