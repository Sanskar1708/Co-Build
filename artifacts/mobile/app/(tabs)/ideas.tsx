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

// ─── Pitch Submit Modal (Submission Portal) ────────────────────────────
function PitchModal({
  visible,
  idea,
  onClose,
  onSubmitSuccess,
}: {
  visible: boolean;
  idea: IdeaTankItem | null;
  onClose: () => void;
  onSubmitSuccess?: (ideaId: string) => void;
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
      if (idea) onSubmitSuccess?.(idea.id);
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
              <View style={[styles.modalHandle, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.modalTitleRow}>
                <MaterialCommunityIcons name="microphone" size={20} color={theme.orange} />
                <Text style={[styles.modalTitle, { color: theme.text }]}>Submission Portal</Text>
              </View>
              {idea && (
                <View style={[styles.ideaRef, { backgroundColor: `${theme.orange}10`, borderColor: `${theme.orange}30` }]}>
                  <MaterialCommunityIcons name="lightning-bolt" size={14} color={theme.orange} />
                  <Text style={[styles.ideaRefText, { color: theme.orange }]} numberOfLines={1}>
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
              <View style={[styles.aiNoteBox, { backgroundColor: `${theme.cyan}08`, borderColor: `${theme.cyan}20` }]}>
                <MaterialCommunityIcons name="robot-outline" size={14} color={theme.cyan} />
                <Text style={[styles.aiNote, { color: theme.textMuted }]}>
                  Our AI ranks all pitches and assigns the best team after the arena closes.
                </Text>
              </View>
              <View style={styles.modalActions}>
                <Pressable
                  onPress={onClose}
                  style={[styles.cancelBtn, { borderColor: theme.cardBorder, backgroundColor: theme.backgroundSecondary }]}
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
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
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

// ─── Idea Detail Modal (Enlarged View) ──────────────────────────────
function IdeaDetailModal({
  visible,
  item,
  onClose,
  onPitch,
  isSubmitted,
}: {
  visible: boolean;
  item: IdeaTankItem | null;
  onClose: () => void;
  onPitch: (idea: IdeaTankItem) => void;
  isSubmitted: boolean;
}) {
  const { theme } = useTheme();
  if (!item) return null;

  const ORG_COLOR = { government: theme.orange, private: theme.primary, ngo: theme.green }[item.organizationType];
  const ORG_LABEL = { government: "Government", private: "Private", ngo: "NGO" }[item.organizationType];
  const daysLeft = Math.ceil((new Date(item.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isPitching = item.status === "pitching";
  const isAssigned = item.status === "assigned";

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.detailPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.modalHandle, { backgroundColor: theme.cardBorder }]} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 20 }}
          >
            {/* Header */}
            <View style={styles.detailHeader}>
              <View style={[styles.orgBadge, { borderColor: ORG_COLOR }]}>
                <Text style={[styles.orgBadgeText, { color: ORG_COLOR }]}>{ORG_LABEL}</Text>
              </View>
              <View style={[styles.statusBadge, {
                backgroundColor: item.status === "open" ? `${theme.primary}18`
                  : isPitching ? `${theme.orange}18` : `${theme.green}18`,
              }]}>
                <Text style={[styles.statusText, {
                  color: item.status === "open" ? theme.primary : isPitching ? theme.orange : theme.green,
                }]}>
                  {item.status === "open" ? "Open" : isPitching ? "Pitching" : "Assigned"}
                </Text>
              </View>
              {isPitching && item.pitchArenaActive && (
                <View style={styles.pitchActiveBadge}>
                  <View style={[styles.liveIndicator, { backgroundColor: theme.green }]} />
                  <Text style={[styles.pitchActiveTxt, { color: theme.green }]}>Arena Live</Text>
                </View>
              )}
            </View>

            <Text style={[styles.detailTitle, { color: theme.text }]}>{item.title}</Text>
            <Text style={[styles.detailOrg, { color: theme.primary }]}>{item.organization}</Text>

            {/* Stats row */}
            <View style={styles.detailStats}>
              {[
                { icon: "trophy-outline", color: theme.green, label: item.reward },
                { icon: "account-group-outline", color: theme.textSecondary, label: `${item.pitchCount} pitches` },
                { icon: "clock-outline", color: daysLeft < 7 ? theme.danger : theme.textSecondary, label: `${daysLeft}d left` },
              ].map((s) => (
                <View key={s.label} style={[styles.detailStat, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
                  <MaterialCommunityIcons name={s.icon as any} size={15} color={s.color} />
                  <Text style={[styles.detailStatText, { color: s.color }]}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* Full Problem Statement */}
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>PROBLEM STATEMENT</Text>
            <View style={[styles.descBox, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
              <Text style={[styles.descText, { color: theme.text }]}>{item.description}</Text>
            </View>

            {/* Feasibility Analysis */}
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>FEASIBILITY ANALYSIS</Text>
            <View style={[styles.feasibilityGrid, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
              {[
                { label: "Technical Complexity", value: "Medium", color: theme.orange },
                { label: "Market Size", value: "Large", color: theme.green },
                { label: "Time to Build", value: "3–6 mo", color: theme.cyan },
                { label: "AI Confidence", value: `${item.pitchCount > 5 ? 88 : 74}%`, color: theme.primary },
              ].map((f) => (
                <View key={f.label} style={styles.feasRow}>
                  <Text style={[styles.feasLabel, { color: theme.textSecondary }]}>{f.label}</Text>
                  <View style={[styles.feasValuePill, { backgroundColor: `${f.color}15`, borderColor: `${f.color}30` }]}>
                    <Text style={[styles.feasValue, { color: f.color }]}>{f.value}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Tags */}
            <View style={styles.tagsRow}>
              {item.tags.map((tag) => (
                <View key={tag} style={[styles.tag, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
                  <Text style={[styles.tagText, { color: theme.textSecondary }]}>{tag}</Text>
                </View>
              ))}
            </View>

            {/* Arena deadline notice */}
            {isPitching && item.pitchArenaActive && item.pitchDeadline && (
              <View style={[styles.pitchArena, { backgroundColor: `${theme.cyan}10`, borderColor: `${theme.cyan}30` }]}>
                <MaterialCommunityIcons name="robot-outline" size={14} color={theme.cyan} />
                <Text style={[styles.pitchArenaText, { color: theme.cyan }]}>
                  AI Arena closes: {new Date(item.pitchDeadline).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Sticky footer */}
          <View style={[styles.detailFooter, { borderTopColor: theme.separator, backgroundColor: theme.card }]}>
            {isAssigned ? (
              <View style={[styles.assignedBtn, { borderColor: theme.cardBorder }]}>
                <Feather name="check-circle" size={16} color={theme.green} />
                <Text style={[styles.assignedBtnText, { color: theme.green }]}>Team Assigned by AI</Text>
              </View>
            ) : isSubmitted ? (
              <>
                {/* Submitted state */}
                <View style={[styles.submittedBtn, { borderColor: `${theme.green}40`, backgroundColor: `${theme.green}10` }]}>
                  <Feather name="check-circle" size={16} color={theme.green} />
                  <Text style={[styles.submittedBtnText, { color: theme.green }]}>Submitted to Arena</Text>
                </View>
                {/* Additional submit */}
                <Pressable
                  onPress={() => {
                    onClose();
                    setTimeout(() => onPitch(item), 350);
                  }}
                  style={({ pressed }) => [pressed && { opacity: 0.85 }, styles.additionalSubmitBtn]}
                >
                  <LinearGradient
                    colors={["#1E3A8A", "#4338CA"]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.additionalSubmitGrad}
                  >
                    <MaterialCommunityIcons name="plus" size={16} color="#fff" />
                    <Text style={styles.additionalSubmitText}>Submit Additional Idea</Text>
                  </LinearGradient>
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={() => {
                  onClose();
                  setTimeout(() => onPitch(item), 350);
                }}
                style={({ pressed }) => [pressed && { opacity: 0.85 }]}
              >
                <LinearGradient
                  colors={["#EA580C", "#F97316"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.pitchBtnGradient}
                >
                  <MaterialCommunityIcons name={isPitching ? "microphone" : "send"} size={18} color="#fff" />
                  <Text style={styles.pitchBtnText}>{isPitching ? "Submit to Arena" : "Pitch Your Solution"}</Text>
                </LinearGradient>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Idea Card (Preview) ──────────────────────────────────────────────
function IdeaCard({
  item,
  onPitch,
  onExpand,
}: {
  item: IdeaTankItem;
  onPitch: (idea: IdeaTankItem) => void;
  onExpand: (idea: IdeaTankItem) => void;
}) {
  const { theme } = useTheme();

  const ORG_COLOR = { government: theme.orange, private: theme.primary, ngo: theme.green }[item.organizationType];
  const ORG_LABEL = { government: "Government", private: "Private", ngo: "NGO" }[item.organizationType];
  const isPitching = item.status === "pitching";
  const isAssigned = item.status === "assigned";
  const daysLeft = Math.ceil((new Date(item.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onExpand(item);
      }}
      style={({ pressed }) => [
        styles.ideaCard,
        { backgroundColor: theme.card, borderColor: theme.cardBorder },
        pressed && { opacity: 0.93, transform: [{ scale: 0.99 }] },
      ]}
    >
      {/* Header row */}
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
          <View style={[styles.statusBadge, {
            backgroundColor: item.status === "open" ? `${theme.primary}18`
              : isPitching ? `${theme.orange}18` : `${theme.green}18`,
          }]}>
            <Text style={[styles.statusText, {
              color: item.status === "open" ? theme.primary : isPitching ? theme.orange : theme.green,
            }]}>
              {item.status === "open" ? "Open" : isPitching ? "Pitching" : "Assigned"}
            </Text>
          </View>
        </View>
      </View>

      {/* Title & Org */}
      <Text style={[styles.ideaTitle, { color: theme.text }]}>{item.title}</Text>
      <Text style={[styles.ideaOrg, { color: theme.primary }]} numberOfLines={1}>{item.organization}</Text>

      {/* Key info row — reward + deadline only */}
      <View style={styles.ideaStats}>
        <View style={styles.ideaStat}>
          <MaterialCommunityIcons name="trophy-outline" size={12} color={theme.green} />
          <Text style={[styles.ideaStatText, { color: theme.green }]}>{item.reward}</Text>
        </View>
        <View style={styles.ideaStat}>
          <Feather name="clock" size={11} color={daysLeft < 7 ? theme.danger : theme.textMuted} />
          <Text style={[styles.ideaStatText, { color: daysLeft < 7 ? theme.danger : theme.textMuted }]}>
            {daysLeft}d left
          </Text>
        </View>
      </View>

      {/* Tap hint */}
      <View style={styles.tapHint}>
        <Feather name="maximize-2" size={10} color={theme.textMuted} />
        <Text style={[styles.tapHintText, { color: theme.textMuted }]}>Tap for full details & analysis</Text>
      </View>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: theme.separator }]} />

      {/* Submit to Arena — always visible on preview card */}
      <Pressable
        onPress={(e) => {
          e.stopPropagation?.();
          if (!isAssigned) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onPitch(item);
          }
        }}
        disabled={isAssigned}
        style={({ pressed }) => [
          styles.pitchBtn,
          { backgroundColor: isAssigned ? theme.backgroundSecondary : theme.orange },
          pressed && !isAssigned && { opacity: 0.85 },
        ]}
      >
        <MaterialCommunityIcons
          name={isPitching ? "microphone" : "send"}
          size={14}
          color={isAssigned ? theme.textMuted : "#fff"}
        />
        <Text style={[styles.pitchBtnLabel, { color: isAssigned ? theme.textMuted : "#fff" }]}>
          {isAssigned ? "Assigned" : isPitching ? "Submit to Arena" : "Pitch Your Solution"}
        </Text>
      </Pressable>
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────
export default function IdeasScreen() {
  const insets = useSafeAreaInsets();
  const { ideaTank } = useApp();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<"all" | "gov" | "private" | "pitching">("all");
  const [pitchModalIdea, setPitchModalIdea] = useState<IdeaTankItem | null>(null);
  const [detailIdea, setDetailIdea] = useState<IdeaTankItem | null>(null);
  const [submittedIdeas, setSubmittedIdeas] = useState<Set<string>>(new Set());

  const handleSubmitSuccess = (ideaId: string) => {
    setSubmittedIdeas((prev) => new Set(prev).add(ideaId));
  };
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

  const ListHeader = (
    <View>
      <View style={[styles.header, { paddingTop: topPad }]}>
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab.id);
            }}
            style={[
              styles.tab,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
              activeTab === tab.id && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
          >
            {tab.id === "pitching" && (
              <View style={[styles.liveIndicatorSmall, { backgroundColor: theme.green }]} />
            )}
            <Text style={[styles.tabText, { color: activeTab === tab.id ? "#fff" : theme.textSecondary }]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={[styles.listContent, { paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="zap-off" size={40} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>No items</Text>
          </View>
        }
        renderItem={({ item }) => (
          <IdeaCard
            item={item}
            onPitch={(idea) => setPitchModalIdea(idea)}
            onExpand={(idea) => setDetailIdea(idea)}
          />
        )}
      />

      <PitchModal
        visible={pitchModalIdea !== null}
        idea={pitchModalIdea}
        onClose={() => setPitchModalIdea(null)}
        onSubmitSuccess={handleSubmitSuccess}
      />
      <IdeaDetailModal
        visible={detailIdea !== null}
        item={detailIdea}
        onClose={() => setDetailIdea(null)}
        onPitch={(idea) => setPitchModalIdea(idea)}
        isSubmitted={detailIdea ? submittedIdeas.has(detailIdea.id) : false}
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
    marginHorizontal: 20, marginBottom: 14, padding: 11, borderRadius: 12, borderWidth: 1,
  },
  aiBannerText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
  tabsContainer: { paddingHorizontal: 20, paddingBottom: 14, gap: 8 },
  tab: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
  },
  tabText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  liveIndicatorSmall: { width: 6, height: 6, borderRadius: 3 },
  listContent: { paddingHorizontal: 20, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_500Medium" },
  // Idea Card (Preview)
  ideaCard: {
    borderRadius: 18, padding: 18, borderWidth: 1,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.09, shadowRadius: 10 },
      android: { elevation: 3 },
      web: { boxShadow: "0 4px 20px rgba(0,0,0,0.1)" },
    }),
  },
  ideaHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 12,
  },
  orgBadge: { borderWidth: 1, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4, flexShrink: 0 },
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
  ideaDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 6 },
  tapHint: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 10 },
  tapHintText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 10 },
  tag: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 3 },
  tagText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  ideaStats: { flexDirection: "row", gap: 14, marginBottom: 12, alignItems: "center" },
  ideaStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  ideaStatText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginBottom: 12 },
  pitchBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 7, borderRadius: 12, paddingVertical: 12,
  },
  pitchBtnLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  // Detail Modal
  detailPanel: {
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    maxHeight: "90%", borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1,
    overflow: "hidden",
  },
  detailHeader: {
    flexDirection: "row", alignItems: "center", gap: 8,
    marginBottom: 12, flexWrap: "wrap",
  },
  detailTitle: { fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 28, marginBottom: 4 },
  detailOrg: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 14 },
  detailStats: { flexDirection: "row", gap: 8, marginBottom: 18, flexWrap: "wrap" },
  detailStat: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 7,
  },
  detailStatText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  sectionLabel: {
    fontSize: 10, fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase", letterSpacing: 1,
    marginBottom: 8,
  },
  descBox: {
    borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 16,
  },
  descText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  feasibilityGrid: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 14, gap: 10 },
  feasRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  feasLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  feasValuePill: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  feasValue: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 },
  pitchArena: {
    flexDirection: "row", alignItems: "center", gap: 6, padding: 10,
    borderRadius: 10, borderWidth: 1, marginBottom: 10,
  },
  pitchArenaText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  detailFooter: { borderTopWidth: 1, padding: 16 },
  pitchBtnGradient: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 15,
  },
  pitchBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  assignedBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 15, borderWidth: 1,
  },
  assignedBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  submittedBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 13, borderWidth: 1, marginBottom: 8,
  },
  submittedBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  additionalSubmitBtn: { borderRadius: 14, overflow: "hidden" },
  additionalSubmitGrad: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 13,
  },
  additionalSubmitText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  // Pitch Modal
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(2,6,23,0.72)" },
  modalPanel: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: "88%",
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  modalTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  ideaRef: {
    flexDirection: "row", alignItems: "center", gap: 6,
    padding: 10, borderRadius: 10, borderWidth: 1, marginBottom: 16,
  },
  ideaRefText: { fontSize: 12, fontFamily: "Inter_600SemiBold", flex: 1 },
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
  aiNoteBox: {
    flexDirection: "row", alignItems: "flex-start", gap: 8,
    borderRadius: 10, borderWidth: 1, padding: 10, marginBottom: 16,
  },
  aiNote: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16, flex: 1 },
  modalActions: { flexDirection: "row", gap: 10, paddingBottom: 20 },
  cancelBtn: { flex: 0.4, borderRadius: 12, borderWidth: 1, paddingVertical: 12, alignItems: "center", justifyContent: "center" },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  submitBtn: { flex: 1, borderRadius: 12, overflow: "hidden" },
  submitBtnGrad: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 7, paddingVertical: 12, borderRadius: 12,
  },
  submitBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  successContainer: { alignItems: "center", paddingVertical: 40, gap: 14 },
  successIcon: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
});
