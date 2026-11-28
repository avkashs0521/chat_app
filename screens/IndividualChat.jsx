import { StyleSheet, Text, View } from "react-native";

export default function IndividualChat({ route }) {
  const { chat } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{chat.name}</Text>
      <Text style={styles.subtitle}>
        {chat.messages.length} messages in conversation
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f8f9",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 6,
  },
});
