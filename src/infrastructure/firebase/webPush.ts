"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getMessaging, getToken, isSupported, onMessage, type MessagePayload } from "firebase/messaging";
import { publicEnv } from "@/core/config/env";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

export function isWebPushConfigured(): boolean {
  return Boolean(
    publicEnv.firebaseApiKey &&
      publicEnv.firebaseProjectId &&
      publicEnv.firebaseMessagingSenderId &&
      publicEnv.firebaseAppId &&
      publicEnv.firebaseVapidKey
  );
}

function getFirebaseWebApp(): FirebaseApp | null {
  if (!isWebPushConfigured()) return null;
  if (getApps().length > 0) return getApps()[0] ?? null;
  return initializeApp({
    apiKey: publicEnv.firebaseApiKey,
    authDomain: publicEnv.firebaseAuthDomain || `${publicEnv.firebaseProjectId}.firebaseapp.com`,
    projectId: publicEnv.firebaseProjectId,
    messagingSenderId: publicEnv.firebaseMessagingSenderId,
    appId: publicEnv.firebaseAppId,
  });
}

export async function enableWebPush(): Promise<{ ok: boolean; reason?: string }> {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
    return { ok: false, reason: "unsupported" };
  }
  if (!isWebPushConfigured()) {
    return { ok: false, reason: "not_configured" };
  }
  if (!(await isSupported())) {
    return { ok: false, reason: "unsupported" };
  }

  const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (perm !== "granted") {
    return { ok: false, reason: "denied" };
  }

  const app = getFirebaseWebApp();
  if (!app) return { ok: false, reason: "not_configured" };

  const swParams = new URLSearchParams({
    apiKey: publicEnv.firebaseApiKey,
    authDomain: publicEnv.firebaseAuthDomain || `${publicEnv.firebaseProjectId}.firebaseapp.com`,
    projectId: publicEnv.firebaseProjectId,
    messagingSenderId: publicEnv.firebaseMessagingSenderId,
    appId: publicEnv.firebaseAppId,
  });

  const reg = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${swParams.toString()}`, {
    scope: "/",
  });
  await navigator.serviceWorker.ready;

  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey: publicEnv.firebaseVapidKey,
    serviceWorkerRegistration: reg,
  });

  if (!token) return { ok: false, reason: "no_token" };

  const sb = getSupabaseBrowserClient();
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) {
      await sb.rpc("claim_fcm_token", {
        p_token: token,
        p_platform: "web",
        p_device: navigator.userAgent.slice(0, 80),
      });
    }
  }

  return { ok: true };
}

export async function subscribeForegroundWebPush(
  onReceive: (payload: MessagePayload) => void
): Promise<() => void> {
  if (typeof window === "undefined" || !isWebPushConfigured()) return () => {};
  if (!(await isSupported())) return () => {};
  if (Notification.permission !== "granted") return () => {};
  const app = getFirebaseWebApp();
  if (!app) return () => {};
  const messaging = getMessaging(app);
  return onMessage(messaging, onReceive);
}