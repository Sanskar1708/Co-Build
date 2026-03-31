import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  Animated,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TOUR_KEY = "cobuild_tour_v3";

const STEPS = [
  {
    id: 0,
    icon: "home-outline" as const,
    iconLib: "mci",
    gradient: ["#1E3A8A", "#4338CA"] as const,
    accent: "#6366F1",
    label: "HOME HUB",
    title: "Your Bento Command Center",
    body: "Every feature is \"patched\" into a clean Bento box. The Home Hub gives you your AI match score, quick access to Idea Tank, Local Heatmap, and Skill Credits — all at a glance.",
    hint: "Start here every session",
  },
  {
    id: 1,
    icon: "lightbulb-on-outline" as const,
    iconLib: "mci",
    gradient: ["#92400E", "#F97316"] as const,
    accent: "#F97316",
    label: "IDEA TANK",
    title: "Real Problems, Real Impact",
    body: "Browse challenges posted by government bodies, private firms and NGOs. Tap any card to read the full problem statement and feasibility analysis, then submit your pitch to the AI Arena.",
    hint: "Tap a card → Enlarged view → Submit to Arena",
  },
  {
    id: 2,
    icon: "lightning-bolt" as const,
    iconLib: "mci",
    gradient: ["#134E4A", "#14B8A6"] as const,
    accent: "#14B8A6",
    label: "SKILL CREDITS",
    title: "Trade Skills, Not Money",
    body: "Offer what you know, get what you need. Skill Credits are Cobuild's non-monetary exchange system — earn them by mentoring, reviewing code, or winning Pitch Arena battles.",
    hint: "No money changes hands",
  },
  {
    id: 3,
    icon: "map-marker-radius-outline" as const,
    iconLib: "mci",
    gradient: ["#1E3A5F", "#3B82F6"] as const,
    accent: "#60A5FA",
    label: "LOCAL HEATMAP",
    title: "Your Innovation Neighbourhood",
    body: "Discover innovation clusters near your city or college. Tap any hotspot to see active teams, upcoming meetups, and top innovators — then request to join a group.",
    hint: "Accessible from Home quick-access",
  },
  {
    id: 4,
    icon: "forum-outline" as const,
    iconLib: "mci",
    gradient: ["#4C1D95", "#7C3AED"] as const,
    accent: "#8B5CF6",
    label: "COMMUNITY HUB",
    title: "4 Categorised Channels",
    body: "Tap the floating chat button to enter the Community Hub. Choose from Global Arena, Tech & Dev, Finance & Investment, or Design & UI — each with its own live chat and community.",
    hint: "Floating button → bottom-right",
  },
];

export function OnboardingTour() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AsyncStorage.getItem(TOUR_KEY).then((seen) => {
      if (!seen) setVisible(true);
    });
  }, []);

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(24);
      fadeAnim.setValue(0);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }),
      ]).start();
      Animated.timing(progressAnim, {
        toValue: (step + 1) / STEPS.length,
        duration: 350,
        useNativeDriver: false,
      }).start();
    }
  }, [visible, step]);

  const dismiss = async () => {
    await AsyncStorage.setItem(TOUR_KEY, "1");
    setVisible(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  };

  if (!visible) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <Modal visible transparent animationType="none" onRequestClose={dismiss}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />

        <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: current.accent,
                  width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
                },
              ]}
            />
          </View>

          {/* Skip */}
          <Pressable onPress={dismiss} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
            <Feather name="x" size={12} color="#64748B" />
          </Pressable>

          {/* Icon */}
          <LinearGradient
            colors={current.gradient}
            style={[styles.iconBg, { borderColor: `${current.accent}40` }]}
          >
            <MaterialCommunityIcons name={current.icon} size={40} color="#fff" />
          </LinearGradient>

          {/* Label */}
          <Text style={[styles.stepLabel, { color: current.accent }]}>{current.label}</Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.body}>{current.body}</Text>

          {/* Hint pill */}
          <View style={[styles.hintPill, { backgroundColor: `${current.accent}12`, borderColor: `${current.accent}25` }]}>
            <Feather name="info" size={11} color={current.accent} />
            <Text style={[styles.hintText, { color: current.accent }]}>{current.hint}</Text>
          </View>

          {/* Step dots */}
          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <Pressable key={i} onPress={() => setStep(i)}>
                <View
                  style={[
                    styles.dot,
                    i === step
                      ? [styles.dotActive, { backgroundColor: current.accent, width: 22 }]
                      : i < step
                      ? [styles.dotDone, { backgroundColor: `${current.accent}40` }]
                      : {},
                  ]}
                />
              </Pressable>
            ))}
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            {step > 0 && (
              <Pressable
                onPress={() => setStep((s) => s - 1)}
                style={styles.backBtn}
              >
                <Feather name="arrow-left" size={16} color="#64748B" />
                <Text style={styles.backBtnText}>Back</Text>
              </Pressable>
            )}
            <Pressable
              onPress={next}
              style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.85 }]}
            >
              <LinearGradient
                colors={current.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.nextBtnGradient}
              >
                <Text style={styles.nextBtnText}>{isLast ? "Get Building 🚀" : "Next"}</Text>
                {!isLast && <Feather name="arrow-right" size={15} color="#fff" />}
              </LinearGradient>
            </Pressable>
          </View>

          {/* Step counter */}
          <Text style={styles.stepCounter}>{step + 1} of {STEPS.length}</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(2,6,23,0.88)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#1E293B",
    borderRadius: 26,
    padding: 26,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
    overflow: "hidden",
    ...Platform.select({
      web: { boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)" },
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.6, shadowRadius: 40 },
      android: { elevation: 24 },
    }),
  },
  progressTrack: {
    position: "absolute", top: 0, left: 0, right: 0,
    height: 3, backgroundColor: "#334155",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  skipBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    alignSelf: "flex-end", marginBottom: 14, marginTop: 8,
  },
  skipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: "#64748B" },
  iconBg: {
    width: 90, height: 90, borderRadius: 26,
    alignItems: "center", justifyContent: "center",
    marginBottom: 18, borderWidth: 1,
  },
  stepLabel: {
    fontSize: 10, fontFamily: "Inter_700Bold",
    letterSpacing: 1.5, textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    fontSize: 22, fontFamily: "Inter_700Bold",
    color: "#F8FAFC", marginBottom: 12, textAlign: "center", lineHeight: 30,
  },
  body: {
    fontSize: 14, fontFamily: "Inter_400Regular",
    color: "#94A3B8", textAlign: "center", lineHeight: 22, marginBottom: 16,
  },
  hintPill: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 10, borderWidth: 1,
    paddingHorizontal: 12, paddingVertical: 6, marginBottom: 20,
  },
  hintText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  dots: { flexDirection: "row", gap: 6, marginBottom: 22, alignItems: "center" },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#334155" },
  dotActive: { height: 6, borderRadius: 3 },
  dotDone: { width: 6, height: 6, borderRadius: 3 },
  actions: { flexDirection: "row", gap: 10, width: "100%", alignItems: "center" },
  backBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderRadius: 12, borderWidth: 1, borderColor: "#334155",
    paddingHorizontal: 16, paddingVertical: 12,
  },
  backBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", color: "#64748B" },
  nextBtn: { flex: 1, borderRadius: 14, overflow: "hidden" },
  nextBtnGradient: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14, borderRadius: 14,
  },
  nextBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  stepCounter: {
    fontSize: 11, fontFamily: "Inter_400Regular",
    color: "#475569", marginTop: 14,
  },
});
