import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Animated,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { projects, likedProjects, appliedProjects, toggleLike, applyToProject } = useApp();
  const { theme } = useTheme();
  const { showToast } = useToast();

  // Per-role applied state
  const [appliedRoles, setAppliedRoles] = useState<Record<string, boolean>>({});
  // Role confirmation state — which role is pending confirmation
  const [confirmRole, setConfirmRole] = useState<string | null>(null);
  // After confirmation: show brief success before resetting
  const [justAppliedRole, setJustAppliedRole] = useState<string | null>(null);
  // Animated scale for main CTA button
  const applyScale = useRef(new Animated.Value(1)).current;

  const project = projects.find((p) => p.id === id);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!project) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, paddingTop: topPad }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}
        >
          <Feather name="arrow-left" size={22} color={theme.text} />
        </Pressable>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: theme.textSecondary }]}>Project not found</Text>
        </View>
      </View>
    );
  }

  const isLiked = likedProjects.has(project.id);
  const isApplied = appliedProjects.has(project.id);
  const spotsLeft = project.teamSize - project.currentTeam;
  const ipDate = new Date(project.ipTimestamp).toLocaleString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  // Animate the CTA and apply
  const handleApply = () => {
    if (isApplied) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Bounce animation
    Animated.sequence([
      Animated.spring(applyScale, { toValue: 0.94, useNativeDriver: true }),
      Animated.spring(applyScale, { toValue: 1.04, useNativeDriver: true }),
      Animated.spring(applyScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    applyToProject(project.id);
    showToast("Application submitted! Your profile is shared. ✅", "success");
  };

  const handleRoleApply = (role: string) => {
    if (appliedRoles[role]) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConfirmRole(role);
  };

  const handleConfirmRoleApply = () => {
    if (!confirmRole) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAppliedRoles((prev) => ({ ...prev, [confirmRole]: true }));
    setJustAppliedRole(confirmRole);
    setConfirmRole(null);
    showToast(`Applied for ${confirmRole}! Pending review. ⏳`, "success");
    setTimeout(() => setJustAppliedRole(null), 2500);
  };

  const handleFork = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    showToast(`Forked "${project.title}" — now in your projects!`, "success");
  };

  const handleShare = () => {
    showToast("Share link copied to clipboard!", "info");
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: topPad }]}>
      {/* Nav Bar */}
      <View style={styles.navBar}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.navIconBtn,
            { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Feather name="arrow-left" size={20} color={theme.text} />
        </Pressable>
        <View style={styles.navActions}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleLike(project.id); }}
            style={({ pressed }) => [
              styles.navIconBtn,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Feather name="heart" size={18} color={isLiked ? "#EF4444" : theme.text} />
          </Pressable>
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.navIconBtn,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Feather name="share-2" size={18} color={theme.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 110 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Badges */}
        <View style={styles.badgesRow}>
          <View style={[styles.domainBadge, { borderColor: theme.primary }]}>
            <Text style={[styles.domainText, { color: theme.primary }]}>{project.domain}</Text>
          </View>
          {project.governmentBacked && (
            <View style={styles.govBadge}>
              <Feather name="shield" size={10} color={theme.orange} />
              <Text style={[styles.govBadgeText, { color: theme.orange }]}>Gov Backed</Text>
            </View>
          )}
          {project.isForked && (
            <View style={styles.forkBadge}>
              <Feather name="git-branch" size={10} color={theme.cyan} />
              <Text style={[styles.forkText, { color: theme.cyan }]}>Forked Project</Text>
            </View>
          )}
          {project.matchScore && (
            <View style={styles.matchBadge}>
              <Text style={[styles.matchText, { color: theme.green }]}>{project.matchScore}% match</Text>
            </View>
          )}
        </View>

        {/* Title & Sub */}
        <Text style={[styles.title, { color: theme.text }]}>{project.title}</Text>
        <Text style={[styles.subDomain, { color: theme.violet }]}>{project.subDomain}</Text>

        {/* Creator */}
        <View style={[styles.creatorRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.creatorAvatar}>
            <Text style={styles.creatorInitial}>{project.creatorName[0]}</Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={[styles.creatorName, { color: theme.text }]}>{project.creatorName}</Text>
            <Text style={[styles.createdDate, { color: theme.textSecondary }]}>
              Started{" "}
              {new Date(project.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </Text>
          </View>
          {isApplied && (
            <View style={[styles.appliedPill, { backgroundColor: `${theme.green}15`, borderColor: `${theme.green}35` }]}>
              <Feather name="check-circle" size={12} color={theme.green} />
              <Text style={[styles.appliedPillText, { color: theme.green }]}>Applied</Text>
            </View>
          )}
        </View>

        {/* Description */}
        <View style={[styles.descCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.descText, { color: theme.text }]}>{project.description}</Text>
        </View>

        {/* Tags */}
        <View style={styles.tagsRow}>
          {project.tags.map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: theme.backgroundSecondary }]}>
              <Text style={[styles.tagText, { color: theme.textSecondary }]}>{tag}</Text>
            </View>
          ))}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { icon: "users", color: theme.primary, value: `${project.currentTeam}/${project.teamSize}`, label: "Team", type: "feather" },
            { icon: "lightning-bolt", color: theme.cyan, value: `${project.skillCreditsRequired}`, label: "Credits", type: "mci" },
            { icon: "heart", color: "#EF4444", value: `${project.likeCount + (isLiked ? 1 : 0)}`, label: "Likes", type: "feather" },
            { icon: "file-text", color: theme.violet, value: `${project.applicants}`, label: "Applied", type: "feather" },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statItem, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              {stat.type === "feather"
                ? <Feather name={stat.icon as any} size={16} color={stat.color} />
                : <MaterialCommunityIcons name={stat.icon as any} size={18} color={stat.color} />
              }
              <Text style={[styles.statValue, { color: theme.text }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Roles Needed */}
        {project.rolesNeeded.length > 0 && (
          <View style={[styles.rolesCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.rolesHeader}>
              <MaterialCommunityIcons name="account-search" size={16} color={theme.orange} />
              <Text style={[styles.rolesTitle, { color: theme.text }]}>Roles Needed</Text>
              <View style={[styles.spotsLeft, { backgroundColor: `${theme.orange}12` }]}>
                <Text style={[styles.spotsLeftText, { color: theme.orange }]}>{spotsLeft} spots left</Text>
              </View>
            </View>
            {project.rolesNeeded.map((role) => {
              const roleApplied = !!appliedRoles[role];
              return (
                <View key={role} style={[styles.roleItem, { borderTopColor: theme.separator }]}>
                  <View style={[styles.roleDot, { backgroundColor: theme.orange }]} />
                  <Text style={[styles.roleText, { color: theme.text }]}>{role}</Text>
                  <Pressable
                    onPress={() => handleRoleApply(role)}
                    disabled={roleApplied}
                    style={({ pressed }) => [
                      styles.roleApplyBtn,
                      roleApplied
                        ? { backgroundColor: `${theme.green}12`, borderColor: `${theme.green}35` }
                        : { backgroundColor: `${theme.orange}12`, borderColor: `${theme.orange}30` },
                      pressed && !roleApplied && { opacity: 0.75 },
                    ]}
                  >
                    {roleApplied ? (
                      <View style={styles.roleAppliedInner}>
                        <Feather name="check" size={10} color={theme.green} />
                        <Text style={[styles.roleApplyText, { color: theme.green }]}>Applied</Text>
                      </View>
                    ) : (
                      <Text style={[styles.roleApplyText, { color: theme.orange }]}>Apply</Text>
                    )}
                  </Pressable>
                </View>
              );
            })}
            {/* Pending notice if any role applied */}
            {(isApplied || Object.values(appliedRoles).some(Boolean)) && (
              <View style={[styles.pendingNotice, { backgroundColor: `${theme.cyan}10`, borderColor: `${theme.cyan}25` }]}>
                <MaterialCommunityIcons name="clock-outline" size={13} color={theme.cyan} />
                <Text style={[styles.pendingNoticeText, { color: theme.cyan }]}>
                  Your application is under review. The team will respond within 48 hours.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Paid */}
        {project.isPaid && project.salary && (
          <View style={styles.salaryCard}>
            <Feather name="dollar-sign" size={18} color={theme.green} />
            <View>
              <Text style={[styles.salaryLabel, { color: theme.textSecondary }]}>Compensation</Text>
              <Text style={[styles.salaryValue, { color: theme.green }]}>{project.salary}</Text>
            </View>
          </View>
        )}

        {/* IP Protection */}
        <View style={[styles.ipCard, { borderColor: `${theme.violet}30` }]}>
          <View style={styles.ipHeader}>
            <MaterialCommunityIcons name="shield-lock-outline" size={16} color={theme.violet} />
            <Text style={[styles.ipTitle, { color: theme.violetLight }]}>Intellectual Property Protection</Text>
          </View>
          <Text style={[styles.ipDesc, { color: theme.textSecondary }]}>
            This idea is timestamped and secured on {ipDate}
          </Text>
          <Text style={[styles.ipHash, { color: theme.textMuted }]}>
            Timestamp ID: IP-{project.id.toUpperCase()}-{project.ipTimestamp.replace(/[-:TZ]/g, "").slice(0, 14)}
          </Text>
        </View>

        {/* Fork Option */}
        {project.status === "paused" && (
          <Pressable
            onPress={handleFork}
            style={[styles.forkBtn, { borderColor: theme.cyan, backgroundColor: `${theme.cyan}08` }]}
          >
            <Feather name="git-branch" size={16} color={theme.cyan} />
            <Text style={[styles.forkBtnText, { color: theme.cyan }]}>Fork This Project</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Role Confirmation Modal */}
      <Modal visible={confirmRole !== null} transparent animationType="fade" onRequestClose={() => setConfirmRole(null)}>
        <View style={styles.confirmOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setConfirmRole(null)} />
          <View style={[styles.confirmCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={[styles.confirmIconBg, { backgroundColor: `${theme.orange}15` }]}>
              <MaterialCommunityIcons name="account-arrow-right-outline" size={28} color={theme.orange} />
            </View>
            <Text style={[styles.confirmTitle, { color: theme.text }]}>Confirm Application</Text>
            <Text style={[styles.confirmDesc, { color: theme.textSecondary }]}>
              Send your application for the role of
            </Text>
            <View style={[styles.confirmRolePill, { backgroundColor: `${theme.orange}12`, borderColor: `${theme.orange}35` }]}>
              <Text style={[styles.confirmRoleText, { color: theme.orange }]}>{confirmRole}</Text>
            </View>
            <Text style={[styles.confirmNote, { color: theme.textMuted }]}>
              Your profile and skill credits will be shared with the project creator.
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                onPress={() => setConfirmRole(null)}
                style={[styles.confirmCancelBtn, { borderColor: theme.cardBorder, backgroundColor: theme.backgroundSecondary }]}
              >
                <Text style={[styles.confirmCancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleConfirmRoleApply} style={styles.confirmSendBtn}>
                <LinearGradient
                  colors={["#EA580C", "#F97316"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.confirmSendGrad}
                >
                  <MaterialCommunityIcons name="send" size={15} color="#fff" />
                  <Text style={styles.confirmSendText}>Send Application</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Just-Applied Success Overlay (brief) */}
      {justAppliedRole && (
        <View style={styles.justAppliedBanner} pointerEvents="none">
          <View style={[styles.justAppliedInner, { backgroundColor: theme.green }]}>
            <Feather name="check-circle" size={16} color="#fff" />
            <Text style={styles.justAppliedText}>Applied for {justAppliedRole}!</Text>
          </View>
        </View>
      )}

      {/* Apply Footer */}
      <View style={[styles.applyFooter, { paddingBottom: bottomPad + 12, borderTopColor: theme.separator, backgroundColor: theme.background }]}>
        <Animated.View style={[{ width: "100%" }, { transform: [{ scale: applyScale }] }]}>
          <Pressable
            onPress={handleApply}
            disabled={isApplied}
            style={({ pressed }) => [pressed && !isApplied && { opacity: 0.9 }]}
          >
            {isApplied ? (
              <View style={[styles.applyBtnApplied, { borderColor: theme.green }]}>
                <Feather name="check-circle" size={20} color={theme.green} />
                <Text style={[styles.applyBtnText, { color: theme.green }]}>Application Sent</Text>
              </View>
            ) : (
              <LinearGradient
                colors={["#4338CA", "#6366F1", "#818CF8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.applyBtnGradient}
              >
                <MaterialCommunityIcons name="send" size={20} color="#fff" />
                <Text style={[styles.applyBtnText, { color: "#fff" }]}>One-Click Apply</Text>
              </LinearGradient>
            )}
          </Pressable>
        </Animated.View>
        {!isApplied && (
          <Text style={[styles.applySubtext, { color: theme.textMuted }]}>
            Your profile and skill credits are shared instantly
          </Text>
        )}
        {isApplied && (
          <View style={[styles.pendingRow, { backgroundColor: `${theme.cyan}10`, borderColor: `${theme.cyan}25` }]}>
            <MaterialCommunityIcons name="clock-check-outline" size={14} color={theme.cyan} />
            <Text style={[styles.pendingRowText, { color: theme.cyan }]}>Pending team review · usually within 48 h</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  navBar: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", paddingHorizontal: 16, paddingVertical: 10,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  navActions: { flexDirection: "row", gap: 8 },
  navIconBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  scrollContent: { paddingHorizontal: 20, paddingTop: 4 },
  badgesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  domainBadge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  domainText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  govBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(249,115,22,0.12)", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: "rgba(249,115,22,0.25)",
  },
  govBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  forkBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(6,182,212,0.12)", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: "rgba(6,182,212,0.25)",
  },
  forkText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  matchBadge: {
    backgroundColor: "rgba(34,197,94,0.12)", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: "rgba(34,197,94,0.3)",
  },
  matchText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", lineHeight: 32, marginBottom: 6 },
  subDomain: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 14 },
  creatorRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 14, padding: 12, borderWidth: 1, marginBottom: 14,
  },
  creatorAvatar: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  creatorInitial: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  creatorName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  createdDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  appliedPill: {
    flexDirection: "row", alignItems: "center", gap: 4,
    borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5,
  },
  appliedPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  descCard: {
    borderRadius: 14, padding: 16, borderWidth: 1, marginBottom: 14,
  },
  descText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 24 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  tag: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  statsGrid: { flexDirection: "row", gap: 8, marginBottom: 18 },
  statItem: {
    flex: 1, borderRadius: 14, padding: 12,
    alignItems: "center", gap: 4, borderWidth: 1,
  },
  statValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 9, fontFamily: "Inter_500Medium", textAlign: "center" },
  rolesCard: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 14, gap: 10 },
  rolesHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  rolesTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },
  spotsLeft: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  spotsLeftText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  roleItem: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 8, borderTopWidth: 1,
  },
  roleDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  roleText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  roleApplyBtn: {
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, minWidth: 64, alignItems: "center",
  },
  roleAppliedInner: { flexDirection: "row", alignItems: "center", gap: 4 },
  roleApplyText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  pendingNotice: {
    flexDirection: "row", alignItems: "flex-start", gap: 8,
    padding: 10, borderRadius: 10, borderWidth: 1, marginTop: 4,
  },
  pendingNoticeText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
  salaryCard: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "rgba(34,197,94,0.07)", borderRadius: 14,
    padding: 16, borderWidth: 1, borderColor: "rgba(34,197,94,0.2)", marginBottom: 14,
  },
  salaryLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  salaryValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  ipCard: {
    backgroundColor: "rgba(124,58,237,0.07)", borderRadius: 14,
    padding: 14, borderWidth: 1, marginBottom: 14, gap: 6,
  },
  ipHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  ipTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  ipDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  ipHash: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 0.5 },
  forkBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 14,
  },
  forkBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  // Footer
  applyFooter: {
    paddingHorizontal: 20, paddingTop: 14,
    borderTopWidth: 1, gap: 8, alignItems: "center",
  },
  applyBtnGradient: {
    width: "100%", flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 10, paddingVertical: 17, borderRadius: 16,
  },
  applyBtnApplied: {
    width: "100%", flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 10, paddingVertical: 17, borderRadius: 16,
    borderWidth: 2, backgroundColor: "transparent",
  },
  applyBtnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  applySubtext: { fontSize: 12, fontFamily: "Inter_400Regular" },
  pendingRow: {
    flexDirection: "row", alignItems: "center", gap: 7,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, borderWidth: 1, width: "100%",
  },
  pendingRowText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  // Role confirmation modal
  confirmOverlay: {
    flex: 1, backgroundColor: "rgba(2,6,23,0.75)",
    alignItems: "center", justifyContent: "center", padding: 28,
  },
  confirmCard: {
    width: "100%", maxWidth: 360, borderRadius: 22, padding: 24,
    borderWidth: 1, alignItems: "center", gap: 8,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.5, shadowRadius: 32 },
      android: { elevation: 20 },
      web: { boxShadow: "0 24px 64px rgba(0,0,0,0.6)" },
    }),
  },
  confirmIconBg: { width: 60, height: 60, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  confirmTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  confirmDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  confirmRolePill: {
    borderWidth: 1, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8, marginVertical: 4,
  },
  confirmRoleText: { fontSize: 15, fontFamily: "Inter_700Bold", textAlign: "center" },
  confirmNote: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
  confirmActions: { flexDirection: "row", gap: 10, width: "100%", marginTop: 8 },
  confirmCancelBtn: {
    flex: 0.4, borderRadius: 12, borderWidth: 1,
    paddingVertical: 13, alignItems: "center", justifyContent: "center",
  },
  confirmCancelText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  confirmSendBtn: { flex: 1, borderRadius: 12, overflow: "hidden" },
  confirmSendGrad: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 7, paddingVertical: 13, borderRadius: 12,
  },
  confirmSendText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  // Just-applied banner
  justAppliedBanner: {
    position: "absolute", bottom: 120, left: 0, right: 0,
    alignItems: "center", zIndex: 999,
  },
  justAppliedInner: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20,
  },
  justAppliedText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
