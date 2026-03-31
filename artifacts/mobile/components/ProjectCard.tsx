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
  compact = false,
}: ProjectCardProps) {
  const { theme } = useTheme();
  const domainColor = DOMAIN_ACCENT[project.domain] ?? DOMAIN_ACCENT.default;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.cardBorder,
        },
        pressed && { opacity: 0.93, transform: [{ scale: 0.99 }] },
      ]}
    >
      {/* Header Row */}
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
          {project.isForked && (
            <View style={[styles.forkBadge, { backgroundColor: `${theme.cyan}12` }]}>
              <Feather name="git-branch" size={9} color={theme.cyan} />
              <Text style={[styles.forkText, { color: theme.cyan }]}>Forked</Text>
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
      {!compact && (
        <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
          {project.description}
        </Text>
      )}

      {/* Creator Row */}
      <View style={styles.creatorRow}>
        <View style={[styles.creatorAvatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.creatorInitial}>{project.creatorName[0] ?? "?"}</Text>
        </View>
        <Text style={[styles.creatorName, { color: theme.textSecondary }]} numberOfLines={1}>
          {project.creatorName}
        </Text>
        <Text style={[styles.dot, { color: theme.textMuted }]}>·</Text>
        <Text style={[styles.createdAt, { color: theme.textMuted }]} numberOfLines={1}>
          {new Date(project.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
        </Text>
        {project.isPaid && (
          <>
            <Text style={[styles.dot, { color: theme.textMuted }]}>·</Text>
            <Feather name="dollar-sign" size={11} color={theme.green} />
            <Text style={[styles.createdAt, { color: theme.green }]}>{project.salary ?? "Paid"}</Text>
          </>
        )}
      </View>

      {/* Tags */}
      <View style={styles.tagsRow}>
        {project.tags.slice(0, 3).map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: theme.backgroundSecondary }]}>
            <Text style={[styles.tagText, { color: theme.textSecondary }]}>{tag}</Text>
          </View>
        ))}
      </View>

      {/* Roles Needed */}
      {project.rolesNeeded.length > 0 && (
        <View style={styles.rolesRow}>
          <MaterialCommunityIcons name="account-search" size={12} color={theme.orange} />
          <Text style={[styles.rolesText, { color: theme.orange }]} numberOfLines={1}>
            {project.rolesNeeded.slice(0, 2).join(" · ")}
            {project.rolesNeeded.length > 2 ? ` +${project.rolesNeeded.length - 2}` : ""}
          </Text>
        </View>
      )}

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: theme.separator }]}>
        <View style={styles.footerLeft}>
          <View style={styles.stat}>
            <Feather name="users" size={11} color={theme.textMuted} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>
              {project.currentTeam}/{project.teamSize}
            </Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="lightning-bolt" size={11} color={theme.teal} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>{project.skillCreditsRequired}cr</Text>
          </View>
          <View style={styles.stat}>
            <Feather name="heart" size={11} color={theme.textMuted} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>
              {project.likeCount + (isLiked ? 1 : 0)}
            </Text>
          </View>
        </View>
        <View style={styles.footerActions}>
          <Pressable
            onPress={onLike}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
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
            <Text style={[
              styles.applyBtnText,
              { color: isApplied ? theme.green : "#fff" },
            ]}>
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
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 2 },
      web: { boxShadow: "0 2px 12px rgba(0,0,0,0.08)" },
    }),
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", marginBottom: 10, gap: 8,
  },
  badgesLeft: {
    flexDirection: "row", alignItems: "center", gap: 6,
    flex: 1, flexWrap: "nowrap", overflow: "hidden",
  },
  domainBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, flexShrink: 0 },
  domainText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  govBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, flexShrink: 0,
  },
  govText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  forkBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, flexShrink: 0,
  },
  forkText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  matchBadge: {
    alignItems: "center", borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
    borderWidth: 1, flexShrink: 0, minWidth: 48,
  },
  matchText: { fontSize: 13, fontFamily: "Inter_700Bold", lineHeight: 16, textAlign: "center" },
  matchLabel: { fontSize: 8, fontFamily: "Inter_500Medium", opacity: 0.8, textAlign: "center" },
  title: { fontSize: 15, fontFamily: "Inter_700Bold", lineHeight: 21, marginBottom: 5 },
  description: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 10 },
  creatorRow: {
    flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 10,
    flexWrap: "nowrap", overflow: "hidden",
  },
  creatorAvatar: {
    width: 20, height: 20, borderRadius: 6,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  creatorInitial: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },
  creatorName: { fontSize: 12, fontFamily: "Inter_500Medium", flexShrink: 1 },
  dot: { fontSize: 12, flexShrink: 0 },
  createdAt: { fontSize: 11, fontFamily: "Inter_400Regular", flexShrink: 0 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 8 },
  tag: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  tagText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  rolesRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 10 },
  rolesText: { fontSize: 11, fontFamily: "Inter_500Medium", flex: 1 },
  footer: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1, paddingTop: 10, marginTop: 2,
  },
  footerLeft: { flexDirection: "row", gap: 12, alignItems: "center" },
  stat: { flexDirection: "row", alignItems: "center", gap: 3 },
  statText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  footerActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  applyBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7,
  },
  applyBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
