import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Platform,
  Modal,
  TextInput,
  ScrollView,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, IdeaTankItem } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";

// ─── Pitch Submit Modal ───────────────────────────────────────────────
function PitchModal({
  visible,
  idea,
  onClose,
}: {
  visible: boolean;
  idea: IdeaTankItem | null;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const scaleAnim = useState(new Animated.Value(0.8))[0];
  const { theme } = useTheme();
  const { showToast } = useToast();

  const handleSubmit = () => {
    if (!title.trim() || !summary.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitted(true);
      setSubmitting(false);
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast("Pitch submitted to AI Arena! 🚀", "success");
      setTimeout(() => {
        setSubmitted(false);
        setTitle("");
        setSummary("");
        setFile("");
        scaleAnim.setValue(0.8);
        onClose();
      }, 2200);
    }, 1200);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modalPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          {submitted ? (
            <Animated.View style={[styles.successContainer, { transform: [{ scale: scaleAnim }] }]}>
              <LinearGradient colors={["#065F46", "#22C55E"]} style={styles.successIcon}>
                <Feather name="check" size={36} color="#fff" />
              </LinearGradient>
              <Text style={[styles.successTitle, { color: theme.text }]}>Pitch Submitted!</Text>
              <Text style={[styles.successSub, { color: theme.textSecondary }]}>
                AI Arena will analyze your pitch within 24 hours.
              </Text>
            </Animated.View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Handle */}
              <View style={[styles.modalHandle, { backgroundColor: theme.cardBorder }]} />
              <Text style={[styles.modalTitle, { color: theme.text }]}>Submit Pitch</Text>
              {idea && (
                <View style={[styles.ideaRef, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
                  <MaterialCommunityIcons name="lightning-bolt" size={14} color={theme.orange} />
                  <Text style={[styles.ideaRefText, { color: theme.textSecondary }]} numberOfLines={1}>
                    {idea.title}
                  </Text>
                </View>
              )}

              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Pitch Title *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="e.g. Smart Route Optimizer for Municipal Fleets"
                placeholderTextColor={theme.textMuted}
                value={title}
                onChangeText={setTitle}
                maxLength={80}
              />

              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Pitch Summary *</Text>
              <TextInput
                style={[styles.input, styles.inputTall, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="Describe your approach, tech stack, and why your team is best suited..."
                placeholderTextColor={theme.textMuted}
                value={summary}
                onChangeText={setSummary}
                multiline
                maxLength={600}
              />
              <Text style={[styles.charCount, { color: theme.textMuted }]}>{summary.length}/600</Text>

              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Attach File (optional)</Text>
              <Pressable
                onPress={() => setFile(file ? "" : "pitch_deck_v2.pdf")}
                style={[styles.filePickerBtn, { backgroundColor: theme.backgroundSecondary, borderColor: file ? theme.primary : theme.cardBorder }]}
              >
                <Feather name={file ? "check-circle" : "paperclip"} size={16} color={file ? theme.primary : theme.textMuted} />
                <Text style={[styles.filePickerText, { color: file ? theme.primary : theme.textMuted }]}>
                  {file || "Tap to attach PDF or slide deck"}
                </Text>
              </Pressable>

              <Text style={[styles.aiNote, { color: theme.textMuted }]}>
                🤖 Our AI will rank all pitches and assign the best team after the arena closes.
              </Text>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={onClose}
                  style={[styles.cancelBtn, { borderColor: theme.cardBorder }]}
                >
                  <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSubmit}
                  disabled={submitting || !title.trim() || !summary.trim()}
                  style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]}
                >
                  <LinearGradient
                    colors={["#EA580C", "#F97316"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtnGrad}
                  >
                    {submitting ? (
                      <Text style={styles.submitBtnText}>Submitting...</Text>
                    ) : (
                      <>
                        <MaterialCommunityIcons name="microphone" size={16} color="#fff" />
                        <Text style={styles.submitBtnText}>Submit to Arena</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

// ─── Idea Card ──────────────────────────────────────────────────────────
function IdeaCard({
  item,
  onPitch,
}: {
  item: IdeaTankItem;
  onPitch: (idea: IdeaTankItem) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { theme } = useTheme();

  const ORG_COLOR = {
    government: theme.orange,
    private: theme.primary,
    ngo: theme.green,
  }[item.organizationType];

  const ORG_LABEL = { government: "Government", private: "Private", ngo: "NGO" }[item.organizationType];
  const isPitching = item.status === "pitching";
  const isOpen = item.status === "open";
  const daysLeft = Math.ceil((new Date(item.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <View style={[styles.ideaCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <View style={styles.ideaHeader}>
        <View style={[styles.orgBadge, { borderColor: ORG_COLOR }]}>
          <Text style={[styles.orgBadgeText, { color: ORG_COLOR }]}>{ORG_LABEL}</Text>
        </View>
        <View style={styles.ideaHeaderRight}>
          {isPitching && item.pitchArenaActive && (
            <View style={styles.pitchActiveBadge}>
              <View style={[styles.liveIndicator, { backgroundColor: theme.green }]} />
              <Text style={[styles.pitchActiveTxt, { color: theme.green }]}>Arena Live</Text>
            </View>
          )}
          <View style={[
            styles.statusBadge,
            { backgroundColor: isOpen ? `${theme.primary}18` : isPitching ? `${theme.orange}18` : `${theme.green}18` },
          ]}>
            <Text style={[styles.statusText, { color: isOpen ? theme.primary : isPitching ? theme.orange : theme.green }]}>
              {item.status === "open" ? "Open" : item.status === "pitching" ? "Pitching" : "Assigned"}
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.ideaTitle, { color: theme.text }]}>{item.title}</Text>
      <Text style={[styles.ideaOrg, { color: theme.primary }]} numberOfLines={1}>{item.organization}</Text>

      <Text style={[styles.ideaDesc, { color: theme.textSecondary }]} numberOfLines={expanded ? undefined : 3}>
        {item.description}
      </Text>
      <Pressable onPress={() => setExpanded((e) => !e)} hitSlop={{ top: 4, bottom: 4 }}>
        <Text style={[styles.readMore, { color: theme.primary }]}>{expanded ? "Read less ▲" : "Read more ▼"}</Text>
      </Pressable>

      <View style={styles.tags}>
        {item.tags.map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
            <Text style={[styles.tagText, { color: theme.textSecondary }]}>{tag}</Text>
          </View>
        ))}
      </View>

      <View style={styles.ideaStats}>
        <View style={styles.ideaStat}>
          <MaterialCommunityIcons name="trophy-outline" size={13} color={theme.green} />
          <Text style={[styles.ideaStatText, { color: theme.green }]}>{item.reward}</Text>
        </View>
        <View style={styles.ideaStat}>
          <Feather name="users" size={12} color={theme.textSecondary} />
          <Text style={[styles.ideaStatText, { color: theme.textSecondary }]}>{item.pitchCount} pitches</Text>
        </View>
        <View style={styles.ideaStat}>
          <Feather name="clock" size={12} color={daysLeft < 7 ? theme.danger : theme.textSecondary} />
          <Text style={[styles.ideaStatText, { color: daysLeft < 7 ? theme.danger : theme.textSecondary }]}>
            {daysLeft}d left
          </Text>
        </View>
      </View>

      {isPitching && item.pitchArenaActive && item.pitchDeadline && (
        <View style={[styles.pitchArena, { backgroundColor: `${theme.cyan}10`, borderColor: `${theme.cyan}30` }]}>
          <MaterialCommunityIcons name="robot-outline" size={13} color={theme.cyan} />
          <Text style={[styles.pitchArenaText, { color: theme.cyan }]} numberOfLines={1}>
            AI Arena closes: {new Date(item.pitchDeadline).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </Text>
        </View>
      )}

      <Pressable
        onPress={() => {
          if (item.status !== "assigned") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onPitch(item);
          }
        }}
        disabled={item.status === "assigned"}
        style={({ pressed }) => [
          styles.pitchBtn,
          { backgroundColor: item.status === "assigned" ? theme.backgroundSecondary : theme.orange },
          pressed && { opacity: 0.85 },
        ]}
      >
        <MaterialCommunityIcons
          name={isPitching ? "microphone" : "send"}
          size={14}
          color={item.status === "assigned" ? theme.textMuted : "#fff"}
        />
        <Text style={[styles.pitchBtnText, { color: item.status === "assigned" ? theme.textMuted : "#fff" }]}>
          {item.status === "assigned" ? "Assigned" : isPitching ? "Submit to Arena" : "Pitch Your Solution"}
        </Text>
      </Pressable>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────
export default function IdeasScreen() {
  const insets = useSafeAreaInsets();
  const { ideaTank } = useApp();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<"all" | "gov" | "private" | "pitching">("all");
  const [pitchModalIdea, setPitchModalIdea] = useState<IdeaTankItem | null>(null);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = ideaTank.filter((i) => {
    if (activeTab === "all") return true;
    if (activeTab === "gov") return i.organizationType === "government";
    if (activeTab === "private") return i.organizationType !== "government";
    if (activeTab === "pitching") return i.status === "pitching";
    return true;
  });

  const tabs = [
    { id: "all", label: "All" },
    { id: "gov", label: "Government" },
    { id: "private", label: "Private/NGO" },
    { id: "pitching", label: "Arena Live" },
  ] as const;

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: topPad }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Idea Tank</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Real-world problem statements</Text>
        </View>
        <View style={[styles.aiIconBg, { backgroundColor: `${theme.orange}15` }]}>
          <MaterialCommunityIcons name="lightbulb-on-outline" size={20} color={theme.orange} />
        </View>
      </View>

      <View style={[styles.aiBanner, { backgroundColor: `${theme.cyan}09`, borderColor: `${theme.cyan}25` }]}>
        <MaterialCommunityIcons name="robot-outline" size={16} color={theme.cyan} />
        <Text style={[styles.aiBannerText, { color: theme.textSecondary }]}>
          AI assigns each problem to the best-suited team after the Pitch Arena closes
        </Text>
      </View>

      <FlatList
        data={tabs}
        horizontal
        keyExtractor={(t) => t.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(item.id);
            }}
            style={[
              styles.tab,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
              activeTab === item.id && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
          >
            {item.id === "pitching" && (
              <View style={[styles.liveIndicatorSmall, { backgroundColor: theme.green }]} />
            )}
            <Text style={[styles.tabText, { color: activeTab === item.id ? "#fff" : theme.textSecondary }]}>
              {item.label}
            </Text>
          </Pressable>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="zap-off" size={40} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>No items</Text>
          </View>
        }
        renderItem={({ item }) => (
          <IdeaCard item={item} onPitch={(idea) => setPitchModalIdea(idea)} />
        )}
      />

      <PitchModal
        visible={pitchModalIdea !== null}
        idea={pitchModalIdea}
        onClose={() => setPitchModalIdea(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", paddingHorizontal: 20, paddingBottom: 12,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  aiIconBg: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  aiBanner: {
    flexDirection: "row", alignItems: "flex-start", gap: 8,
    marginHorizontal: 20, marginBottom: 14, padding: 11,
    borderRadius: 12, borderWidth: 1,
  },
  aiBannerText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
  tabsContainer: { paddingHorizontal: 20, paddingBottom: 14 },
  tab: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, marginRight: 8,
  },
  tabText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  liveIndicatorSmall: { width: 6, height: 6, borderRadius: 3 },
  listContent: { paddingHorizontal: 20, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_500Medium" },
  ideaCard: {
    borderRadius: 16, padding: 16, borderWidth: 1, gap: 0, overflow: "hidden",
  },
  ideaHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 10,
  },
  orgBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, flexShrink: 0 },
  orgBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  ideaHeaderRight: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 },
  pitchActiveBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(34,197,94,0.12)", borderRadius: 6,
    paddingHorizontal: 7, paddingVertical: 3,
  },
  liveIndicator: { width: 5, height: 5, borderRadius: 3 },
  pitchActiveTxt: { fontSize: 9, fontFamily: "Inter_700Bold" },
  statusBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  statusText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  ideaTitle: { fontSize: 15, fontFamily: "Inter_700Bold", lineHeight: 21, marginBottom: 3 },
  ideaOrg: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 8 },
  ideaDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 4 },
  readMore: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 10 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 10 },
  tag: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 3 },
  tagText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  ideaStats: { flexDirection: "row", gap: 14, marginBottom: 10, alignItems: "center" },
  ideaStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  ideaStatText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  pitchArena: {
    flexDirection: "row", alignItems: "center", gap: 6, padding: 9,
    borderRadius: 9, borderWidth: 1, marginBottom: 10,
  },
  pitchArenaText: { fontSize: 11, fontFamily: "Inter_500Medium", flex: 1 },
  pitchBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 7, borderRadius: 12, paddingVertical: 11, marginTop: 4,
  },
  pitchBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  // Modal
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(2,6,23,0.72)" },
  modalPanel: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: "88%",
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 16 },
  ideaRef: {
    flexDirection: "row", alignItems: "center", gap: 6,
    padding: 10, borderRadius: 10, borderWidth: 1, marginBottom: 16,
  },
  ideaRefText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 6, marginTop: 4 },
  input: {
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 14,
    paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4,
  },
  inputTall: { minHeight: 110, textAlignVertical: "top" },
  charCount: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "right", marginBottom: 12 },
  filePickerBtn: {
    flexDirection: "row", alignItems: "center", gap: 10,
    borderRadius: 12, borderWidth: 1, borderStyle: "dashed",
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 14,
  },
  filePickerText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  aiNote: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16, marginBottom: 20 },
  modalActions: { flexDirection: "row", gap: 10, paddingBottom: 20 },
  cancelBtn: {
    flex: 0.4, borderRadius: 12, borderWidth: 1,
    paddingVertical: 12, alignItems: "center", justifyContent: "center",
  },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  submitBtn: { flex: 1, borderRadius: 12, overflow: "hidden" },
  submitBtnGrad: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 7, paddingVertical: 12, borderRadius: 12,
  },
  submitBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  // Success state
  successContainer: { alignItems: "center", paddingVertical: 40, gap: 14 },
  successIcon: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: "center", justifyContent: "center",
  },
  successTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
});
