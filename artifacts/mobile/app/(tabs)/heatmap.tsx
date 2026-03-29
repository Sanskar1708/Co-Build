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
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/Toast";

// ── Static mock data ─────────────────────────────────────────────────
const CLUSTERS = [
  {
    id: "blr", city: "Bengaluru", college: "IISc / IIIT-B",
    lat: 12.97, lng: 77.59, count: 142,
    domains: ["AI/ML", "Fintech", "SaaS"],
    color: "#06B6D4", glow: "rgba(6,182,212,0.35)", intensity: 0.95,
    innovators: [
      { name: "Arjun Mehta", role: "AI Engineer", rating: 4.9 },
      { name: "Priya Singh", role: "Product Manager", rating: 4.7 },
      { name: "Kavitha Rajan", role: "Data Scientist", rating: 4.8 },
      { name: "Rohan Sharma", role: "Full Stack Dev", rating: 4.6 },
    ],
  },
  {
    id: "mum", city: "Mumbai", college: "IIT Bombay / BITS",
    lat: 19.08, lng: 72.88, count: 118,
    domains: ["Fintech", "Media", "EdTech"],
    color: "#8B5CF6", glow: "rgba(124,58,237,0.35)", intensity: 0.82,
    innovators: [
      { name: "Sneha Patel", role: "FinTech Architect", rating: 4.8 },
      { name: "Divya Nair", role: "UI/UX Designer", rating: 4.9 },
      { name: "Sanjay Gupta", role: "ML Engineer", rating: 4.7 },
    ],
  },
  {
    id: "del", city: "Delhi NCR", college: "IIT Delhi / DTU",
    lat: 28.61, lng: 77.21, count: 97,
    domains: ["GovTech", "Healthcare", "Mobility"],
    color: "#F97316", glow: "rgba(249,115,22,0.35)", intensity: 0.71,
    innovators: [
      { name: "Meera Krishnan", role: "Policy Analyst", rating: 4.8 },
      { name: "Abhishek Rao", role: "DevOps Engineer", rating: 4.6 },
    ],
  },
  {
    id: "pun", city: "Pune", college: "COEP / PICT",
    lat: 18.52, lng: 73.86, count: 74,
    domains: ["Robotics", "IoT", "EdTech"],
    color: "#22C55E", glow: "rgba(34,197,94,0.30)", intensity: 0.58,
    innovators: [
      { name: "Pooja Sharma", role: "IoT Developer", rating: 4.5 },
      { name: "Aarav Kumar", role: "Robotics Engineer", rating: 4.7 },
    ],
  },
  {
    id: "hyd", city: "Hyderabad", college: "IIIT-H / BITS Hyd",
    lat: 17.38, lng: 78.47, count: 61,
    domains: ["AI/ML", "BioTech", "SaaS"],
    color: "#60A5FA", glow: "rgba(96,165,250,0.28)", intensity: 0.48,
    innovators: [
      { name: "Riya Reddy", role: "BioTech Researcher", rating: 4.9 },
    ],
  },
  {
    id: "che", city: "Chennai", college: "IIT Madras / VIT",
    lat: 13.08, lng: 80.27, count: 53,
    domains: ["Manufacturing", "AI/ML", "Clean Energy"],
    color: "#FB923C", glow: "rgba(251,146,60,0.28)", intensity: 0.42,
    innovators: [
      { name: "Anand Subramaniam", role: "Energy Consultant", rating: 4.6 },
    ],
  },
];

