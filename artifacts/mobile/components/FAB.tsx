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
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";

// ─── Channel definitions ──────────────────────────────────────────────
interface Channel {
  id: string;
  name: string;
  icon: string;
  iconLib: "feather" | "mci";
  accent: string;
  desc: string;
  online: number;
  messages: ChatMessage[];
}

interface ChatMessage {
  id: string;
  user: string;
  avatar: string;
  text: string;
  time: string;
  mine: boolean;
}

const CHANNELS: Channel[] = [
  {
    id: "global",
    name: "Global Arena",
    icon: "earth",
    iconLib: "mci",
    accent: "#6366F1",
    desc: "General discussions for all builders",
    online: 2847,
    messages: [
      { id: "1", user: "Arjun M.", avatar: "A", text: "Anyone working on AI for climate? I need a ML engineer!", time: "2m", mine: false },
      { id: "2", user: "Priya S.", avatar: "P", text: "Check out HealthStack project — we still need a backend dev 🙏", time: "5m", mine: false },
      { id: "3", user: "You", avatar: "Y", text: "Looking for UI/UX collab for my EdTech project. DM me!", time: "8m", mine: true },
      { id: "4", user: "Kavitha R.", avatar: "K", text: "DeFi Yield Optimizer is live on mainnet! 🎉 Looking for co-founders.", time: "12m", mine: false },
      { id: "5", user: "Rohan S.", avatar: "R", text: "Anyone from Pune interested in a robotics meetup next week?", time: "18m", mine: false },
    ],
  },
  {
    id: "tech",
    name: "Tech & Dev",
    icon: "code-braces",
    iconLib: "mci",
    accent: "#06B6D4",
    desc: "Programming, hardware & open-source",
    online: 1204,
    messages: [
      { id: "1", user: "Rahul D.", avatar: "R", text: "Anyone using LangChain for their project? Hit a RAG issue.", time: "1m", mine: false },
      { id: "2", user: "Ananya K.", avatar: "A", text: "React Native or Flutter for cross-platform? New to mobile.", time: "4m", mine: false },
      { id: "3", user: "You", avatar: "Y", text: "I'd go RN — better JS ecosystem for rapid prototyping.", time: "6m", mine: true },
      { id: "4", user: "Dev B.", avatar: "D", text: "We're open-sourcing our backend today! Node + Postgres stack.", time: "14m", mine: false },
    ],
  },
  {
    id: "finance",
    name: "Finance & Investment",
    icon: "currency-inr",
    iconLib: "mci",
    accent: "#22C55E",
    desc: "Funding, valuation & investor connects",
    online: 673,
    messages: [
      { id: "1", user: "Siddharth K.", avatar: "S", text: "Startup India seed round applications are open. Link in bio.", time: "3m", mine: false },
      { id: "2", user: "Meera P.", avatar: "M", text: "What's a typical pre-seed valuation for a SaaS with 200 beta users?", time: "9m", mine: false },
      { id: "3", user: "Vikram A.", avatar: "V", text: "We just closed ₹85L angel round! Thank you Cobuild community 🙏", time: "20m", mine: false },
      { id: "4", user: "You", avatar: "Y", text: "Congrats Vikram! What deck format worked for your angels?", time: "22m", mine: true },
    ],
  },
  {
    id: "design",
    name: "Design & UI",
    icon: "palette-outline",
    iconLib: "mci",
    accent: "#F97316",
    desc: "Aesthetics, UX research & visual systems",
    online: 891,
    messages: [
      { id: "1", user: "Anika S.", avatar: "A", text: "Sharing my Figma library for Indian language typography. Anyone need it?", time: "2m", mine: false },
      { id: "2", user: "Tanmay R.", avatar: "T", text: "Brutalist vs Bento — what's trending for 2026 dashboards?", time: "7m", mine: false },
      { id: "3", user: "You", avatar: "Y", text: "Bento all the way. Clean hierarchy, each element has its own space.", time: "9m", mine: true },
      { id: "4", user: "Leena M.", avatar: "L", text: "Just dropped a 48-icon set for fintech apps. Open for collab!", time: "15m", mine: false },
    ],
  },
];

