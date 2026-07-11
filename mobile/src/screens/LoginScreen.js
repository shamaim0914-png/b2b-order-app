import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from "react-native";
import { theme } from "../theme";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("입력 확인", "이메일과 비밀번호를 입력해주세요.");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      Alert.alert("로그인 실패", e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>도매 거래처 주문</Text>
        <Text style={styles.subtitle}>거래처 전용 로그인</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.fieldLabel}>이메일</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="partner@company.com"
          placeholderTextColor={theme.colors.textSub}
        />

        <Text style={styles.fieldLabel}>비밀번호</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor={theme.colors.textSub}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#111" /> : <Text style={styles.primaryButtonText}>로그인</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate("Signup")}>
          <Text style={styles.linkText}>거래처 신규 가입 신청 →</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing(3), justifyContent: "center" },
  header: { marginBottom: theme.spacing(5) },
  brand: { ...theme.font.title, color: theme.colors.text, marginBottom: 6 },
  subtitle: { color: theme.colors.textSub, fontSize: 14 },
  form: { gap: 4 },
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
    marginTop: theme.spacing(3),
  },
  primaryButtonText: { color: "#111", fontWeight: "700", fontSize: 15 },
  linkButton: { alignItems: "center", marginTop: theme.spacing(2.5) },
  linkText: { color: theme.colors.accent, fontSize: 14 },
});
