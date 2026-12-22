import { Window } from "happy-dom";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const window = new Window();
for (const k of [
  "window",
  "document",
  "Element",
  "SVGElement",
  "HTMLElement",
  "Node",
])
  globalThis[k] = window[k];
const vue = await import("vue");
window.__invoiceshelf_vue = vue;
let page,
  admin = false,
  saved;
const client = {
  async get(path) {
    if (path.endsWith("access")) return { data: { admin } };
    if (path.endsWith("settings"))
      return {
        data: {
          enabled: true,
          days: [-1, 0, 2],
          invoice_time: "09:00",
          reminder_time: "12:30",
        },
      };
    if (path.endsWith("gateway"))
      return { data: { linked: false, connected: false } };
    return { data: [] };
  },
  async put(path, data) {
    saved = data;
    return { data };
  },
};
window.InvoiceShelf = {
  booting(fn) {
    fn(null, null, {
      client,
      registerPage(p) {
        page = p;
      },
    });
  },
};
await import(
  "data:text/javascript;base64," +
    readFileSync("dist/init.js").toString("base64")
);
assert.equal(page.module, "sms-manager");
for (admin of [false, true]) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const app = vue.createApp(page.component);
  app.component("BasePage", {
    render() {
      return this.$slots.default();
    },
  });
  app.component("BasePageHeader", {
    render() {
      return null;
    },
  });
  app.mount(el);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(el.textContent.includes("Historial de SMS"), admin);
  assert.equal(el.textContent.includes("Guardar cambios"), !admin);
  if (!admin) {
    el.querySelector("form").dispatchEvent(new window.Event("submit"));
    await vue.nextTick();
    assert.deepEqual(saved.days, [-1, 0, 2]);
  } else assert.ok(el.querySelector("input[type=password]"));
  app.unmount();
}
console.log("OK compiled SPA registration and role views");
