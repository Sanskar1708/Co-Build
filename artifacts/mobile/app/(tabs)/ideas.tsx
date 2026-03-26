import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp, IdeaTankItem } from "@/context/AppContext";

const ORG_TYPE_CONFIG = {
  government: { color: Colors.dark.orange, label: "Government" },
  private: { color: Colors.dark.primaryBlueBright, label: "Private" },
  ngo: { color: Colors.dark.green, label: "NGO" },
};

function IdeaCard({ item }: { item: IdeaTankItem }) {
  const [expanded, setExpanded] = useState(false);
  const orgConfig = ORG_TYPE_CONFIG[item.organizationType];
  const isPitching = item.status === "pitching";
  const isOpen = item.status === "open";

  const daysLeft = Math.ceil(
    (new Date(item.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const handlePitch = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Submit Pitch",
      `Your pitch will be submitted to "${item.title}". The AI will analyze all pitches and assign the problem to the best-suited team.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Submit Pitch", style: "default" },
      ]
    );
  };

  return (
    <View style={styles.ideaCard}>
      {/* Header */}
      <View style={styles.ideaHeader}>
        <View style={[styles.orgBadge, { borderColor: orgConfig.color }]}>
          <Text style={[styles.orgBadgeText, { color: orgConfig.color }]}>
            {orgConfig.label}
          </Text>
        </View>
        <View style={styles.ideaHeaderRight}>
          {isPitching && item.pitchArenaActive && (
            <View style={styles.pitchActiveBadge}>
              <View style={styles.liveIndicator} />
              <Text style={styles.pitchActiveTxt}>Arena Live</Text>
            </View>
          )}
          <View
            style={[
              styles.statusBadge,
              isOpen ? styles.statusOpen : isPitching ? styles.statusPitching : styles.statusAssigned,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isOpen
                  ? styles.statusTextOpen
                  : isPitching
                  ? styles.statusTextPitching
                  : styles.statusTextAssigned,
              ]}
            >
              {item.status === "open" ? "Open" : item.status === "pitching" ? "Pitching" : "Assigned"}
            </Text>
          </View>
        </View>
      </View>

      {/* Title & Org */}
      <Text style={styles.ideaTitle}>{item.title}</Text>
      <Text style={styles.ideaOrg} numberOfLines={1}>{item.organization}</Text>

      {/* Description — clamped with Read More expander */}
      <Text
        style={styles.ideaDesc}
        numberOfLines={expanded ? undefined : 3}
      >
        {item.description}
      </Text>
      <Pressable
        onPress={() => setExpanded((e) => !e)}
        hitSlop={{ top: 4, bottom: 4 }}
      >
        <Text style={styles.readMore}>{expanded ? "Read less ▲" : "Read more ▼"}</Text>
      </Pressable>

      {/* Tags */}
      <View style={styles.tags}>
        {item.tags.map((tag) => (
          <View key={tag} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>

      {/* Stats row */}
      <View style={styles.ideaStats}>
        <View style={styles.ideaStat}>
          <MaterialCommunityIcons name="trophy-outline" size={13} color={Colors.dark.green} />
          <Text style={[styles.ideaStatText, { color: Colors.dark.green }]}>
            {item.reward}
          </Text>
        </View>
        <View style={styles.ideaStat}>
          <Feather name="users" size={12} color={Colors.dark.textSecondary} />
          <Text style={styles.ideaStatText}>{item.pitchCount} pitches</Text>
        </View>
        <View style={styles.ideaStat}>
          <Feather
            name="clock"
            size={12}
            color={daysLeft < 7 ? Colors.dark.danger : Colors.dark.textSecondary}
          />
          <Text
            style={[
              styles.ideaStatText,
              daysLeft < 7 && { color: Colors.dark.danger },
            ]}
          >
            {daysLeft}d left
          </Text>
        </View>
      </View>

      {/* Pitch Arena notice */}
      {isPitching && item.pitchArenaActive && item.pitchDeadline && (
        <View style={styles.pitchArena}>
          <MaterialCommunityIcons name="robot-outline" size={13} color={Colors.dark.cyan} />
          <Text style={styles.pitchArenaText} numberOfLines={1}>
            AI Arena closes:{" "}
            {new Date(item.pitchDeadline).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}
          </Text>
        </View>
      )}

      {/* Action */}
      <Pressable
        onPress={handlePitch}
        disabled={item.status === "assigned"}
        style={({ pressed }) => [
          styles.pitchBtn,
          item.status === "assigned" && styles.pitchBtnDisabled,
          pressed && { opacity: 0.85 },
        ]}
      >
        <MaterialCommunityIcons
          name={isPitching ? "microphone" : "send"}
          size={14}
          color={item.status === "assigned" ? Colors.dark.textMuted : "#fff"}
        />
        <Text
          style={[
            styles.pitchBtnText,
            item.status === "assigned" && { color: Colors.dark.textMuted },
          ]}
        >
          {item.status === "assigned"
            ? "Assigned"
            : isPitching
            ? "Submit to Arena"
            : "Pitch Your Solution"}
        </Text>
      </Pressable>
    </View>
  );
}

export default function IdeasScreen() {
  const insets = useSafeAreaInsets();
  const { ideaTank } = useApp();
  const [activeTab, setActiveTab] = useState<"all" | "gov" | "private" | "pitching">("all");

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
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Idea Tank</Text>
          <Text style={styles.subtitle}>Real-world problem statements</Text>
        </View>
        <View style={styles.aiIconBg}>
          <MaterialCommunityIcons name="lightbulb-on-outline" size={20} color={Colors.dark.orange} />
        </View>
      </View>

      {/* AI Banner */}
      <View style={styles.aiBanner}>
        <MaterialCommunityIcons name="robot-outline" size={16} color={Colors.dark.cyan} />
        <Text style={styles.aiBannerText}>
          AI assigns each problem to the best-suited team after the Pitch Arena closes
        </Text>
      </View>

      {/* Tabs */}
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
            style={[styles.tab, activeTab === item.id && styles.tabActive]}
          >
            {item.id === "pitching" && <View style={styles.liveIndicatorSmall} />}
            <Text
              style={[styles.tabText, activeTab === item.id && styles.tabTextActive]}
            >
              {item.label}
            </Text>
          </Pressable>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="zap-off" size={40} color={Colors.dark.textMuted} />
            <Text style={styles.emptyTitle}>No items</Text>
          </View>
        }
        renderItem={({ item }) => <IdeaCard item={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  aiIconBg: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(249,115,22,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  aiBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 11,
    borderRadius: 12,
    backgroundColor: "rgba(6,182,212,0.07)",
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.22)",
  },
  aiBannerText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    flex: 1,
    lineHeight: 17,
  },
  tabsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginRight: 8,
  },
  tabActive: {
    backgroundColor: Colors.dark.primaryBlueBright,
    borderColor: Colors.dark.primaryBlueBright,
  },
  tabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  tabTextActive: { color: "#fff" },
  liveIndicatorSmall: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.dark.green,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },

  // Card
  ideaCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: 0,
    overflow: "hidden",
  },
  ideaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  orgBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    flexShrink: 0,
  },
  orgBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  ideaHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  pitchActiveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(34,197,94,0.12)",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  liveIndicator: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.dark.green,
  },
  pitchActiveTxt: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.green,
  },
  statusBadge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  statusOpen: { backgroundColor: "rgba(37,99,235,0.12)" },
  statusPitching: { backgroundColor: "rgba(249,115,22,0.12)" },
  statusAssigned: { backgroundColor: "rgba(34,197,94,0.12)" },
  statusText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  statusTextOpen: { color: Colors.dark.primaryBlueBright },
  statusTextPitching: { color: Colors.dark.orange },
  statusTextAssigned: { color: Colors.dark.green },

  ideaTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    lineHeight: 21,
    marginBottom: 3,
  },
  ideaOrg: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
    marginBottom: 8,
  },
  ideaDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 19,
    marginBottom: 4,
  },
  readMore: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
    marginBottom: 10,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 10,
  },
  tag: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  ideaStats: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 10,
    alignItems: "center",
  },
  ideaStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ideaStatText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  pitchArena: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 9,
    borderRadius: 9,
    backgroundColor: "rgba(6,182,212,0.07)",
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.18)",
    marginBottom: 10,
  },
  pitchArenaText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.cyan,
    flex: 1,
  },
  pitchBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: Colors.dark.orange,
    borderRadius: 12,
    paddingVertical: 11,
    marginTop: 4,
  },
  pitchBtnDisabled: {
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  pitchBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
