import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials || "U"}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.status}>{status}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PROFILE</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Display name"
          placeholderTextColor="#94a3b8"
        />
        <TextInput
          style={styles.input}
          value={status}
          onChangeText={setStatus}
          placeholder="Status"
          placeholderTextColor="#94a3b8"
        />
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            savedNotice && styles.savedButton,
            pressed && { opacity: 0.85 },
          ]}
          onPress={saveProfile}
        >
          <Ionicons
            name={savedNotice ? "checkmark-circle" : "save-outline"}
            size={18}
            color="#ffffff"
          />
          <Text style={styles.saveText}>
            {savedNotice ? "Saved!" : "Save Profile"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>DEVICE & PLATFORM</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Operating System</Text>
          <Text style={styles.infoValue}>{Platform.OS}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>OS Version</Text>
          <Text style={styles.infoValue}>{String(Platform.Version)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>UI Mode</Text>
          <Text style={styles.infoValue}>
            {Platform.select({
              ios: "Cupertino (iOS)",
              android: "Material (Android)",
              default: "Web",
            })}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  content: {
    padding: 16,
    gap: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
  },
  name: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0f172a",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 3,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22c55e",
  },
  status: {
    fontSize: 14,
    color: "#16a34a",
    fontWeight: "500",
  },
  section: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: 0.6,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#0f172a",
  },
  saveButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  savedButton: {
    backgroundColor: "#16a34a",
  },
  saveText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#f1f5f9",
  },
  infoLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
});
