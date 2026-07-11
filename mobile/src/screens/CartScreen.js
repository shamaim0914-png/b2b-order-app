import React, { useState } from "react";
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from "react-native";
import { theme } from "../theme";
import { useCart } from "../context/CartContext";
import { api } from "../api/client";

export default function CartScreen({ navigation }) {
  const { items, updateQuantity, totalAmount, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      await api.submitOrder(
        items.map((i) => ({ productNo: i.product.product_no, quantity: i.quantity }))
      );
      clear();
      Alert.alert(
        "주문 접수 완료",
        "주문이 접수되었습니다. 담당자 승인 후 확정됩니다.",
        [{ text: "확인", onPress: () => navigation.navigate("OrderHistory") }]
      );
    } catch (e) {
      Alert.alert("주문 실패", e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>장바구니가 비어 있습니다.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>상품 보러 가기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.product.product_no)}
        contentContainerStyle={{ padding: theme.spacing(2) }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>{item.product.product_name}</Text>
              <Text style={styles.unitPrice}>{item.product.applied_price.toLocaleString()}원 / 개</Text>
            </View>
            <View style={styles.qtyControl}>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => updateQuantity(item.product.product_no, item.quantity - (item.product.box_qty || 1))}
              >
                <Text style={styles.qtyButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => updateQuantity(item.product.product_no, item.quantity + (item.product.box_qty || 1))}
              >
                <Text style={styles.qtyButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.lineTotal}>
              {(item.product.applied_price * item.quantity).toLocaleString()}원
            </Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>총 주문금액</Text>
          <Text style={styles.totalValue}>{totalAmount.toLocaleString()}원</Text>
        </View>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={submitting}>
          {submitting
            ? <ActivityIndicator color="#111" />
            : <Text style={styles.submitButtonText}>주문 제출하기</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  empty: { flex: 1, backgroundColor: theme.colors.bg, alignItems: "center", justifyContent: "center", gap: theme.spacing(2) },
  emptyText: { color: theme.colors.textSub, fontSize: 15 },
  backButton: { backgroundColor: theme.colors.accent, paddingHorizontal: theme.spacing(3), paddingVertical: theme.spacing(1.5), borderRadius: theme.radius.sm },
  backButtonText: { color: "#111", fontWeight: "700" },
  row: {
    flexDirection: "row", alignItems: "center", gap: theme.spacing(1.5),
    backgroundColor: theme.colors.surface, borderRadius: theme.radius.md,
    borderWidth: 1, borderColor: theme.colors.border,
    padding: theme.spacing(1.5), marginBottom: theme.spacing(1.5),
  },
  name: { color: theme.colors.text, fontSize: 14, fontWeight: "600" },
  unitPrice: { color: theme.colors.textSub, fontSize: 12, marginTop: 2 },
  qtyControl: { flexDirection: "row", alignItems: "center", gap: theme.spacing(1) },
  qtyButton: { width: 26, height: 26, borderRadius: 13, backgroundColor: theme.colors.surfaceAlt, alignItems: "center", justifyContent: "center" },
  qtyButtonText: { color: theme.colors.text, fontWeight: "700" },
  qtyValue: { color: theme.colors.text, minWidth: 22, textAlign: "center", fontSize: 13 },
  lineTotal: { color: theme.colors.text, fontWeight: "700", fontSize: 13, minWidth: 80, textAlign: "right" },
  footer: {
    borderTopWidth: 1, borderTopColor: theme.colors.border,
    padding: theme.spacing(2.5), backgroundColor: theme.colors.surface,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: theme.spacing(2) },
  totalLabel: { color: theme.colors.textSub, fontSize: 14 },
  totalValue: { color: theme.colors.text, fontSize: 20, fontWeight: "700" },
  submitButton: { backgroundColor: theme.colors.accent, borderRadius: theme.radius.sm, paddingVertical: theme.spacing(1.8), alignItems: "center" },
  submitButtonText: { color: "#111", fontWeight: "700", fontSize: 15 },
});
