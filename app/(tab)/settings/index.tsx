import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../../context/AuthContext";

export default function SettingsScreen() {
  const { signOut } = useAuth();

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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Pressable style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#F8FAFC" },
  title: { marginTop: 24, fontSize: 30, fontWeight: "700", color: "#0F172A" },
  signOutButton: {
    marginTop: 28,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#DC2626",
  },
  signOutText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});
