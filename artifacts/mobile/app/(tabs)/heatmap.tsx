import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  FlatList,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

// ── Static mock data ──────────────────────────────────────────────
const CLUSTERS = [
  {
    id: "blr",
    city: "Bengaluru",
    college: "IISc / IIIT-B",
    lat: 12.97,
    lng: 77.59,
    count: 142,
    domains: ["AI/ML", "Fintech", "SaaS"],
    color: Colors.dark.cyan,
    glow: "rgba(6,182,212,0.35)",
    intensity: 0.95,
  },
  {
    id: "mum",
    city: "Mumbai",
    college: "IIT Bombay / BITS",
    lat: 19.08,
    lng: 72.88,
    count: 118,
    domains: ["Fintech", "Media", "EdTech"],
    color: Colors.dark.violet,
    glow: "rgba(124,58,237,0.35)",
    intensity: 0.82,
  },
  {
    id: "del",
    city: "Delhi NCR",
    college: "IIT Delhi / DTU",
    lat: 28.61,
    lng: 77.21,
    count: 97,
    domains: ["GovTech", "Healthcare", "Mobility"],
    color: Colors.dark.orange,
    glow: "rgba(249,115,22,0.35)",
    intensity: 0.71,
  },
  {
    id: "pun",
    city: "Pune",
    college: "COEP / PICT",
    lat: 18.52,
    lng: 73.86,
    count: 74,
    domains: ["Robotics", "IoT", "EdTech"],
    color: Colors.dark.green,
    glow: "rgba(34,197,94,0.30)",
    intensity: 0.58,
  },
  {
    id: "hyd",
    city: "Hyderabad",
    college: "IIIT-H / BITS Hyd",
    lat: 17.38,
    lng: 78.47,
    count: 61,
    domains: ["AI/ML", "BioTech", "SaaS"],
    color: "#60A5FA",
    glow: "rgba(96,165,250,0.28)",
    intensity: 0.48,
  },
  {
    id: "che",
    city: "Chennai",
    college: "IIT Madras / VIT",
    lat: 13.08,
    lng: 80.27,
    count: 53,
    domains: ["Manufacturing", "AI/ML", "Clean Energy"],
    color: Colors.dark.orangeLight,
    glow: "rgba(251,146,60,0.28)",
    intensity: 0.42,
  },
];

const LOCAL_MEETUPS = [
  {
    id: "m1",
    title: "Bengaluru AI Founders Night",
    date: "Apr 5, 2026",
    location: "91springboard, Koramangala",
    attendees: 48,
    domain: "AI/ML",
    color: Colors.dark.cyan,
  },
  {
    id: "m2",
    title: "Mumbai Fintech Hackathon",
    date: "Apr 12, 2026",
    location: "IIT Bombay Campus",
    attendees: 120,
    domain: "Fintech",
    color: Colors.dark.violet,
  },
  {
    id: "m3",
    title: "Pune Robotics Workshop",
    date: "Apr 19, 2026",
    location: "COEP, Pune",
    attendees: 35,
    domain: "Robotics",
    color: Colors.dark.green,
  },
  {
    id: "m4",
    title: "Delhi GovTech Sprint",
    date: "Apr 22, 2026",
    location: "India Habitat Centre",
    attendees: 60,
    domain: "GovTech",
    color: Colors.dark.orange,
  },
];

const TRENDING_LOCALLY = [
  { label: "AI/ML", count: 89, color: Colors.dark.cyan },
  { label: "Fintech", count: 71, color: Colors.dark.violet },
  { label: "EdTech", count: 54, color: Colors.dark.green },
  { label: "GovTech", count: 38, color: Colors.dark.orange },
  { label: "HealthTech", count: 29, color: "#60A5FA" },
];

const TOP_GROUPS = [
  { id: "g1", name: "BLR AI Collective", members: 24, city: "Bengaluru", domain: "AI/ML" },
  { id: "g2", name: "Mumbai FinBuilders", members: 19, city: "Mumbai", domain: "Fintech" },
  { id: "g3", name: "Pune Robotics Lab", members: 15, city: "Pune", domain: "Robotics" },
  { id: "g4", name: "IIT-D GovTech Club", members: 13, city: "Delhi NCR", domain: "GovTech" },
];

