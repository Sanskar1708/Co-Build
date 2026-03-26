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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp, Project } from "@/context/AppContext";
import { ProjectCard } from "@/components/ProjectCard";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "matched", label: "Matched" },
  { id: "paid", label: "Paid" },
  { id: "gov", label: "Gov Backed" },
  { id: "forked", label: "Forked" },
];

const DOMAINS = [
  "Technology",
  "Finance",
  "Healthcare",
  "Education",
  "Agriculture",
  "Design",
];

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const { projects, likedProjects, appliedProjects, toggleLike, applyToProject } = useApp();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeDomain, setActiveDomain] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = projects;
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
    return result.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
  }, [projects, search, activeFilter, activeDomain]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Projects</Text>
        <Text style={styles.subtitle}>{filtered.length} opportunities</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Feather name="search" size={16} color={Colors.dark.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search projects, skills, domains..."
            placeholderTextColor={Colors.dark.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={14} color={Colors.dark.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable style={styles.filterIconBtn}>
          <Feather name="sliders" size={18} color={Colors.dark.primaryBlueBright} />
        </Pressable>
      </View>

      {/* Filter Pills */}
      <FlatList
        data={FILTERS}
        horizontal
        keyExtractor={(i) => i.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveFilter(item.id);
            }}
            style={[
              styles.filterPill,
              activeFilter === item.id && styles.filterPillActive,
            ]}
          >
            <Text
              style={[
                styles.filterPillText,
                activeFilter === item.id && styles.filterPillTextActive,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        )}
      />

      {/* Domain Pills */}
      <FlatList
        data={DOMAINS}
        horizontal
        keyExtractor={(d) => d}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.domainContainer}
        renderItem={({ item: domain }) => (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveDomain(activeDomain === domain ? null : domain);
            }}
            style={[
              styles.domainPill,
              activeDomain === domain && styles.domainPillActive,
            ]}
          >
            <Text
              style={[
                styles.domainPillText,
                activeDomain === domain && styles.domainPillTextActive,
              ]}
            >
              {domain}
            </Text>
          </Pressable>
        )}
      />

      {/* Projects List */}
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 84 + 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="folder-search-outline"
              size={48}
              color={Colors.dark.textMuted}
            />
            <Text style={styles.emptyTitle}>No projects found</Text>
            <Text style={styles.emptyDesc}>Try adjusting your filters</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() =>
              router.push({
                pathname: "/project/[id]",
                params: { id: item.id },
              })
            }
            onLike={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleLike(item.id);
            }}
            isLiked={likedProjects.has(item.id)}
            isApplied={appliedProjects.has(item.id)}
            onApply={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              applyToProject(item.id);
            }}
          />
        )}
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
  searchRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.text,
  },
  filterIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    alignItems: "center",
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.card,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 60,
  },
  filterPillActive: {
    backgroundColor: Colors.dark.primaryBlueBright,
    borderColor: Colors.dark.primaryBlueBright,
  },
  filterPillText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  filterPillTextActive: {
    color: "#fff",
  },
  domainContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    alignItems: "center",
  },
  domainPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: "transparent",
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  domainPillActive: {
    borderColor: Colors.dark.violet,
    backgroundColor: "rgba(124,58,237,0.15)",
  },
  domainPillText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
    textAlign: "center",
  },
  domainPillTextActive: {
    color: Colors.dark.violetLight,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.textSecondary,
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
  },
});
