import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from "react-native";
import { theme } from "../theme";
import { api } from "../api/client";

export default function SignupScreen({ navigation }) {
  const [form, setForm] = useState({
    businessName: "", contactName: "", email: "", phone: "", password: "",
  });
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    const { businessName, contactName, email, password } = form;
    if (!businessName || !contactName || !email || !password) {
      Alert.alert("입력 확인", "필수 항목을 모두 입력해주세요.");
      return;
    }
    setLoading(true);
    try {
      await api.signup(form);
      Alert.alert(
        "신청 완료",
        "가입 신청이 접수되었습니다. 담당자 승인 후 로그인이 가능합니다.",
        [{ text: "확인", onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert("가입 실패", e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: theme.spacing(3) }}>
      <Text style={styles.title}>거래처 가입 신청</Text>
      <Text style={styles.subtitle}>승인 후 도매가로 주문하실 수 있습니다.</Text>

      {[
        { key: "businessName", label: "상호명", placeholder: "예: 대한위생도기상사" },
        { key: "contactName", label: "담당자명", placeholder: "예: 김철수" },
        { key: "email", label: "이메일 (로그인 ID)", placeholder: "partner@company.com", keyboardType: "email-address" },
        { key: "phone", label: "연락처", placeholder: "010-0000-0000", keyboardType: "phone-pad" },
        { key: "password", label: "비밀번호", placeholder: "••••••••", secureTextEntry: true },
      ].map((field) => (
        <View key={field.key}>
          <Text style={styles.fieldLabel}>{field.label}</Text>
          <TextInput
            style={styles.input}
            value={form[field.key]}
            onChangeText={(v) => set(field.key, v)}
            placeholder={field.placeholder}
            placeholderTextColor={theme.colors.textSub}
            autoCapitalize="none"
            keyboardType={field.keyboardType || "default"}
            secureTextEntry={field.secureTextEntry}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#111" /> : <Text style={styles.primaryButtonText}>가입 신청하기</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  title: { ...theme.font.title, color: theme.colors.text, marginBottom: 4 },
  subtitle: { color: theme.colors.textSub, marginBottom: theme.spacing(3) },
  fieldLabel: { ...theme.font.label, color: theme.colors.textSub, marginTop: theme.spacing(2), marginBottom: 6 },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(1.5),
    color: theme.colors.text,
    fontSize: 15,
  },
  primaryButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.sm,
    paddingVertical: theme.spacing(1.8),
    alignItems: "center",
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(4),
  },
  primaryButtonText: { color: "#111", fontWeight: "700", fontSize: 15 },
});
