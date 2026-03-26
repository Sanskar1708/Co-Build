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

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { projects, likedProjects, appliedProjects, toggleLike, applyToProject } = useApp();

  const project = projects.find((p) => p.id === id);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!project) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.dark.text} />
        </Pressable>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Project not found</Text>
        </View>
      </View>
    );
  }

  const isLiked = likedProjects.has(project.id);
  const isApplied = appliedProjects.has(project.id);
  const spotsLeft = project.teamSize - project.currentTeam;
  const ipDate = new Date(project.ipTimestamp).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleApply = () => {
    if (isApplied) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "One-Click Apply",
      "Your full profile and Skill Credits will be shared instantly with the project team.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Apply Now",
          onPress: () => applyToProject(project.id),
        },
      ]
    );
  };

  const handleFork = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Fork Project",
      `Fork "${project.title}" and continue it under your team, giving credit to the original creator.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Fork Project", style: "default" },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.navBar}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
        >
          <Feather name="arrow-left" size={22} color={Colors.dark.text} />
        </Pressable>
        <View style={styles.navActions}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleLike(project.id);
            }}
            style={({ pressed }) => [
              styles.navIconBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Feather
              name="heart"
              size={20}
              color={isLiked ? "#EF4444" : Colors.dark.text}
            />
          </Pressable>
          <Pressable
            onPress={() =>
              Alert.alert("Share", "Sharing feature coming soon!")
            }
            style={({ pressed }) => [
              styles.navIconBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Feather name="share-2" size={20} color={Colors.dark.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Badges */}
        <View style={styles.badgesRow}>
          <View style={styles.domainBadge}>
            <Text style={styles.domainText}>{project.domain}</Text>
          </View>
          {project.governmentBacked && (
            <View style={styles.govBadge}>
              <Feather name="shield" size={10} color={Colors.dark.orange} />
              <Text style={styles.govBadgeText}>Gov Backed</Text>
            </View>
          )}
          {project.isForked && (
            <View style={styles.forkBadge}>
              <Feather name="git-branch" size={10} color={Colors.dark.cyan} />
              <Text style={styles.forkText}>Forked Project</Text>
            </View>
          )}
          {project.matchScore && (
            <View style={styles.matchBadge}>
              <Text style={styles.matchText}>{project.matchScore}% match</Text>
            </View>
          )}
        </View>

        {/* Title */}
        <Text style={styles.title}>{project.title}</Text>
        <Text style={styles.subDomain}>{project.subDomain}</Text>

        {/* Creator */}
        <View style={styles.creatorRow}>
          <View style={styles.creatorAvatar}>
            <Text style={styles.creatorInitial}>{project.creatorName[0]}</Text>
          </View>
          <View>
            <Text style={styles.creatorName}>{project.creatorName}</Text>
            <Text style={styles.createdDate}>
              Started{" "}
              {new Date(project.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.descCard}>
          <Text style={styles.descText}>{project.description}</Text>
        </View>

        {/* Tags */}
        <View style={styles.tagsRow}>
          {project.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Feather name="users" size={18} color={Colors.dark.primaryBlueBright} />
            <Text style={styles.statValue}>
              {project.currentTeam}/{project.teamSize}
            </Text>
            <Text style={styles.statLabel}>Team</Text>
          </View>
          <View style={styles.statItem}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={18}
              color={Colors.dark.cyan}
            />
            <Text style={styles.statValue}>
              {project.skillCreditsRequired}
            </Text>
            <Text style={styles.statLabel}>Credits</Text>
          </View>
          <View style={styles.statItem}>
            <Feather name="heart" size={18} color="#EF4444" />
            <Text style={styles.statValue}>{project.likeCount}</Text>
            <Text style={styles.statLabel}>Likes</Text>
          </View>
          <View style={styles.statItem}>
            <Feather name="file-text" size={18} color={Colors.dark.violet} />
            <Text style={styles.statValue}>{project.applicants}</Text>
            <Text style={styles.statLabel}>Applied</Text>
          </View>
        </View>

        {/* Roles Needed */}
        {project.rolesNeeded.length > 0 && (
          <View style={styles.rolesCard}>
            <View style={styles.rolesHeader}>
              <MaterialCommunityIcons
                name="account-search"
                size={16}
                color={Colors.dark.orange}
              />
              <Text style={styles.rolesTitle}>Roles Needed</Text>
              <View style={styles.spotsLeft}>
                <Text style={styles.spotsLeftText}>{spotsLeft} spots left</Text>
              </View>
            </View>
            {project.rolesNeeded.map((role) => (
              <View key={role} style={styles.roleItem}>
                <View style={styles.roleDot} />
                <Text style={styles.roleText}>{role}</Text>
                <Pressable
                  onPress={handleApply}
                  style={({ pressed }) => [
                    styles.roleApplyBtn,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.roleApplyText}>Apply</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* Paid */}
        {project.isPaid && project.salary && (
          <View style={styles.salaryCard}>
            <Feather name="dollar-sign" size={18} color={Colors.dark.green} />
            <View>
              <Text style={styles.salaryLabel}>Compensation</Text>
              <Text style={styles.salaryValue}>{project.salary}</Text>
            </View>
          </View>
        )}

        {/* IP Protection */}
        <View style={styles.ipCard}>
          <View style={styles.ipHeader}>
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={16}
              color={Colors.dark.violet}
            />
            <Text style={styles.ipTitle}>Intellectual Property Protection</Text>
          </View>
          <Text style={styles.ipDesc}>
            This idea is timestamped and secured on {ipDate}
          </Text>
          <Text style={styles.ipHash}>
            Timestamp ID: IP-{project.id.toUpperCase()}-{project.ipTimestamp.replace(/[-:TZ]/g, "").slice(0, 14)}
          </Text>
        </View>

        {/* Fork Option */}
        {project.status === "paused" && (
          <Pressable onPress={handleFork} style={styles.forkBtn}>
            <Feather name="git-branch" size={16} color={Colors.dark.cyan} />
            <Text style={styles.forkBtnText}>Fork This Project</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Apply CTA */}
      <View style={[styles.applyFooter, { paddingBottom: bottomPad + 16 }]}>
        <Pressable
          onPress={handleApply}
          disabled={isApplied}
          style={({ pressed }) => [
            styles.applyBtn,
            isApplied && styles.applyBtnApplied,
            pressed && !isApplied && { opacity: 0.9 },
          ]}
        >
          <MaterialCommunityIcons
            name={isApplied ? "check-circle" : "send"}
            size={18}
            color={isApplied ? Colors.dark.green : "#fff"}
          />
          <Text style={[styles.applyBtnText, isApplied && { color: Colors.dark.green }]}>
            {isApplied ? "Application Sent" : "One-Click Apply"}
          </Text>
        </Pressable>
        {!isApplied && (
          <Text style={styles.applySubtext}>
            Your profile and credits are shared instantly
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  navActions: {
    flexDirection: "row",
    gap: 8,
  },
  navIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  domainBadge: {
    borderWidth: 1,
    borderColor: Colors.dark.primaryBlueBright,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  domainText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.primaryBlueBright,
  },
  govBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.25)",
  },
  govBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
  forkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(6,182,212,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
  },
  forkText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.cyan,
  },
  matchBadge: {
    backgroundColor: "rgba(34,197,94,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)",
  },
  matchText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.green,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    lineHeight: 32,
    marginBottom: 6,
  },
  subDomain: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.violet,
    marginBottom: 16,
  },
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  creatorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
  },
  creatorInitial: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  creatorName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  createdDate: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 2,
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
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  rolesCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginBottom: 14,
    gap: 10,
  },
  rolesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rolesTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
    flex: 1,
  },
  spotsLeft: {
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  spotsLeftText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
  roleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.separator,
  },
  roleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.orange,
  },
  roleText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.text,
  },
  roleApplyBtn: {
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.3)",
  },
  roleApplyText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
  salaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(34,197,94,0.07)",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.2)",
    marginBottom: 14,
  },
  salaryLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  salaryValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.green,
  },
  ipCard: {
    backgroundColor: "rgba(124,58,237,0.07)",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(124,58,237,0.2)",
    marginBottom: 14,
    gap: 6,
  },
  ipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ipTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.violetLight,
  },
  ipDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  ipHash: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
    letterSpacing: 0.5,
  },
  forkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.dark.cyan,
    backgroundColor: "rgba(6,182,212,0.08)",
    marginBottom: 14,
  },
  forkBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.cyan,
  },
  applyFooter: {
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.separator,
    backgroundColor: Colors.dark.background,
    gap: 6,
    alignItems: "center",
  },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: Colors.dark.primaryBlueBright,
  },
  applyBtnApplied: {
    backgroundColor: "rgba(34,197,94,0.1)",
    borderWidth: 1,
    borderColor: Colors.dark.green,
  },
  applyBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  applySubtext: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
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
