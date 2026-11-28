import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import ChatList from "./screens/ChatList";
import IndividualChat from "./screens/IndividualChat";
import Settings from "./screens/Settings";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ChatsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Chat List"
        component={ChatList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Individual Chat"
        component={IndividualChat}
        options={({ route }) => ({ title: route.params.chat.name })}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarActiveTintColor: "#1f7aec",
            tabBarInactiveTintColor: "#6b7280",
            tabBarIcon: ({ color, size }) => {
              const icon =
                route.name === "Chats"
                  ? "chatbubbles-outline"
                  : "settings-outline";
              return <Ionicons name={icon} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="Chats"
            component={ChatsStack}
            options={{ headerShown: false }}
          />
          <Tab.Screen name="Settings" component={Settings} />
        </Tab.Navigator>
        <StatusBar style="dark" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
