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
  Education: Colors.dark.violet,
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
  const domainColor =
    DOMAIN_COLORS[project.domain] ?? DOMAIN_COLORS["default"];
  const spotsLeft = project.teamSize - project.currentTeam;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}
    >
      {/* Header Row */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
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
        {project.matchScore && (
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

      {/* Creator */}
      <View style={styles.creator}>
        <View style={styles.creatorAvatar}>
          <Text style={styles.creatorInitial}>
            {project.creatorName[0] ?? "?"}
          </Text>
        </View>
        <Text style={styles.creatorName}>{project.creatorName}</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.createdAt}>
          {new Date(project.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </Text>
      </View>

      {/* Tags */}
      <View style={styles.tags}>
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
            size={13}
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
            <Feather name="users" size={12} color={Colors.dark.textSecondary} />
            <Text style={styles.statText}>
              {project.currentTeam}/{project.teamSize}
            </Text>
          </View>
          {project.isPaid && (
            <View style={styles.stat}>
              <Feather
                name="dollar-sign"
                size={12}
                color={Colors.dark.green}
              />
              <Text style={[styles.statText, { color: Colors.dark.green }]}>
                {project.salary ?? "Paid"}
              </Text>
            </View>
          )}
          <View style={styles.stat}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={12}
              color={Colors.dark.violet}
            />
            <Text style={styles.statText}>{project.skillCreditsRequired}cr</Text>
          </View>
        </View>
        <View style={styles.footerActions}>
          <Pressable
            onPress={onLike}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather
              name="heart"
              size={16}
              color={isLiked ? "#EF4444" : Colors.dark.textSecondary}
              fill={isLiked ? "#EF4444" : "none"}
            />
            <Text style={styles.likeCount}>
              {project.likeCount + (isLiked ? 1 : 0)}
            </Text>
          </Pressable>
          <Pressable
            onPress={onApply}
            style={[
              styles.applyBtn,
              isApplied && styles.applyBtnApplied,
            ]}
            disabled={isApplied}
          >
            <Text style={[styles.applyBtnText, isApplied && styles.applyBtnTextApplied]}>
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
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    ...Platform.select({
      ios: {
        shadowColor: "#1E3A8A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
    }),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  domainBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  domainText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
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
  },
  matchText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.green,
    lineHeight: 16,
  },
  matchLabel: {
    fontSize: 8,
    color: Colors.dark.green,
    fontFamily: "Inter_500Medium",
    opacity: 0.8,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    lineHeight: 22,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  creator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  creatorAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
  },
  creatorInitial: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  creatorName: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  dot: {
    color: Colors.dark.textMuted,
    fontSize: 12,
  },
  createdAt: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  rolesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
  },
  rolesText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.orange,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Colors.dark.separator,
    paddingTop: 10,
    marginTop: 4,
  },
  footerLeft: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  footerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  likeCount: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  applyBtn: {
    backgroundColor: Colors.dark.primaryBlueBright,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  applyBtnApplied: {
    backgroundColor: "rgba(34,197,94,0.15)",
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
