import { Platform, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

const AVATAR_COLORS = [
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#059669",
  "#d97706",
  "#0891b2",
  "#4f46e5",
  "#dc2626",
];

export default function ChatItem({ chat }) {
  const { colors } = useTheme();
  const lastMessage = chat.messages[chat.messages.length - 1];
  const avatarBg = AVATAR_COLORS[(chat.id - 1) % AVATAR_COLORS.length];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
        <Text style={styles.avatarText}>{chat.avatar}</Text>
        <View
          style={[styles.onlineDot, { borderColor: colors.surface }]}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {chat.name}
          </Text>
          <Text
            style={[
              styles.time,
              { color: colors.textMuted },
              chat.unreadCount > 0 && { color: colors.primary, fontWeight: "600" },
            ]}
          >
            {lastMessage?.time}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <Text
            style={[styles.message, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {lastMessage
              ? `${lastMessage.sender === "me" ? "You: " : ""}${lastMessage.text}`
              : "No messages yet"}
          </Text>

          {chat.unreadCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{chat.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e5e7eb",
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  avatarText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
  },
  onlineDot: {
    position: "absolute",
    right: 1,
    bottom: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: "#22c55e",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: Platform.OS === "ios" ? "600" : "700",
    color: "#0f172a",
    flex: 1,
  },
  message: {
    fontSize: 14,
    color: "#64748b",
    flex: 1,
  },
  time: {
    fontSize: 12,
    color: "#94a3b8",
    marginLeft: 8,
  },
  timeUnread: {
    color: "#2563eb",
    fontWeight: "600",
  },
  badge: {
    backgroundColor: "#2563eb",
    borderRadius: 11,
    minWidth: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
});
