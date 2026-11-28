import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatItem from "../components/ChatItem";
import { useTheme } from "../context/ThemeContext";
import fallbackChats from "../data/chats.json";

const CHATS_CACHE_KEY = "chats_remote_cache";
const REMOTE_USERS_URL = "https://jsonplaceholder.typicode.com/users";

export default function ChatList({ navigation }) {
  const { colors } = useTheme();
  const [chats, setChats] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadChats = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch(REMOTE_USERS_URL);
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      const users = await response.json();
      const mapped = users.slice(0, 8).map((user, idx) => {
        const localMatch = fallbackChats[idx];
        const initials = user.name
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0].toUpperCase())
          .join("");
        return {
          id: user.id,
          name: user.name,
          avatar: initials || "U",
          unreadCount: localMatch ? localMatch.unreadCount : 0,
          messages: localMatch
            ? localMatch.messages
            : [
                {
                  id: 1,
                  sender: user.name.split(" ")[0],
                  text: `Hey! Reach me at ${user.email}`,
                  time: "09:30 AM",
                },
              ],
        };
      });

      setChats(mapped);
      await AsyncStorage.setItem(CHATS_CACHE_KEY, JSON.stringify(mapped));
    } catch (err) {
      setError(err.message || "Failed to fetch chats");
      try {
        const cached = await AsyncStorage.getItem(CHATS_CACHE_KEY);
        if (cached) {
          setChats(JSON.parse(cached));
        } else {
          setChats(fallbackChats);
        }
      } catch {
        setChats(fallbackChats);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadChats(false);
  }, [loadChats]);

  const filteredChats = chats.filter((chat) =>
    chat.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const openChat = (item) => {
    setChats((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, unreadCount: 0 } : c))
    );
    if (navigation) {
      navigation.navigate("Individual Chat", { chat: item });
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <View style={styles.header}>
        <Text style={[styles.heading, { color: colors.text }]}>Chats</Text>
        <Text style={styles.countBadge}>{chats.length}</Text>
      </View>

      <View style={[styles.searchWrap, { borderBottomColor: colors.border }]}>
        <View style={[styles.searchBox, { backgroundColor: colors.surfaceAlt }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search conversations..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText} numberOfLines={1}>
            Offline cache loaded ({error})
          </Text>
          <Pressable onPress={() => loadChats(false)} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {loading && chats.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading chats...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => String(item.id)}
          refreshing={refreshing}
          onRefresh={() => loadChats(true)}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => openChat(item)}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <ChatItem chat={item} />
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No chats match "{query}"</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 10,
  },
  heading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.5,
  },
  countBadge: {
    backgroundColor: "#eff6ff",
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e2e8f0",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 12,
    gap: 8,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#0f172a",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fef2f2",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#fecaca",
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#b91c1c",
  },
  retryBtn: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
  },
  pressed: {
    opacity: 0.7,
  },
  empty: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: 15,
  },
});
