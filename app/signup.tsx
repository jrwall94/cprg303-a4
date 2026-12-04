import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";

const signUpSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(6, "Password must have at least 6 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type SignUpForm = z.infer<typeof signUpSchema>;

export default function SignUpScreen() {
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: SignUpForm) {
    try {
      setAuthError(null);
      await signUp(values.email, values.password);
      Alert.alert(
        "Account created",
        "If email confirmation is enabled, check your inbox. Otherwise, you will be signed in automatically.",
      );
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Sign up failed.");
    }
  }

  function PasswordField({
    name,
    label,
    visible,
    onToggle,
  }: {
    name: "password" | "confirmPassword";
    label: string;
    visible: boolean;
    onToggle: () => void;
  }) {
    return (
      <>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.passwordRow}>
          <Controller
            control={control}
            name={name}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.passwordInput}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                secureTextEntry={!visible}
                placeholder={label}
              />
            )}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? `Hide ${label}` : `Show ${label}`}
            onPress={onToggle}
            style={styles.eyeButton}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={24}
              color="#475569"
            />
          </Pressable>
        </View>
        {errors[name] && (
          <Text style={styles.error}>{errors[name]?.message}</Text>
        )}
      </>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Register with email and password.</Text>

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

      <PasswordField
        name="password"
        label="Password"
        visible={showPassword}
        onToggle={() => setShowPassword((current) => !current)}
      />
      <PasswordField
        name="confirmPassword"
        label="Confirm Password"
        visible={showConfirmPassword}
        onToggle={() => setShowConfirmPassword((current) => !current)}
      />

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
          <Text style={styles.primaryButtonText}>Create Account</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.replace("/login")}>
        <Text style={styles.link}>Already have an account? Sign in</Text>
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
  title: { fontSize: 30, fontWeight: "700", color: "#0F172A" },
  subtitle: { marginTop: 6, marginBottom: 20, fontSize: 16, color: "#64748B" },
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
    marginTop: 22,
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
