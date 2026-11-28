import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import ChatList from "./screens/ChatList";
import IndividualChat from "./screens/IndividualChat";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Chat List"
            component={ChatList}
            options={{ title: "Chats" }}
          />
          <Stack.Screen
            name="Individual Chat"
            component={IndividualChat}
            options={({ route }) => ({ title: route.params.chat.name })}
          />
        </Stack.Navigator>
        <StatusBar style="dark" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
