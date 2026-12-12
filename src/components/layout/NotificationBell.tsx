"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { enableWebPush, isWebPushConfigured, subscribeForegroundWebPush } from "@/infrastructure/firebase/webPush";

export function NotificationBell({
  variant = "desktop",
  solid = true,
}: {
  variant?: "desktop" | "mobile";
  solid?: boolean;
}) {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    let active = true;
    let channel: ReturnType<typeof sb.channel> | null = null;
    let unsubFcm: () => void = () => {};

    const refreshCount = async () => {
      const { data } = await sb.rpc("get_unread_notification_count");
      if (active && typeof data === "number") setUnread(data);
    };

    sb.auth.getUser().then(async ({ data }) => {
      const uid = data.user?.id;
      if (!active || !uid) return;
      void refreshCount();

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        isWebPushConfigured() &&
        !sessionStorage.getItem("hb_webpush_synced")
      ) {
        sessionStorage.setItem("hb_webpush_synced", "1");
        void enableWebPush().catch(() => {});
      }

      unsubFcm = await subscribeForegroundWebPush(() => {
        void refreshCount();
      });

      channel = sb
        .channel(`web-notif-bell-${uid}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${uid}`,
          },
          () => {
            void refreshCount();
          }
        )
        .subscribe();
    });

    return () => {
      active = false;
      unsubFcm();
      if (channel) void sb.removeChannel(channel);
    };
  }, []);

  if (variant === "mobile") {
    return (
      <Link
        href="/account/notifications"
        aria-label="Notifications"
        className={`relative flex h-8 w-8 shrink-0 items-center justify-center ${solid ? "text-gray-900" : "text-white"}`}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 text-[9px] font-black text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </Link>
    );
  }

  return (
    <Link
      href="/account/notifications"
      aria-label="Notifications"
      className="relative flex items-center justify-center rounded-sm p-2 hover:ring-1 hover:ring-white shrink-0 transition"
    >
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF9900] px-1 text-[10px] font-black text-gray-900">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}