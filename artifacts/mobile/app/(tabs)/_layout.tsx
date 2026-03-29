import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs, Badge } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

import { useApp } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { FAB } from "@/components/FAB";
import { OnboardingTour } from "@/components/OnboardingTour";

// Brainstorm and Local/Heatmap are accessible from the Home quick-access grid.
// The tab bar shows only the 5 core screens to stay clean and uncluttered.

function NativeTabLayout() {
  const { unreadCount } = useApp();
  return (
    <View style={{ flex: 1 }}>
      <NativeTabs>
        <NativeTabs.Trigger name="index">
          <Icon sf={{ default: "house", selected: "house.fill" }} />
          <Label>Home</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="projects">
          <Icon sf={{ default: "folder", selected: "folder.fill" }} />
          <Label>Projects</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="ideas">
          <Icon sf={{ default: "lightbulb", selected: "lightbulb.fill" }} />
          <Label>Ideas</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="credits">
          <Icon sf={{ default: "bolt", selected: "bolt.fill" }} />
          <Label>Credits</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <Icon sf={{ default: "person", selected: "person.fill" }} />
          <Label>Profile</Label>
          {unreadCount > 0 && <Badge>{unreadCount}</Badge>}
        </NativeTabs.Trigger>
        {/* Hidden screens — navigable but not shown in tab bar */}
        <NativeTabs.Trigger name="heatmap" style={{ display: "none" }}>
          <Icon sf={{ default: "map", selected: "map.fill" }} />
          <Label>Local</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="brainstorm" style={{ display: "none" }}>
          <Icon sf={{ default: "brain", selected: "brain" }} />
          <Label>Brainstorm</Label>
        </NativeTabs.Trigger>
      </NativeTabs>
      <FAB />
      <OnboardingTour />
    </View>
  );
}

function ClassicTabLayout() {
  const { unreadCount } = useApp();
  const { theme, isDark } = useTheme();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.primary,
          tabBarInactiveTintColor: theme.tabIcon,
          tabBarStyle: {
            position: "absolute",
            backgroundColor: isIOS ? "transparent" : theme.tabBar,
            borderTopWidth: 1,
            borderTopColor: theme.separator,
            elevation: 0,
            ...(isWeb ? { height: 84 } : {}),
          },
          tabBarLabelStyle: {
            fontFamily: "Inter_500Medium",
            fontSize: 10,
          },
          tabBarBackground: () =>
            isIOS ? (
              <BlurView
                intensity={80}
                tint={isDark ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: theme.tabBar, borderTopWidth: 1, borderTopColor: theme.separator },
                ]}
              />
            ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) =>
              isIOS ? (
                <SymbolView name="house.fill" tintColor={color} size={22} />
              ) : (
                <Feather name="home" size={20} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="projects"
          options={{
            title: "Projects",
            tabBarIcon: ({ color }) =>
              isIOS ? (
                <SymbolView name="folder.fill" tintColor={color} size={22} />
              ) : (
                <Feather name="grid" size={20} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="ideas"
          options={{
            title: "Ideas",
            tabBarIcon: ({ color }) =>
              isIOS ? (
                <SymbolView name="lightbulb.fill" tintColor={color} size={22} />
              ) : (
                <Feather name="zap" size={20} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="credits"
          options={{
            title: "Credits",
            tabBarIcon: ({ color }) =>
              isIOS ? (
                <SymbolView name="bolt.fill" tintColor={color} size={22} />
              ) : (
                <MaterialCommunityIcons name="lightning-bolt" size={22} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
            tabBarIcon: ({ color }) =>
              isIOS ? (
                <SymbolView name="person.fill" tintColor={color} size={22} />
              ) : (
                <Feather name="user" size={20} color={color} />
              ),
          }}
        />
        {/* Hidden — accessible via navigation but not shown in tab bar */}
        <Tabs.Screen
          name="heatmap"
          options={{ href: null, title: "Local" }}
        />
        <Tabs.Screen
          name="brainstorm"
          options={{ href: null, title: "Brainstorm" }}
        />
      </Tabs>
      <FAB />
      <OnboardingTour />
    </View>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