const DOMAIN_FILTERS = ["All", "AI/ML", "Fintech", "EdTech", "GovTech", "Robotics", "HealthTech"];

// Simplified map grid (India bounding box mapped to cells)
function HeatmapNode({
  cluster,
  selected,
  onPress,
}: {
  cluster: typeof CLUSTERS[0];
  selected: boolean;
  onPress: () => void;
}) {
  const size = 40 + cluster.intensity * 38;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.nodeWrapper,
        {
          left: `${((cluster.lng - 68) / (84 - 68)) * 100}%` as any,
          top: `${((37 - cluster.lat) / (37 - 8)) * 100}%` as any,
        },
      ]}
    >
      {/* Glow ring */}
      <View
        style={[
          styles.nodeGlow,
          {
            width: size + 20,
            height: size + 20,
            borderRadius: (size + 20) / 2,
            backgroundColor: cluster.glow,
          },
        ]}
      />
      {/* Core dot */}
      <View
        style={[
          styles.nodeCore,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: `${cluster.color}22`,
            borderColor: selected ? "#fff" : cluster.color,
            borderWidth: selected ? 2.5 : 1.5,
          },
        ]}
      >
        <Text style={[styles.nodeCount, { color: cluster.color }]}>
          {cluster.count}
        </Text>
      </View>
      {/* Label */}
      <Text style={[styles.nodeLabel, { color: selected ? "#fff" : Colors.dark.textSecondary }]}>
        {cluster.city.split(" ")[0]}
      </Text>
    </Pressable>
  );
}

