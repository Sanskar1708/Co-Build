import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { Project } from "@/context/AppContext";

interface ProjectCardProps {
  project: Project;
  onPress: () => void;
  onLike: () => void;
  isLiked: boolean;
  isApplied: boolean;
  onApply: () => void;
  compact?: boolean;
}

const DOMAIN_COLORS: Record<string, string> = {
  Technology: Colors.dark.primaryBlueBright,
  Healthcare: Colors.dark.green,
  Finance: Colors.dark.orange,
  Education: Colors.dark.violetLight,
  Agriculture: "#16A34A",
  Design: Colors.dark.cyan,
  default: Colors.dark.violetLight,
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
  const domainColor = DOMAIN_COLORS[project.domain] ?? DOMAIN_COLORS["default"];
  const spotsLeft = project.teamSize - project.currentTeam;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}
    >
      {/* Header Row — badges left, match score right */}
      <View style={styles.headerRow}>
        <View style={styles.badgesLeft}>
          <View style={[styles.domainBadge, { borderColor: domainColor }]}>
            <Text style={[styles.domainText, { color: domainColor }]}>
              {project.domain}
            </Text>
          </View>
          {project.governmentBacked && (
            <View style={styles.govBadge}>
              <Feather name="shield" size={9} color={Colors.dark.orange} />
              <Text style={styles.govText}>Gov Backed</Text>
            </View>
          )}
          {project.isForked && (
            <View style={styles.forkBadge}>
              <Feather name="git-branch" size={9} color={Colors.dark.cyan} />
              <Text style={styles.forkText}>Forked</Text>
            </View>
          )}
        </View>
        {project.matchScore != null && (
          <View style={styles.matchBadge}>
            <Text style={styles.matchText}>{project.matchScore}%</Text>
            <Text style={styles.matchLabel}>match</Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text style={styles.title} numberOfLines={2}>
        {project.title}
      </Text>
      {!compact && (
        <Text style={styles.description} numberOfLines={2}>
          {project.description}
        </Text>
      )}

      {/* Creator row — tightly aligned */}
      <View style={styles.creatorRow}>
        <View style={styles.creatorAvatar}>
          <Text style={styles.creatorInitial}>
            {project.creatorName[0] ?? "?"}
          </Text>
        </View>
        <Text style={styles.creatorName} numberOfLines={1}>
          {project.creatorName}
        </Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.createdAt} numberOfLines={1}>
          {new Date(project.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </Text>
        {project.isPaid && (
          <>
            <Text style={styles.dot}>·</Text>
            <Feather name="dollar-sign" size={11} color={Colors.dark.green} />
            <Text style={[styles.createdAt, { color: Colors.dark.green }]}>
              {project.salary ?? "Paid"}
            </Text>
          </>
        )}
      </View>

      {/* Tags */}
      <View style={styles.tagsRow}>
        {project.tags.slice(0, 3).map((tag) => (
          <View key={tag} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>

      {/* Roles Needed */}
      {project.rolesNeeded.length > 0 && (
        <View style={styles.rolesRow}>
          <MaterialCommunityIcons
            name="account-search"
            size={12}
            color={Colors.dark.orange}
          />
          <Text style={styles.rolesText} numberOfLines={1}>
            {project.rolesNeeded.slice(0, 2).join(" · ")}
            {project.rolesNeeded.length > 2
              ? ` +${project.rolesNeeded.length - 2}`
              : ""}
          </Text>
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <View style={styles.stat}>
            <Feather name="users" size={11} color={Colors.dark.textMuted} />
            <Text style={styles.statText}>
              {project.currentTeam}/{project.teamSize}
            </Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={11}
              color={Colors.dark.violet}
            />
            <Text style={styles.statText}>{project.skillCreditsRequired}cr</Text>
          </View>
          <View style={styles.stat}>
            <Feather name="heart" size={11} color={Colors.dark.textMuted} />
            <Text style={styles.statText}>
              {project.likeCount + (isLiked ? 1 : 0)}
            </Text>
          </View>
        </View>
        <View style={styles.footerActions}>
          <Pressable
            onPress={onLike}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather
              name="heart"
              size={17}
              color={isLiked ? "#EF4444" : Colors.dark.textSecondary}
            />
          </Pressable>
          <Pressable
            onPress={onApply}
            style={[styles.applyBtn, isApplied && styles.applyBtnApplied]}
            disabled={isApplied}
          >
            <Text
              style={[styles.applyBtnText, isApplied && styles.applyBtnTextApplied]}
            >
              {isApplied ? "Applied ✓" : "Apply"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
      },
      android: { elevation: 4 },
      web: {
        boxShadow: "0 4px 16px rgba(0,0,0,0.28)",
      },
    }),
  },

  // Header
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 8,
  },
  badgesLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
    flexWrap: "nowrap",
    overflow: "hidden",
  },
  domainBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    flexShrink: 0,
  },
  domainText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    flexShrink: 0,
  },
  govText: {
    fontSize: 9,
    color: Colors.dark.orange,
    fontFamily: "Inter_600SemiBold",
  },
  forkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(6,182,212,0.12)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    flexShrink: 0,
  },
  forkText: {
    fontSize: 9,
    color: Colors.dark.cyan,
    fontFamily: "Inter_600SemiBold",
  },
  matchBadge: {
    alignItems: "center",
    backgroundColor: "rgba(34,197,94,0.12)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)",
    flexShrink: 0,
    minWidth: 48,
  },
  matchText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.green,
    lineHeight: 16,
    textAlign: "center",
  },
  matchLabel: {
    fontSize: 8,
    color: Colors.dark.green,
    fontFamily: "Inter_500Medium",
    opacity: 0.8,
    textAlign: "center",
  },

  // Content
  title: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    lineHeight: 21,
    marginBottom: 5,
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },

  // Creator row — all items vertically centered
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
    flexWrap: "nowrap",
    overflow: "hidden",
  },
  creatorAvatar: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  creatorInitial: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  creatorName: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
    flexShrink: 1,
  },
  dot: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    flexShrink: 0,
  },
  createdAt: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
    flexShrink: 0,
  },

  // Tags
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 8,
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

  // Roles
  rolesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
  },
  rolesText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.orange,
    flex: 1,
  },

  // Footer
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Colors.dark.separator,
    paddingTop: 10,
    marginTop: 2,
  },
  footerLeft: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  statText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  footerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  applyBtn: {
    backgroundColor: Colors.dark.orange,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  applyBtnApplied: {
    backgroundColor: "rgba(34,197,94,0.12)",
    borderWidth: 1,
    borderColor: Colors.dark.green,
  },
  applyBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  applyBtnTextApplied: {
    color: Colors.dark.green,
  },
});
