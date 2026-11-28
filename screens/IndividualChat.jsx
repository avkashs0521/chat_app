import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useHeaderHeight } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNotifications } from "../context/NotificationContext";
import { useTheme } from "../context/ThemeContext";

const REPLIES = [
  "Okay 👍",
  "Sounds good!",
  "Haha, true",
  "On my way",
  "Let me check and tell you",
  "Can we talk after class?",
  "Done!",
];

export default function IndividualChat({ route }) {
  const { chat } = route.params;
  const { colors } = useTheme();
  const { setActiveChatId, notifyIncomingMessage } = useNotifications();
  const storageKey = `chat_messages_${chat.id}`;
  const headerHeight = useHeaderHeight();
  const [messages, setMessages] = useState(chat.messages);
  const [text, setText] = useState("");
  const [pendingImage, setPendingImage] = useState(null);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef(null);
  const timersRef = useRef([]);

  useEffect(() => {
    setActiveChatId(chat.id);
    AsyncStorage.getItem(storageKey)
      .then((saved) => {
        if (saved) setMessages(JSON.parse(saved));
      })
      .catch(() => {});
    return () => {
      setActiveChatId(null);
      timersRef.current.forEach(clearTimeout);
    };
  }, [chat.id, storageKey, setActiveChatId]);

  const persistMessages = (next) => {
    AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => {});
  };

  const deliverMessage = (msgId, shouldFail) => {
    const t = setTimeout(() => {
      setMessages((prev) => {
        const next = prev.map((m) =>
          m.id === msgId ? { ...m, status: shouldFail ? "failed" : "sent" } : m
        );
        persistMessages(next);
        return next;
      });
    }, 500);
    timersRef.current.push(t);
  };

  const triggerAutoReply = () => {
    const firstName = chat.name.split(" ")[0];
    const t1 = setTimeout(() => setIsTyping(true), 600);
    const t2 = setTimeout(() => {
      setIsTyping(false);
      const replyText = REPLIES[Math.floor(Math.random() * REPLIES.length)];
      const replyMessage = {
        id: Date.now() + 1,
        sender: firstName,
        text: replyText,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => {
        const next = [...prev, replyMessage];
        persistMessages(next);
        return next;
      });
      notifyIncomingMessage(chat, replyText);
    }, 1800);
    timersRef.current.push(t1, t2);
  };

  const sendMessage = () => {
    const trimmed = text.trim();
    if (!trimmed && !pendingImage) return;

    const msgId = Date.now();
    const newMessage = {
      id: msgId,
      sender: "me",
      text: trimmed,
      imageUri: pendingImage,
      status: "sending",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const updated = [...messages, newMessage];
    setMessages(updated);
    setText("");
    setPendingImage(null);
    persistMessages(updated);

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    deliverMessage(msgId, simulateOffline);
    if (!simulateOffline) {
      triggerAutoReply();
    }
  };

  const retryMessage = (msgId) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: "sending" } : m))
    );
    deliverMessage(msgId, false);
    triggerAutoReply();
  };

  const pickImage = async (useCamera) => {
    try {
      const perm = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (perm.status !== "granted") {
        Alert.alert(
          "Permission Required",
          useCamera
            ? "Camera access was denied. Enable it in device settings to take photos."
            : "Photo library access was denied. Enable it in device settings to attach images."
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            quality: 0.7,
          });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setPendingImage(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Media Unavailable", "Could not open media picker here.");
    }
  };

  const shareMessage = (messageText) => {
    if (!messageText) return;
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }
    Share.share({ message: messageText }).catch(() => {});
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.surfaceAlt }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={headerHeight}
    >
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{chat.avatar}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>{chat.name}</Text>
          <Text style={styles.subtitle}>
            {isTyping ? "typing..." : simulateOffline ? "Offline mode" : "Online"}
          </Text>
        </View>
        <Pressable
          onPress={() => setSimulateOffline((v) => !v)}
          style={[
            styles.modeBadge,
            simulateOffline && styles.modeBadgeOffline,
          ]}
        >
          <Ionicons
            name={simulateOffline ? "cloud-offline-outline" : "wifi-outline"}
            size={15}
            color={simulateOffline ? "#dc2626" : "#16a34a"}
          />
          <Text
            style={[
              styles.modeText,
              { color: simulateOffline ? "#dc2626" : "#16a34a" },
            ]}
          >
            {simulateOffline ? "Offline" : "Online"}
          </Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
        renderItem={({ item }) => {
          const isMe = item.sender === "me";
          return (
            <Pressable
              onLongPress={() => shareMessage(item.text)}
              onPress={() => {
                if (isMe && item.status === "failed") retryMessage(item.id);
              }}
              style={[
                styles.bubble,
                isMe
                  ? [styles.mine, { backgroundColor: colors.mineBubble }]
                  : [styles.theirs, { backgroundColor: colors.theirsBubble }],
              ]}
            >
              {item.imageUri && (
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.bubbleImage}
                />
              )}
              {!!item.text && (
                <Text
                  style={[
                    styles.text,
                    { color: colors.text },
                    isMe && styles.mineText,
                  ]}
                >
                  {item.text}
                </Text>
              )}
              <View style={styles.metaRow}>
                <Text
                  style={[
                    styles.time,
                    { color: colors.textMuted },
                    isMe && styles.mineTime,
                  ]}
                >
                  {item.time}
                </Text>
                {isMe && item.status && (
                  <Text
                    style={[
                      styles.statusLabel,
                      item.status === "failed" && styles.failedLabel,
                    ]}
                  >
                    {item.status === "sending"
                      ? "· Sending"
                      : item.status === "failed"
                      ? "· Failed (Tap to retry)"
                      : "· Sent"}
                  </Text>
                )}
              </View>
            </Pressable>
          );
        }}
      />

      {isTyping && (
        <Text style={[styles.typing, { color: colors.textSecondary }]}>
          {chat.name.split(" ")[0]} is typing…
        </Text>
      )}

      {pendingImage && (
        <View
          style={[
            styles.previewBar,
            { backgroundColor: colors.surface, borderTopColor: colors.border },
          ]}
        >
          <Image source={{ uri: pendingImage }} style={styles.previewThumb} />
          <Text style={[styles.previewText, { color: colors.textSecondary }]}>
            Image ready to send
          </Text>
          <Pressable onPress={() => setPendingImage(null)} hitSlop={8}>
            <Ionicons name="close-circle" size={22} color="#ef4444" />
          </Pressable>
        </View>
      )}

      <View
        style={[
          styles.inputBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <Pressable onPress={() => pickImage(false)} hitSlop={6}>
          <Ionicons name="image-outline" size={24} color={colors.textSecondary} />
        </Pressable>
        <Pressable onPress={() => pickImage(true)} hitSlop={6}>
          <Ionicons name="camera-outline" size={24} color={colors.textSecondary} />
        </Pressable>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.surfaceAlt, color: colors.text },
          ]}
          placeholder="Message..."
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={setText}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
        />
        <Pressable
          onPress={sendMessage}
          disabled={!text.trim() && !pendingImage}
          style={({ pressed }) => [
            styles.sendButton,
            !text.trim() && !pendingImage && styles.sendDisabled,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Ionicons name="send" size={18} color="#ffffff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 12,
    color: "#22c55e",
    fontWeight: "500",
  },
  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#f0fdf4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  modeBadgeOffline: {
    backgroundColor: "#fef2f2",
  },
  modeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  list: {
    padding: 14,
    gap: 4,
  },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    marginVertical: 2,
  },
  theirs: {
    alignSelf: "flex-start",
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 4,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 1 },
      },
      android: { elevation: 1 },
    }),
  },
  mine: {
    alignSelf: "flex-end",
    backgroundColor: "#2563eb",
    borderBottomRightRadius: 4,
  },
  bubbleImage: {
    width: 190,
    height: 140,
    borderRadius: 12,
    marginBottom: 6,
  },
  text: {
    fontSize: 15,
    lineHeight: 20,
    color: "#0f172a",
  },
  mineText: {
    color: "#ffffff",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 3,
  },
  time: {
    fontSize: 11,
    color: "#94a3b8",
  },
  mineTime: {
    color: "rgba(255,255,255,0.75)",
  },
  statusLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "600",
  },
  failedLabel: {
    color: "#fecaca",
  },
  typing: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    color: "#64748b",
    fontSize: 13,
    fontStyle: "italic",
  },
  previewBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  previewThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  previewText: {
    flex: 1,
    fontSize: 13,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    paddingHorizontal: 16,
    backgroundColor: "#f1f5f9",
    fontSize: 15,
    color: "#0f172a",
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  sendDisabled: {
    backgroundColor: "#93c5fd",
  },
});
