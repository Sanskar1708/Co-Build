import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Platform,
  Modal,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, SkillCredit } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";

const CATEGORIES = ["All", "Design", "AI/ML", "Finance", "Technology", "Marketing"];

const EARN_WAYS = [
  {
    icon: "account-check-outline" as const,
    color: "#6366F1",
    title: "Complete a Mentor Session",
    desc: "Offer 1-on-1 mentoring to a fellow builder and earn 20 credits per hour.",
    credits: "+20",
  },
  {
    icon: "code-review" as const,
    color: "#14B8A6",
    title: "Review a Pull Request",
    desc: "Code review on any open-source Cobuild project earns you 10 credits.",
    credits: "+10",
  },
  {
    icon: "trophy-outline" as const,
    color: "#F97316",
    title: "Win a Pitch Arena",
    desc: "Your team wins the best pitch in an Idea Tank challenge — earn 100 credits.",
    credits: "+100",
  },
  {
    icon: "briefcase-check-outline" as const,
    color: "#22C55E",
    title: "Complete a Skill Trade",
    desc: "Finish any skill exchange you initiated and earn 15 credits automatically.",
    credits: "+15",
  },
];

// ─── Earn Credits Drawer ─────────────────────────────────────────────
function EarnDrawer({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.drawerPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.handle, { backgroundColor: theme.cardBorder }]} />
          <Text style={[styles.drawerTitle, { color: theme.text }]}>Earning Guide</Text>
          <Text style={[styles.drawerSub, { color: theme.textSecondary }]}>
            4 proven ways to grow your Skill Credit balance
          </Text>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
            {EARN_WAYS.map((way) => (
              <Pressable
                key={way.title}
                onPress={() => {
                  showToast(`Enrolled in: ${way.title}`, "success");
                  onClose();
                }}
                style={[styles.earnWayCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}
              >
                <View style={[styles.earnWayIcon, { backgroundColor: `${way.color}20` }]}>
                  <MaterialCommunityIcons name={way.icon} size={22} color={way.color} />
                </View>
                <View style={styles.earnWayBody}>
                  <View style={styles.earnWayHeader}>
                    <Text style={[styles.earnWayTitle, { color: theme.text }]}>{way.title}</Text>
                    <View style={[styles.earnBadge, { backgroundColor: `${way.color}20` }]}>
                      <Text style={[styles.earnBadgeText, { color: way.color }]}>{way.credits}</Text>
                    </View>
                  </View>
                  <Text style={[styles.earnWayDesc, { color: theme.textSecondary }]}>{way.desc}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable onPress={onClose} style={[styles.closeDrawerBtn, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
            <Text style={[styles.closeDrawerText, { color: theme.textSecondary }]}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ─── View Profile Modal ──────────────────────────────────────────────
function ProfileModal({ visible, user, onClose }: { visible: boolean; user: SkillCredit | null; onClose: () => void }) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  if (!user) return null;

  const PAST_PROJECTS = ["AI Chatbot for EdTech", "Supply Chain Dashboard", "Mobile UX for FinTech App"];
  const ALL_SKILLS = [user.offerSkill, "Communication", "Problem Solving", "Team Leadership"];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.profilePanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.handle, { backgroundColor: theme.cardBorder }]} />

          {/* Avatar + Name */}
          <View style={styles.profileHeader}>
            <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.profileAvatarLg}>
              <Text style={styles.profileAvatarText}>{user.userName[0]}</Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.text }]}>{user.userName}</Text>
              <Text style={[styles.profileRole, { color: theme.primary }]}>{user.offerSkill} Expert</Text>
              <View style={styles.profileStats}>
                <View style={styles.profileStat}>
                  <Feather name="star" size={11} color={theme.orange} />
                  <Text style={[styles.profileStatVal, { color: theme.text }]}>{user.rating}</Text>
                </View>
                <Text style={[styles.profileStatDot, { color: theme.textMuted }]}>·</Text>
                <Text style={[styles.profileStatLabel, { color: theme.textSecondary }]}>
                  {user.completedTrades} trades
                </Text>
              </View>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>SKILLS</Text>
            <View style={styles.skillsRow}>
              {ALL_SKILLS.map((s) => (
                <View key={s} style={[styles.skillPill, { backgroundColor: `${theme.primary}18`, borderColor: `${theme.primary}35` }]}>
                  <Text style={[styles.skillPillText, { color: theme.primary }]}>{s}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>PAST PROJECTS</Text>
            {PAST_PROJECTS.map((p) => (
              <View key={p} style={[styles.pastProjectRow, { borderLeftColor: theme.primary }]}>
                <Text style={[styles.pastProjectText, { color: theme.text }]}>{p}</Text>
              </View>
            ))}

            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>AVAILABILITY</Text>
            <View style={[styles.availRow, { backgroundColor: `${theme.green}12`, borderColor: `${theme.green}30` }]}>
              <View style={[styles.availDot, { backgroundColor: theme.green }]} />
              <Text style={[styles.availText, { color: theme.green }]}>Available for skill trades · 10h/week</Text>
            </View>

            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>LOOKING FOR</Text>
            <View style={[styles.wantPill, { backgroundColor: `${theme.orange}12`, borderColor: `${theme.orange}30` }]}>
              <Feather name="arrow-down-left" size={12} color={theme.orange} />
              <Text style={[styles.wantText, { color: theme.orange }]}>{user.wantSkill}</Text>
            </View>
          </ScrollView>

          <Pressable
            onPress={() => { showToast(`Trade request sent to ${user.userName}!`, "success"); onClose(); }}
            style={styles.connectBtn}
          >
            <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.connectBtnGrad}>
              <MaterialCommunityIcons name="swap-horizontal" size={16} color="#fff" />
              <Text style={styles.connectBtnText}>Initiate Trade with {user.userName.split(" ")[0]}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ─── Skill Credit Card ───────────────────────────────────────────────
function SkillCreditCard({
  item,
  onViewProfile,
}: {
  item: SkillCredit;
  onViewProfile: (item: SkillCredit) => void;
}) {
  const [tradeState, setTradeState] = useState<"idle" | "pending">("idle");
  const { theme } = useTheme();
  const { showToast } = useToast();

  const handleTrade = () => {
    if (tradeState === "pending") return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTradeState("pending");
    showToast(`Trade request sent to ${item.userName}! ⏳`, "success");
  };

  return (
    <View style={[styles.tradeCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <View style={styles.userRow}>
        <LinearGradient colors={["#4338CA", "#6366F1"]} style={styles.avatar}>
          <Text style={styles.avatarText}>{item.userName[0]}</Text>
        </LinearGradient>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: theme.text }]} numberOfLines={1}>{item.userName}</Text>
          <View style={styles.ratingRow}>
            <Feather name="star" size={10} color={theme.orange} />
            <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
              {item.rating} · {item.completedTrades} trades
            </Text>
          </View>
        </View>
        {/* View Profile "i" button */}
        <Pressable
          onPress={() => onViewProfile(item)}
          style={[styles.infoBtn, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}
        >
          <Feather name="info" size={14} color={theme.textSecondary} />
        </Pressable>
        <View style={[styles.creditsBadge, { backgroundColor: `${theme.teal}15`, borderColor: `${theme.teal}30` }]}>
          <MaterialCommunityIcons name="lightning-bolt" size={13} color={theme.teal} />
          <Text style={[styles.creditsValue, { color: theme.teal }]}>{item.credits}</Text>
        </View>
      </View>

      {/* Exchange Block */}
      <View style={[styles.exchangeBlock, { backgroundColor: theme.backgroundSecondary }]}>
        <View style={styles.exchangeCol}>
          <Text style={[styles.exchangeLabel, { color: theme.textMuted }]}>Offers</Text>
          <View style={[styles.exchangeSkillPill, { backgroundColor: `${theme.green}12` }]}>
            <Feather name="arrow-up-right" size={11} color={theme.green} />
            <Text style={[styles.exchangeSkillText, { color: theme.text }]} numberOfLines={2}>
              {item.offerSkill}
            </Text>
          </View>
        </View>
        <View style={styles.exchangeDivider}>
          <View style={[styles.dividerLine, { backgroundColor: theme.separator }]} />
          <View style={[styles.swapIcon, { backgroundColor: theme.backgroundTertiary }]}>
            <Feather name="repeat" size={14} color={theme.textMuted} />
          </View>
          <View style={[styles.dividerLine, { backgroundColor: theme.separator }]} />
        </View>
        <View style={styles.exchangeCol}>
          <Text style={[styles.exchangeLabel, { color: theme.textMuted }]}>Wants</Text>
          <View style={[styles.exchangeSkillPill, { backgroundColor: `${theme.orange}12` }]}>
            <Feather name="arrow-down-left" size={11} color={theme.orange} />
            <Text style={[styles.exchangeSkillText, { color: theme.text }]} numberOfLines={2}>
              {item.wantSkill}
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.tradeDesc, { color: theme.textSecondary }]} numberOfLines={2}>
        {item.description}
      </Text>

      <Pressable
        onPress={handleTrade}
        disabled={tradeState === "pending"}
        style={({ pressed }) => [
          styles.tradeBtn,
          {
            backgroundColor: tradeState === "pending"
              ? theme.backgroundSecondary
              : theme.violet,
            borderColor: tradeState === "pending" ? theme.cardBorder : "transparent",
            borderWidth: tradeState === "pending" ? 1 : 0,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        {tradeState === "pending" ? (
          <>
            <MaterialCommunityIcons name="clock-outline" size={15} color={theme.textMuted} />
            <Text style={[styles.tradeBtnText, { color: theme.textMuted }]}>Request Pending...</Text>
          </>
        ) : (
          <>
            <MaterialCommunityIcons name="swap-horizontal" size={15} color="#fff" />
            <Text style={[styles.tradeBtnText, { color: "#fff" }]}>Initiate Trade</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────
export default function CreditsScreen() {
  const insets = useSafeAreaInsets();
  const { skillCredits, profile } = useApp();
  const { theme } = useTheme();
  const [activeCategory, setActiveCategory] = useState("All");
  const [earnDrawer, setEarnDrawer] = useState(false);
  const [profileUser, setProfileUser] = useState<SkillCredit | null>(null);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = activeCategory === "All"
    ? skillCredits
    : skillCredits.filter((s) => s.category === activeCategory);
  const myCredits = profile?.skillCredits ?? 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: topPad }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Skill Credits</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Non-monetary skill exchange</Text>
        </View>
      </View>

      <LinearGradient
        colors={[`${theme.teal}18`, `${theme.teal}06`]}
        style={[styles.myCreditsCard, { borderColor: `${theme.teal}30` }]}
      >
        <View style={styles.myCreditsLeft}>
          <MaterialCommunityIcons name="lightning-bolt" size={28} color={theme.teal} />
          <View>
            <Text style={[styles.myCreditsValue, { color: theme.teal }]}>{myCredits}</Text>
            <Text style={[styles.myCreditsLabel, { color: theme.textSecondary }]}>Your Skill Credits</Text>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [styles.earnBtn, { backgroundColor: theme.teal }, pressed && { opacity: 0.85 }]}
          onPress={() => setEarnDrawer(true)}
        >
          <Text style={[styles.earnBtnText, { color: "#fff" }]}>Earn More</Text>
        </Pressable>
      </LinearGradient>

      <View style={[styles.howItWorks, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        {[
          { icon: "account-check-outline", color: theme.primary, label: "Offer skill" },
          { icon: "swap-horizontal", color: theme.teal, label: "Trade credits" },
          { icon: "briefcase-check-outline", color: theme.green, label: "Get help back" },
        ].map((step, i) => (
          <React.Fragment key={step.label}>
            {i > 0 && <Feather name="arrow-right" size={12} color={theme.textMuted} />}
            <View style={styles.howStep}>
              <View style={[styles.howIcon, { backgroundColor: `${step.color}18` }]}>
                <MaterialCommunityIcons name={step.icon as any} size={16} color={step.color} />
              </View>
              <Text style={[styles.howText, { color: theme.textSecondary }]}>{step.label}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>

      <FlatList
        data={CATEGORIES}
        horizontal
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveCategory(item);
            }}
            style={[
              styles.categoryPill,
              { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
              activeCategory === item && { backgroundColor: theme.teal, borderColor: theme.teal },
            ]}
          >
            <Text style={[styles.categoryText, { color: activeCategory === item ? "#fff" : theme.textSecondary }]}>
              {item}
            </Text>
          </Pressable>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(s) => s.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="lightning-bolt-outline" size={40} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>No trades available</Text>
          </View>
        }
        renderItem={({ item }) => (
          <SkillCreditCard item={item} onViewProfile={(u) => setProfileUser(u)} />
        )}
      />

      <EarnDrawer visible={earnDrawer} onClose={() => setEarnDrawer(false)} />
      <ProfileModal visible={profileUser !== null} user={profileUser} onClose={() => setProfileUser(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  myCreditsCard: {
    marginHorizontal: 20, marginBottom: 14, padding: 16, borderRadius: 18,
    borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  myCreditsLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  myCreditsValue: { fontSize: 28, fontFamily: "Inter_700Bold", lineHeight: 32 },
  myCreditsLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  earnBtn: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  earnBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  howItWorks: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, marginHorizontal: 20, marginBottom: 16,
    padding: 14, borderRadius: 14, borderWidth: 1,
  },
  howStep: { alignItems: "center", gap: 5 },
  howIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  howText: { fontSize: 9, fontFamily: "Inter_500Medium", textAlign: "center" },
  categoriesContainer: { paddingHorizontal: 20, paddingBottom: 12 },
  categoryPill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, marginRight: 8,
  },
  categoryText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  listContent: { paddingHorizontal: 20, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_500Medium" },
  tradeCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  avatarText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  userInfo: { flex: 1, overflow: "hidden" },
  userName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  ratingText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  infoBtn: {
    width: 30, height: 30, borderRadius: 9,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  creditsBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, borderWidth: 1, flexShrink: 0,
  },
  creditsValue: { fontSize: 14, fontFamily: "Inter_700Bold" },
  exchangeBlock: { flexDirection: "row", alignItems: "stretch", borderRadius: 12, overflow: "hidden" },
  exchangeCol: { flex: 1, padding: 10, gap: 6 },
  exchangeLabel: {
    fontSize: 9, fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase", letterSpacing: 0.5,
  },
  exchangeSkillPill: {
    flexDirection: "row", alignItems: "flex-start", gap: 4,
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, flex: 1,
  },
  exchangeSkillText: { fontSize: 12, fontFamily: "Inter_600SemiBold", flex: 1, lineHeight: 16 },
  exchangeDivider: { width: 36, alignItems: "center", justifyContent: "center", paddingVertical: 10, gap: 4 },
  dividerLine: { width: 1, flex: 1 },
  swapIcon: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  tradeDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  tradeBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 12, paddingVertical: 11,
  },
  tradeBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  // Drawer
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(2,6,23,0.72)" },
  drawerPanel: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, gap: 14,
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center" },
  drawerTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  drawerSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  earnWayCard: {
    flexDirection: "row", alignItems: "flex-start", gap: 12,
    padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10,
  },
  earnWayIcon: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  earnWayBody: { flex: 1, gap: 4 },
  earnWayHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  earnWayTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  earnBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  earnBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  earnWayDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  closeDrawerBtn: {
    borderRadius: 14, borderWidth: 1,
    paddingVertical: 12, alignItems: "center",
  },
  closeDrawerText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  // Profile Modal
  profilePanel: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: "82%",
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, gap: 14,
  },
  profileHeader: { flexDirection: "row", alignItems: "center", gap: 14 },
  profileAvatarLg: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: "center", justifyContent: "center",
  },
  profileAvatarText: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 17, fontFamily: "Inter_700Bold" },
  profileRole: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 2 },
  profileStats: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  profileStat: { flexDirection: "row", alignItems: "center", gap: 3 },
  profileStatVal: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  profileStatDot: { fontSize: 12 },
  profileStatLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionLabel: {
    fontSize: 10, fontFamily: "Inter_600SemiBold",
    letterSpacing: 1, textTransform: "uppercase", marginTop: 12, marginBottom: 8,
  },
  skillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 4 },
  skillPill: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5 },
  skillPillText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  pastProjectRow: { borderLeftWidth: 3, paddingLeft: 10, paddingVertical: 6, marginBottom: 6 },
  pastProjectText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  availRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    padding: 10, borderRadius: 10, borderWidth: 1,
  },
  availDot: { width: 8, height: 8, borderRadius: 4 },
  availText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  wantPill: {
    flexDirection: "row", alignItems: "center", gap: 6,
    padding: 10, borderRadius: 10, borderWidth: 1,
  },
  wantText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  connectBtn: { borderRadius: 14, overflow: "hidden", marginTop: 4 },
  connectBtnGrad: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14, borderRadius: 14,
  },
  connectBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
});
