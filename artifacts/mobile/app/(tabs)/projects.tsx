import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Platform,
  Modal,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";
import { useApp } from "@/context/AppContext";
import { ProjectCard } from "@/components/ProjectCard";

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "matched", label: "Matched" },
  { id: "paid", label: "Paid" },
  { id: "gov", label: "Gov Backed" },
  { id: "forked", label: "Forked" },
];

const DOMAINS = [
  "Technology", "Finance", "Healthcare",
  "Education", "Agriculture", "Design",
];

const SORT_OPTIONS = [
  { id: "match", label: "Best Match", icon: "target-variant" as const },
  { id: "newest", label: "Newest First", icon: "clock-outline" as const },
  { id: "team", label: "Team Size", icon: "account-group-outline" as const },
  { id: "paid", label: "Paid First", icon: "currency-inr" as const },
];

const EXPERIENCE_LEVELS = ["Any", "Beginner", "Intermediate", "Expert"];
const TEAM_SIZES = ["Any", "1–2", "3–5", "6–10", "10+"];

// ─── Filter Popup ─────────────────────────────────────────────────────
function FilterModal({
  visible,
  onClose,
  sortBy,
  setSortBy,
  expLevel,
  setExpLevel,
  teamSize,
  setTeamSize,
  onReset,
}: {
  visible: boolean;
  onClose: () => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  expLevel: string;
  setExpLevel: (v: string) => void;
  teamSize: string;
  setTeamSize: (v: string) => void;
  onReset: () => void;
}) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.filterModalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.filterModalPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.fmHandle, { backgroundColor: theme.cardBorder }]} />

          <View style={styles.fmHeader}>
            <Text style={[styles.fmTitle, { color: theme.text }]}>Filter & Sort</Text>
            <Pressable
              onPress={() => { onReset(); showToast("Filters reset", "info"); }}
              style={[styles.fmResetBtn, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}
            >
              <Feather name="refresh-ccw" size={13} color={theme.textSecondary} />
              <Text style={[styles.fmResetText, { color: theme.textSecondary }]}>Reset</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Sort By */}
            <Text style={[styles.fmSectionLabel, { color: theme.textMuted }]}>SORT BY</Text>
            <View style={styles.fmGrid}>
              {SORT_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.id}
                  onPress={() => setSortBy(opt.id)}
                  style={[
                    styles.fmOption,
                    { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
                    sortBy === opt.id && { backgroundColor: `${theme.primary}18`, borderColor: theme.primary },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={opt.icon}
                    size={18}
                    color={sortBy === opt.id ? theme.primary : theme.textSecondary}
                  />
                  <Text style={[styles.fmOptionText, { color: sortBy === opt.id ? theme.primary : theme.textSecondary }]}>
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Experience Level */}
            <Text style={[styles.fmSectionLabel, { color: theme.textMuted }]}>EXPERIENCE LEVEL</Text>
            <View style={styles.fmRow}>
              {EXPERIENCE_LEVELS.map((lvl) => (
                <Pressable
                  key={lvl}
                  onPress={() => setExpLevel(lvl)}
                  style={[
                    styles.fmPill,
                    { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
                    expLevel === lvl && { backgroundColor: `${theme.teal}18`, borderColor: theme.teal },
                  ]}
                >
                  <Text style={[styles.fmPillText, { color: expLevel === lvl ? theme.teal : theme.textSecondary }]}>
                    {lvl}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Team Size */}
            <Text style={[styles.fmSectionLabel, { color: theme.textMuted }]}>TEAM SIZE</Text>
            <View style={styles.fmRow}>
              {TEAM_SIZES.map((sz) => (
                <Pressable
                  key={sz}
                  onPress={() => setTeamSize(sz)}
                  style={[
                    styles.fmPill,
                    { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder },
                    teamSize === sz && { backgroundColor: `${theme.orange}18`, borderColor: theme.orange },
                  ]}
                >
                  <Text style={[styles.fmPillText, { color: teamSize === sz ? theme.orange : theme.textSecondary }]}>
                    {sz}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <Pressable
            onPress={() => { showToast("Filters applied!", "success"); onClose(); }}
            style={[styles.fmApplyBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.fmApplyText}>Apply Filters</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────
export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const { projects, likedProjects, appliedProjects, toggleLike, applyToProject } = useApp();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeDomain, setActiveDomain] = useState<string | null>(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState("match");
  const [expLevel, setExpLevel] = useState("Any");
  const [teamSize, setTeamSize] = useState("Any");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const activeFilterCount = [
    sortBy !== "match" ? 1 : 0,
    expLevel !== "Any" ? 1 : 0,
    teamSize !== "Any" ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const filtered = useMemo(() => {
    let result = [...projects];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.domain.toLowerCase().includes(q)
      );
    }
    if (activeFilter === "matched") result = result.filter((p) => !!p.matchScore);
    if (activeFilter === "paid") result = result.filter((p) => p.isPaid);
    if (activeFilter === "gov") result = result.filter((p) => p.governmentBacked);
    if (activeFilter === "forked") result = result.filter((p) => p.isForked);
    if (activeDomain) result = result.filter((p) => p.domain === activeDomain);

    // Sorting
    if (sortBy === "match") result.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    else if (sortBy === "newest") result.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
    else if (sortBy === "paid") result.sort((a, b) => (b.isPaid ? 1 : 0) - (a.isPaid ? 1 : 0));

    return result;
  }, [projects, search, activeFilter, activeDomain, sortBy, expLevel, teamSize]);

  // Everything above the project list lives in ListHeaderComponent
  // to be part of the single scrollable FlatList — this eliminates
  // any chip overlapping or clipping issues entirely.
  const ListHeader = (
    <View>
      {/* Page Header */}
      <View style={[styles.header, { paddingTop: topPad }]}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Projects</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {filtered.length} opportunities
          </Text>
        </View>
      </View>

      {/* Search + Filter Button */}
      <View style={styles.searchRow}>
        <View style={[styles.searchContainer, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}>
          <Feather name="search" size={16} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search projects, skills, domains..."
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Feather name="x" size={14} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setFilterModalVisible(true);
          }}
          style={[
            styles.filterIconBtn,
            { backgroundColor: theme.backgroundSecondary, borderColor: activeFilterCount > 0 ? theme.primary : theme.cardBorder },
          ]}
        >
          <Feather name="sliders" size={18} color={activeFilterCount > 0 ? theme.primary : theme.textSecondary} />
          {activeFilterCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Status Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContainer}
      >
        {STATUS_FILTERS.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveFilter(item.id);
            }}
            style={[
              styles.chip,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              activeFilter === item.id && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
          >
            <Text style={[styles.chipText, { color: activeFilter === item.id ? "#fff" : theme.textSecondary }]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Domain Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContainer}
      >
        {DOMAINS.map((domain) => (
          <Pressable
            key={domain}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveDomain(activeDomain === domain ? null : domain);
            }}
            style={[
              styles.domainChip,
              { backgroundColor: theme.backgroundSecondary, borderColor: "transparent" },
              activeDomain === domain && { backgroundColor: `${theme.violet}18`, borderColor: theme.violet },
            ]}
          >
            <Text
              style={[
                styles.domainChipText,
                { color: activeDomain === domain ? theme.violetLight : theme.textMuted },
              ]}
            >
              {domain}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="folder-search-outline" size={48} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>No projects found</Text>
            <Text style={[styles.emptyDesc, { color: theme.textMuted }]}>Try adjusting your filters</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() => router.push({ pathname: "/project/[id]", params: { id: item.id } })}
            onLike={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleLike(item.id);
            }}
            isLiked={likedProjects.has(item.id)}
            isApplied={appliedProjects.has(item.id)}
            onApply={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              applyToProject(item.id);
              showToast("Application submitted! ✅", "success");
            }}
          />
        )}
      />

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        sortBy={sortBy}
        setSortBy={setSortBy}
        expLevel={expLevel}
        setExpLevel={setExpLevel}
        teamSize={teamSize}
        setTeamSize={setTeamSize}
        onReset={() => { setSortBy("match"); setExpLevel("Any"); setTeamSize("Any"); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  searchRow: {
    flexDirection: "row", gap: 10,
    paddingHorizontal: 20, marginBottom: 12,
  },
  searchContainer: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: 10,
    borderRadius: 12, paddingHorizontal: 14, height: 44, borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterIconBtn: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  filterBadge: {
    position: "absolute", top: -4, right: -4,
    width: 16, height: 16, borderRadius: 8,
    alignItems: "center", justifyContent: "center",
  },
  filterBadgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },
  chipsContainer: { paddingHorizontal: 20, paddingBottom: 10, gap: 8 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  domainChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 8, borderWidth: 1,
  },
  domainChipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  emptyDesc: { fontSize: 14, fontFamily: "Inter_400Regular" },
  // Filter modal
  filterModalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(2,6,23,0.72)" },
  filterModalPanel: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: "75%",
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, gap: 16,
  },
  fmHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center" },
  fmHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  fmTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  fmResetBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6,
  },
  fmResetText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  fmSectionLabel: {
    fontSize: 10, fontFamily: "Inter_600SemiBold",
    letterSpacing: 1, textTransform: "uppercase", marginBottom: 10,
  },
  fmGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  fmOption: {
    flexDirection: "row", alignItems: "center", gap: 7,
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10,
    width: "47%",
  },
  fmOptionText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  fmRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  fmPill: {
    borderRadius: 20, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  fmPillText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  fmApplyBtn: {
    borderRadius: 14, paddingVertical: 14,
    alignItems: "center", justifyContent: "center",
  },
  fmApplyText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});
