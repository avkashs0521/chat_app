import * as Notifications from "expo-notifications";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const NotificationContext = createContext({
  permissionStatus: "undetermined",
  setActiveChatId: () => {},
  notifyIncomingMessage: async () => {},
});

export function NotificationProvider({ children, navigationRef }) {
  const [permissionStatus, setPermissionStatus] = useState("undetermined");
  const activeChatIdRef = useRef(null);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      appStateRef.current = nextState;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") return;

    Notifications.getPermissionsAsync()
      .then(({ status }) => {
        if (status === "granted") {
          setPermissionStatus("granted");
          return null;
        }
        return Notifications.requestPermissionsAsync();
      })
      .then((res) => {
        if (res) setPermissionStatus(res.status);
      })
      .catch(() => {});

    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const chat = response.notification.request.content.data?.chat;
        if (chat && navigationRef?.current?.isReady()) {
          navigationRef.current.navigate("Chats", {
            screen: "Individual Chat",
            params: { chat },
          });
        }
      }
    );

    return () => responseSub.remove();
  }, [navigationRef]);

  const setActiveChatId = (id) => {
    activeChatIdRef.current = id;
  };

  const notifyIncomingMessage = async (chat, text) => {
    if (Platform.OS === "web" || permissionStatus !== "granted") return;

    // Avoid redundant alerts when user is already viewing this chat in foreground
    const isViewingThisChat =
      appStateRef.current === "active" && activeChatIdRef.current === chat.id;
    if (isViewingThisChat) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: chat.name,
        body: text,
        data: { chat },
      },
      trigger: null,
    }).catch(() => {});
  };

  return (
    <NotificationContext.Provider
      value={{ permissionStatus, setActiveChatId, notifyIncomingMessage }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
