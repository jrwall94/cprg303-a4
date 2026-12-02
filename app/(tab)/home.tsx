import { StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
export default function HomeScreen() {
  const { user } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.message}>You are signed in.</Text>
      {user?.email && <Text style={styles.email}>{user.email}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: { fontSize: 30, fontWeight: "700", color: "#0F172A" },
  message: { marginTop: 10, fontSize: 17, color: "#475569" },
  email: { marginTop: 8, fontSize: 16, fontWeight: "600", color: "#2563EB" },
});
