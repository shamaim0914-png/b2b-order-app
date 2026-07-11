import React, { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator } from "react-native";
import { theme } from "../theme";
import { api } from "../api/client";

const STATUS_LABEL = {
  submitted: { label: "승인 대기", color: theme.colors.textSub },
  approved: { label: "승인됨", color: theme.colors.success },
  pushed_to_cafe24: { label: "주문 확정", color: theme.colors.success },
  rejected: { label: "반려됨", color: theme.colors.danger },
};

export default function OrderHistoryScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await api.getMyOrders();
    setOrders(data);
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.accent} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={orders}
      keyExtractor={(o) => String(o.id)}
      contentContainerStyle={{ padding: theme.spacing(2) }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.colors.accent} />}
      ListEmptyComponent={<Text style={styles.empty}>주문 내역이 없습니다.</Text>}
      renderItem={({ item }) => {
        const status = STATUS_LABEL[item.status] || { label: item.status, color: theme.colors.textSub };
        return (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.orderDate}>
                {new Date(item.createdAt).toLocaleDateString("ko-KR")} 주문
              </Text>
              <Text style={[styles.status, { color: status.color }]}>{status.label}</Text>
            </View>
            {item.items.map((line) => (
              <Text key={line.productNo} style={styles.line}>
                {line.productName} × {line.quantity}
              </Text>
            ))}
            <Text style={styles.total}>{item.totalAmount.toLocaleString()}원</Text>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, backgroundColor: theme.colors.bg, alignItems: "center", justifyContent: "center" },
  empty: { color: theme.colors.textSub, textAlign: "center", marginTop: theme.spacing(6) },
  card: {
    backgroundColor: theme.colors.surface, borderRadius: theme.radius.md,
    borderWidth: 1, borderColor: theme.colors.border,
    padding: theme.spacing(2), marginBottom: theme.spacing(1.5),
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: theme.spacing(1) },
  orderDate: { color: theme.colors.textSub, fontSize: 12 },
  status: { fontSize: 12, fontWeight: "700" },
  line: { color: theme.colors.text, fontSize: 13, marginBottom: 2 },
  total: { color: theme.colors.accent, fontSize: 15, fontWeight: "700", marginTop: theme.spacing(1), textAlign: "right" },
});
