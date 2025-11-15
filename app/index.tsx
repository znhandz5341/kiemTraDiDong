import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import db, { initDB, dbHelpers } from '../db';

export default function HomeScreen() {
  const [ready, setReady] = useState(false);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);

  // Form state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await initDB();
      await fetchExpenses();
      await fetchTotal();
      setReady(true);
    } catch (e) {
      console.log("Error loading data:", e);
      Alert.alert("Lỗi", "Không thể khởi tạo database");
    }
  };

  const fetchExpenses = async () => {
    try {
      const data = await dbHelpers.getAllExpenses();
      setExpenses(data);
    } catch (error) {
      console.log("Fetch expenses error:", error);
    }
  };

  const fetchTotal = async () => {
    try {
      const total = await dbHelpers.getTotalAmount();
      setTotalAmount(total);
    } catch (error) {
      console.log("Fetch total error:", error);
    }
  };

  const saveExpense = async () => {
    if (!title.trim()) {
      Alert.alert("Thông báo", "Tiêu đề không được để trống");
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      Alert.alert("Thông báo", "Số tiền phải là số lớn hơn 0");
      return;
    }

    try {
      if (editMode && editingId) {
        // Cập nhật
        await dbHelpers.updateExpense(editingId, title, amt, category);
      } else {
        // Thêm mới
        await dbHelpers.addExpense(title, amt, category);
      }
      
      await fetchExpenses();
      await fetchTotal();
      resetForm();
      setModalVisible(false);
    } catch (error) {
      console.log("Save expense error:", error);
      Alert.alert("Lỗi", "Không thể lưu khoản chi tiêu");
    }
  };

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategory('');
    setEditMode(false);
    setEditingId(null);
  };

  const handleEdit = (item: any) => {
    setTitle(item.title);
    setAmount(item.amount.toString());
    setCategory(item.category || '');
    setEditingId(item.id);
    setEditMode(true);
    setModalVisible(true);
  };

  // const handleDelete = (id: number) => {
  //   Alert.alert(
  //     "Xác nhận",
  //     "Bạn có chắc muốn xóa khoản chi tiêu này?",
  //     [
  //       { text: "Hủy", style: "cancel" },
  //       {
  //         text: "Xóa",
  //         style: "destructive",
  //         onPress: async () => {
  //           try {
  //             await dbHelpers.deleteExpense(id);
  //             await fetchExpenses();
  //             await fetchTotal();
  //           } catch (error) {
  //             Alert.alert("Lỗi", "Không thể xóa khoản chi tiêu");
  //           }
  //         }
  //       }
  //     ]
  //   );
  // };

  const togglePaid = async (item: any) => {
    try {
      await dbHelpers.togglePaid(item.id, item.paid);
      await fetchExpenses();
      await fetchTotal();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật trạng thái");
    }
  };

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('vi-VN') + '₫';
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemText}>{item.title}</Text>
          <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
          <Text style={styles.category}>{item.category || 'Khác'}</Text>
        </View>
        <TouchableOpacity onPress={() => togglePaid(item)}>
          <View style={[styles.badge, item.paid ? styles.badgePaid : styles.badgeUnpaid]}>
            <Text style={styles.badgeText}>{item.paid ? 'Đã trả' : 'Chưa trả'}</Text>
          </View>
        </TouchableOpacity>
      </View>
      
      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
          <Text style={styles.actionText}>✏️ Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
          <Text style={styles.actionText}>🗑️ Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={{ marginTop: 10 }}>Đang khởi tạo...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense Notes 💰</Text>
      
      {/* Hiển thị tổng chi tiêu */}
      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Tổng chi tiêu đã trả:</Text>
        <Text style={styles.totalAmount}>{formatAmount(totalAmount)}</Text>
      </View>

      {expenses.length === 0 ? (
        <Text style={styles.emptyText}>Chưa có khoản chi tiêu nào.</Text>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      {/* Nút thêm */}
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => {
          resetForm();
          setModalVisible(true);
        }}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      {/* Modal thêm/sửa chi tiêu */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editMode ? '✏️ Sửa khoản chi tiêu' : '➕ Thêm khoản chi tiêu'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Tiêu đề"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Số tiền"
              value={amount}
              keyboardType="numeric"
              onChangeText={setAmount}
            />
            <TextInput
              style={styles.input}
              placeholder="Danh mục (tùy chọn)"
              value={category}
              onChangeText={setCategory}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveButton} onPress={saveExpense}>
                <Text style={styles.saveButtonText}>
                  {editMode ? 'Cập nhật' : 'Lưu'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa'
  },
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: '#f8f9fa'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333'
  },
  totalBox: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    alignItems: 'center'
  },
  totalLabel: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 5
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff'
  },
  item: {
    padding: 15,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10
  },
  itemText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5
  },
  amount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007bff',
    marginBottom: 3
  },
  category: {
    fontSize: 14,
    color: '#666'
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15
  },
  badgePaid: {
    backgroundColor: '#d4edda'
  },
  badgeUnpaid: {
    backgroundColor: '#f8d7da'
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600'
  },
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 10
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffc107',
    borderRadius: 6
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#dc3545',
    borderRadius: 6
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500'
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#888'
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#007bff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8
  },
  addButtonText: {
    fontSize: 32,
    color: '#fff',
    lineHeight: 32
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa'
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    gap: 10
  },
  saveButton: {
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  },
  cancelButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  }
});
zxcvbmn,m.ncvxzdfcxvcbvmbnnfgdsdghjgfsd