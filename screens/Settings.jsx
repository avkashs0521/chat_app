import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const PROFILE_KEY = "user_profile";

export default function Settings() {
  const [name, setName] = useState("Avkash Singh");
  const [status, setStatus] = useState("Available");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(PROFILE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.name) setName(parsed.name);
        if (parsed.status) setStatus(parsed.status);
      })
      .catch(() => {});
  }, []);

  const saveProfile = () => {
    AsyncStorage.setItem(PROFILE_KEY, JSON.stringify({ name, status }))
      .then(() => {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          ).catch(() => {});
        }
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 1500);
      })
      .catch(() => {});
  };

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials || "U"}</Text>
        </View>
        <View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.status}>{status}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Display name"
        />
        <TextInput
          style={styles.input}
          value={status}
          onChangeText={setStatus}
          placeholder="Status"
        />
        <Pressable style={styles.saveButton} onPress={saveProfile}>
          <Text style={styles.saveText}>
            {savedNotice ? "Saved!" : "Save Profile"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Device & Platform</Text>
        <Text style={styles.infoText}>OS: {Platform.OS}</Text>
        <Text style={styles.infoText}>Version: {String(Platform.Version)}</Text>
        <Text style={styles.infoText}>
          UI Mode:{" "}
          {Platform.select({
            ios: "Cupertino (iOS)",
            android: "Material (Android)",
            default: "Web",
          })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f8f9",
    padding: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#1f7aec",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  status: {
    fontSize: 14,
    color: "#16a34a",
    marginTop: 2,
  },
  section: {
    marginTop: 16,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6b7280",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
  },
  saveButton: {
    backgroundColor: "#1f7aec",
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },
  saveText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  infoText: {
    fontSize: 14,
    color: "#374151",
  },
});
