import React from "react";
import { Redirect } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { LoadingScreen } from "@/components/ui";

/** Entry route: send to the app or to login once the session is restored. */
export default function Index() {
  const { user, initializing } = useAuth();
  if (initializing) return <LoadingScreen />;
  return <Redirect href={user ? "/(tabs)/patients" : "/login"} />;
}
