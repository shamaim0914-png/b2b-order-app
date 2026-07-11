import React, { useCallback, useEffect, useState } from "react";
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert,
} from "react-native";
import { theme } from "../theme";
import { api } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";

export default function CatalogScreen({ navigation }) {
  const { partner, logout } = useAuth();
  const { addItem, items } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.getProducts();
      setProducts(data.products);
    } catch (e) {
      Alert.alert("불러오기 실패", e.message);
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  function handleAdd(product, qty) {
    addItem(product, qty);
    Alert.alert("담기 완료", `${product.product_name} ${qty}개를 장바구니에 담았습니다.`);
  }

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{partner?.businessName}</Text>
          <Text style={styles.subGreeting}>{partner?.contactName}님, 도매가로 주문하세요</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>로그아웃</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => String(item.product_no)}
        contentContainerStyle={{ padding: theme.spacing(2), paddingBottom: theme.spacing(12) }}
        renderItem={({ item }) => <ProductCard product={item} onAdd={handleAdd} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.colors.accent} />}
      />

      <TouchableOpacity style={styles.cartBar} onPress={() => navigation.navigate("Cart")}>
        <Text style={styles.cartBarText}>
          장바구니 {cartCount > 0 ? `(${cartCount})` : ""} 보기
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, backgroundColor: theme.colors.bg, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start",
    padding: theme.spacing(2.5), paddingTop: theme.spacing(6),
    borderBottomWidth: 1, borderBottomColor: theme.colors.border,
  },
  greeting: { color: theme.colors.text, fontSize: 18, fontWeight: "700" },
  subGreeting: { color: theme.colors.textSub, fontSize: 13, marginTop: 2 },
  logout: { color: theme.colors.textSub, fontSize: 13 },
  cartBar: {
    position: "absolute", bottom: theme.spacing(3), left: theme.spacing(2.5), right: theme.spacing(2.5),
    backgroundColor: theme.colors.accent, borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(1.8), alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
  },
  cartBarText: { color: "#111", fontWeight: "700", fontSize: 15 },
});
