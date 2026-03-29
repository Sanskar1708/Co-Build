import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
  TextInput,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";

const THREADS = [
  {
    id: "t1",
    title: "AI-first EdTech for rural India — What's the biggest barrier?",
    author: "Arjun M.",
    votes: 47,
    replies: 23,
    tags: ["EdTech", "AI", "India"],
    time: "2h",
    hot: true,
    color: "#6366F1",
  },
  {
    id: "t2",
    title: "Blockchain for government land records — feasibility discussion",
    author: "Priya S.",
    votes: 38,
    replies: 17,
    tags: ["Blockchain", "GovTech"],
    time: "4h",
    hot: true,
    color: "#14B8A6",
  },
  {
    id: "t3",
    title: "What monetization model works best for a social-good startup?",
    author: "Kavitha R.",
    votes: 29,
    replies: 41,
    tags: ["Startup", "Business Model"],
    time: "6h",
    hot: false,
    color: "#F97316",
  },
  {
    id: "t4",
    title: "Open-source vs proprietary for healthcare data — Pros/cons?",
    author: "Rohan S.",
    votes: 22,
    replies: 15,
    tags: ["HealthTech", "Open Source"],
    time: "1d",
    hot: false,
    color: "#22C55E",
  },
  {
    id: "t5",
    title: "Co-founder equity splits: 50/50 vs. skill-weighted? What's fair?",
    author: "Sneha P.",
    votes: 61,
    replies: 52,
    tags: ["Startup", "Co-founder"],
    time: "1d",
    hot: true,
    color: "#8B5CF6",
  },
];

const CANVAS_ITEMS = [
  { id: "c1", x: 10, y: 10, color: "#6366F1", text: "AI Market\nOpportunity" },
  { id: "c2", x: 55, y: 5, color: "#14B8A6", text: "Rural EdTech\nGap" },
  { id: "c3", x: 5, y: 55, color: "#F97316", text: "Monetization\nModel" },
  { id: "c4", x: 60, y: 52, color: "#22C55E", text: "Gov\nPartnerships" },
  { id: "c5", x: 30, y: 30, color: "#8B5CF6", text: "Core\nIdea" },
];

