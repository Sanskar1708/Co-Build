import { router } from "expo-router";
import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useApp } from "@/context/AppContext";
import Colors from "@/constants/colors";

export default function IndexScreen() {
  const { profile, isLoading } = useApp();

  useEffect(() => {
    if (isLoading) return;
    if (profile?.onboardingComplete) {
      router.replace("/(tabs)");
    } else {
      router.replace("/onboarding");
    }
  }, [profile, isLoading]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.dark.background,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ActivityIndicator color={Colors.dark.primaryBlueBright} size="large" />
    </View>
  );
}
