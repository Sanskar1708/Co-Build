import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  FlatList,
  Platform,
  Animated,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp, UserProfile } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DOMAINS = [
  "Technology",
  "Finance",
  "Design",
  "Healthcare",
  "Education",
  "Agriculture",
  "Legal",
  "Marketing",
  "Engineering",
  "Research",
  "Media",
  "Sustainability",
];

const SKILLS_BY_DOMAIN: Record<string, string[]> = {
  Technology: [
    "React",
    "Node.js",
    "Python",
    "ML/AI",
    "Mobile Dev",
    "DevOps",
    "Cloud",
    "Blockchain",
    "Cybersecurity",
    "Data Engineering",
  ],
  Finance: [
    "Financial Modeling",
    "Valuation",
    "Trading",
    "Risk Analysis",
    "DeFi",
    "Accounting",
    "Tax",
    "Investment Banking",
  ],
  Design: [
    "UI/UX",
    "Brand Identity",
    "Motion Graphics",
    "Product Design",
    "Illustration",
    "3D Modeling",
    "Figma",
    "Adobe XD",
  ],
  Healthcare: [
    "Clinical Research",
    "Medical Devices",
    "Health Informatics",
    "Bioinformatics",
    "Public Health",
    "Telemedicine",
  ],
  Education: [
    "Curriculum Design",
    "EdTech",
    "E-Learning",
    "Assessment Design",
    "Pedagogy",
  ],
  Agriculture: [
    "Precision Farming",
    "AgriTech",
    "Supply Chain",
    "Soil Science",
    "IoT",
    "Drones",
  ],
  Legal: [
    "Contract Law",
    "IP Law",
    "Startup Law",
    "Compliance",
    "LegalTech",
  ],
  Marketing: [
    "SEO",
    "Content Strategy",
    "Growth Hacking",
    "Performance Marketing",
    "Brand Strategy",
    "Social Media",
  ],
  Engineering: [
    "Mechanical",
    "Electrical",
    "Civil",
    "Chemical",
    "Robotics",
    "Embedded Systems",
  ],
  Research: [
    "Data Analysis",
    "Academic Writing",
    "Literature Review",
    "Grants",
    "Biosciences",
  ],
  Media: ["Journalism", "Video Production", "Podcasting", "Photography"],
  Sustainability: [
    "ESG",
    "Carbon Markets",
    "Circular Economy",
    "Renewable Energy",
  ],
};

const EXPERTISE_LEVELS = [
  { id: "Student", label: "Student", desc: "Currently learning the basics", icon: "school" },
  { id: "Junior", label: "Junior", desc: "1–2 years of experience", icon: "trending-up" },
  { id: "Mid-Level", label: "Mid-Level", desc: "3–5 years of experience", icon: "award" },
  { id: "Senior", label: "Senior", desc: "5–10 years of experience", icon: "star" },
  { id: "Expert", label: "Expert", desc: "Domain thought leader", icon: "zap" },
] as const;

type ExpertiseLevel = typeof EXPERTISE_LEVELS[number]["id"];