function NewThreadModal({ visible, onClose, onSubmit }: { visible: boolean; onClose: () => void; onSubmit: (t: string, d: string) => void }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const { theme } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.newThreadPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Start a Discussion</Text>
          <TextInput
            style={[styles.threadInput, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="What's your brainstorming topic?"
            placeholderTextColor={theme.textMuted}
            value={title}
            onChangeText={setTitle}
            multiline
            maxLength={120}
          />
          <TextInput
            style={[styles.threadInput, styles.threadInputTall, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.cardBorder }]}
            placeholder="Share your thoughts, ideas, or questions..."
            placeholderTextColor={theme.textMuted}
            value={desc}
            onChangeText={setDesc}
            multiline
            maxLength={500}
          />
          <Pressable
            onPress={() => { if (title.trim()) { onSubmit(title, desc); setTitle(""); setDesc(""); } }}
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]}
          >
            <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.submitBtnGrad}>
              <Text style={styles.submitBtnText}>Post Thread</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default function BrainstormScreen() {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { showToast } = useToast();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [activeTab, setActiveTab] = useState<"threads" | "canvas">("threads");
  const [newModal, setNewModal] = useState(false);
  const [threads, setThreads] = useState(THREADS);
  const [votedThreads, setVotedThreads] = useState<Set<string>>(new Set());

  const handleVote = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setVotedThreads((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleNewThread = (title: string, desc: string) => {
    const t = {
      id: Date.now().toString(),
      title,
      author: "You",
      votes: 0,
      replies: 0,
      tags: ["New"],
      time: "now",
      hot: false,
      color: "#6366F1",
    };
    setThreads((prev) => [t, ...prev]);
    setNewModal(false);
    showToast("Thread posted! 🧠", "success");
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Brainstorm</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Ideate, discuss, and innovate together
          </Text>
        </View>
        <Pressable
          onPress={() => setNewModal(true)}
          style={({ pressed }) => [styles.newBtn, pressed && { opacity: 0.85 }]}
        >
          <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.newBtnGrad}>
            <Feather name="plus" size={16} color="#fff" />
            <Text style={styles.newBtnText}>New</Text>
          </LinearGradient>
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={[styles.tabRow, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
        {(["threads", "canvas"] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveTab(tab); }}
            style={[styles.tab, activeTab === tab && { backgroundColor: theme.primary }]}
          >
            <MaterialCommunityIcons
              name={tab === "threads" ? "forum-outline" : "draw"}
              size={15}
              color={activeTab === tab ? "#fff" : theme.textSecondary}
            />
            <Text style={[styles.tabText, { color: activeTab === tab ? "#fff" : theme.textSecondary }]}>
              {tab === "threads" ? "Discussion Threads" : "Idea Canvas"}
            </Text>
          </Pressable>
        ))}
      </View>

      {activeTab === "threads" ? (
        <FlatList
          data={threads}
          keyExtractor={(t) => t.id}
          contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: Platform.OS === "web" ? 84 + 34 : 110 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const voted = votedThreads.has(item.id);
            return (
              <Pressable
                onPress={() => showToast(`Opening "${item.title.slice(0, 30)}..."`, "info")}
                style={({ pressed }) => [
                  styles.threadCard,
                  { backgroundColor: theme.card, borderColor: theme.cardBorder },
                  pressed && { opacity: 0.88 },
                ]}
              >
                {item.hot && (
                  <View style={styles.hotBadge}>
                    <Text style={styles.hotText}>🔥 Trending</Text>
                  </View>
                )}
                <Text style={[styles.threadTitle, { color: theme.text }]}>
                  {item.title}
                </Text>
                <View style={styles.threadMeta}>
                  <View style={[styles.authorAvatar, { backgroundColor: item.color + "30" }]}>
                    <Text style={[styles.authorInitial, { color: item.color }]}>{item.author[0]}</Text>
                  </View>
                  <Text style={[styles.authorName, { color: theme.textSecondary }]}>{item.author}</Text>
                  <Text style={[styles.threadTime, { color: theme.textMuted }]}>· {item.time}</Text>
                </View>
                <View style={styles.tagsRow}>
                  {item.tags.map((tag) => (
                    <View key={tag} style={[styles.tag, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
                      <Text style={[styles.tagText, { color: theme.textSecondary }]}>{tag}</Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.threadFooter, { borderTopColor: theme.separator }]}>
                  <Pressable onPress={() => handleVote(item.id)} style={styles.voteBtn}>
                    <Feather name="arrow-up" size={14} color={voted ? theme.primary : theme.textMuted} />
                    <Text style={[styles.voteCount, { color: voted ? theme.primary : theme.textMuted }]}>
                      {item.votes + (voted ? 1 : 0)}
                    </Text>
                  </Pressable>
                  <View style={styles.replyCount}>
                    <Feather name="message-circle" size={13} color={theme.textMuted} />
                    <Text style={[styles.replyText, { color: theme.textMuted }]}>{item.replies} replies</Text>
                  </View>
                  <Pressable
                    onPress={() => showToast("Joined thread — add your ideas!", "success")}
                    style={[styles.joinBtn, { backgroundColor: item.color + "20", borderColor: item.color + "40" }]}
                  >
                    <Text style={[styles.joinBtnText, { color: item.color }]}>Join Discussion</Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          }}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 110 }}>
          <Text style={[styles.canvasHint, { color: theme.textSecondary }]}>
            Tap any node to edit. Drag to rearrange your ideas on the canvas.
          </Text>
          <View style={[styles.canvas, { backgroundColor: isDark ? "#0B1120" : "#F1F5F9", borderColor: theme.cardBorder }]}>
            {CANVAS_ITEMS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => showToast(`Editing: ${item.text.replace("\n", " ")}`, "info")}
                style={[
                  styles.canvasNode,
                  {
                    left: `${item.x}%` as any,
                    top: `${item.y}%` as any,
                    backgroundColor: item.color + "20",
                    borderColor: item.color + "60",
                  },
                ]}
              >
                <Text style={[styles.canvasNodeText, { color: item.color }]}>{item.text}</Text>
              </Pressable>
            ))}
            {/* Connection lines (SVG-like via View) */}
            <View style={[styles.connLine, { left: "30%", top: "44%", width: "30%", transform: [{ rotate: "-35deg" }], backgroundColor: "#6366F120" }]} />
            <View style={[styles.connLine, { left: "30%", top: "44%", width: "25%", transform: [{ rotate: "45deg" }], backgroundColor: "#14B8A620" }]} />
            <View style={[styles.addNodeBtn, { borderColor: theme.cardBorder }]}>
              <Pressable onPress={() => showToast("New idea node added!", "success")}>
                <Text style={[styles.addNodeText, { color: theme.textMuted }]}>+ Add idea</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.canvasActions}>
            {[
              { icon: "share-2", label: "Export" },
              { icon: "download", label: "Save" },
              { icon: "users", label: "Invite" },
            ].map((a) => (
              <Pressable
                key={a.icon}
                onPress={() => showToast(`${a.label} action triggered`, "success")}
                style={[styles.canvasAction, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
              >
                <Feather name={a.icon as any} size={18} color={theme.primary} />
                <Text style={[styles.canvasActionText, { color: theme.textSecondary }]}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}

      <NewThreadModal visible={newModal} onClose={() => setNewModal(false)} onSubmit={handleNewThread} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  newBtn: { borderRadius: 12, overflow: "hidden" },
  newBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  newBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
  },
  tabText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  threadCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 10,
  },
  hotBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  hotText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#F97316" },
  threadTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  threadMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  authorAvatar: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  authorInitial: { fontSize: 10, fontFamily: "Inter_700Bold" },
  authorName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  threadTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
  tagsRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  tag: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  threadFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  voteBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  voteCount: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  replyCount: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  replyText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  joinBtn: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  joinBtnText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  // Canvas
  canvasHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 12 },
  canvas: {
    height: 300,
    borderRadius: 16,
    borderWidth: 1,
    position: "relative",
    marginBottom: 16,
    overflow: "hidden",
  },
  canvasNode: {
    position: "absolute",
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    minWidth: 80,
    alignItems: "center",
  },
  canvasNodeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 14,
  },
  connLine: {
    position: "absolute",
    height: 2,
    borderRadius: 1,
  },
  addNodeBtn: {
    position: "absolute",
    bottom: 12,
    right: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addNodeText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  canvasActions: { flexDirection: "row", gap: 10 },
  canvasAction: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  canvasActionText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  // New Thread Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(2,6,23,0.7)",
  },
  newThreadPanel: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 14,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 4 },
  threadInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 48,
  },
  threadInputTall: { minHeight: 100 },
  submitBtn: { borderRadius: 14, overflow: "hidden" },
  submitBtnGrad: {
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 14,
  },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});
