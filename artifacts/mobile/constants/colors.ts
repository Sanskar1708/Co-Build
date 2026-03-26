const Colors = {
  dark: {
    background: "#0F172A",
    backgroundSecondary: "#1E293B",
    backgroundTertiary: "#1A2340",
    card: "#162032",
    cardBorder: "#1E3A5F",
    primaryBlue: "#1E3A8A",
    primaryBlueBright: "#2563EB",
    violet: "#7C3AED",
    violetLight: "#8B5CF6",
    cyan: "#06B6D4",
    cyanLight: "#22D3EE",
    orange: "#F97316",
    orangeLight: "#FB923C",
    green: "#22C55E",
    greenLight: "#4ADE80",
    text: "#F1F5F9",
    textSecondary: "#94A3B8",
    textMuted: "#475569",
    tabIcon: "#475569",
    tabIconSelected: "#2563EB",
    tint: "#2563EB",
    separator: "#1E293B",
    headerBackground: "#0F172A",
    inputBackground: "#1E293B",
    danger: "#EF4444",
    warning: "#F59E0B",

    // Gradients (used as arrays for LinearGradient)
    gradientBlueViolet: ["#1E3A8A", "#7C3AED"] as const,
    gradientVioletCyan: ["#7C3AED", "#06B6D4"] as const,
    gradientDark: ["#0F172A", "#162032"] as const,
    gradientSuccess: ["#059669", "#22C55E"] as const,
  },
};

export default Colors;
export type ColorScheme = keyof typeof Colors;
