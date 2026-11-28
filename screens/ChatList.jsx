import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import ChatItem from "../components/ChatItem";
import initialChats from "../data/chats.json";

export default function ChatList({ navigation }) {
  const [chats] = useState(initialChats);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Chats</Text>
      <FlatList
        data={chats}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              if (navigation) {
                navigation.navigate("Individual Chat", { chat: item });
              }
            }}
          >
            <ChatItem chat={item} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    paddingHorizontal: 20,
    paddingVertical: 14,
    color: "#111827",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
});
