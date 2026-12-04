/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

const params = new URLSearchParams(self.location.search);
const cfg = {
  apiKey: params.get("apiKey") || "",
  authDomain: params.get("authDomain") || "",
  projectId: params.get("projectId") || "",
  messagingSenderId: params.get("messagingSenderId") || "",
  appId: params.get("appId") || "",
};

function resolveTargetLink(data) {
  if (data && typeof data.deep_link === "string" && data.deep_link.startsWith("/")) {
    return data.deep_link;
  }
  const type = (data && data.type) || "";
  const refId = (data && data.ref_id) || "";
  switch (type) {
    case "mall_order":
    case "order_update":
      return refId ? "/account/orders/" + refId : "/account/orders";
    case "vendor_order":
      return "/seller/orders";
    case "vendor_approved":
    case "vendor_rejected":
      return "/seller/dashboard";
    case "vendor_payout":
      return "/seller/earnings";
    case "mall_chat":
      return "/account/messages";
    case "price_drop":
    case "mall_product":
    case "back_in_stock":
    case "flash_deal":
    case "mall_promo":
      return refId ? "/product/" + refId : "/deals";
    case "mall_vendor":
      return refId ? "/shop/" + refId : "/shop";
    default:
      return "/account/notifications";
  }
}

if (cfg.apiKey && cfg.projectId && cfg.messagingSenderId && cfg.appId) {
  firebase.initializeApp(cfg);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const n = payload.notification || {};
    const d = payload.data || {};
    const title = n.title || d.title || "HowaMall";
    const body = n.body || d.message || "";
    const link = (payload.fcmOptions && payload.fcmOptions.link) || resolveTargetLink(d);

    self.registration.showNotification(title, {
      body,
      icon: "/images/mall/howabazar_logo.webp",
      badge: "/images/mall/ic_stat_notification.png",
      image: n.image || d.image_url || undefined,
      data: { link },
    });
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const notifData = event.notification && event.notification.data ? event.notification.data : {};
  const fcmMsg = notifData.FCM_MSG || {};
  const link =
    notifData.link ||
    (fcmMsg.fcmOptions && fcmMsg.fcmOptions.link) ||
    resolveTargetLink(fcmMsg.data || notifData) ||
    "/account/notifications";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client && client.url.startsWith(self.location.origin)) {
          client.navigate(link);
          return client.focus();
        }
      }
      return clients.openWindow(link);
    })
  );
});