const LOCAL_MEETUPS = [
  {
    id: "m1", title: "Bengaluru AI Founders Night",
    date: "Apr 5, 2026", time: "6:00 PM – 9:00 PM",
    location: "91springboard, Koramangala", attendees: 48,
    domain: "AI/ML", color: "#06B6D4",
    description: "Join 40+ AI founders and researchers for a night of demos, networking, and lightning talks. Guest speaker: IISc Professor on LLM applications in Indian languages.",
    agenda: ["Welcome & Networking (30 min)", "Lightning Talks – 3 min each (45 min)", "Panel: AI for Bharat (30 min)", "Open Networking & Demos"],
  },
  {
    id: "m2", title: "Mumbai Fintech Hackathon",
    date: "Apr 12, 2026", time: "9:00 AM – 6:00 PM",
    location: "IIT Bombay Campus", attendees: 120,
    domain: "Fintech", color: "#8B5CF6",
    description: "24-hour hackathon focused on inclusive fintech for rural India. Teams of 3–5 compete for ₹5L in prizes. Co-organized by SIDBI and IIT Bombay.",
    agenda: ["Team Registration & Kickoff (1 hr)", "Hacking Begins", "Mentorship Sessions", "Final Presentations & Awards"],
  },
  {
    id: "m3", title: "Pune Robotics Workshop",
    date: "Apr 19, 2026", time: "10:00 AM – 4:00 PM",
    location: "COEP, Pune", attendees: 35,
    domain: "Robotics", color: "#22C55E",
    description: "Hands-on workshop on ROS2 and autonomous systems. Bring your laptop and join 35 robotics enthusiasts for a day of building.",
    agenda: ["Intro to ROS2 (2 hrs)", "Build a Mini Robot Car (3 hrs)", "Demo & Feedback"],
  },
  {
    id: "m4", title: "Delhi GovTech Sprint",
    date: "Apr 22, 2026", time: "9:00 AM – 5:00 PM",
    location: "India Habitat Centre", attendees: 60,
    domain: "GovTech", color: "#F97316",
    description: "Sprint with government problem statements from Ministry of Housing. Top teams get direct introductions to procurement officers.",
    agenda: ["Problem Briefing (1 hr)", "Design Sprints (4 hrs)", "Pitch to Officials (1 hr)", "Awards"],
  },
];

const TRENDING_LOCALLY = [
  { label: "AI/ML", count: 89, color: "#06B6D4" },
  { label: "Fintech", count: 71, color: "#8B5CF6" },
  { label: "EdTech", count: 54, color: "#22C55E" },
  { label: "GovTech", count: 38, color: "#F97316" },
  { label: "HealthTech", count: 29, color: "#60A5FA" },
];

const TOP_GROUPS = [
  {
    id: "g1", name: "BLR AI Collective", members: 24, city: "Bengaluru", domain: "AI/ML",
    description: "Weekly AI paper reading club + project-based learning. We've shipped 3 open-source tools and mentored 50+ newcomers to AI.",
    color: "#06B6D4",
  },
  {
    id: "g2", name: "Mumbai FinBuilders", members: 19, city: "Mumbai", domain: "Fintech",
    description: "Building inclusive fintech products for the next billion users. Running India's largest fintech hackathon series.",
    color: "#8B5CF6",
  },
  {
    id: "g3", name: "Pune Robotics Lab", members: 15, city: "Pune", domain: "Robotics",
    description: "Hardware and software robotics community. Monthly workshops, demo days, and an annual robocon team.",
    color: "#22C55E",
  },
  {
    id: "g4", name: "IIT-D GovTech Club", members: 13, city: "Delhi NCR", domain: "GovTech",
    description: "Solving India's governance challenges with technology. Direct partnerships with government departments for pilot programs.",
    color: "#F97316",
  },
];

const DOMAIN_FILTERS = ["All", "AI/ML", "Fintech", "EdTech", "GovTech", "Robotics", "HealthTech"];

