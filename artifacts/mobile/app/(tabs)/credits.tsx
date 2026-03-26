import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp, SkillCredit } from "@/context/AppContext";

const CATEGORIES = ["All", "Design", "AI/ML", "Finance", "Technology", "Marketing"];

function SkillCreditCard({ item }: { item: SkillCredit }) {
  const handleTrade = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Initiate Skill Trade",
      `Send a trade request to ${item.userName}? You offer ${item.wantSkill} in exchange for ${item.offerSkill}.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Send Request", style: "default" },
      ]
    );
  };

  return (
    <View style={styles.tradeCard}>
      {/* User Row */}
      <View style={styles.userRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.userName[0]}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.userName}</Text>
          <View style={styles.ratingRow}>
            <Feather name="star" size={11} color={Colors.dark.orange} />
            <Text style={styles.ratingText}>
              {item.rating} · {item.completedTrades} trades
            </Text>
          </View>
        </View>
        <View style={styles.creditsBadge}>
          <MaterialCommunityIcons
            name="lightning-bolt"
            size={14}
            color={Colors.dark.cyan}
          />
          <Text style={styles.creditsValue}>{item.credits}</Text>
        </View>
      </View>

      {/* Exchange */}
      <View style={styles.exchangeRow}>
        <View style={styles.exchangeBox}>
          <Text style={styles.exchangeLabel}>Offers</Text>
          <View style={styles.exchangeSkill}>
            <Feather name="arrow-up-right" size={12} color={Colors.dark.green} />
            <Text style={styles.exchangeSkillText}>{item.offerSkill}</Text>
          </View>
        </View>
        <View style={styles.exchangeArrow}>
          <Feather name="repeat" size={16} color={Colors.dark.textMuted} />
        </View>
        <View style={[styles.exchangeBox, styles.exchangeBoxRight]}>
          <Text style={[styles.exchangeLabel, { textAlign: "right" }]}>Wants</Text>
          <View style={[styles.exchangeSkill, { justifyContent: "flex-end" }]}>
            <Feather name="arrow-down-left" size={12} color={Colors.dark.orange} />
            <Text style={styles.exchangeSkillText}>{item.wantSkill}</Text>
          </View>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.tradeDesc} numberOfLines={2}>
        {item.description}
      </Text>

      {/* Action */}
      <Pressable
        onPress={handleTrade}
        style={({ pressed }) => [
          styles.tradeBtn,
          pressed && { opacity: 0.85 },
        ]}
      >
        <MaterialCommunityIcons
          name="swap-horizontal"
          size={15}
          color="#fff"
        />
        <Text style={styles.tradeBtnText}>Initiate Trade</Text>
      </Pressable>
    </View>
  );
}

export default function CreditsScreen() {
  const insets = useSafeAreaInsets();
  const { skillCredits, profile } = useApp();
  const [activeCategory, setActiveCategory] = useState("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered =
    activeCategory === "All"
      ? skillCredits
      : skillCredits.filter((s) => s.category === activeCategory);

  const myCredits = profile?.skillCredits ?? 0;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Skill Credits</Text>
          <Text style={styles.subtitle}>Non-monetary skill exchange</Text>
        </View>
      </View>

      {/* My Credits Card */}
      <View style={styles.myCreditsCard}>
        <View style={styles.myCreditsLeft}>
          <MaterialCommunityIcons
            name="lightning-bolt"
            size={28}
            color={Colors.dark.cyan}
          />
          <View>
            <Text style={styles.myCreditsValue}>{myCredits}</Text>
            <Text style={styles.myCreditsLabel}>Your Skill Credits</Text>
          </View>
        </View>
        <View style={styles.myCreditsRight}>
          <Pressable
            style={styles.earnBtn}
            onPress={() =>
              Alert.alert(
                "Earn Credits",
                "Complete a skill trade or help a team to earn Skill Credits."
              )
            }
          >
            <Text style={styles.earnBtnText}>Earn More</Text>
          </Pressable>
        </View>
      </View>

      {/* How It Works */}
      <View style={styles.howItWorks}>
        <View style={styles.howStep}>
          <View style={[styles.howIcon, { backgroundColor: "rgba(37,99,235,0.12)" }]}>
            <MaterialCommunityIcons
              name="account-check-outline"
              size={18}
              color={Colors.dark.primaryBlueBright}
            />
          </View>
          <Text style={styles.howText}>Offer your skill</Text>
        </View>
        <Feather name="arrow-right" size={14} color={Colors.dark.textMuted} />
        <View style={styles.howStep}>
          <View style={[styles.howIcon, { backgroundColor: "rgba(6,182,212,0.12)" }]}>
            <MaterialCommunityIcons
              name="swap-horizontal"
              size={18}
              color={Colors.dark.cyan}
            />
          </View>
          <Text style={styles.howText}>Trade credits</Text>
        </View>
        <Feather name="arrow-right" size={14} color={Colors.dark.textMuted} />
        <View style={styles.howStep}>
          <View style={[styles.howIcon, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
            <MaterialCommunityIcons
              name="briefcase-check-outline"
              size={18}
              color={Colors.dark.green}
            />
          </View>
          <Text style={styles.howText}>Get help back</Text>
        </View>
      </View>

      {/* Category Filter */}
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
              activeCategory === item && styles.categoryPillActive,
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                activeCategory === item && styles.categoryTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        )}
      />

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(s) => s.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="lightning-bolt-outline"
              size={40}
              color={Colors.dark.textMuted}
            />
            <Text style={styles.emptyTitle}>No trades available</Text>
          </View>
        }
        renderItem={({ item }) => <SkillCreditCard item={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  myCreditsCard: {
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "rgba(6,182,212,0.07)",
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  myCreditsLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  myCreditsValue: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.cyan,
    lineHeight: 36,
  },
  myCreditsLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  myCreditsRight: {},
  earnBtn: {
    backgroundColor: Colors.dark.cyan,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  earnBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.background,
  },
  howItWorks: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.dark.card,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  howStep: {
    alignItems: "center",
    gap: 5,
  },
  howIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  howText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginRight: 8,
  },
  categoryPillActive: {
    backgroundColor: Colors.dark.cyan,
    borderColor: Colors.dark.cyan,
  },
  categoryText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  categoryTextActive: {
    color: Colors.dark.background,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  tradeCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: 10,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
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
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
  },
  creditsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(6,182,212,0.12)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.25)",
  },
  creditsValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.cyan,
  },
  exchangeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 12,
    padding: 12,
  },
  exchangeBox: {
    flex: 1,
  },
  exchangeBoxRight: {
    alignItems: "flex-end",
  },
  exchangeLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
    marginBottom: 4,
  },
  exchangeSkill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  exchangeSkillText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
  },
  exchangeArrow: {
    alignItems: "center",
    justifyContent: "center",
  },
  tradeDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    lineHeight: 18,
  },
  tradeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.dark.violet,
    borderRadius: 12,
    paddingVertical: 11,
  },
  tradeBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