// ─── Chat View ────────────────────────────────────────────────────────
function ChatView({ channel, onBack }: { channel: Channel; onBack: () => void }) {
  const { theme } = useTheme();
  const [messages, setMessages] = useState<ChatMessage[]>(channel.messages);
  const [inputText, setInputText] = useState("");
  const listRef = useRef<FlatList>(null);

  const sendMessage = () => {
    if (!inputText.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      user: "You", avatar: "Y",
      text: inputText.trim(), time: "now", mine: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      {/* Channel Header */}
      <View style={[styles.chatHeader, { borderBottomColor: theme.separator }]}>
        <Pressable onPress={onBack} style={[styles.backBtn, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="arrow-left" size={18} color={theme.text} />
        </Pressable>
        <View style={[styles.channelIconSm, { backgroundColor: `${channel.accent}20` }]}>
          <MaterialCommunityIcons name={channel.icon as any} size={16} color={channel.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.chatTitle, { color: theme.text }]}>{channel.name}</Text>
          <View style={styles.onlineRow}>
            <View style={[styles.onlineDot, { backgroundColor: "#22C55E" }]} />
            <Text style={[styles.chatSub, { color: theme.textMuted }]}>
              {channel.online.toLocaleString()} online
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[styles.msgRow, item.mine && styles.msgRowMine]}>
            {!item.mine && (
              <View style={[styles.msgAvatar, { backgroundColor: channel.accent }]}>
                <Text style={styles.msgAvatarText}>{item.avatar}</Text>
              </View>
            )}
            <View style={[
              styles.msgBubble,
              { backgroundColor: item.mine ? channel.accent : theme.backgroundSecondary },
              item.mine && styles.msgBubbleMine,
            ]}>
              {!item.mine && (
                <Text style={[styles.msgUser, { color: channel.accent }]}>{item.user}</Text>
              )}
              <Text style={[styles.msgText, { color: item.mine ? "#fff" : theme.text }]}>
                {item.text}
              </Text>
              <Text style={[styles.msgTime, { color: item.mine ? "rgba(255,255,255,0.55)" : theme.textMuted }]}>
                {item.time}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Input */}
      <View style={[styles.inputRow, { borderTopColor: theme.separator, backgroundColor: theme.card }]}>
        <TextInput
          style={[styles.msgInput, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.cardBorder }]}
          placeholder={`Message ${channel.name}...`}
          placeholderTextColor={theme.textMuted}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
          multiline
          maxLength={300}
        />
        <Pressable
          onPress={sendMessage}
          style={[styles.sendBtn, { backgroundColor: inputText.trim() ? channel.accent : theme.backgroundTertiary }]}
        >
          <Feather name="send" size={15} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Hub Home ─────────────────────────────────────────────────────────
function HubHome({
  onSelectChannel,
  onClose,
}: {
  onSelectChannel: (ch: Channel) => void;
  onClose: () => void;
}) {
  const { theme } = useTheme();

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Hub Header */}
      <View style={[styles.hubHeader, { borderBottomColor: theme.separator }]}>
        <View style={styles.hubHeaderLeft}>
          <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.hubIconBg}>
            <MaterialCommunityIcons name="forum-outline" size={20} color="#fff" />
          </LinearGradient>
          <View>
            <Text style={[styles.hubTitle, { color: theme.text }]}>Community Hub</Text>
            <Text style={[styles.hubSub, { color: theme.textMuted }]}>5,615 builders online now</Text>
          </View>
        </View>
        <Pressable onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="x" size={18} color={theme.textSecondary} />
        </Pressable>
      </View>

      <Text style={[styles.channelsSectionLabel, { color: theme.textMuted }]}>CHANNELS</Text>

      {CHANNELS.map((ch) => (
        <Pressable
          key={ch.id}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onSelectChannel(ch);
          }}
          style={({ pressed }) => [
            styles.channelRow,
            { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
            pressed && { opacity: 0.82 },
          ]}
        >
          <View style={[styles.channelIcon, { backgroundColor: `${ch.accent}18` }]}>
            <MaterialCommunityIcons name={ch.icon as any} size={22} color={ch.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.channelName, { color: theme.text }]}>{ch.name}</Text>
            <Text style={[styles.channelDesc, { color: theme.textSecondary }]} numberOfLines={1}>{ch.desc}</Text>
          </View>
          <View style={styles.channelRight}>
            <View style={styles.onlineBadge}>
              <View style={[styles.onlineDot, { backgroundColor: "#22C55E" }]} />
              <Text style={[styles.onlineCount, { color: theme.textMuted }]}>
                {ch.online >= 1000 ? `${(ch.online / 1000).toFixed(1)}k` : ch.online}
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.textMuted} />
          </View>
        </Pressable>
      ))}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

