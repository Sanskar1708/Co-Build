import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, Notification } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";

function getTimeAgo(isoDate: string) {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function NotificationItem({ notif, onPress }: { notif: Notification; onPress: () => void }) {
  const { theme } = useTheme();
  const ICON_CONFIG: Record<string, { icon: string; color: string }> = {
    match: { icon: "target-variant", color: theme.green },
    application: { icon: "file-check-outline", color: theme.primary },
    credit: { icon: "lightning-bolt", color: theme.teal },
    achievement: { icon: "trophy-outline", color: theme.orange },
    system: { icon: "bell-outline", color: theme.violet },
  };
  const config = ICON_CONFIG[notif.type] ?? ICON_CONFIG.system;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.notifItem,
        {
          backgroundColor: notif.read ? theme.card : `${theme.primary}06`,
          borderColor: notif.read ? theme.cardBorder : `${theme.primary}30`,
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={[styles.notifIconBg, { backgroundColor: `${config.color}18` }]}>
        <MaterialCommunityIcons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={styles.notifContent}>
        <Text style={[styles.notifTitle, { color: theme.text }]}>{notif.title}</Text>
        <Text style={[styles.notifMessage, { color: theme.textSecondary }]} numberOfLines={2}>
          {notif.message}
        </Text>
        <Text style={[styles.notifTime, { color: theme.textMuted }]}>{getTimeAgo(notif.createdAt)}</Text>
      </View>
      {!notif.read && <View style={[styles.unreadDot, { backgroundColor: theme.primary }]} />}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, notifications, markNotificationRead, appliedProjects, likedProjects } = useApp();
  const { theme, isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"notifications" | "achievements">("notifications");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const unread = notifications.filter((n) => !n.read).length;

  if (!profile) return null;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{
        paddingTop: topPad,
        paddingBottom: Platform.OS === "web" ? 84 + 34 : 100,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        {/* Theme Toggle in corner */}
        <View style={styles.themeToggleRow}>
          <View style={styles.themeToggleLeft}>
            <MaterialCommunityIcons
              name={isDark ? "weather-night" : "weather-sunny"}
              size={16}
              color={isDark ? "#818CF8" : "#F97316"}
            />
            <Text style={[styles.themeToggleLabel, { color: theme.textSecondary }]}>
              {isDark ? "Dark" : "Light"} Mode
            </Text>
          </View>
          <Switch
            value={!isDark}
            onValueChange={() => {
              toggleTheme();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            thumbColor={isDark ? "#818CF8" : "#F97316"}
            trackColor={{ false: "#334155", true: "#FED7AA" }}
          />
        </View>

        <View style={[styles.avatarLarge, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarLargeText}>{profile.name[0] ?? "C"}</Text>
        </View>
        <Text style={[styles.profileName, { color: theme.text }]}>{profile.name}</Text>
        <Text style={[styles.profileTitle, { color: theme.primary }]}>{profile.title}</Text>
        {profile.bio ? (
          <Text style={[styles.profileBio, { color: theme.textSecondary }]}>{profile.bio}</Text>
        ) : null}

        <View style={[styles.profileStats, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.profileStat}>
            <MaterialCommunityIcons name="lightning-bolt" size={18} color={theme.teal} />
            <Text style={[styles.profileStatValue, { color: theme.text }]}>{profile.skillCredits}</Text>
            <Text style={[styles.profileStatLabel, { color: theme.textMuted }]}>Credits</Text>
          </View>
          <View style={[styles.profileStatDivider, { backgroundColor: theme.separator }]} />
          <View style={styles.profileStat}>
            <Feather name="briefcase" size={16} color={theme.violet} />
            <Text style={[styles.profileStatValue, { color: theme.text }]}>{appliedProjects.size}</Text>
            <Text style={[styles.profileStatLabel, { color: theme.textMuted }]}>Applied</Text>
          </View>
          <View style={[styles.profileStatDivider, { backgroundColor: theme.separator }]} />
          <View style={styles.profileStat}>
            <Feather name="heart" size={16} color={theme.danger} />
            <Text style={[styles.profileStatValue, { color: theme.text }]}>{likedProjects.size}</Text>
            <Text style={[styles.profileStatLabel, { color: theme.textMuted }]}>Liked</Text>
          </View>
        </View>

        <View style={[styles.expertiseBadge, { backgroundColor: `${theme.orange}12`, borderColor: `${theme.orange}25` }]}>
          <Feather name="award" size={13} color={theme.orange} />
          <Text style={[styles.expertiseBadgeText, { color: theme.orange }]}>{profile.expertise}</Text>
        </View>
      </View>

      {/* Domains */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Domains</Text>
        <View style={styles.chipRow}>
          {profile.domains.map((d) => (
            <View key={d} style={[styles.chip, { backgroundColor: `${theme.primary}12`, borderWidth: 1, borderColor: `${theme.primary}25` }]}>
              <Text style={[styles.chipText, { color: theme.primary }]}>{d}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Skills */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Skills</Text>
        <View style={styles.chipRow}>
          {profile.skills.slice(0, 8).map((s) => (
            <View key={s} style={[styles.chip, { backgroundColor: `${theme.teal}10`, borderWidth: 1, borderColor: `${theme.teal}25` }]}>
              <Text style={[styles.chipText, { color: theme.teal }]}>{s}</Text>
            </View>
          ))}
          {profile.skills.length > 8 && (
            <View style={[styles.chip, { backgroundColor: theme.backgroundSecondary }]}>
              <Text style={[styles.chipText, { color: theme.textSecondary }]}>+{profile.skills.length - 8} more</Text>
            </View>
          )}
        </View>
      </View>

      {/* Tab Switcher */}
      <View style={[styles.tabSwitcher, { backgroundColor: theme.backgroundSecondary }]}>
        {(["notifications", "achievements"] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab);
            }}
            style={[
              styles.switcherTab,
              activeTab === tab && { backgroundColor: theme.card },
            ]}
          >
            {tab === "notifications" && unread > 0 && (
              <View style={[styles.switcherBadge, { backgroundColor: theme.orange }]}>
                <Text style={styles.switcherBadgeText}>{unread}</Text>
              </View>
            )}
            <Text
              style={[
                styles.switcherTabText,
                { color: activeTab === tab ? theme.text : theme.textMuted },
                activeTab === tab && { fontFamily: "Inter_600SemiBold" },
              ]}
            >
              {tab === "notifications" ? "Notifications" : "Achievements"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Notifications */}
      {activeTab === "notifications" && (
        <View style={styles.section}>
          {notifications.map((n) => (
            <NotificationItem
              key={n.id}
              notif={n}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                markNotificationRead(n.id);
              }}
            />
          ))}
        </View>
      )}

      {/* Achievements */}
      {activeTab === "achievements" && (
        <View style={styles.section}>
          <View style={styles.achievementsGrid}>
            {profile.badges.map((badge) => (
              <Pressable
                key={badge.id}
                onPress={() => showToast(`${badge.title} — earned ${new Date(badge.earnedAt).toLocaleDateString("en-IN")}`, "success")}
                style={[styles.badgeCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
              >
                <View style={[styles.badgeIcon, { backgroundColor: `${badge.color}20` }]}>
                  <Feather name={badge.icon as any} size={26} color={badge.color} />
                </View>
                <Text style={[styles.badgeTitle, { color: theme.text }]}>{badge.title}</Text>
                <Text style={[styles.badgeDate, { color: theme.textMuted }]}>
                  {new Date(badge.earnedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                </Text>
              </Pressable>
            ))}
            {["Mentor", "Investor", "Founder", "Researcher"].map((b) => (
              <Pressable
                key={b}
                onPress={() => showToast(`Keep building to unlock the ${b} badge!`, "info")}
                style={[styles.badgeCard, styles.badgeCardLocked, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
              >
                <View style={[styles.badgeIconLocked, { backgroundColor: theme.backgroundSecondary }]}>
                  <Feather name="lock" size={20} color={theme.textMuted} />
                </View>
                <Text style={[styles.badgeTitleLocked, { color: theme.textMuted }]}>{b}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.certBanner}>
            <MaterialCommunityIcons name="certificate-outline" size={22} color={theme.green} />
            <View style={styles.certText}>
              <Text style={[styles.certTitle, { color: theme.green }]}>Earn Certificates</Text>
              <Text style={[styles.certDesc, { color: theme.textSecondary }]}>
                Complete project contributions to earn blockchain-verified certificates with QR codes and performance scores.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Government Alignment */}
      <View style={styles.govSection}>
        <View style={styles.govRow}>
          <MaterialCommunityIcons name="shield-check" size={16} color="#F97316" />
          <Text style={[styles.govTitle, { color: theme.text }]}>Government Initiative Alignment</Text>
        </View>
        <View style={styles.govBadgesRow}>
          {["Startup India", "Skill India", "Atal Incubation Center"].map((g) => (
            <View key={g} style={styles.govBadge}>
              <Text style={styles.govBadgeText}>{g}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileCard: {
    margin: 20, padding: 20, borderRadius: 20,
    borderWidth: 1, alignItems: "center", gap: 6,
  },
  themeToggleRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    width: "100%", marginBottom: 8,
  },
  themeToggleLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  themeToggleLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  avatarLarge: {
    width: 72, height: 72, borderRadius: 20,
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  avatarLargeText: { fontSize: 30, fontFamily: "Inter_700Bold", color: "#fff" },
  profileName: { fontSize: 22, fontFamily: "Inter_700Bold" },
  profileTitle: { fontSize: 14, fontFamily: "Inter_500Medium" },
  profileBio: {
    fontSize: 13, fontFamily: "Inter_400Regular",
    textAlign: "center", lineHeight: 20, marginTop: 4,
  },
  profileStats: {
    flexDirection: "row", alignItems: "center", marginTop: 12,
    borderRadius: 14, padding: 14, width: "100%",
  },
  profileStat: { flex: 1, alignItems: "center", gap: 4 },
  profileStatValue: { fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 24 },
  profileStatLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  profileStatDivider: { width: 1, height: 40 },
  expertiseBadge: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, marginTop: 4,
  },
  expertiseBadgeText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  section: { paddingHorizontal: 20, marginBottom: 14, gap: 8 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  tabSwitcher: {
    flexDirection: "row", marginHorizontal: 20, marginBottom: 14,
    borderRadius: 12, padding: 4,
  },
  switcherTab: {
    flex: 1, flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 10,
  },
  switcherBadge: {
    borderRadius: 8, minWidth: 16, height: 16,
    alignItems: "center", justifyContent: "center", paddingHorizontal: 4,
  },
  switcherBadgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },
  switcherTabText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  notifItem: {
    flexDirection: "row", alignItems: "flex-start", gap: 12,
    padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8,
  },
  notifIconBg: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  notifContent: { flex: 1, gap: 3 },
  notifTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  notifMessage: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  notifTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5, flexShrink: 0 },
  achievementsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  badgeCard: {
    width: "47%", borderRadius: 14, padding: 14,
    alignItems: "center", gap: 8, borderWidth: 1,
  },
  badgeCardLocked: { opacity: 0.4 },
  badgeIcon: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  badgeIconLocked: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  badgeTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  badgeTitleLocked: { fontSize: 13, fontFamily: "Inter_500Medium", textAlign: "center" },
  badgeDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  certBanner: {
    flexDirection: "row", alignItems: "flex-start", gap: 12,
    padding: 14, borderRadius: 14,
    backgroundColor: "rgba(34,197,94,0.07)", borderWidth: 1, borderColor: "rgba(34,197,94,0.2)",
  },
  certText: { flex: 1, gap: 4 },
  certTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  certDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  govSection: {
    marginHorizontal: 20, marginBottom: 20, padding: 16, borderRadius: 16,
    backgroundColor: "rgba(249,115,22,0.06)", borderWidth: 1, borderColor: "rgba(249,115,22,0.2)", gap: 10,
  },
  govRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  govTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  govBadgesRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  govBadge: {
    backgroundColor: "rgba(249,115,22,0.12)", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: "rgba(249,115,22,0.25)",
  },
  govBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#F97316" },
});
