import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  Animated,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";

const MOCK_MESSAGES = [
  { id: "1", user: "Arjun M.", avatar: "A", text: "Anyone working on AI for climate? I need a ML engineer!", time: "2m", mine: false },
  { id: "2", user: "Priya S.", avatar: "P", text: "Check out HealthStack project — we still need a backend dev 🙏", time: "5m", mine: false },
  { id: "3", user: "You", avatar: "Y", text: "Looking for UI/UX collab for my EdTech project. DM me!", time: "8m", mine: true },
  { id: "4", user: "Kavitha R.", avatar: "K", text: "DeFi Yield Optimizer is live on mainnet! 🎉 Looking for co-founders.", time: "12m", mine: false },
  { id: "5", user: "Rohan S.", avatar: "R", text: "Anyone from Pune interested in a robotics meetup next week?", time: "18m", mine: false },
  { id: "6", user: "Sneha P.", avatar: "S", text: "AgriBot just got Startup India recognition! So happy 🌾", time: "25m", mine: false },
  { id: "7", user: "Divya N.", avatar: "D", text: "Skill Credits exchange: I offer UI/UX for Node.js help. Interested?", time: "32m", mine: false },
];

export function FAB() {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const bottomPad = Platform.OS === "web" ? 84 + 16 : insets.bottom + 84 + 8;

  const handleOpen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setOpen(true);
  };

  const sendMessage = () => {
    if (!inputText.trim()) return;
    const newMsg = {
      id: Date.now().toString(),
      user: "You",
      avatar: "Y",
      text: inputText.trim(),
      time: "now",
      mine: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
  };

  return (
    <>
      {/* Floating Button */}
      <Animated.View style={[styles.fabWrapper, { bottom: bottomPad, transform: [{ scale: scaleAnim }] }]}>
        <Pressable onPress={handleOpen} style={styles.fab}>
          <LinearGradient
            colors={["#4338CA", "#6366F1"]}
            style={styles.fabGradient}
          >
            <MaterialCommunityIcons name="forum-outline" size={22} color="#fff" />
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {/* Chat Modal */}
      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View style={[styles.chatPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            {/* Header */}
            <View style={[styles.chatHeader, { borderBottomColor: theme.separator }]}>
              <View style={styles.chatHeaderLeft}>
                <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.chatHeaderIcon}>
                  <MaterialCommunityIcons name="forum-outline" size={18} color="#fff" />
                </LinearGradient>
                <View>
                  <Text style={[styles.chatTitle, { color: theme.text }]}>Global Community</Text>
                  <Text style={[styles.chatSub, { color: theme.textMuted }]}>2,847 builders online</Text>
                </View>
              </View>
              <Pressable onPress={() => setOpen(false)} style={[styles.closeBtn, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="x" size={18} color={theme.textSecondary} />
              </Pressable>
            </View>

            {/* Messages */}
            <FlatList
              data={messages}
              keyExtractor={(m) => m.id}
              style={styles.msgList}
              contentContainerStyle={{ padding: 16, gap: 12 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={[styles.msgRow, item.mine && styles.msgRowMine]}>
                  {!item.mine && (
                    <View style={[styles.msgAvatar, { backgroundColor: theme.primary }]}>
                      <Text style={styles.msgAvatarText}>{item.avatar}</Text>
                    </View>
                  )}
                  <View style={[
                    styles.msgBubble,
                    { backgroundColor: item.mine ? theme.primary : theme.backgroundSecondary },
                    item.mine && styles.msgBubbleMine,
                  ]}>
                    {!item.mine && (
                      <Text style={[styles.msgUser, { color: theme.primary }]}>{item.user}</Text>
                    )}
                    <Text style={[styles.msgText, { color: item.mine ? "#fff" : theme.text }]}>
                      {item.text}
                    </Text>
                    <Text style={[styles.msgTime, { color: item.mine ? "rgba(255,255,255,0.6)" : theme.textMuted }]}>
                      {item.time}
                    </Text>
                  </View>
                </View>
              )}
            />

            {/* Input */}
            <View style={[styles.inputRow, { borderTopColor: theme.separator, backgroundColor: theme.card }]}>
              <TextInput
                style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="Message the community..."
                placeholderTextColor={theme.textMuted}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={300}
              />
              <Pressable
                onPress={sendMessage}
                style={[styles.sendBtn, { backgroundColor: inputText.trim() ? theme.primary : theme.backgroundTertiary }]}
              >
                <Feather name="send" size={16} color="#fff" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fabWrapper: {
    position: "absolute",
    right: 20,
    zIndex: 500,
  },
  fab: {
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(2,6,23,0.6)",
  },
  chatPanel: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "75%",
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: "hidden",
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
  },
  chatHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  chatHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  chatTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  chatSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  msgList: {
    flex: 1,
  },
  msgRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  msgRowMine: {
    flexDirection: "row-reverse",
  },
  msgAvatar: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  msgAvatarText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  msgBubble: {
    maxWidth: "78%",
    borderRadius: 14,
    borderBottomLeftRadius: 4,
    padding: 10,
    gap: 3,
  },
  msgBubbleMine: {
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 4,
  },
  msgUser: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  msgText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  msgTime: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    alignSelf: "flex-end",
    marginTop: 2,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    maxHeight: 80,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
