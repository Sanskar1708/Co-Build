import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { ProjectCard } from "@/components/ProjectCard";

const QUICK_ACTIONS = [
  {
    id: "ideas",
    label: "Idea Tank",
    icon: "lightbulb-on-outline" as const,
    color: Colors.dark.orange,
    gradient: ["rgba(249,115,22,0.18)", "rgba(249,115,22,0.06)"] as const,
    route: "/(tabs)/ideas",
  },
  {
    id: "credits",
    label: "Credits",
    icon: "lightning-bolt" as const,
    color: Colors.dark.cyan,
    gradient: ["rgba(6,182,212,0.18)", "rgba(6,182,212,0.06)"] as const,
    route: "/(tabs)/credits",
  },
  {
    id: "projects",
    label: "Projects",
    icon: "folder-open-outline" as const,
    color: Colors.dark.violetLight,
    gradient: ["rgba(139,92,246,0.18)", "rgba(139,92,246,0.06)"] as const,
    route: "/(tabs)/projects",
  },
  {
    id: "heatmap",
    label: "Local",
    icon: "map-marker-radius-outline" as const,
    color: "#60A5FA",
    gradient: ["rgba(96,165,250,0.18)", "rgba(30,58,138,0.10)"] as const,
    route: "/(tabs)/heatmap",
  },
  {
    id: "brainstorm",
    label: "Brainstorm",
    icon: "brain" as const,
    color: Colors.dark.green,
    gradient: ["rgba(34,197,94,0.18)", "rgba(34,197,94,0.06)"] as const,
    route: "/(tabs)/projects",
  },
];

