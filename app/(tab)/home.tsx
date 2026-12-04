import { supabase } from "@/lib/supabase";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";

type JournalEntrySummary = {
  id: string;
  title: string;
  created_at: string;
};

function formatCreatedAt(value: string) {
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntrySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const userId = user?.id;
      let isActive = true;

      if (!userId) {
        setEntries([]);
        setIsLoading(false);
        return () => {
          isActive = false;
        };
      }

      setIsLoading(true);
      setLoadError(null);

      async function loadEntries() {
        try {
          const { data, error } = await supabase
            .from("journal_entries")
            .select("id, title, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false });

          if (!isActive) return;
          if (error) throw error;

          setEntries(data ?? []);
        } catch (error) {
          if (!isActive) return;
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load journal entries. Please try again.",
          );
        } finally {
          if (isActive) setIsLoading(false);
        }
      }

      void loadEntries();
      return () => {
        isActive = false;
      };
    }, [user?.id]),
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        Welcome {user?.user_metadata?.display_name ?? ""}
      </Text>
      {!user?.user_metadata?.display_name && (
        <Text style={styles.message}>
          Please set a display name in the account tab.
        </Text>
      )}
      <Text style={styles.sectionTitle}>Journal Entries</Text>

      {isLoading ? (
        <ActivityIndicator
          accessibilityLabel="Loading journal entries"
          color="#2563EB"
          style={styles.status}
        />
      ) : loadError ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {loadError}
        </Text>
      ) : entries.length === 0 ? (
        <Text style={styles.message}>No journal entries yet.</Text>
      ) : (
        <View style={styles.entryList}>
          {entries.map((entry) => (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              accessibilityLabel={`${entry.title}, created ${formatCreatedAt(entry.created_at)}`}
              onPress={() =>
                router.push({
                  pathname: "/entries/[id]",
                  params: { id: entry.id },
                })
              }
              style={({ pressed }) => [
                styles.entryCard,
                pressed && styles.entryCardPressed,
              ]}
            >
              <Text style={styles.entryTitle}>{entry.title}</Text>
              <Text style={styles.entryDate}>
                {formatCreatedAt(entry.created_at)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: { fontSize: 30, fontWeight: "700", color: "#0F172A" },
  message: { marginTop: 10, fontSize: 16, color: "#475569" },
  sectionTitle: {
    marginTop: 28,
    marginBottom: 14,
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  status: { marginTop: 20 },
  error: { marginTop: 10, color: "#DC2626", fontSize: 15 },
  entryList: { gap: 12 },
  entryCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  entryCardPressed: { opacity: 0.7 },
  entryTitle: { fontSize: 17, fontWeight: "600", color: "#0F172A" },
  entryDate: { marginTop: 8, fontSize: 14, color: "#64748B" },
});