const TOTAL_STEPS = 5;

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { setProfile } = useApp();
  const { isDark, toggleTheme, theme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  const [step, setStep] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [expertise, setExpertise] = useState<ExpertiseLevel>("Student");

  const availableSkills = selectedDomains.flatMap(
    (d) => SKILLS_BY_DOMAIN[d] ?? []
  );
  const uniqueSkills = [...new Set(availableSkills)];

  const goToStep = (s: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(s);
    Animated.spring(progressAnim, {
      toValue: s / (TOTAL_STEPS - 1),
      useNativeDriver: false,
      tension: 60,
      friction: 10,
    }).start();
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const toggleDomain = (d: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDomains((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
    setSelectedSkills([]);
  };

  const toggleSkill = (s: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedSkills((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleFinish = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const profile: UserProfile = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
      name,
      title,
      bio,
      domains: selectedDomains,
      subDomains: [],
      skills: selectedSkills,
      expertise,
      skillCredits: 100,
      onboardingComplete: true,
      connections: 0,
      projectsCompleted: 0,
      rating: 0,
      badges: [
        {
          id: "b1",
          title: "Early Innovator",
          icon: "zap",
          color: theme.orange,
          earnedAt: new Date().toISOString(),
        },
      ],
    };
    await setProfile(profile);
    router.replace("/(tabs)");
  };

  const canProceed = () => {
    if (step === 0) return name.trim().length > 0 && title.trim().length > 0;
    if (step === 1) return selectedDomains.length > 0;
    if (step === 2) return selectedSkills.length > 0;
    if (step === 3) return !!expertise;
    return true;
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={[styles.container, { paddingTop: topPad, backgroundColor: theme.background }]}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressTrack, { backgroundColor: theme.backgroundSecondary }]}>
          <Animated.View style={[styles.progressFill, { width: progressWidth, backgroundColor: theme.primary }]} />
        </View>
        <Text style={[styles.stepLabel, { color: theme.textMuted }]}>
          {step + 1} of {TOTAL_STEPS}
        </Text>
        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleTheme(); }}
          style={[styles.themeToggleBtn, { backgroundColor: theme.backgroundSecondary }]}
        >
          <Feather name={isDark ? "sun" : "moon"} size={17} color={theme.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* STEP 0: Identity */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepIcon, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="user" size={24} color={theme.primary} />
              </View>
              <Text style={[styles.stepTitle, { color: theme.text }]}>Who are you?</Text>
              <Text style={[styles.stepDesc, { color: theme.textSecondary }]}>
                Set up your professional identity on Cobuild
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Full Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="e.g. Priya Sharma"
                placeholderTextColor={theme.textMuted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Professional Title</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="e.g. Full Stack Developer, Design Student"
                placeholderTextColor={theme.textMuted}
                value={title}
                onChangeText={setTitle}
                returnKeyType="next"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Bio (optional)</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.cardBorder }]}
                placeholder="Tell collaborators about yourself..."
                placeholderTextColor={theme.textMuted}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                returnKeyType="done"
              />
            </View>
          </View>
        )}

        {/* STEP 1: Domains */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepIcon, { backgroundColor: theme.backgroundSecondary }]}>
                <MaterialCommunityIcons name="compass-outline" size={24} color={theme.violet} />
              </View>
              <Text style={[styles.stepTitle, { color: theme.text }]}>Your Domains</Text>
              <Text style={[styles.stepDesc, { color: theme.textSecondary }]}>
                Select the fields you work or study in
              </Text>
            </View>
            <View style={styles.chipGrid}>
              {DOMAINS.map((d) => {
                const active = selectedDomains.includes(d);
                return (
                  <Pressable
                    key={d}
                    onPress={() => toggleDomain(d)}
                    style={[
                      styles.chip,
                      { borderColor: theme.cardBorder, backgroundColor: theme.backgroundSecondary },
                      active && { borderColor: theme.primary, backgroundColor: `${theme.primary}18` },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: theme.textSecondary }, active && { color: theme.primary }]}>
                      {d}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 2: Skills */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepIcon, { backgroundColor: theme.backgroundSecondary }]}>
                <MaterialCommunityIcons name="lightning-bolt" size={24} color={theme.cyan} />
              </View>
              <Text style={[styles.stepTitle, { color: theme.text }]}>Your Skills</Text>
              <Text style={[styles.stepDesc, { color: theme.textSecondary }]}>
                Pick the skills you bring to the table
              </Text>
            </View>
            <View style={styles.chipGrid}>
              {uniqueSkills.map((s) => {
                const active = selectedSkills.includes(s);
                return (
                  <Pressable
                    key={s}
                    onPress={() => toggleSkill(s)}
                    style={[
                      styles.chip,
                      { borderColor: theme.cardBorder, backgroundColor: theme.backgroundSecondary },
                      active && { borderColor: theme.cyan, backgroundColor: `${theme.cyan}18` },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: theme.textSecondary }, active && { color: theme.cyan }]}>
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 3: Expertise */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={[styles.stepIcon, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="award" size={24} color={theme.orange} />
              </View>
              <Text style={[styles.stepTitle, { color: theme.text }]}>Expertise Level</Text>
              <Text style={[styles.stepDesc, { color: theme.textSecondary }]}>
                This helps us match you with the right projects
              </Text>
            </View>
            {EXPERTISE_LEVELS.map((level) => {
              const active = expertise === level.id;
              return (
                <Pressable
                  key={level.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setExpertise(level.id);
                  }}
                  style={[
                    styles.expertiseCard,
                    { borderColor: theme.cardBorder, backgroundColor: theme.card },
                    active && { borderColor: theme.primary, backgroundColor: `${theme.primary}08` },
                  ]}
                >
                  <View style={[
                    styles.expertiseIcon,
                    { backgroundColor: theme.backgroundSecondary },
                    active && { backgroundColor: theme.primary },
                  ]}>
                    <Feather name={level.icon as any} size={20} color={active ? "#fff" : theme.textSecondary} />
                  </View>
                  <View style={styles.expertiseContent}>
                    <Text style={[styles.expertiseLabel, { color: theme.textSecondary }, active && { color: theme.text }]}>
                      {level.label}
                    </Text>
                    <Text style={[styles.expertiseDesc, { color: theme.textMuted }]}>{level.desc}</Text>
                  </View>
                  {active && <Feather name="check-circle" size={20} color={theme.primary} />}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* STEP 4: All Set */}
        {step === 4 && (
          <View style={styles.stepContent}>
            <View style={styles.allSetContainer}>
              <View style={styles.allSetIcon}>
                <MaterialCommunityIcons name="check-decagram" size={64} color={theme.green} />
              </View>
              <Text style={[styles.allSetTitle, { color: theme.text }]}>You're all set!</Text>
              <Text style={[styles.allSetDesc, { color: theme.textSecondary }]}>
                Your profile is ready. Cobuild's AI will now match you with
                projects that fit your skills and interests.
              </Text>

              <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <Text style={[styles.summaryTitle, { color: theme.text }]}>{name}</Text>
                <Text style={[styles.summarySubtitle, { color: theme.primary }]}>{title}</Text>
                <View style={styles.summaryRow}>
                  <Feather name="layers" size={13} color={theme.violet} />
                  <Text style={[styles.summaryText, { color: theme.textSecondary }]}>
                    {selectedDomains.slice(0, 3).join(", ")}
                    {selectedDomains.length > 3 ? ` +${selectedDomains.length - 3}` : ""}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <MaterialCommunityIcons name="lightning-bolt" size={13} color={theme.cyan} />
                  <Text style={[styles.summaryText, { color: theme.textSecondary }]}>
                    {selectedSkills.slice(0, 4).join(", ")}
                    {selectedSkills.length > 4 ? ` +${selectedSkills.length - 4}` : ""}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Feather name="award" size={13} color={theme.orange} />
                  <Text style={[styles.summaryText, { color: theme.textSecondary }]}>{expertise}</Text>
                </View>
                <View style={[styles.summaryRow, { marginTop: 8 }]}>
                  <MaterialCommunityIcons name="coin" size={13} color={theme.green} />
                  <Text style={[styles.summaryText, { color: theme.green }]}>
                    100 Skill Credits (welcome bonus)
                  </Text>
                </View>
              </View>

              <View style={styles.govLogos}>
                <Text style={[styles.govLabel, { color: theme.textMuted }]}>Aligned with</Text>
                <View style={styles.govBadgesRow}>
                  {["Startup India", "Skill India", "AIC"].map((g) => (
                    <View key={g} style={styles.govBadgeItem}>
                      <Text style={[styles.govBadgeText, { color: theme.orange }]}>{g}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Nav */}
      <View style={[styles.bottomNav, { paddingBottom: bottomPad + 16, borderTopColor: theme.separator, backgroundColor: theme.background }]}>
        {step > 0 && (
          <Pressable
            onPress={() => goToStep(step - 1)}
            style={[styles.backBtn, { backgroundColor: theme.backgroundSecondary, borderColor: theme.cardBorder }]}
          >
            <Feather name="arrow-left" size={20} color={theme.textSecondary} />
          </Pressable>
        )}
        <Pressable
          onPress={() => {
            if (step === TOTAL_STEPS - 1) {
              handleFinish();
            } else {
              goToStep(step + 1);
            }
          }}
          disabled={!canProceed()}
          style={[
            styles.nextBtn,
            { backgroundColor: theme.primary },
            step === 0 && styles.nextBtnFull,
            !canProceed() && styles.nextBtnDisabled,
          ]}
        >
          <Text style={styles.nextBtnText}>
            {step === TOTAL_STEPS - 1 ? "Enter Cobuild" : "Continue"}
          </Text>
          {step < TOTAL_STEPS - 1 && <Feather name="arrow-right" size={18} color="#fff" />}
          {step === TOTAL_STEPS - 1 && <MaterialCommunityIcons name="rocket-launch" size={18} color="#fff" />}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.dark.primaryBlueBright,
    borderRadius: 2,
  },
  stepLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  themeToggleBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  stepContent: {
    paddingTop: 12,
  },
  stepHeader: {
    alignItems: "center",
    marginBottom: 28,
  },
  stepIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  stepTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    textAlign: "center",
    marginBottom: 8,
  },
  stepDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: Colors.dark.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  inputMultiline: {
    minHeight: 90,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  chipActive: {
    borderColor: Colors.dark.primaryBlueBright,
    backgroundColor: "rgba(37,99,235,0.15)",
  },
  chipActiveCyan: {
    borderColor: Colors.dark.cyan,
    backgroundColor: "rgba(6,182,212,0.15)",
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textSecondary,
  },
  chipTextActive: {
    color: Colors.dark.primaryBlueBright,
  },
  chipTextCyan: {
    color: Colors.dark.cyan,
  },
  expertiseCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    backgroundColor: Colors.dark.card,
    marginBottom: 10,
  },
  expertiseCardActive: {
    borderColor: Colors.dark.primaryBlueBright,
    backgroundColor: "rgba(37,99,235,0.08)",
  },
  expertiseIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  expertiseIconActive: {
    backgroundColor: Colors.dark.primaryBlueBright,
  },
  expertiseContent: {
    flex: 1,
  },
  expertiseLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.textSecondary,
    marginBottom: 2,
  },
  expertiseLabelActive: {
    color: Colors.dark.text,
  },
  expertiseDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textMuted,
  },
  allSetContainer: {
    alignItems: "center",
    paddingTop: 20,
  },
  allSetIcon: {
    marginBottom: 20,
  },
  allSetTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
    marginBottom: 12,
  },
  allSetDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  summaryCard: {
    width: "100%",
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    marginBottom: 20,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.dark.text,
  },
  summarySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.primaryBlueBright,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  summaryText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.dark.textSecondary,
    flex: 1,
  },
  govLogos: {
    alignItems: "center",
    gap: 10,
  },
  govLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.dark.textMuted,
  },
  govBadgesRow: {
    flexDirection: "row",
    gap: 8,
  },
  govBadgeItem: {
    backgroundColor: "rgba(249,115,22,0.1)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.25)",
  },
  govBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark.orange,
  },
  bottomNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.separator,
    backgroundColor: Colors.dark.background,
  },
  backBtn: {
    width: 48,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  nextBtn: {
    flex: 1,
    flexDirection: "row",
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.dark.primaryBlueBright,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnFull: {
    flex: 1,
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
