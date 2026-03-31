import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Project } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";

interface ProjectCardProps {
  project: Project;
  onPress: () => void;
  onLike: () => void;
  isLiked: boolean;
  isApplied: boolean;
  onApply: () => void;
  compact?: boolean;
}

const DOMAIN_ACCENT: Record<string, string> = {
  Technology: "#6366F1",
  Healthcare: "#22C55E",
  Finance: "#F97316",
  Education: "#8B5CF6",
  Agriculture: "#16A34A",
  Design: "#06B6D4",
  default: "#8B5CF6",
};

export function ProjectCard({
  project,
  onPress,
  onLike,
  isLiked,
  isApplied,
  onApply,
}: ProjectCardProps) {
  const { theme } = useTheme();
  const domainColor = DOMAIN_ACCENT[project.domain] ?? DOMAIN_ACCENT.default;
  const spotsLeft = project.teamSize - project.currentTeam;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.cardBorder },
        pressed && { opacity: 0.93, transform: [{ scale: 0.99 }] },
      ]}
    >
      {/* Header: domain badge + optional flags + match score */}
      <View style={styles.headerRow}>
        <View style={styles.badgesLeft}>
          <View style={[styles.domainBadge, { borderColor: domainColor }]}>
            <Text style={[styles.domainText, { color: domainColor }]}>{project.domain}</Text>
          </View>
          {project.governmentBacked && (
            <View style={[styles.govBadge, { backgroundColor: `${theme.orange}12` }]}>
              <Feather name="shield" size={9} color={theme.orange} />
              <Text style={[styles.govText, { color: theme.orange }]}>Gov</Text>
            </View>
          )}
          {project.isPaid && (
            <View style={[styles.paidBadge, { backgroundColor: `${theme.green}12` }]}>
              <Feather name="dollar-sign" size={9} color={theme.green} />
              <Text style={[styles.paidText, { color: theme.green }]}>Paid</Text>
            </View>
          )}
        </View>
        {project.matchScore != null && (
          <View style={[styles.matchBadge, { backgroundColor: `${theme.green}12`, borderColor: `${theme.green}30` }]}>
            <Text style={[styles.matchText, { color: theme.green }]}>{project.matchScore}%</Text>
            <Text style={[styles.matchLabel, { color: theme.green }]}>match</Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
        {project.title}
      </Text>

      {/* Creator row — compact */}
      <View style={styles.creatorRow}>
        <View style={[styles.creatorAvatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.creatorInitial}>{project.creatorName[0] ?? "?"}</Text>
        </View>
        <Text style={[styles.creatorName, { color: theme.textSecondary }]} numberOfLines={1}>
          {project.creatorName}
        </Text>
        {project.rolesNeeded.length > 0 && (
          <>
            <Text style={[styles.sep, { color: theme.textMuted }]}>·</Text>
            <MaterialCommunityIcons name="account-search" size={11} color={theme.orange} />
            <Text style={[styles.roleHint, { color: theme.orange }]} numberOfLines={1}>
              {project.rolesNeeded[0]}{project.rolesNeeded.length > 1 ? ` +${project.rolesNeeded.length - 1}` : ""}
            </Text>
          </>
        )}
      </View>

      {/* Footer: slots, credits, like, apply */}
      <View style={[styles.footer, { borderTopColor: theme.separator }]}>
        <View style={styles.footerLeft}>
          <View style={styles.stat}>
            <Feather name="users" size={11} color={theme.textMuted} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>
              {spotsLeft > 0 ? `${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left` : "Full"}
            </Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="lightning-bolt" size={11} color={theme.teal} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>{project.skillCreditsRequired}cr</Text>
          </View>
        </View>
        <View style={styles.footerRight}>
          <Pressable onPress={onLike} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Feather name="heart" size={17} color={isLiked ? "#EF4444" : theme.textSecondary} />
          </Pressable>
          <Pressable
            onPress={onApply}
            disabled={isApplied}
            style={[
              styles.applyBtn,
              isApplied
                ? { backgroundColor: `${theme.green}12`, borderWidth: 1, borderColor: `${theme.green}35` }
                : { backgroundColor: theme.orange },
            ]}
          >
            {isApplied && <Feather name="check" size={11} color={theme.green} />}
            <Text style={[styles.applyBtnText, { color: isApplied ? theme.green : "#fff" }]}>
              {isApplied ? "Applied" : "Apply"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
    }),
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", marginBottom: 10, gap: 8,
  },
  badgesLeft: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1, flexWrap: "nowrap" },
  domainBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, flexShrink: 0 },
  domainText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  govBadge: { flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, flexShrink: 0 },
  govText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  paidBadge: { flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, flexShrink: 0 },
  paidText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  matchBadge: { alignItems: "center", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, flexShrink: 0, minWidth: 48 },
  matchText: { fontSize: 13, fontFamily: "Inter_700Bold", lineHeight: 16, textAlign: "center" },
  matchLabel: { fontSize: 8, fontFamily: "Inter_500Medium", opacity: 0.8, textAlign: "center" },
  title: { fontSize: 15, fontFamily: "Inter_700Bold", lineHeight: 21, marginBottom: 8 },
  creatorRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 12, flexWrap: "nowrap", overflow: "hidden" },
  creatorAvatar: { width: 20, height: 20, borderRadius: 6, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  creatorInitial: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },
  creatorName: { fontSize: 12, fontFamily: "Inter_500Medium", flexShrink: 1 },
  sep: { fontSize: 12, flexShrink: 0 },
  roleHint: { fontSize: 11, fontFamily: "Inter_500Medium", flexShrink: 1 },
  footer: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    borderTopWidth: 1, paddingTop: 10, marginTop: 2,
  },
  footerLeft: { flexDirection: "row", gap: 12, alignItems: "center" },
  footerRight: { flexDirection: "row", alignItems: "center", gap: 12 },
  stat: { flexDirection: "row", alignItems: "center", gap: 3 },
  statText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  applyBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  applyBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