const FEATURED_STATS = [
  { label: "Active Projects", value: "2.4K+", color: Colors.dark.primaryBlueBright },
  { label: "Skill Credits", value: "₹18L+", color: Colors.dark.cyan },
  { label: "Teams Formed", value: "890+", color: Colors.dark.green },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, recommendations, likedProjects, appliedProjects, toggleLike, applyToProject, notifications } = useApp();
  const unread = notifications.filter((n) => !n.read).length;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: topPad,
        paddingBottom: Platform.OS === "web" ? 84 + 34 : 110,
      }}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="never"
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.greetingName}>
            {profile?.name?.split(" ")[0] ?? "Builder"} 👋
          </Text>
          <Text style={styles.headerSub}>
            {profile?.domains?.[0]
              ? `${profile.domains[0]} Professional`
              : "Welcome to Cobuild"}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            style={({ pressed }) => [styles.notifBtn, pressed && { opacity: 0.7 }]}
          >
            <Feather name="bell" size={18} color={Colors.dark.textSecondary} />
            {unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            style={({ pressed }) => [styles.avatarBtn, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.avatarText}>{profile?.name?.[0] ?? "C"}</Text>
          </Pressable>
        </View>
      </View>

      {/* ── AI Match Gradient Card ── */}
      <Pressable
        onPress={() => router.push("/(tabs)/projects")}
        style={({ pressed }) => [styles.matchCard, pressed && { opacity: 0.9 }]}
      >
        <LinearGradient
          colors={["#1E3A8A", "#4338CA", "#7C3AED"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.matchGradient}
        >
          {/* Glow orbs */}
          <View style={[styles.glow, { top: -18, right: 30, backgroundColor: "rgba(6,182,212,0.22)", width: 90, height: 90 }]} />
          <View style={[styles.glow, { bottom: -10, left: 20, backgroundColor: "rgba(124,58,237,0.28)", width: 60, height: 60 }]} />

          <View style={styles.matchCardInner}>
            <View style={styles.matchLeft}>
              <View style={styles.aiChip}>
                <MaterialCommunityIcons name="robot-outline" size={13} color={Colors.dark.cyan} />
                <Text style={styles.aiChipText}>AI Powered</Text>
              </View>
              <Text style={styles.matchTitle}>
                {recommendations.length} Matches Found
              </Text>
              <Text style={styles.matchSub}>
                Based on{" "}
                {profile?.skills?.slice(0, 2).join(", ") ?? "your profile"}
              </Text>
            </View>
            <View style={styles.matchRight}>
              <View style={styles.matchCircle}>
                <Text style={styles.matchCircleNum}>{recommendations.length}</Text>
                <Text style={styles.matchCircleLabel}>for you</Text>
              </View>
            </View>
          </View>
          <View style={styles.matchFooter}>
            <Text style={styles.matchCTA}>View matches</Text>
            <Feather name="arrow-right" size={14} color="rgba(255,255,255,0.8)" />
          </View>
        </LinearGradient>
      </Pressable>

      {/* ── Quick Access Icon Bar ── */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Access</Text>
      </View>
      <View style={styles.quickBar}>
        {QUICK_ACTIONS.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(action.route as any);
            }}
            style={({ pressed }) => [
              styles.quickItem,
              pressed && { opacity: 0.75, transform: [{ scale: 0.94 }] },
            ]}
          >
            <LinearGradient
              colors={action.gradient}
              style={styles.quickIconBg}
            >
              <MaterialCommunityIcons
                name={action.icon}
                size={22}
                color={action.color}
              />
            </LinearGradient>
            <Text style={[styles.quickLabel, { color: action.color }]}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ── Platform Stats ── */}
      <View style={styles.statsRow}>
        {FEATURED_STATS.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* ── Recommended Projects ── */}
      <View style={[styles.sectionHeader, styles.sectionHeaderRow]}>
        <Text style={styles.sectionTitle}>Recommended for You</Text>
        <Pressable onPress={() => router.push("/(tabs)/projects")}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>
      <View style={styles.projectsList}>
        {recommendations.slice(0, 3).map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onPress={() =>
              router.push({ pathname: "/project/[id]", params: { id: project.id } })
            }
            onLike={() => toggleLike(project.id)}
            isLiked={likedProjects.has(project.id)}
            isApplied={appliedProjects.has(project.id)}
            onApply={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              applyToProject(project.id);
            }}
          />
        ))}
      </View>

      {/* ── Gov Banner ── */}
      <View style={styles.govBanner}>
        <View style={styles.govBannerRow}>
          <MaterialCommunityIcons name="shield-check" size={16} color={Colors.dark.orange} />
          <Text style={styles.govBannerTitle}>Government-Backed Initiatives</Text>
        </View>
        <Text style={styles.govBannerDesc}>
          Aligned with Startup India · Skill India · Atal Incubation Center
        </Text>
        <View style={styles.govBadgesRow}>
          {["Startup India", "Skill India", "AIC"].map((g) => (
            <View key={g} style={styles.govBadge}>
              <Text style={styles.govBadgeText}>{g}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning,";
  if (h < 17) return "Good afternoon,";
  return "Good evening,";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerLeft: { flex: 1 },
  greeting: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  greetingName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    marginTop: 1,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  notifBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -3,
    backgroundColor: Colors.dark.orange,
    borderRadius: 6,
    minWidth: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  badgeText: {
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(37,99,235,0.5)",
  },
  avatarText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },

  // AI Match Card
  matchCard: {
    marginHorizontal: 20,
    marginBottom: 22,
    borderRadius: 20,
    overflow: "hidden",
  },
  matchGradient: {
    borderRadius: 20,
    padding: 18,
  },
  glow: {
    position: "absolute",
    borderRadius: 999,
  },
  matchCardInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  matchLeft: { flex: 1 },
  aiChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(6,182,212,0.18)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  aiChipText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.cyan,
  },
  matchTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 26,
  },
  matchSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
    marginTop: 3,
  },
  matchRight: {},
  matchCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  matchCircleNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 26,
  },
  matchCircleLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.65)",
  },
  matchFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
    paddingTop: 12,
  },
  matchCTA: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.85)",
    flex: 1,
  },

  // Quick Access
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
  },
  quickBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 22,
    justifyContent: "space-between",
  },
  quickItem: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  quickIconBg: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  statValue: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 3,
  },
  statLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },

  projectsList: { paddingHorizontal: 20 },

  govBanner: {
    marginHorizontal: 20,
    marginTop: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(249,115,22,0.06)",
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.2)",
    gap: 8,
  },
  govBannerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  govBannerTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  govBannerDesc: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  govBadgesRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  govBadge: {
    backgroundColor: "rgba(249,115,22,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.25)",
  },
  govBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
});
