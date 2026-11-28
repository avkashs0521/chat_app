# Chat App (Expo React Native)

A mobile chat application built with **Expo** and **React Native**, focusing on mobile UI, navigation, device APIs, and platform-specific features.

## Features

- **Mobile UI:** Chat list with `FlatList`, avatar initials, last-message previews, unread badges, search bar, and sent/received chat bubbles.
- **Navigation:** Bottom Tab Navigator (`Chats` and `Settings`) combined with a Native Stack Navigator (`ChatList` → `IndividualChat`).
- **Device APIs:**
  - `AsyncStorage` for persisting chat messages and user profile settings locally.
  - `expo-haptics` for tactile feedback on message send and profile save.
  - Native `Share` sheet on long-press of any message bubble.
- **Platform-Specific Features:**
  - `KeyboardAvoidingView` configured per platform (`ios` padding).
  - `Platform.OS`, `Platform.Version`, and `Platform.select` for platform-aware shadows/elevation and device info in `Settings`.
  - `SafeAreaProvider` / `SafeAreaView` for notch and status bar handling.

## Project Structure

```text
├── App.js                      # Root navigation (Bottom Tabs + Stack)
├── components/
│   └── ChatItem.jsx            # Chat row component
├── data/
│   └── chats.json              # Initial mock conversations
└── screens/
    ├── ChatList.jsx            # Searchable chat list
    ├── IndividualChat.jsx      # Chat thread, input, typing & auto-reply
    └── Settings.jsx            # Editable profile & device info
```

## Getting Started

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on iOS or Android, or press `i` / `w` in the terminal.
