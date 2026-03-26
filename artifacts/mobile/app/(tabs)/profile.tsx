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
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp, Notification } from "@/context/AppContext";

const NOTIF_ICON: Record<string, { icon: string; color: string }> = {
  match: { icon: "target-variant", color: Colors.dark.green },
  application: { icon: "file-check-outline", color: Colors.dark.primaryBlueBright },
  credit: { icon: "lightning-bolt", color: Colors.dark.cyan },
  achievement: { icon: "trophy-outline", color: Colors.dark.orange },
  system: { icon: "bell-outline", color: Colors.dark.violet },
};

function NotificationItem({ notif, onPress }: { notif: Notification; onPress: () => void }) {
  const config = NOTIF_ICON[notif.type] ?? NOTIF_ICON.system;
  const timeAgo = getTimeAgo(notif.createdAt);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.notifItem,
        !notif.read && styles.notifItemUnread,
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={[styles.notifIconBg, { backgroundColor: `${config.color}18` }]}>
        <MaterialCommunityIcons
          name={config.icon as any}
          size={20}
          color={config.color}
        />
      </View>
      <View style={styles.notifContent}>
        <Text style={styles.notifTitle}>{notif.title}</Text>
        <Text style={styles.notifMessage} numberOfLines={2}>
          {notif.message}
        </Text>
        <Text style={styles.notifTime}>{timeAgo}</Text>
      </View>
      {!notif.read && <View style={styles.unreadDot} />}
    </Pressable>
  );
}

