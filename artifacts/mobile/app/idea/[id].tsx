import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

export default function IdeaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { ideaTank } = useApp();

  const idea = ideaTank.find((i) => i.id === id);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!idea) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.dark.text} />
        </Pressable>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Idea not found</Text>
        </View>
      </View>
    );
  }

  const daysLeft = Math.ceil(
    (new Date(idea.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const handlePitch = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Submit Your Pitch",
      "Your pitch will be reviewed by our AI system which will analyze feasibility and assign the problem to the best-suited team after the arena closes.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Submit Pitch", style: "default" },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.navBar}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Feather name="arrow-left" size={22} color={Colors.dark.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.orgBadgeRow}>
          <View style={styles.orgBadge}>
            <Text style={styles.orgBadgeText}>
              {idea.organizationType === "government"
                ? "Government"
                : idea.organizationType === "ngo"
                ? "NGO"
                : "Private"}
            </Text>
          </View>
          {idea.pitchArenaActive && (
            <View style={styles.liveArena}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Arena Live</Text>
            </View>
          )}
        </View>

        <Text style={styles.title}>{idea.title}</Text>
        <Text style={styles.org}>{idea.organization}</Text>
        <Text style={styles.domain}>{idea.domain}</Text>

        <View style={styles.descCard}>
          <Text style={styles.descText}>{idea.description}</Text>
        </View>

        <View style={styles.tagsRow}>
          {idea.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <MaterialCommunityIcons
              name="trophy-outline"
              size={22}
              color={Colors.dark.green}
            />
            <Text style={styles.statValue}>{idea.reward}</Text>
            <Text style={styles.statLabel}>Reward</Text>
          </View>
          <View style={styles.statItem}>
            <Feather name="users" size={20} color={Colors.dark.primaryBlueBright} />
            <Text style={styles.statValue}>{idea.pitchCount}</Text>
            <Text style={styles.statLabel}>Pitches</Text>
          </View>
          <View style={styles.statItem}>
            <Feather
              name="clock"
              size={20}
              color={daysLeft < 7 ? Colors.dark.danger : Colors.dark.orange}
            />
            <Text
              style={[
                styles.statValue,
                daysLeft < 7 && { color: Colors.dark.danger },
              ]}
            >
              {daysLeft}d
            </Text>
            <Text style={styles.statLabel}>Left</Text>
          </View>
        </View>

        {idea.pitchArenaActive && idea.pitchDeadline && (
          <View style={styles.arenaCard}>
            <MaterialCommunityIcons
              name="robot-outline"
              size={18}
              color={Colors.dark.cyan}
            />
            <View style={styles.arenaText}>
              <Text style={styles.arenaTitle}>AI Pitch Arena</Text>
              <Text style={styles.arenaDesc}>
                Submit your solution. AI will evaluate all pitches for
                feasibility and assign the problem to the best team by{" "}
                {new Date(idea.pitchDeadline).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                })}
                .
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <Pressable
          onPress={handlePitch}
          disabled={idea.status === "assigned"}
          style={({ pressed }) => [
            styles.pitchBtn,
            idea.status === "assigned" && styles.pitchBtnDisabled,
            pressed && idea.status !== "assigned" && { opacity: 0.85 },
          ]}
        >
          <MaterialCommunityIcons
            name="microphone"
            size={18}
            color="#fff"
          />
          <Text style={styles.pitchBtnText}>
            {idea.status === "assigned"
              ? "Problem Assigned"
              : idea.pitchArenaActive
              ? "Submit to Pitch Arena"
              : "Pitch Your Solution"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  navBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  scrollContent: { paddingHorizontal: 20 },
  orgBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  orgBadge: {
    borderWidth: 1,
    borderColor: Colors.dark.orange,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  orgBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
  liveArena: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(34,197,94,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.dark.green,
  },
  liveText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.green,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    lineHeight: 30,
    marginBottom: 8,
  },
  org: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.primaryBlueBright,
    marginBottom: 4,
  },
  domain: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.violet,
    marginBottom: 16,
  },
  descCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginBottom: 14,
  },
  descText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.text,
    lineHeight: 24,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },
  tag: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  statItem: {
    flex: 1,
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  statValue: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    textAlign: "center",
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  arenaCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "rgba(6,182,212,0.07)",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
    marginBottom: 14,
  },
  arenaText: { flex: 1, gap: 4 },
  arenaTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.cyan,
  },
  arenaDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.separator,
    backgroundColor: Colors.dark.background,
  },
  pitchBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: Colors.dark.orange,
  },
  pitchBtnDisabled: {
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  pitchBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFoundText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
});