export default function HeatmapScreen() {
  const insets = useSafeAreaInsets();
  const [selectedCluster, setSelectedCluster] = useState<string | null>("blr");
  const [domainFilter, setDomainFilter] = useState("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const selected = CLUSTERS.find((c) => c.id === selectedCluster);

  const filteredClusters =
    domainFilter === "All"
      ? CLUSTERS
      : CLUSTERS.filter((c) => c.domains.includes(domainFilter));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: topPad,
        paddingBottom: Platform.OS === "web" ? 84 + 34 : 110,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Local Innovators Hub</Text>
          <Text style={styles.subtitle}>Discover innovation clusters near you</Text>
        </View>
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="map-marker-radius-outline"
            size={22}
            color="#60A5FA"
          />
        </View>
      </View>

      {/* ── Domain Filter ── */}
      <FlatList
        data={DOMAIN_FILTERS}
        horizontal
        keyExtractor={(d) => d}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setDomainFilter(item);
            }}
            style={[
              styles.filterPill,
              domainFilter === item && styles.filterPillActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                domainFilter === item && styles.filterTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        )}
      />

      {/* ── Map Panel ── */}
      <View style={styles.mapPanel}>
        <LinearGradient
          colors={["#0B1628", "#0F1F3D", "#111827"]}
          style={styles.mapBg}
        >
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map((v) => (
            <View key={`h${v}`} style={[styles.gridLine, styles.gridH, { top: `${v * 100}%` as any }]} />
          ))}
          {[0.33, 0.66].map((v) => (
            <View key={`v${v}`} style={[styles.gridLine, styles.gridV, { left: `${v * 100}%` as any }]} />
          ))}

          {/* India outline hint */}
          <Text style={styles.mapCountryLabel}>INDIA</Text>

          {/* Heatmap nodes */}
          {filteredClusters.map((cluster) => (
            <HeatmapNode
              key={cluster.id}
              cluster={cluster}
              selected={selectedCluster === cluster.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setSelectedCluster(cluster.id);
              }}
            />
          ))}
        </LinearGradient>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.dark.cyan }]} />
            <Text style={styles.legendText}>High</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.dark.green }]} />
            <Text style={styles.legendText}>Medium</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#60A5FA" }]} />
            <Text style={styles.legendText}>Growing</Text>
          </View>
        </View>
      </View>

      {/* ── Selected Cluster Card ── */}
      {selected && (
        <View style={styles.clusterCard}>
          <View style={styles.clusterCardHeader}>
            <View style={[styles.clusterDot, { backgroundColor: selected.color }]} />
            <View style={styles.clusterCardInfo}>
              <Text style={styles.clusterCity}>{selected.city}</Text>
              <Text style={styles.clusterCollege}>{selected.college}</Text>
            </View>
            <View style={[styles.clusterCount, { borderColor: selected.color }]}>
              <Text style={[styles.clusterCountNum, { color: selected.color }]}>
                {selected.count}
              </Text>
              <Text style={styles.clusterCountLabel}>active</Text>
            </View>
          </View>
          <View style={styles.clusterDomains}>
            {selected.domains.map((d) => (
              <View key={d} style={[styles.clusterDomainTag, { borderColor: selected.color }]}>
                <Text style={[styles.clusterDomainText, { color: selected.color }]}>{d}</Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={() =>
              Alert.alert(
                "Connect Locally",
                `Join the ${selected.city} innovation cluster and find collaborators near you!`,
                [{ text: "Connect Now", style: "default" }, { text: "Later" }]
              )
            }
            style={({ pressed }) => [
              styles.connectBtn,
              { backgroundColor: selected.color + "22", borderColor: selected.color },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Feather name="map-pin" size={14} color={selected.color} />
            <Text style={[styles.connectBtnText, { color: selected.color }]}>
              Connect with {selected.city} innovators
            </Text>
          </Pressable>
        </View>
      )}

      {/* ── Active Local Meetups ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Active Local Meetups</Text>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.livePillText}>Live</Text>
          </View>
        </View>
        {LOCAL_MEETUPS.map((m) => (
          <Pressable
            key={m.id}
            onPress={() =>
              Alert.alert(m.title, `${m.location}\n${m.date}\n${m.attendees} attending`)
            }
            style={({ pressed }) => [
              styles.meetupCard,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={[styles.meetupAccent, { backgroundColor: m.color }]} />
            <View style={styles.meetupContent}>
              <Text style={styles.meetupTitle} numberOfLines={1}>{m.title}</Text>
              <View style={styles.meetupMeta}>
                <Feather name="calendar" size={11} color={Colors.dark.textMuted} />
                <Text style={styles.meetupMetaText}>{m.date}</Text>
                <Feather name="map-pin" size={11} color={Colors.dark.textMuted} />
                <Text style={styles.meetupMetaText} numberOfLines={1}>{m.location}</Text>
              </View>
            </View>
            <View style={styles.meetupRight}>
              <View style={[styles.meetupDomainBadge, { borderColor: m.color }]}>
                <Text style={[styles.meetupDomainText, { color: m.color }]}>{m.domain}</Text>
              </View>
              <Text style={styles.meetupAttendees}>{m.attendees} going</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* ── Domains Trending Locally ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Domains Trending Locally</Text>
        <View style={styles.trendingGrid}>
          {TRENDING_LOCALLY.map((t, i) => (
            <View key={t.label} style={styles.trendingItem}>
              <View style={styles.trendingRank}>
                <Text style={[styles.trendingRankText, { color: t.color }]}>#{i + 1}</Text>
              </View>
              <Text style={styles.trendingLabel}>{t.label}</Text>
              <View style={styles.trendingBarBg}>
                <View
                  style={[
                    styles.trendingBarFill,
                    {
                      width: `${(t.count / 89) * 100}%` as any,
                      backgroundColor: t.color,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.trendingCount, { color: t.color }]}>{t.count}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Top Collaborating Local Groups ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Local Groups</Text>
        <View style={styles.groupsGrid}>
          {TOP_GROUPS.map((g) => (
            <Pressable
              key={g.id}
              onPress={() =>
                Alert.alert(g.name, `${g.members} members · ${g.city}\nDomain: ${g.domain}`)
              }
              style={({ pressed }) => [
                styles.groupCard,
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={styles.groupAvatar}>
                <Text style={styles.groupAvatarText}>{g.name[0]}</Text>
              </View>
              <Text style={styles.groupName} numberOfLines={2}>{g.name}</Text>
              <Text style={styles.groupCity}>{g.city}</Text>
              <View style={styles.groupMembersRow}>
                <Feather name="users" size={10} color={Colors.dark.textMuted} />
                <Text style={styles.groupMembers}>{g.members}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* ── CTA ── */}
      <Pressable
        onPress={() =>
          Alert.alert(
            "Enable Location",
            "Allow Cobuild to access your location to show the most relevant local innovation clusters and meetups."
          )
        }
        style={({ pressed }) => [styles.locationCTA, pressed && { opacity: 0.85 }]}
      >
        <LinearGradient
          colors={["#1E3A8A", "#2563EB"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.locationCTAGradient}
        >
          <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#fff" />
          <View style={styles.locationCTAText}>
            <Text style={styles.locationCTATitle}>Enable Location Access</Text>
            <Text style={styles.locationCTASub}>
              Discover projects and meetups within 10 km of you
            </Text>
          </View>
          <Feather name="arrow-right" size={18} color="rgba(255,255,255,0.8)" />
        </LinearGradient>
      </Pressable>
    </ScrollView>
  );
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
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(96,165,250,0.12)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(96,165,250,0.25)",
  },

  filterRow: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dark.card,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: "rgba(96,165,250,0.18)",
    borderColor: "#60A5FA",
  },
  filterText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  filterTextActive: { color: "#60A5FA" },

  // Map
  mapPanel: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(96,165,250,0.18)",
  },
  mapBg: {
    height: 260,
    position: "relative",
  },
  gridLine: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  gridH: { left: 0, right: 0, height: 1 },
  gridV: { top: 0, bottom: 0, width: 1 },
  mapCountryLabel: {
    position: "absolute",
    top: "42%",
    left: "40%",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.06)",
    letterSpacing: 4,
  },
  nodeWrapper: {
    position: "absolute",
    alignItems: "center",
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  nodeGlow: {
    position: "absolute",
  },
  nodeCore: {
    alignItems: "center",
    justifyContent: "center",
  },
  nodeCount: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    lineHeight: 12,
  },
  nodeLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    marginTop: 3,
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    padding: 10,
    paddingHorizontal: 14,
    backgroundColor: "rgba(15,23,42,0.85)",
    alignItems: "center",
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },

  // Selected cluster card
  clusterCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: 12,
  },
  clusterCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  clusterDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  clusterCardInfo: { flex: 1 },
  clusterCity: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  clusterCollege: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    marginTop: 1,
  },
  clusterCount: {
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexShrink: 0,
  },
  clusterCountNum: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    lineHeight: 22,
  },
  clusterCountLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  clusterDomains: {
    flexDirection: "row",
    gap: 7,
    flexWrap: "wrap",
  },
  clusterDomainTag: {
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  clusterDomainText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  connectBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  connectBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    marginBottom: 22,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    marginBottom: 12,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(34,197,94,0.12)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.dark.green,
  },
  livePillText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.green,
  },

  // Meetup cards
  meetupCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    overflow: "hidden",
  },
  meetupAccent: {
    width: 4,
    alignSelf: "stretch",
  },
  meetupContent: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 8,
  },
  meetupTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
    marginBottom: 5,
  },
  meetupMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  meetupMetaText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
    marginRight: 4,
  },
  meetupRight: {
    paddingRight: 12,
    alignItems: "flex-end",
    gap: 5,
  },
  meetupDomainBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  meetupDomainText: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
  },
  meetupAttendees: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },

  // Trending domains
  trendingGrid: { gap: 10 },
  trendingItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  trendingRank: { width: 22 },
  trendingRankText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  trendingLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.text,
    width: 80,
  },
  trendingBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.dark.backgroundSecondary,
    overflow: "hidden",
  },
  trendingBarFill: {
    height: 6,
    borderRadius: 3,
  },
  trendingCount: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    width: 30,
    textAlign: "right",
  },

  // Top groups
  groupsGrid: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  groupCard: {
    width: "47%",
    backgroundColor: Colors.dark.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: 6,
    alignItems: "flex-start",
  },
  groupAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  groupAvatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  groupName: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.text,
    lineHeight: 17,
  },
  groupCity: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.primaryBlueBright,
  },
  groupMembersRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  groupMembers: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },

  // Location CTA
  locationCTA: {
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: "hidden",
  },
  locationCTAGradient: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
  },
  locationCTAText: { flex: 1 },
  locationCTATitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  locationCTASub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
    marginTop: 3,
  },
});
