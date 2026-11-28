import AsyncStorage from "@react-native-async-storage/async-storage";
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
import { useHeaderHeight } from "@react-navigation/elements";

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
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={headerHeight}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{chat.avatar}</Text>
        </View>
        <Text style={styles.title}>{chat.name}</Text>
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
              style={[styles.bubble, isMe ? styles.mine : styles.theirs]}
            >
              <Text style={[styles.text, isMe && styles.mineText]}>
                {item.text}
              </Text>
              <Text style={[styles.time, isMe && styles.mineText]}>
                {item.time}
              </Text>
            </Pressable>
          );
        }}
      />

      {isTyping && (
        <Text style={styles.typing}>
          {chat.name.split(" ")[0]} is typing…
        </Text>
      )}

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type a message"
          placeholderTextColor="#9aa7ae"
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
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f8f9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e3e8eb",
    backgroundColor: "#ffffff",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1f7aec",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  list: {
    padding: 12,
  },
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginVertical: 4,
  },
  theirs: {
    alignSelf: "flex-start",
    backgroundColor: "#e7ecef",
  },
  mine: {
    alignSelf: "flex-end",
    backgroundColor: "#1f7aec",
  },
  text: {
    fontSize: 16,
    color: "#13212b",
  },
  mineText: {
    color: "#ffffff",
  },
  time: {
    fontSize: 11,
    color: "#6d7d87",
    marginTop: 2,
    alignSelf: "flex-end",
  },
  typing: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    color: "#6d7d87",
    fontStyle: "italic",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: "#e3e8eb",
    backgroundColor: "#ffffff",
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    paddingHorizontal: 16,
    backgroundColor: "#f1f4f6",
    fontSize: 16,
    color: "#111827",
  },
  sendButton: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 21,
    backgroundColor: "#1f7aec",
    justifyContent: "center",
  },
  sendDisabled: {
    backgroundColor: "#a9c8f3",
  },
  sendText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
