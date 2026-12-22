import { defineComponent, h } from "vue";
import Dashboard from "./Dashboard.vue";
window.InvoiceShelf.booting((_app, _router, extensions) => {
  extensions.registerPage({
    id: "dashboard",
    module: "sms-manager",
    path: "dashboard",
    component: defineComponent({
      setup: () => () => h(Dashboard, { client: extensions.client }),
    }),
    meta: { title: "SMS Manager" },
  });
});