function getTimeAgo(isoDate: string) {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, notifications, markNotificationRead, appliedProjects, likedProjects } = useApp();
  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "achievements">("profile");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const unread = notifications.filter((n) => !n.read).length;

  if (!profile) return null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: topPad,
        paddingBottom: Platform.OS === "web" ? 84 + 34 : 100,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>{profile.name[0] ?? "C"}</Text>
        </View>
        <Text style={styles.profileName}>{profile.name}</Text>
        <Text style={styles.profileTitle}>{profile.title}</Text>
        {profile.bio ? (
          <Text style={styles.profileBio}>{profile.bio}</Text>
        ) : null}

        <View style={styles.profileStats}>
          <View style={styles.profileStat}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={18}
              color={Colors.dark.cyan}
            />
            <Text style={styles.profileStatValue}>{profile.skillCredits}</Text>
            <Text style={styles.profileStatLabel}>Credits</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Feather name="briefcase" size={16} color={Colors.dark.violet} />
            <Text style={styles.profileStatValue}>{appliedProjects.size}</Text>
            <Text style={styles.profileStatLabel}>Applied</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Feather name="heart" size={16} color="#EF4444" />
            <Text style={styles.profileStatValue}>{likedProjects.size}</Text>
            <Text style={styles.profileStatLabel}>Liked</Text>
          </View>
        </View>

        {/* Expertise */}
        <View style={styles.expertiseBadge}>
          <Feather name="award" size={13} color={Colors.dark.orange} />
          <Text style={styles.expertiseBadgeText}>{profile.expertise}</Text>
        </View>
      </View>

      {/* Domains & Skills */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Domains</Text>
        <View style={styles.chipRow}>
          {profile.domains.map((d) => (
            <View key={d} style={[styles.chip, styles.chipBlue]}>
              <Text style={styles.chipText}>{d}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skills</Text>
        <View style={styles.chipRow}>
          {profile.skills.slice(0, 8).map((s) => (
            <View key={s} style={[styles.chip, styles.chipCyan]}>
              <Text style={[styles.chipText, { color: Colors.dark.cyan }]}>{s}</Text>
            </View>
          ))}
          {profile.skills.length > 8 && (
            <View style={[styles.chip, { backgroundColor: Colors.dark.backgroundSecondary }]}>
              <Text style={styles.chipText}>+{profile.skills.length - 8} more</Text>
            </View>
          )}
        </View>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabSwitcher}>
        {(["notifications", "achievements"] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab);
            }}
            style={[
              styles.switcherTab,
              activeTab === tab && styles.switcherTabActive,
            ]}
          >
            {tab === "notifications" && unread > 0 && (
              <View style={styles.switcherBadge}>
                <Text style={styles.switcherBadgeText}>{unread}</Text>
              </View>
            )}
            <Text
              style={[
                styles.switcherTabText,
                activeTab === tab && styles.switcherTabTextActive,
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
              <View key={badge.id} style={styles.badgeCard}>
                <View style={[styles.badgeIcon, { backgroundColor: `${badge.color}20` }]}>
                  <Feather name={badge.icon as any} size={26} color={badge.color} />
                </View>
                <Text style={styles.badgeTitle}>{badge.title}</Text>
                <Text style={styles.badgeDate}>
                  {new Date(badge.earnedAt).toLocaleDateString("en-IN", {
                    month: "short",
                    year: "numeric",
                  })}
                </Text>
              </View>
            ))}
            {/* Locked badges */}
            {["Mentor", "Investor", "Founder", "Researcher"].map((b) => (
              <View key={b} style={[styles.badgeCard, styles.badgeCardLocked]}>
                <View style={styles.badgeIconLocked}>
                  <Feather name="lock" size={20} color={Colors.dark.textMuted} />
                </View>
                <Text style={styles.badgeTitleLocked}>{b}</Text>
              </View>
            ))}
          </View>

          {/* Certificate CTA */}
          <View style={styles.certBanner}>
            <MaterialCommunityIcons
              name="certificate-outline"
              size={22}
              color={Colors.dark.green}
            />
            <View style={styles.certText}>
              <Text style={styles.certTitle}>Earn Certificates</Text>
              <Text style={styles.certDesc}>
                Complete project contributions to earn blockchain-verified
                certificates with QR codes and performance scores.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Government Alignment */}
      <View style={styles.govSection}>
        <View style={styles.govRow}>
          <MaterialCommunityIcons
            name="shield-check"
            size={16}
            color={Colors.dark.orange}
          />
          <Text style={styles.govTitle}>Government Initiative Alignment</Text>
        </View>
        <View style={styles.govBadgesRow}>
          {["Startup India", "Skill India", "Atal Incubation Center"].map(
            (g) => (
              <View key={g} style={styles.govBadge}>
                <Text style={styles.govBadgeText}>{g}</Text>
              </View>
            )
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  profileCard: {
    margin: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: Colors.dark.card,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    alignItems: "center",
    gap: 6,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    borderWidth: 2,
    borderColor: Colors.dark.primaryBlueBright,
  },
  avatarLargeText: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  profileName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  profileTitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
  },
  profileBio: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 4,
  },
  profileStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
    marginTop: 12,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 14,
    padding: 14,
    width: "100%",
  },
  profileStat: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  profileStatValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    lineHeight: 24,
  },
  profileStatLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  profileStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.dark.separator,
  },
  expertiseBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(249,115,22,0.1)",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.25)",
    marginTop: 4,
  },
  expertiseBadgeText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    marginBottom: 4,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chipBlue: {
    backgroundColor: "rgba(37,99,235,0.12)",
    borderWidth: 1,
    borderColor: "rgba(37,99,235,0.25)",
  },
  chipCyan: {
    backgroundColor: "rgba(6,182,212,0.10)",
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
  },
  tabSwitcher: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 12,
    padding: 4,
  },
  switcherTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  switcherTabActive: {
    backgroundColor: Colors.dark.card,
  },
  switcherTabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  switcherTabTextActive: {
    color: Colors.dark.text,
    fontFamily: "Inter_600SemiBold",
  },
  switcherBadge: {
    backgroundColor: Colors.dark.orange,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  switcherBadgeText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  notifItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.dark.card,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginBottom: 8,
  },
  notifItemUnread: {
    borderColor: "rgba(37,99,235,0.3)",
    backgroundColor: "rgba(37,99,235,0.05)",
  },
  notifIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  notifContent: {
    flex: 1,
    gap: 3,
  },
  notifTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  notifMessage: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 18,
  },
  notifTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.primaryBlueBright,
    marginTop: 5,
    flexShrink: 0,
  },
  achievementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  badgeCard: {
    width: "47%",
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  badgeCardLocked: {
    opacity: 0.4,
  },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeIconLocked: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
    textAlign: "center",
  },
  badgeTitleLocked: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
    textAlign: "center",
  },
  badgeDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
  },
  certBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(34,197,94,0.07)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.2)",
  },
  certText: {
    flex: 1,
    gap: 4,
  },
  certTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.green,
  },
  certDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 18,
  },
  govSection: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(249,115,22,0.06)",
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.2)",
    gap: 10,
  },
  govRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  govTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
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
