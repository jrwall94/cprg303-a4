import { Stack, useRouter, useSegments } from "expo-router";
import { PropsWithChildren, useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";

function AuthGuard({ children }: PropsWithChildren) {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const isProtectedRoute =
      segments[0] === "(tab)" || segments[0] === "entries";
    const onPublicAuthScreen =
      segments[0] === "login" || segments[0] === "signup";

    if (!session && isProtectedRoute) {
      router.replace("/login");
    } else if (session && onPublicAuthScreen) {
      router.replace("/(tab)/home");
    }
  }, [session, isLoading, segments, router]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="(tab)" />
          <Stack.Screen
            name="entries/[id]"
            options={{
              headerShown: true,
              title: "Journal Entry",
              headerStyle: { backgroundColor: "#F8FAFC" },
              headerTintColor: "#0F172A",
              headerShadowVisible: false,
            }}
          />
        </Stack>
      </AuthGuard>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
});
