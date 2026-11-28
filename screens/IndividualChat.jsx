import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useHeaderHeight } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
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
  const storageKey = `chat_messages_${chat.id}`;
  const headerHeight = useHeaderHeight();
  const [messages, setMessages] = useState(chat.messages);
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef(null);
  const timersRef = useRef([]);

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((saved) => {
        if (saved) setMessages(JSON.parse(saved));
      })
      .catch(() => {});
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, [storageKey]);

  const sendMessage = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newMessage = {
      id: Date.now(),
      sender: "me",
      text: trimmed,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const updated = [...messages, newMessage];
    setMessages(updated);
    setText("");
    AsyncStorage.setItem(storageKey, JSON.stringify(updated)).catch(() => {});
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    const firstName = chat.name.split(" ")[0];
    const t1 = setTimeout(() => setIsTyping(true), 500);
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
        AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => {});
        return next;
      });
    }, 1500);
    timersRef.current.push(t1, t2);
  };

  const shareMessage = (messageText) => {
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
        <View>
          <Text style={[styles.title, { color: colors.text }]}>{chat.name}</Text>
          <Text style={styles.subtitle}>
            {isTyping ? "typing..." : "Online"}
          </Text>
        </View>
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
              style={[
                styles.bubble,
                isMe
                  ? [styles.mine, { backgroundColor: colors.mineBubble }]
                  : [styles.theirs, { backgroundColor: colors.theirsBubble }],
              ]}
            >
              <Text
                style={[
                  styles.text,
                  { color: colors.text },
                  isMe && styles.mineText,
                ]}
              >
                {item.text}
              </Text>
              <Text
                style={[
                  styles.time,
                  { color: colors.textMuted },
                  isMe && styles.mineTime,
                ]}
              >
                {item.time}
              </Text>
            </Pressable>
          );
        }}
      />

      {isTyping && (
        <Text style={[styles.typing, { color: colors.textSecondary }]}>
          {chat.name.split(" ")[0]} is typing…
        </Text>
      )}

      <View
        style={[
          styles.inputBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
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
          disabled={!text.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            !text.trim() && styles.sendDisabled,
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
  text: {
    fontSize: 15,
    lineHeight: 20,
    color: "#0f172a",
  },
  mineText: {
    color: "#ffffff",
  },
  time: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 3,
    alignSelf: "flex-end",
  },
  mineTime: {
    color: "rgba(255,255,255,0.75)",
  },
  typing: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    color: "#64748b",
    fontSize: 13,
    fontStyle: "italic",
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
