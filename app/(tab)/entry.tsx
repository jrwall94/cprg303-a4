import { supabase } from "@/lib/supabase";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { z } from "zod";

const journalEntrySchema = z.object({
  title: z.string().trim().min(1, "Enter a title."),
  entry: z.string().trim().min(1, "Write your journal entry."),
});

type JournalEntryForm = z.infer<typeof journalEntrySchema>;

export default function JournalEntry() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<JournalEntryForm>({
    resolver: zodResolver(journalEntrySchema),
    defaultValues: { title: "", entry: "" },
    mode: "onBlur",
  });

  const onSubmit = async (data: JournalEntryForm) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("journal_entries").insert([
        {
          title: data.title,
          entry: data.entry,
        },
      ]);
      if (error) throw error;
      Alert.alert("Success", "Journey entry submitted successfully!");
      reset();
    } catch (error: any) {
      Alert.alert("Submission Error", error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Create your journal entry</Text>

      <Text style={styles.label}>Title</Text>
      <Controller
        control={control}
        name="title"
        render={({ field: { onBlur, onChange, value } }) => (
          <TextInput
            accessibilityLabel="Journal entry title"
            style={styles.input}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            autoCapitalize="sentences"
            placeholder="Entry title"
            returnKeyType="next"
          />
        )}
      />
      {errors.title && <Text style={styles.error}>{errors.title.message}</Text>}

      <Text style={styles.label}>Entry</Text>
      <Controller
        control={control}
        name="entry"
        render={({ field: { onBlur, onChange, value } }) => (
          <TextInput
            accessibilityLabel="Journal entry"
            style={[styles.input, styles.entryInput]}
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            autoCapitalize="sentences"
            multiline
            placeholder="Write your thoughts..."
            textAlignVertical="top"
          />
        )}
      />
      {errors.entry && <Text style={styles.error}>{errors.entry.message}</Text>}
      <Pressable
        style={styles.button}
        onPress={() => {
          void handleSubmit(onSubmit)();
        }}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Submit Journal Entry</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: { fontSize: 24, fontWeight: "700", color: "#0F172A" },
  label: {
    marginTop: 20,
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
    color: "#0F172A",
  },
  entryInput: {
    minHeight: 220,
  },
  error: { marginTop: 5, color: "#DC2626" },
  button: {
    marginTop: 24,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#2563EB",
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
});
