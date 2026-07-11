import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { theme } from "../theme";

const CATEGORY_LABEL = {
  faucet: "수전",
  cabinet: "캐비닛",
  accessory: "액세서리",
  sanitaryware: "위생도기",
};

export default function ProductCard({ product, onAdd }) {
  const [qty, setQty] = useState(product.min_order_qty || 1);

  function changeQty(delta) {
    const next = qty + delta;
    const min = product.min_order_qty || 1;
    setQty(Math.max(min, next));
  }

  return (
    <View style={styles.card}>
      <View style={styles.thumb}>
        <Text style={styles.thumbText}>{(CATEGORY_LABEL[product.category] || "상품")[0]}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.category}>{CATEGORY_LABEL[product.category] || product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.product_name}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.wholesalePrice}>{product.applied_price.toLocaleString()}원</Text>
          {product.retail_price > product.applied_price && (
            <Text style={styles.retailPrice}>{product.retail_price.toLocaleString()}원</Text>
          )}
        </View>

        <Text style={styles.moq}>최소주문 {product.min_order_qty}개 · 재고 {product.stock}개</Text>

        <View style={styles.actionRow}>
          <View style={styles.qtyControl}>
            <TouchableOpacity style={styles.qtyButton} onPress={() => changeQty(-(product.box_qty || 1))}>
              <Text style={styles.qtyButtonText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{qty}</Text>
            <TouchableOpacity style={styles.qtyButton} onPress={() => changeQty(product.box_qty || 1)}>
              <Text style={styles.qtyButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.addButton} onPress={() => onAdd(product, qty)}>
            <Text style={styles.addButtonText}>담기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing(1.5),
    marginBottom: theme.spacing(1.5),
    gap: theme.spacing(1.5),
  },
  thumb: {
    width: 64, height: 64, borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.accentSoft,
    alignItems: "center", justifyContent: "center",
  },
  thumbText: { color: theme.colors.accent, fontSize: 22, fontWeight: "700" },
  info: { flex: 1 },
  category: { ...theme.font.label, color: theme.colors.accent, marginBottom: 2 },
  name: { color: theme.colors.text, fontSize: 15, fontWeight: "600", marginBottom: 4 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  wholesalePrice: { color: theme.colors.text, fontSize: 17, fontWeight: "700" },
  retailPrice: { color: theme.colors.textSub, fontSize: 13, textDecorationLine: "line-through" },
  moq: { color: theme.colors.textSub, fontSize: 12, marginTop: 4 },
  actionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: theme.spacing(1.5) },
  qtyControl: { flexDirection: "row", alignItems: "center", gap: theme.spacing(1.5) },
  qtyButton: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: theme.colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  qtyButtonText: { color: theme.colors.text, fontSize: 16, fontWeight: "700" },
  qtyValue: { color: theme.colors.text, fontSize: 14, minWidth: 24, textAlign: "center" },
  addButton: {
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(1),
    borderRadius: theme.radius.sm,
  },
  addButtonText: { color: "#111", fontWeight: "700", fontSize: 13 },
});
