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
let page, globalPage, companyPage, adminPage,
  admin = false,
  saved, savedRetention, savedTemplate, lastHistory, lastTest;
const templateFixture = () => ({ invoice: { label: "Factura creada", text: "Hola, {cliente}. {enlace}" }, overdue: { label: "Factura atrasada", text: "Factura vencida. {enlace}" } });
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
      return { data: { linked: true, connected: true, templates: templateFixture() } };
    if (path.endsWith("retention")) return { data: { max_messages: 500, max_days: null } };
    lastHistory = path;
    const params = new URL("https://example.test" + path).searchParams;
    return { data: { data: [{id: 1, company_id: 5, invoice_id: 7, kind: "invoice", state: "delivered", scheduled_at: 1797973000, recipient: "+12025550123", message: "Hola\nPagar factura: https://example.test/f/abc"}, {id: 2, kind: "test", state: "failed", scheduled_at: 1797970000, recipient: null, message: null, failure: "Invalid number"}], page: Number(params.get("page")), per_page: Number(params.get("per_page")), has_more: true } };
  },
  async post(path, data) { lastTest = data; return { data: [] }; },
  async put(path, data) {
    if (path.endsWith("retention")) { savedRetention = data; return { data }; }
    if (path.includes("templates/")) {
      savedTemplate = data;
      const templates = templateFixture();
      templates[path.split("/").at(-1)].text = data.text;
      return { data: { templates } };
    }
    saved = data;
    return { data };
  },
};
window.InvoiceShelf = {
  booting(fn) {
    fn(null, null, {
      client,
      registerPage(p) {
        if (p.id === "admin-dashboard") globalPage = p; else page = p;
      },
      registerCompanySettingsPage(p) { companyPage = p; },
      registerAdminSettingsPage(p) { adminPage = p; },
    });
  },
};
await import(
  "data:text/javascript;base64," +
    readFileSync("dist/init.js").toString("base64")
);
assert.equal(page.module, "sms-manager");
assert.equal(globalPage.path, "manage");
assert.equal(globalPage.meta.isSuperAdmin, true);
assert.equal(companyPage.path, "sms-manager");
assert.equal(companyPage.title, "Notificaciones por SMS");
assert.equal(adminPage.title, "SMS Manager");
assert.equal(adminPage.path, "sms-manager");
assert.equal(adminPage.meta.isSuperAdmin, true);
assert.equal(companyPage.visible(), false);
for (const [selected, isAdmin, expectedAdmin] of [[page, false, false], [page, true, false], [companyPage, true, false], [globalPage, true, true], [globalPage, false, false], [adminPage, true, true], [adminPage, false, false]]) {
  admin = isAdmin;
  const el = document.createElement("div");
  document.body.appendChild(el);
  const app = vue.createApp(selected.component);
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
  if ((selected === adminPage || selected === globalPage) && !admin) {
    assert.ok(el.textContent.includes("Acceso denegado."));
    assert.ok(!el.querySelector("form"));
    app.unmount();
    continue;
  }
  assert.equal(el.textContent.includes("Historial de SMS"), expectedAdmin);
  assert.equal(el.textContent.includes("Guardar cambios"), !expectedAdmin);
  if (!expectedAdmin) {
    el.querySelector("form").dispatchEvent(new window.Event("submit"));
    await vue.nextTick();
    assert.deepEqual(saved.days, [-1, 0, 2]);
    const switches = el.querySelectorAll('input[role="switch"]');
    assert.equal(switches.length, 2);
    for (const control of switches) {
      assert.equal(control.checked, true);
      control.checked = false;
      control.dispatchEvent(new window.Event("change"));
    }
    await vue.nextTick();
    await new Promise((resolve) => setTimeout(resolve, 5));
    el.querySelector("form").dispatchEvent(new window.Event("submit"));
    await vue.nextTick();
    assert.equal(saved.enabled, false);
    assert.deepEqual(saved.days, [-1, 2]);
  } else {
    assert.ok(el.textContent.includes("Plantillas globales"));
    assert.ok(!el.querySelector("table"));
    const phone = el.querySelector("input[type=tel]");
    phone.value = "+12025550123";
    phone.dispatchEvent(new window.Event("input"));
    await vue.nextTick();
    const templateCard = el.querySelector(".template-card");
    assert.equal(templateCard.querySelector("textarea"), null);
    templateCard.querySelector("button").click();
    await vue.nextTick();
    let templateInput = templateCard.querySelector("textarea");
    assert.ok(templateInput);
    templateInput.value = "Borrador {enlace}";
    templateInput.dispatchEvent(new window.Event("input"));
    await vue.nextTick();
    templateCard.querySelectorAll("button")[1].click();
    await vue.nextTick();
    assert.equal(templateCard.querySelector("textarea"), null);
    assert.ok(templateCard.textContent.includes("Hola, {cliente}. {enlace}"));
    templateCard.querySelector("button").click();
    await vue.nextTick();
    templateInput = templateCard.querySelector("textarea");
    const [saveTemplate, cancelTemplate] = templateCard.querySelectorAll("button");
    assert.equal(cancelTemplate.textContent.trim(), "Cancelar");
    templateInput.value = "Factura actualizada: {cliente}, pagar {enlace}";
    templateInput.dispatchEvent(new window.Event("input"));
    await vue.nextTick();
    assert.equal(saveTemplate.disabled, false);
    saveTemplate.click();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(savedTemplate.text, "Factura actualizada: {cliente}, pagar {enlace}");
    assert.equal(templateCard.querySelector("textarea"), null);
    assert.ok(templateCard.textContent.includes(savedTemplate.text));
    const testTemplate = templateCard.querySelectorAll("button")[1];
    assert.equal(testTemplate.disabled, false);
    testTemplate.click();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(lastTest.template, "invoice");
    assert.equal(lastTest.phone, "+12025550123");
    const retentionForm = el.querySelector(".retention-form");
    const [maxMessages, maxDays] = retentionForm.querySelectorAll("select");
    maxMessages.value = "1000";
    maxMessages.dispatchEvent(new window.Event("change"));
    maxDays.value = "30";
    maxDays.dispatchEvent(new window.Event("change"));
    await vue.nextTick();
    retentionForm.dispatchEvent(new window.Event("submit"));
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(savedRetention.max_messages, 1000);
    assert.equal(savedRetention.max_days, 30);
    el.querySelector(".sms-tabs button:nth-child(2)").click();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.ok(el.querySelector("table"));
    assert.equal(el.querySelector(".history-status.delivered").textContent.trim(), "Entregado");
    assert.ok(el.textContent.includes("Mostrando 1–2"));
    assert.equal(el.querySelector(".recipient-number").textContent.trim(), "+12025550123");
    assert.ok(el.textContent.includes("No registrado"));
    const toggles = el.querySelectorAll(".message-toggle");
    toggles[0].click();
    await vue.nextTick();
    assert.equal(el.querySelector(".message-text").textContent, "Hola\nPagar factura: https://example.test/f/abc");
    toggles[1].click();
    await vue.nextTick();
    assert.ok(el.textContent.includes("Contenido no registrado"));
    assert.ok(el.textContent.includes("Invalid number"));
    assert.ok(el.querySelector(".page-size .select-wrap"));
    assert.ok(!el.textContent.includes("Plantillas globales"));
    assert.match(lastHistory, /page=1&per_page=25/);
    const size = el.querySelector("select");
    size.value = "100";
    size.dispatchEvent(new window.Event("change"));
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.match(lastHistory, /page=1&per_page=100/);
    [...el.querySelectorAll("button")].find(b => b.textContent.trim() === "Siguiente").click();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.match(lastHistory, /page=2&per_page=100/);
  }
  app.unmount();
}
console.log("OK compiled SPA registration and role views");
