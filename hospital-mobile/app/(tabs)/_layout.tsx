import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { canManageStaff, canViewAnalytics } from "@/lib/roles";
import { colors } from "@/theme";

/**
 * Bottom tabs whose visibility follows the caller's role, mirroring the web
 * RoleRoute guards. Tabs the role can't use are hidden with href: null (the
 * backend still enforces access regardless).
 */
export default function TabsLayout() {
  const { user } = useAuth();
  const showAnalytics = canViewAnalytics(user?.role);
  const showStaff = canManageStaff(user?.role);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.mist },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="patients"
        options={{
          title: "Patients",
          tabBarIcon: ({ color, size }) => <Ionicons name="people" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: "Analytics",
          href: showAnalytics ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="staff"
        options={{
          title: "Staff",
          href: showStaff ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="shield-checkmark" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
