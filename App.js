import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>Chats</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.placeholder}>Loading chats...</Text>
        </View>
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    backgroundColor: "#ffffff",
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
  },
  body: {
    flex: 1,
    backgroundColor: "#f6f8f9",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    fontSize: 15,
    color: "#6b7280",
  },
});
