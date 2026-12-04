import { supabase } from "@/lib/supabase";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";

type ProfileForm = {
  name: string;
};

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      Alert.alert(
        "Sign out failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  }

  const { control, handleSubmit } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.user_metadata?.display_name ?? "",
    },
  });

  async function onSubmit(values: ProfileForm) {
    await supabase.auth.updateUser({
      data: {
        display_name: values.name,
      },
    });
    window.alert("Display name updated successfully");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.label}>Email</Text>
      <Text style={styles.email}>{user?.email ?? "No email registered"}</Text>
      <Text style={styles.label}>Name</Text>
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            placeholder="Your name"
          />
        )}
      />

      <Pressable
        style={styles.button}
        onPress={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <Text style={styles.buttonText}>Update Profile</Text>
      </Pressable>
      <Pressable style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#F8FAFC" },
  title: { marginTop: 24, fontSize: 30, fontWeight: "700", color: "#0F172A" },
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
  button: {
    marginTop: 24,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#2563EB",
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  email: { fontSize: 16, fontWeight: "600", color: "#2563EB" },
  signOutButton: {
    marginTop: "auto",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#DC2626",
  },
  signOutText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});
