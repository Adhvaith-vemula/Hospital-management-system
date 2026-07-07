import { Platform, TextStyle } from "react-native";

/**
 * Design tokens for the Korutla Hospital app.
 * Identity: calm clinical teal with a coral "attention" accent, on cool off-white.
 * The monospace face is used deliberately for KRL patient IDs and currency figures.
 */
export const colors = {
  ink: "#0F2A33", // primary text (deep teal-charcoal)
  primary: "#0D9488", // brand / actions (medical teal)
  primaryDeep: "#0B6E63", // pressed state
  primarySoft: "#E4F1EF", // tinted surfaces / chips
  mist: "#F2F6F5", // app background
  surface: "#FFFFFF", // cards
  line: "#E2ECEA", // hairline borders
  muted: "#5C7772", // secondary text
  coral: "#E85D4E", // attention / destructive / unassigned
  coralSoft: "#FCE9E6",
  amber: "#C8880F", // warning / pending
  amberSoft: "#F8EFD8",
  success: "#0D9488",
  white: "#FFFFFF",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const mono = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
}) as string;

export const type: Record<string, TextStyle> = {
  display: { fontSize: 26, fontWeight: "700", color: colors.ink, letterSpacing: -0.3 },
  title: { fontSize: 20, fontWeight: "700", color: colors.ink, letterSpacing: -0.2 },
  heading: { fontSize: 16, fontWeight: "700", color: colors.ink },
  body: { fontSize: 15, fontWeight: "400", color: colors.ink },
  label: { fontSize: 13, fontWeight: "600", color: colors.muted, letterSpacing: 0.2 },
  caption: { fontSize: 12, fontWeight: "500", color: colors.muted },
  mono: { fontFamily: mono, fontSize: 13, color: colors.ink },
};

export const shadow = {
  card: {
    shadowColor: "#0F2A33",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
};