// ─── FAB ─────────────────────────────────────────────────────────────
export function FAB() {
  const [open, setOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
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

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => setActiveChannel(null), 300);
  };

  return (
    <>
      {/* Floating Button */}
      <Animated.View style={[styles.fabWrapper, { bottom: bottomPad, transform: [{ scale: scaleAnim }] }]}>
        <Pressable onPress={handleOpen} style={styles.fab}>
          <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.fabGradient}>
            <MaterialCommunityIcons name="forum-outline" size={22} color="#fff" />
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {/* Community Hub Modal */}
      <Modal visible={open} animationType="slide" transparent onRequestClose={handleClose}>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
          <View style={[styles.hubPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={[styles.handle, { backgroundColor: theme.cardBorder }]} />

            {activeChannel ? (
              <ChatView channel={activeChannel} onBack={() => setActiveChannel(null)} />
            ) : (
              <HubHome
                onSelectChannel={(ch) => setActiveChannel(ch)}
                onClose={handleClose}
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fabWrapper: { position: "absolute", right: 20, zIndex: 500 },
  fab: {
    borderRadius: 28, overflow: "hidden",
    shadowColor: "#6366F1", shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5, shadowRadius: 16, elevation: 12,
  },
  fabGradient: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(2,6,23,0.65)" },
  hubPanel: {
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    height: "80%", borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1,
    overflow: "hidden",
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginTop: 12, marginBottom: 4 },
  // Hub Home
  hubHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    padding: 16, borderBottomWidth: 1,
  },
  hubHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  hubIconBg: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  hubTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  hubSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  closeBtn: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  channelsSectionLabel: {
    fontSize: 10, fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase", letterSpacing: 1,
    paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8,
  },
  channelRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    marginHorizontal: 16, marginBottom: 10,
    borderRadius: 16, padding: 14, borderWidth: 1,
  },
  channelIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  channelName: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  channelDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  channelRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  onlineBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  onlineDot: { width: 6, height: 6, borderRadius: 3 },
  onlineCount: { fontSize: 11, fontFamily: "Inter_500Medium" },
  // Chat
  chatHeader: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1,
  },
  backBtn: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  channelIconSm: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  chatTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  onlineRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 },
  chatSub: { fontSize: 10, fontFamily: "Inter_400Regular" },
  msgRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  msgRowMine: { flexDirection: "row-reverse" },
  msgAvatar: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  msgAvatarText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  msgBubble: {
    maxWidth: "78%", borderRadius: 14, borderBottomLeftRadius: 4,
    padding: 10, gap: 3,
  },
  msgBubbleMine: { borderBottomLeftRadius: 14, borderBottomRightRadius: 4 },
  msgUser: { fontSize: 10, fontFamily: "Inter_700Bold" },
  msgText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  msgTime: { fontSize: 9, fontFamily: "Inter_400Regular", alignSelf: "flex-end", marginTop: 2 },
  inputRow: {
    flexDirection: "row", alignItems: "flex-end", gap: 10,
    padding: 12, borderTopWidth: 1,
  },
  msgInput: {
    flex: 1, borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, fontFamily: "Inter_400Regular", maxHeight: 80,
  },
  sendBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
});
