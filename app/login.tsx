import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";

const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim(),
  password: z.string().min(6, "Password must have at least 6 characters."),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginForm) {
    try {
      setAuthError(null);
      await signIn(values.email, values.password);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Sign in failed.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In</Text>
      <Text style={styles.subtitle}>Use your Supabase account.</Text>

      <Text style={styles.label}>Email</Text>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="student@example.com"
          />
        )}
      />
      {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}

      <Text style={styles.label}>Password</Text>
      <View style={styles.passwordRow}>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.passwordInput}
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              secureTextEntry={!showPassword}
              placeholder="Password"
            />
          )}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          onPress={() => setShowPassword((current) => !current)}
          style={styles.eyeButton}
        >
          <Ionicons
            name={showPassword ? "eye-off-outline" : "eye-outline"}
            size={24}
            color="#475569"
          />
        </Pressable>
      </View>
      {errors.password && (
        <Text style={styles.error}>{errors.password.message}</Text>
      )}
      {authError && <Text style={styles.error}>{authError}</Text>}

      <Pressable
        style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
        disabled={isSubmitting}
        onPress={() => {
          void handleSubmit(onSubmit)();
        }}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryButtonText}>Sign In</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.replace("/signup")}>
        <Text style={styles.link}>Do not have an account? Sign up</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: { fontSize: 32, fontWeight: "700", color: "#0F172A" },
  subtitle: { marginTop: 6, marginBottom: 24, fontSize: 16, color: "#64748B" },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontWeight: "600",
    color: "#334155",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 14,
    backgroundColor: "#FFFFFF",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  passwordInput: { flex: 1, padding: 14 },
  eyeButton: { paddingHorizontal: 14, paddingVertical: 12 },
  error: { marginTop: 5, color: "#DC2626" },
  primaryButton: {
    marginTop: 24,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#2563EB",
  },
  disabledButton: { opacity: 0.6 },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  link: {
    marginTop: 18,
    textAlign: "center",
    color: "#2563EB",
    fontWeight: "600",
  },
});
