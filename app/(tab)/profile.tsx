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
  email: string;
};

export default function ProfileScreen() {
  const { user } = useAuth();

  const { control, handleSubmit } = useForm<ProfileForm>({
    defaultValues: {
      name: "",
      email: user?.email ?? "",
    },
  });

  function onSubmit(values: ProfileForm) {
    Alert.alert("Profile values", `${values.name}\n${values.email}`);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.help}>
        The signed-in email is pre-filled from AuthContext.
      </Text>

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
          />
        )}
      />

      <Pressable
        style={styles.button}
        onPress={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <Text style={styles.buttonText}>Save Profile</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#F8FAFC" },
  title: { marginTop: 24, fontSize: 30, fontWeight: "700", color: "#0F172A" },
  help: { marginTop: 8, marginBottom: 18, color: "#64748B" },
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
});
