import { defineComponent, h } from "vue";
import Dashboard from "./Dashboard.vue";
window.InvoiceShelf.booting((_app, _router, extensions) => {
  const component = (scope: "company" | "admin" | "auto") => defineComponent({
    setup: () => () => h(Dashboard, { client: extensions.client, scope }),
  });
  extensions.registerPage({
    id: "dashboard",
    module: "sms-manager",
    path: "dashboard",
    component: component("company"),
    meta: { title: "SMS Manager" },
  });
  extensions.registerPage({
    id: "admin-dashboard",
    module: "sms-manager",
    path: "manage",
    component: component("admin"),
    meta: { title: "SMS Manager", isSuperAdmin: true, usesAdminBootstrap: true },
  });
  extensions.registerCompanySettingsPage({
    id: "sms-manager.company-settings",
    path: "sms-manager",
    title: "Notificaciones por SMS",
    icon: "ChatBubbleLeftRightIcon",
    component: component("company"),
    // The host bootstrap supplies the role- and permission-filtered link.
    visible: () => false,
    meta: { requiresAuth: true, title: "Notificaciones por SMS" },
  });
  extensions.registerAdminSettingsPage({
    id: "sms-manager.admin-settings",
    path: "sms-manager",
    title: "SMS Manager",
    icon: "ChatBubbleLeftRightIcon",
    component: component("admin"),
    visible: () => false,
    meta: { requiresAuth: true, isSuperAdmin: true, usesAdminBootstrap: true, title: "SMS Manager" },
  });
});
