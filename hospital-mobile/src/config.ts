import Constants from "expo-constants";

/**
 * Base URL of the ASP.NET Core API.
 *
 * IMPORTANT — a phone/emulator cannot reach "localhost" (that means the device itself).
 *  - Android emulator:   http://10.0.2.2:5263        (default below)
 *  - iOS simulator:      http://localhost:5263
 *  - Physical device:    http://<your-computer-LAN-IP>:5263  (e.g. http://192.168.1.20:5263)
 *
 * Change it in one place: the "extra.apiBaseUrl" value in app.json,
 * or override at runtime with the EXPO_PUBLIC_API_BASE_URL env variable.
 */
const fromExtra = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl;

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || fromExtra || "http://10.0.2.2:5263";
