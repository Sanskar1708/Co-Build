import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { ProjectCard } from "@/components/ProjectCard";
import { Project } from "@/context/AppContext";

const QUICK_ACTIONS = [
  {
    id: "ideas",
    label: "Idea Tank",
    icon: "lightbulb-on-outline" as const,
    color: Colors.dark.orange,
    bg: "rgba(249,115,22,0.12)",
    route: "/(tabs)/ideas",
  },
  {
    id: "credits",
    label: "Skill Credits",
    icon: "lightning-bolt" as const,
    color: Colors.dark.cyan,
    bg: "rgba(6,182,212,0.12)",
    route: "/(tabs)/credits",
  },
  {
    id: "projects",
    label: "All Projects",
    icon: "folder-open-outline" as const,
    color: Colors.dark.violet,
    bg: "rgba(124,58,237,0.12)",
    route: "/(tabs)/projects",
  },
  {
    id: "brainstorm",
    label: "Brainstorm",
    icon: "brain" as const,
    color: Colors.dark.green,
    bg: "rgba(34,197,94,0.12)",
    route: "/(tabs)/projects",
  },
];

const FEATURED_STATS = [
  { label: "Active Projects", value: "2.4K+" },
  { label: "Skill Credits Traded", value: "₹18L+" },
  { label: "Teams Formed", value: "890+" },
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
        paddingBottom: Platform.OS === "web" ? 84 + 34 : 100,
      }}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="never"
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>
            {getGreeting()},{" "}
          </Text>
          <Text style={styles.greetingName}>
            {profile?.name?.split(" ")[0] ?? "Builder"}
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
            style={({ pressed }) => [
              styles.notifBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Feather name="bell" size={20} color={Colors.dark.text} />
            {unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            style={({ pressed }) => [
              styles.avatarBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.avatarText}>
              {profile?.name?.[0] ?? "C"}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* AI Match Banner */}
      <Pressable
        onPress={() => router.push("/(tabs)/projects")}
        style={({ pressed }) => [
          styles.matchBanner,
          pressed && { opacity: 0.9 },
        ]}
      >
        <View style={styles.matchBannerGlow} />
        <View style={styles.matchBannerContent}>
          <MaterialCommunityIcons
            name="robot-outline"
            size={22}
            color={Colors.dark.cyan}
          />
          <View style={styles.matchBannerText}>
            <Text style={styles.matchBannerTitle}>
              AI found {recommendations.length} matches for you
            </Text>
            <Text style={styles.matchBannerSub}>
              Based on your skills in{" "}
              {profile?.skills?.slice(0, 2).join(", ") ?? "your profile"}
            </Text>
          </View>
          <Feather name="arrow-right" size={18} color={Colors.dark.cyan} />
        </View>
      </Pressable>

      {/* Quick Actions */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Access</Text>
      </View>
      <View style={styles.quickActions}>
        {QUICK_ACTIONS.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(action.route as any);
            }}
            style={({ pressed }) => [
              styles.quickAction,
              { backgroundColor: action.bg },
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
            ]}
          >
            <MaterialCommunityIcons
              name={action.icon}
              size={24}
              color={action.color}
            />
            <Text style={[styles.quickActionLabel, { color: action.color }]}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Platform Stats */}
      <View style={styles.statsRow}>
        {FEATURED_STATS.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* AI Recommendations */}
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
              router.push({
                pathname: "/project/[id]",
                params: { id: project.id },
              })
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

      {/* Gov Backing Banner */}
      <View style={styles.govBanner}>
        <View style={styles.govBannerRow}>
          <MaterialCommunityIcons
            name="shield-check"
            size={18}
            color={Colors.dark.orange}
          />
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
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  greetingName: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    marginTop: 2,
  },
  headerSub: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: Colors.dark.orange,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  matchBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.3)",
    backgroundColor: "rgba(6,182,212,0.06)",
  },
  matchBannerGlow: {
    position: "absolute",
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(6,182,212,0.08)",
  },
  matchBannerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  matchBannerText: {
    flex: 1,
  },
  matchBannerTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  matchBannerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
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
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    gap: 6,
  },
  quickActionLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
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
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  statValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.primaryBlueBright,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  projectsList: {
    paddingHorizontal: 20,
  },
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
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  govBannerDesc: {
    fontSize: 12,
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
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
});
