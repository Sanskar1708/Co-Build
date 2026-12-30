// ─── Kinetic Foundry (Dark Mode) ─────────────────────────────────────
export const darkTheme = {
  // Surfaces — Bento-style layering
  background: "#0F172A",           // base canvas
  backgroundSecondary: "#1A2235",  // recessed elements
  backgroundTertiary: "#1E2A3D",   // deeply nested
  card: "#1E293B",                 // "patched" bento boxes
  cardBorder: "#334155",           // 1px pop border
  // Brand Identity (60/25/10/5 ratio)
  primary: "#4F83CC",              // Deep Blue — trust (#1E3A8A → brighter for dark mode legibility)
  primaryBright: "#6366F1",        // Indigo for interactive states
  primaryDeep: "#1E3A8A",          // Deep anchor
  teal: "#14B8A6",                 // non-monetary exchange
  tealLight: "#2DD4BF",
  violet: "#7C3AED",               // AI / Creativity sections
  violetLight: "#8B5CF6",
  cyan: "#06B6D4",
  cyanLight: "#22D3EE",
  orange: "#F97316",               // CTAs / action / rewards
  orangeLight: "#FB923C",
  green: "#22C55E",                // successful actions / completion
  greenLight: "#4ADE80",
  // Typography — reduced-glare palette
  text: "#F8FAFC",                 // primary — reduced glare vs pure white
  textSecondary: "#94A3B8",        // muted secondary
  textMuted: "#64748B",            // placeholder / hint
  tabIcon: "#475569",
  tabIconSelected: "#6366F1",
  tint: "#6366F1",
  separator: "#1E293B",
  headerBackground: "#0F172A",
  inputBackground: "#1E293B",
  danger: "#EF4444",
  warning: "#F59E0B",
  tabBar: "#0B1120",
  overlay: "rgba(2,6,23,0.88)",
  // Gradients
  gradientPrimary: ["#1E3A8A", "#4338CA", "#6366F1"] as const,
  gradientTeal: ["#134E4A", "#14B8A6"] as const,
  gradientMatch: ["#1E3A8A", "#4338CA", "#7C3AED"] as const,
  gradientSuccess: ["#065F46", "#22C55E"] as const,
  gradientDark: ["#0F172A", "#1E293B"] as const,
  gradientOrange: ["#92400E", "#F97316"] as const,
};

// ─── Luminous Orchard (Light Mode) ───────────────────────────────────
export const lightTheme = {
  // Surfaces
  background: "#F8FAFC",           // airy white canvas
  backgroundSecondary: "#F1F5F9",  // recessed areas
  backgroundTertiary: "#E2E8F0",
  card: "#FFFFFF",                 // raised bento boxes
  cardBorder: "#E2E8F0",
  // Brand Identity
  primary: "#1E3A8A",              // Deep Blue — trust
  primaryBright: "#4F46E5",
  primaryDeep: "#1E3A8A",
  teal: "#0D9488",
  tealLight: "#14B8A6",
  violet: "#6D28D9",
  violetLight: "#7C3AED",
  cyan: "#0891B2",
  cyanLight: "#06B6D4",
  orange: "#EA580C",               // CTAs
  orangeLight: "#F97316",
  green: "#16A34A",                // success
  greenLight: "#22C55E",
  // Typography
  text: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  tabIcon: "#94A3B8",
  tabIconSelected: "#1E3A8A",
  tint: "#1E3A8A",
  separator: "#E2E8F0",
  headerBackground: "#FFFFFF",
  inputBackground: "#F1F5F9",
  danger: "#DC2626",
  warning: "#D97706",
  tabBar: "#FFFFFF",
  overlay: "rgba(15,23,42,0.72)",
  // Gradients
  gradientPrimary: ["#1E3A8A", "#4338CA", "#6366F1"] as const,
  gradientTeal: ["#134E4A", "#14B8A6"] as const,
  gradientMatch: ["#1E3A8A", "#4338CA", "#7C3AED"] as const,
  gradientSuccess: ["#065F46", "#22C55E"] as const,
  gradientDark: ["#F1F5F9", "#E2E8F0"] as const,
  gradientOrange: ["#92400E", "#F97316"] as const,
};

export type AppTheme = typeof darkTheme | typeof lightTheme;

// Legacy default (dark) — for any file still importing this
const Colors = { dark: darkTheme };
export default Colors;