// ── City Network Modal ───────────────────────────────────────────────
function CityNetworkModal({
  visible,
  cluster,
  onClose,
}: {
  visible: boolean;
  cluster: typeof CLUSTERS[0] | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  if (!cluster) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modalPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.modalHandle, { backgroundColor: theme.cardBorder }]} />

          {/* Header */}
          <View style={styles.cityModalHeader}>
            <View style={[styles.cityDot, { backgroundColor: cluster.color }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.cityModalTitle, { color: theme.text }]}>{cluster.city} Network</Text>
              <Text style={[styles.cityModalSub, { color: theme.textSecondary }]}>
                {cluster.count} active innovators · {cluster.college}
              </Text>
            </View>
            <Pressable onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="x" size={16} color={theme.textSecondary} />
            </Pressable>
          </View>

          {/* Domains */}
          <View style={styles.domainRow}>
            {cluster.domains.map((d) => (
              <View key={d} style={[styles.domainTag, { borderColor: cluster.color, backgroundColor: `${cluster.color}12` }]}>
                <Text style={[styles.domainTagText, { color: cluster.color }]}>{d}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.modalSectionLabel, { color: theme.textMuted }]}>TOP INNOVATORS</Text>
          <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
            {cluster.innovators.map((inn, i) => (
              <Pressable
                key={i}
                onPress={() => { showToast(`Connection request sent to ${inn.name}!`, "success"); onClose(); }}
                style={[styles.innovatorRow, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}
              >
                <LinearGradient
                  colors={["#4338CA", cluster.color]}
                  style={styles.innovatorAvatar}
                >
                  <Text style={styles.innovatorAvatarText}>{inn.name[0]}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.innovatorName, { color: theme.text }]}>{inn.name}</Text>
                  <Text style={[styles.innovatorRole, { color: theme.textSecondary }]}>{inn.role}</Text>
                </View>
                <View style={styles.ratingRow}>
                  <Feather name="star" size={10} color="#F97316" />
                  <Text style={[styles.ratingText, { color: theme.textSecondary }]}>{inn.rating}</Text>
                </View>
                <View style={[styles.connectSmallBtn, { backgroundColor: `${cluster.color}20`, borderColor: `${cluster.color}40` }]}>
                  <Text style={[styles.connectSmallText, { color: cluster.color }]}>Connect</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable
            onPress={() => { showToast(`Joined ${cluster.city} innovator network! 🎉`, "success"); onClose(); }}
            style={[styles.joinNetworkBtn, { backgroundColor: cluster.color }]}
          >
            <Feather name="map-pin" size={16} color="#fff" />
            <Text style={styles.joinNetworkText}>Join {cluster.city} Network</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ── Meetup Detail Modal ──────────────────────────────────────────────
function MeetupModal({
  visible,
  meetup,
  onClose,
}: {
  visible: boolean;
  meetup: typeof LOCAL_MEETUPS[0] | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [rsvp, setRsvp] = useState(false);
  if (!meetup) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modalPanel, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.modalHandle, { backgroundColor: theme.cardBorder }]} />

          <View style={[styles.meetupAccentLine, { backgroundColor: meetup.color }]} />
          <Text style={[styles.meetupModalTitle, { color: theme.text }]}>{meetup.title}</Text>

          {/* Info grid */}
          {[
            { icon: "calendar", label: meetup.date },
            { icon: "clock", label: meetup.time },
            { icon: "map-pin", label: meetup.location },
            { icon: "users", label: `${meetup.attendees} attending` },
          ].map((row) => (
            <View key={row.icon} style={styles.meetupInfoRow}>
              <Feather name={row.icon as any} size={14} color={meetup.color} />
              <Text style={[styles.meetupInfoText, { color: theme.textSecondary }]}>{row.label}</Text>
            </View>
          ))}

          <Text style={[styles.meetupModalDesc, { color: theme.text }]}>{meetup.description}</Text>

          <Text style={[styles.modalSectionLabel, { color: theme.textMuted }]}>AGENDA</Text>
          {meetup.agenda.map((item, i) => (
            <View key={i} style={styles.agendaRow}>
              <View style={[styles.agendaDot, { backgroundColor: meetup.color }]} />
              <Text style={[styles.agendaText, { color: theme.textSecondary }]}>{item}</Text>
            </View>
          ))}

          <Pressable
            onPress={() => {
              setRsvp(true);
              showToast(rsvp ? "RSVP cancelled" : "RSVP confirmed! See you there 🎉", rsvp ? "info" : "success");
            }}
            style={[styles.rsvpBtn, { backgroundColor: rsvp ? theme.backgroundSecondary : meetup.color, borderColor: rsvp ? theme.cardBorder : "transparent", borderWidth: rsvp ? 1 : 0 }]}
          >
            <Feather name={rsvp ? "check-circle" : "calendar"} size={16} color={rsvp ? theme.green : "#fff"} />
            <Text style={[styles.rsvpBtnText, { color: rsvp ? theme.green : "#fff" }]}>
              {rsvp ? "You're Going ✓" : "RSVP – Attend Event"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ── Group Detail Modal ───────────────────────────────────────────────
function GroupModal({
  visible,
  group,
  onClose,
}: {
  visible: boolean;
  group: typeof TOP_GROUPS[0] | null;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [joined, setJoined] = useState(false);
  if (!group) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modalPanel, styles.modalPanelSm, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={[styles.modalHandle, { backgroundColor: theme.cardBorder }]} />

          <LinearGradient
            colors={[`${group.color}30`, `${group.color}08`]}
            style={[styles.groupIconLarge, { borderColor: `${group.color}40` }]}
          >
            <Text style={[styles.groupIconText, { color: group.color }]}>{group.name[0]}</Text>
          </LinearGradient>

          <Text style={[styles.groupModalTitle, { color: theme.text }]}>{group.name}</Text>
          <View style={styles.groupModalMeta}>
            <View style={[styles.groupMetaTag, { backgroundColor: `${group.color}18`, borderColor: `${group.color}30` }]}>
              <Text style={[styles.groupMetaTagText, { color: group.color }]}>{group.domain}</Text>
            </View>
            <Text style={[styles.groupMetaCity, { color: theme.textSecondary }]}>📍 {group.city}</Text>
            <View style={styles.groupMetaMembersRow}>
              <Feather name="users" size={12} color={theme.textMuted} />
              <Text style={[styles.groupMetaMembers, { color: theme.textMuted }]}>{group.members} members</Text>
            </View>
          </View>

          <Text style={[styles.groupModalDesc, { color: theme.textSecondary }]}>{group.description}</Text>

          <Pressable
            onPress={() => {
              setJoined(!joined);
              showToast(joined ? `Left ${group.name}` : `Joined ${group.name}! 🎉`, joined ? "info" : "success");
            }}
            style={[styles.joinGroupBtn, {
              backgroundColor: joined ? theme.backgroundSecondary : group.color,
              borderColor: joined ? theme.cardBorder : "transparent",
              borderWidth: joined ? 1 : 0,
            }]}
          >
            <Feather name={joined ? "check" : "user-plus"} size={16} color={joined ? theme.green : "#fff"} />
            <Text style={[styles.joinGroupText, { color: joined ? theme.green : "#fff" }]}>
              {joined ? "Joined ✓" : "Join Group"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ── Heatmap Node ─────────────────────────────────────────────────────
function HeatmapNode({
  cluster,
  selected,
  onPress,
}: {
  cluster: typeof CLUSTERS[0];
  selected: boolean;
  onPress: () => void;
}) {
  const { theme } = useTheme();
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
      <View
        style={[
          styles.nodeGlow,
          { width: size + 20, height: size + 20, borderRadius: (size + 20) / 2, backgroundColor: cluster.glow },
        ]}
      />
      <View
        style={[
          styles.nodeCore,
          {
            width: size, height: size, borderRadius: size / 2,
            backgroundColor: `${cluster.color}22`,
            borderColor: selected ? "#fff" : cluster.color,
            borderWidth: selected ? 2.5 : 1.5,
          },
        ]}
      >
        <Text style={[styles.nodeCount, { color: cluster.color }]}>{cluster.count}</Text>
      </View>
      <Text style={[styles.nodeLabel, { color: selected ? "#fff" : theme.textSecondary }]}>
        {cluster.city.split(" ")[0]}
      </Text>
    </Pressable>
  );
}

// ── Screen ───────────────────────────────────────────────────────────
export default function HeatmapScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [selectedCluster, setSelectedCluster] = useState<string | null>("blr");
  const [domainFilter, setDomainFilter] = useState("All");
  const [cityModal, setCityModal] = useState<typeof CLUSTERS[0] | null>(null);
  const [meetupModal, setMeetupModal] = useState<typeof LOCAL_MEETUPS[0] | null>(null);
  const [groupModal, setGroupModal] = useState<typeof TOP_GROUPS[0] | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const selected = CLUSTERS.find((c) => c.id === selectedCluster);
  const filteredClusters =
    domainFilter === "All" ? CLUSTERS : CLUSTERS.filter((c) => c.domains.includes(domainFilter));

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={{ paddingTop: topPad, paddingBottom: Platform.OS === "web" ? 84 + 34 : 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Local Innovators Hub</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Discover innovation clusters near you
            </Text>
          </View>
          <View style={[styles.headerIcon, { backgroundColor: "rgba(96,165,250,0.12)", borderColor: "rgba(96,165,250,0.25)" }]}>
            <MaterialCommunityIcons name="map-marker-radius-outline" size={22} color="#60A5FA" />
          </View>
        </View>

        {/* Domain Filter */}
        <FlatList
          data={DOMAIN_FILTERS}
          horizontal
          keyExtractor={(d) => d}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setDomainFilter(item); }}
              style={[
                styles.filterPill,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
                domainFilter === item && { backgroundColor: "rgba(96,165,250,0.18)", borderColor: "#60A5FA" },
              ]}
            >
              <Text style={[styles.filterText, { color: domainFilter === item ? "#60A5FA" : theme.textSecondary }]}>
                {item}
              </Text>
            </Pressable>
          )}
        />

        {/* Map Panel */}
        <View style={[styles.mapPanel, { borderColor: "rgba(96,165,250,0.18)" }]}>
          <LinearGradient
            colors={["#0B1628", "#0F1F3D", "#111827"]}
            style={styles.mapBg}
          >
            {[0.25, 0.5, 0.75].map((v) => (
              <View key={`h${v}`} style={[styles.gridLine, styles.gridH, { top: `${v * 100}%` as any }]} />
            ))}
            {[0.33, 0.66].map((v) => (
              <View key={`v${v}`} style={[styles.gridLine, styles.gridV, { left: `${v * 100}%` as any }]} />
            ))}
            <Text style={styles.mapCountryLabel}>INDIA</Text>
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

          <View style={styles.legend}>
            {[{ label: "High", color: "#06B6D4" }, { label: "Medium", color: "#22C55E" }, { label: "Growing", color: "#60A5FA" }].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                <Text style={[styles.legendText, { color: theme.textSecondary }]}>{l.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Selected Cluster Card */}
        {selected && (
          <View style={[styles.clusterCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.clusterCardHeader}>
              <View style={[styles.clusterDot, { backgroundColor: selected.color }]} />
              <View style={styles.clusterCardInfo}>
                <Text style={[styles.clusterCity, { color: theme.text }]}>{selected.city}</Text>
                <Text style={[styles.clusterCollege, { color: theme.textSecondary }]}>{selected.college}</Text>
              </View>
              <View style={[styles.clusterCount, { borderColor: selected.color }]}>
                <Text style={[styles.clusterCountNum, { color: selected.color }]}>{selected.count}</Text>
                <Text style={[styles.clusterCountLabel, { color: theme.textMuted }]}>active</Text>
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
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setCityModal(selected);
              }}
              style={({ pressed }) => [
                styles.connectBtn,
                { backgroundColor: `${selected.color}20`, borderColor: selected.color },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Feather name="map-pin" size={14} color={selected.color} />
              <Text style={[styles.connectBtnText, { color: selected.color }]}>
                Connect with {selected.city} Innovators
              </Text>
              <Feather name="chevron-right" size={14} color={selected.color} />
            </Pressable>
          </View>
        )}

        {/* Active Local Meetups */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Active Local Meetups</Text>
            <View style={styles.livePill}>
              <View style={[styles.liveDot, { backgroundColor: theme.green }]} />
              <Text style={[styles.livePillText, { color: theme.green }]}>Live</Text>
            </View>
          </View>
          {LOCAL_MEETUPS.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setMeetupModal(m);
              }}
              style={({ pressed }) => [
                styles.meetupCard,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={[styles.meetupAccent, { backgroundColor: m.color }]} />
              <View style={styles.meetupContent}>
                <Text style={[styles.meetupTitle, { color: theme.text }]} numberOfLines={1}>{m.title}</Text>
                <View style={styles.meetupMeta}>
                  <Feather name="calendar" size={11} color={theme.textMuted} />
                  <Text style={[styles.meetupMetaText, { color: theme.textMuted }]}>{m.date}</Text>
                  <Feather name="map-pin" size={11} color={theme.textMuted} />
                  <Text style={[styles.meetupMetaText, { color: theme.textMuted }]} numberOfLines={1}>{m.location}</Text>
                </View>
              </View>
              <View style={styles.meetupRight}>
                <View style={[styles.meetupDomainBadge, { borderColor: m.color }]}>
                  <Text style={[styles.meetupDomainText, { color: m.color }]}>{m.domain}</Text>
                </View>
                <Text style={[styles.meetupAttendees, { color: theme.textMuted }]}>{m.attendees} going</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Domains Trending Locally */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Domains Trending Locally</Text>
          <View style={styles.trendingGrid}>
            {TRENDING_LOCALLY.map((t, i) => (
              <Pressable
                key={t.label}
                onPress={() => showToast(`${t.label} · ${t.count} active projects`, "info")}
                style={styles.trendingItem}
              >
                <View style={styles.trendingRank}>
                  <Text style={[styles.trendingRankText, { color: t.color }]}>#{i + 1}</Text>
                </View>
                <Text style={[styles.trendingLabel, { color: theme.text }]}>{t.label}</Text>
                <View style={[styles.trendingBarBg, { backgroundColor: theme.backgroundSecondary }]}>
                  <View
                    style={[
                      styles.trendingBarFill,
                      { width: `${(t.count / 89) * 100}%` as any, backgroundColor: t.color },
                    ]}
                  />
                </View>
                <Text style={[styles.trendingCount, { color: t.color }]}>{t.count}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Top Collaborating Local Groups */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Top Local Groups</Text>
          <View style={styles.groupsGrid}>
            {TOP_GROUPS.map((g) => (
              <View
                key={g.id}
                style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
              >
                <LinearGradient colors={["#4338CA", g.color]} style={styles.groupAvatar}>
                  <Text style={styles.groupAvatarText}>{g.name[0]}</Text>
                </LinearGradient>
                <Text style={[styles.groupName, { color: theme.text }]} numberOfLines={2}>{g.name}</Text>
                <Text style={[styles.groupCity, { color: theme.primary }]}>{g.city}</Text>
                <View style={styles.groupMembersRow}>
                  <Feather name="users" size={10} color={theme.textMuted} />
                  <Text style={[styles.groupMembers, { color: theme.textMuted }]}>{g.members}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setGroupModal(g);
                  }}
                  style={[styles.viewMoreBtn, { backgroundColor: `${g.color}18`, borderColor: `${g.color}35` }]}
                >
                  <Text style={[styles.viewMoreText, { color: g.color }]}>View More</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        {/* Location CTA */}
        <Pressable
          onPress={() => showToast("Location access enabled! Showing local clusters.", "success")}
          style={({ pressed }) => [styles.locationCTA, pressed && { opacity: 0.85 }]}
        >
          <LinearGradient
            colors={["#1E3A8A", "#4338CA"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.locationCTAGradient}
          >
            <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#fff" />
            <View style={styles.locationCTAText}>
              <Text style={styles.locationCTATitle}>Enable Location Access</Text>
              <Text style={styles.locationCTASub}>Discover projects and meetups within 10 km of you</Text>
            </View>
            <Feather name="arrow-right" size={18} color="rgba(255,255,255,0.8)" />
          </LinearGradient>
        </Pressable>
      </ScrollView>

      {/* Modals */}
      <CityNetworkModal visible={cityModal !== null} cluster={cityModal} onClose={() => setCityModal(null)} />
      <MeetupModal visible={meetupModal !== null} meetup={meetupModal} onClose={() => setMeetupModal(null)} />
      <GroupModal visible={groupModal !== null} group={groupModal} onClose={() => setGroupModal(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", paddingHorizontal: 20, paddingBottom: 14,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  headerIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  filterRow: { paddingHorizontal: 20, paddingBottom: 14 },
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, marginRight: 8,
  },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  mapPanel: {
    marginHorizontal: 20, marginBottom: 16,
    borderRadius: 20, overflow: "hidden", borderWidth: 1,
  },
  mapBg: { height: 260, position: "relative" },
  gridLine: { position: "absolute", backgroundColor: "rgba(255,255,255,0.03)" },
  gridH: { left: 0, right: 0, height: 1 },
  gridV: { top: 0, bottom: 0, width: 1 },
  mapCountryLabel: {
    position: "absolute", top: "42%", left: "40%",
    fontSize: 9, fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.06)", letterSpacing: 4,
  },
  nodeWrapper: {
    position: "absolute", alignItems: "center",
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  nodeGlow: { position: "absolute" },
  nodeCore: { alignItems: "center", justifyContent: "center" },
  nodeCount: { fontSize: 10, fontFamily: "Inter_700Bold", lineHeight: 12 },
  nodeLabel: { fontSize: 9, fontFamily: "Inter_600SemiBold", marginTop: 3 },
  legend: {
    flexDirection: "row", gap: 16, padding: 10, paddingHorizontal: 14,
    backgroundColor: "rgba(15,23,42,0.85)", alignItems: "center",
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  clusterCard: {
    marginHorizontal: 20, marginBottom: 20,
    borderRadius: 16, padding: 16, borderWidth: 1, gap: 12,
  },
  clusterCardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  clusterDot: { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  clusterCardInfo: { flex: 1 },
  clusterCity: { fontSize: 16, fontFamily: "Inter_700Bold" },
  clusterCollege: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  clusterCount: {
    alignItems: "center", borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6, flexShrink: 0,
  },
  clusterCountNum: { fontSize: 18, fontFamily: "Inter_700Bold", lineHeight: 22 },
  clusterCountLabel: { fontSize: 9, fontFamily: "Inter_500Medium" },
  clusterDomains: { flexDirection: "row", gap: 7, flexWrap: "wrap" },
  clusterDomainTag: { borderWidth: 1, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4 },
  clusterDomainText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  connectBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 11, borderRadius: 12, borderWidth: 1,
  },
  connectBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1, textAlign: "center" },
  section: { paddingHorizontal: 20, marginBottom: 22 },
  sectionHeaderRow: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 12 },
  livePill: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "rgba(34,197,94,0.12)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  livePillText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  meetupCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, marginBottom: 8, borderWidth: 1, overflow: "hidden",
  },
  meetupAccent: { width: 4, alignSelf: "stretch" },
  meetupContent: { flex: 1, paddingVertical: 12, paddingLeft: 12, paddingRight: 8 },
  meetupTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 5 },
  meetupMeta: { flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "wrap" },
  meetupMetaText: { fontSize: 10, fontFamily: "Inter_400Regular", marginRight: 4 },
  meetupRight: { paddingRight: 12, alignItems: "flex-end", gap: 5 },
  meetupDomainBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  meetupDomainText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  meetupAttendees: { fontSize: 10, fontFamily: "Inter_500Medium" },
  trendingGrid: { gap: 10 },
  trendingItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  trendingRank: { width: 22 },
  trendingRankText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  trendingLabel: { fontSize: 13, fontFamily: "Inter_500Medium", width: 80 },
  trendingBarBg: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  trendingBarFill: { height: 6, borderRadius: 3 },
  trendingCount: { fontSize: 12, fontFamily: "Inter_700Bold", width: 30, textAlign: "right" },
  groupsGrid: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  groupCard: {
    width: "47%", borderRadius: 14, padding: 14,
    borderWidth: 1, gap: 6, alignItems: "flex-start",
  },
  groupAvatar: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: "center", justifyContent: "center", marginBottom: 2,
  },
  groupAvatarText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  groupName: { fontSize: 12, fontFamily: "Inter_600SemiBold", lineHeight: 17 },
  groupCity: { fontSize: 10, fontFamily: "Inter_400Regular" },
  groupMembersRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  groupMembers: { fontSize: 10, fontFamily: "Inter_500Medium" },
  viewMoreBtn: {
    borderRadius: 8, borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 5, marginTop: 4, alignSelf: "flex-start",
  },
  viewMoreText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  locationCTA: { marginHorizontal: 20, borderRadius: 16, overflow: "hidden" },
  locationCTAGradient: { flexDirection: "row", alignItems: "center", gap: 14, padding: 18 },
  locationCTAText: { flex: 1 },
  locationCTATitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  locationCTASub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.65)", marginTop: 3 },
  // Modals
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(2,6,23,0.72)" },
  modalPanel: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: "82%",
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, gap: 12,
  },
  modalPanelSm: { maxHeight: "60%" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  closeBtn: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  // City modal
  cityModalHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  cityDot: { width: 12, height: 12, borderRadius: 6, flexShrink: 0 },
  cityModalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  cityModalSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  domainRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  domainTag: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5 },
  domainTagText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  modalSectionLabel: {
    fontSize: 10, fontFamily: "Inter_600SemiBold",
    letterSpacing: 1, textTransform: "uppercase",
  },
  innovatorRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8,
  },
  innovatorAvatar: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  innovatorAvatarText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  innovatorName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  innovatorRole: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  connectSmallBtn: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5 },
  connectSmallText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  joinNetworkBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 14,
  },
  joinNetworkText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  // Meetup modal
  meetupAccentLine: { height: 4, borderRadius: 2, width: 48, marginBottom: 4 },
  meetupModalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  meetupInfoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  meetupInfoText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  meetupModalDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  agendaRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  agendaDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6, flexShrink: 0 },
  agendaText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18, flex: 1 },
  rsvpBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 14, marginTop: 8,
  },
  rsvpBtnText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  // Group modal
  groupIconLarge: {
    width: 72, height: 72, borderRadius: 20, alignItems: "center",
    justifyContent: "center", alignSelf: "center", borderWidth: 1,
  },
  groupIconText: { fontSize: 30, fontFamily: "Inter_700Bold" },
  groupModalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  groupModalMeta: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, flexWrap: "wrap" },
  groupMetaTag: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5 },
  groupMetaTagText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  groupMetaCity: { fontSize: 12, fontFamily: "Inter_400Regular" },
  groupMetaMembersRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  groupMetaMembers: { fontSize: 12, fontFamily: "Inter_500Medium" },
  groupModalDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20, textAlign: "center" },
  joinGroupBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 14,
  },
  joinGroupText: { fontSize: 15, fontFamily: "Inter_700Bold" },
});
