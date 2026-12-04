import { supabase } from "@/lib/supabase";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { useAuth } from "../../context/AuthContext";

type JournalEntryRecord = {
  title: string;
  entry: string;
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

export default function JournalEntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const userId = user?.id;
  const [journalEntry, setJournalEntry] = useState<JournalEntryRecord | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    if (!id || !userId) return;

    async function loadEntry() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const { data, error } = await supabase
          .from("journal_entries")
          .select("title, entry, created_at")
          .eq("id", id)
          .eq("user_id", userId)
          .maybeSingle();

        if (!isActive) return;
        if (error) throw error;
        if (!data) {
          setLoadError("This journal entry could not be found.");
          return;
        }

        setJournalEntry(data);
      } catch (error) {
        if (!isActive) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load this journal entry. Please try again.",
        );
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    void loadEntry();
    return () => {
      isActive = false;
    };
  }, [id, userId]);

  if (!id || !userId) {
    return (
      <Text accessibilityRole="alert" style={styles.error}>
        This journal entry could not be found.
      </Text>
    );
  }

  if (isLoading) {
    return (
      <ActivityIndicator
        accessibilityLabel="Loading journal entry"
        color="#2563EB"
        style={styles.status}
      />
    );
  }

  if (loadError || !journalEntry) {
    return (
      <Text accessibilityRole="alert" style={styles.error}>
        {loadError ?? "This journal entry could not be found."}
      </Text>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{journalEntry.title}</Text>
      <Text style={styles.date}>
        {formatCreatedAt(journalEntry.created_at)}
      </Text>
      <Text selectable style={styles.entry}>
        {journalEntry.entry}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  status: { flex: 1 },
  error: {
    flex: 1,
    padding: 24,
    color: "#DC2626",
    fontSize: 16,
    backgroundColor: "#F8FAFC",
  },
  title: { fontSize: 26, fontWeight: "700", color: "#0F172A" },
  date: { marginTop: 8, color: "#64748B", fontSize: 14 },
  entry: {
    marginTop: 24,
    color: "#334155",
    fontSize: 16,
    lineHeight: 25,
  },
});
