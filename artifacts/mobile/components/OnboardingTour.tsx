import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState, useEffect } from "react";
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

const TOUR_KEY = "cobuild_tour_v2";

const STEPS = [
  {
    id: 0,
    icon: "lightbulb-on-outline" as const,
    iconLib: "mci",
    color: "#F97316",
    title: "Idea Tank",
    body: "Discover real-world problems from government bodies, private firms, and NGOs. Pitch your solution and let AI pick the best team.",
  },
  {
    id: 1,
    icon: "lightning-bolt" as const,
    iconLib: "mci",
    color: "#14B8A6",
    title: "Skill Credits",
    body: "Exchange skills non-monetarily. Offer what you know, get what you need. No money changes hands — just talent.",
  },
  {
    id: 2,
    icon: "map-marker-radius-outline" as const,
    iconLib: "mci",
    color: "#60A5FA",
    title: "Local Innovators Hub",
    body: "Find innovation clusters, meetups, and top teams near your college or city. Collaborate IRL and build your local network.",
  },
  {
    id: 3,
    icon: "shield-check" as const,
    iconLib: "mci",
    color: "#22C55E",
    title: "IP Protection & Certs",
    body: "Every idea is timestamped the moment you post it. Earn blockchain-verified certificates for every project contribution.",
  },
];

export function OnboardingTour() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(30);

  useEffect(() => {
    AsyncStorage.getItem(TOUR_KEY).then((seen) => {
      if (!seen) setVisible(true);
    });
  }, []);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, step]);

  const dismiss = async () => {
    await AsyncStorage.setItem(TOUR_KEY, "1");
    setVisible(false);
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      slideAnim.setValue(30);
      fadeAnim.setValue(0);
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  };

  if (!visible) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={dismiss}>
      <View style={styles.overlay}>
        {/* Dim background */}
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />

        {/* Card */}
        <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {/* Skip */}
          <Pressable onPress={dismiss} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip tour</Text>
          </Pressable>

          {/* Icon */}
          <LinearGradient
            colors={[`${current.color}30`, `${current.color}10`]}
            style={[styles.iconBg, { borderColor: `${current.color}40` }]}
          >
            <MaterialCommunityIcons name={current.icon} size={42} color={current.color} />
          </LinearGradient>

          {/* Content */}
          <Text style={styles.stepLabel}>Step {step + 1} of {STEPS.length}</Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.body}>{current.body}</Text>

          {/* Dots */}
          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === step && styles.dotActive]}
              />
            ))}
          </View>

          {/* Actions */}
          <Pressable
            onPress={next}
            style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.85 }]}
          >
            <LinearGradient
              colors={["#4338CA", "#6366F1"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextBtnGradient}
            >
              <Text style={styles.nextBtnText}>{isLast ? "Get Started 🚀" : "Next"}</Text>
              {!isLast && <Feather name="arrow-right" size={16} color="#fff" />}
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(2,6,23,0.85)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#1E293B",
    borderRadius: 24,
    padding: 28,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
    ...Platform.select({
      web: { boxShadow: "0 32px 64px rgba(0,0,0,0.6)" },
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.5, shadowRadius: 32 },
      android: { elevation: 20 },
    }),
  },
  skipBtn: {
    alignSelf: "flex-end",
    marginBottom: 8,
  },
  skipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#64748B",
  },
  iconBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    borderWidth: 1,
  },
  stepLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#6366F1",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#F1F5F9",
    marginBottom: 12,
    textAlign: "center",
  },
  body: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#334155",
  },
  dotActive: {
    width: 20,
    backgroundColor: "#6366F1",
    borderRadius: 3,
  },
  nextBtn: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
  },
  nextBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  nextBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
