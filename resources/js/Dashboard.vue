<script setup>
import { computed, ref, onMounted, reactive } from "vue";
const { client, scope } = defineProps({ client: { type: Object, required: true }, scope: { type: String, default: "auto" } });
const url = "/api/v1/sms-manager/";
const view = ref(""),
  busy = ref(false),
  notice = ref(""),
  page = ref(1),
  pageSize = ref(25),
  hasMore = ref(false),
  tab = ref("settings"),
  history = ref([]),
  expandedId = ref(null),
  phone = ref("");
const gateway = ref({}),
  templateDrafts = reactive({}),
  editingTemplate = ref(""),
  retention = ref({ max_messages: 500, max_days: null }),
  form = ref({ days: [] }),
  link = reactive({ username: "", password: "", device: "", sim: 1 });
const days = reactive({ before: "", after: "", today: false });
const phoneValid = computed(() => /^\+[1-9][0-9]{7,14}$/.test(phone.value));
const historyStart = computed(() => history.value.length ? (page.value - 1) * pageSize.value + 1 : 0);
const historyEnd = computed(() => history.value.length ? historyStart.value + history.value.length - 1 : 0);
const states = {
  pending: "Pendiente",
  sent: "Enviado",
  delivered: "Entregado",
  failed: "Fallido",
};
const types = { test: "Prueba", invoice: "Factura", reminder: "Recordatorio" };
const date = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Lima",
});
async function run(action) {
  if (busy.value) return;
  busy.value = true;
  notice.value = "";
  try {
    await action();
  } catch (error) {
    notice.value =
      error.response?.status === 403
        ? "Acceso denegado."
        : "No se completó la operación. Revisa los datos y la conexión.";
  } finally {
    busy.value = false;
  }
}
async function load(n) {
  const response = await client.get(url + "history?page=" + n + "&per_page=" + pageSize.value);
  history.value = response.data.data;
  expandedId.value = null;
  hasMore.value = response.data.has_more;
  page.value = response.data.page;
}
function setGateway(data) {
  for (const [key, template] of Object.entries(data.templates ?? {})) {
    const previous = gateway.value.templates?.[key]?.text;
    if (!(key in templateDrafts) || templateDrafts[key] === previous) templateDrafts[key] = template.text;
  }
  gateway.value = data;
}
async function refresh() {
  setGateway((await client.get(url + "gateway")).data);
}
function editTemplate(key) {
  templateDrafts[key] = gateway.value.templates[key].text;
  editingTemplate.value = key;
}
function cancelTemplate(key) {
  templateDrafts[key] = gateway.value.templates[key].text;
  editingTemplate.value = "";
}
function templateDirty(key) {
  return templateDrafts[key] !== gateway.value.templates?.[key]?.text;
}
function templateValid(key) {
  const text = templateDrafts[key] ?? "";
  const remainder = text.replace(/\{(cliente|empresa|monto|vencimiento|enlace)\}/g, "");
  return text.trim().length > 0 && text.length <= 600 && text.includes("{enlace}") && !/[{}]/.test(remainder);
}
function saveTemplate(key) {
  run(async () => {
    const { data } = await client.put(url + "templates/" + key, { text: templateDrafts[key] });
    gateway.value = { ...gateway.value, templates: data.templates };
    templateDrafts[key] = data.templates[key].text;
    editingTemplate.value = "";
    notice.value = "Plantilla guardada.";
  });
}
async function loadRetention() {
  retention.value = (await client.get(url + "retention")).data;
}
function saveRetention() {
  run(async () => {
    retention.value = (await client.put(url + "retention", { ...retention.value })).data;
    notice.value = "Política de historial guardada.";
  });
}
function openTab(next) {
  tab.value = next;
  if (next === "history") run(() => load(1));
}
onMounted(() =>
  run(async () => {
    const access = scope === "company" ? { admin: false } : (await client.get(url + "access")).data;
    if (scope === "admin" && !access.admin) {
      notice.value = "Acceso denegado.";
      return;
    }
    if (access.admin) {
      await Promise.all([refresh(), loadRetention()]);
      view.value = "admin";
    } else {
      form.value = (await client.get(url + "settings")).data;
      const list = form.value.days;
      days.before = list
        .filter((n) => n < 0)
        .map(Math.abs)
        .join(", ");
      days.after = list.filter((n) => n > 0).join(", ");
      days.today = list.includes(0);
      view.value = "owner";
    }
  }),
);
function offsets(s, sign) {
  return s.trim() ? s.split(",").map((x) => Number(x) * sign) : [];
}
function save() {
  run(async () => {
    const list = [
      ...offsets(days.before, -1),
      ...(days.today ? [0] : []),
      ...offsets(days.after, 1),
    ];
    form.value = (
      await client.put(url + "settings", {
        ...form.value,
        days: [...new Set(list)],
      })
    ).data;
    notice.value = "Configuración guardada.";
  });
}
function connect() {
  run(async () => {
    try {
      setGateway((await client.post(url + "gateway", { ...link })).data);
    } finally {
      link.password = "";
    }
  });
}
async function disconnect() {
  setGateway((await client.delete(url + "gateway")).data);
}
function test(template) {
  run(async () => {
    await client.post(url + "test", {
      phone: phone.value,
      key: crypto.randomUUID(),
      ...(typeof template === "string" ? { template } : {}),
    });
    notice.value = "Prueba procesada. Consulta su estado en el historial.";
  });
}
</script>
<template>
  <BasePage>
    <BasePageHeader :title="scope === 'company' || view === 'owner' ? 'Notificaciones por SMS' : 'SMS Manager'" />
    <div class="sms-shell" :aria-busy="busy">
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <p v-if="!view && busy">Cargando…</p>
      <form v-if="view === 'owner'" class="company-settings" @submit.prevent="save">
        <section class="settings-card">
          <label class="switch-row">
            <span class="switch-copy">
              <span class="setting-label">Enviar notificaciones por SMS</span>
              <span class="hint">Activa el envío automático de facturas y recordatorios de esta empresa.</span>
            </span>
            <span class="switch-control">
              <input type="checkbox" role="switch" v-model="form.enabled" />
              <span class="switch-track" aria-hidden="true"></span>
              <span class="switch-state" aria-hidden="true">{{ form.enabled ? "Activo" : "Inactivo" }}</span>
            </span>
          </label>
          <div class="section-divider"></div>
          <div>
            <h2>Horarios de envío</h2>
            <p class="hint">Hora local de Perú.</p>
          </div>
          <div class="columns">
            <label>Facturas nuevas <span class="time-field"><input required type="time" title="Cambiar hora de facturas nuevas" v-model="form.invoice_time" /></span></label>
            <label>Recordatorios de pago <span class="time-field"><input required type="time" title="Cambiar hora de recordatorios" v-model="form.reminder_time" /></span></label>
          </div>
        </section>
        <section class="settings-card">
          <div>
            <h2>Recordatorios de vencimiento</h2>
            <p class="hint">Indica los días de anticipación o de atraso. Por ejemplo, 1, 3, 7. Si no deseas recordatorios de ese tipo, deja el campo vacío.</p>
          </div>
          <div class="columns">
            <label>Días antes del vencimiento
              <input v-model="days.before" placeholder="Ej. 1, 3, 7" inputmode="text" pattern="[1-9][0-9]*(, *[1-9][0-9]*)*" />
            </label>
            <label>Días después del vencimiento
              <input v-model="days.after" placeholder="Ej. 1, 3, 7" inputmode="text" pattern="[1-9][0-9]*(, *[1-9][0-9]*)*" />
            </label>
          </div>
          <div class="section-divider"></div>
          <label class="switch-row">
            <span class="switch-copy">
              <span class="setting-label">Enviar también el día del vencimiento</span>
              <span class="hint">El cliente recibe un recordatorio el mismo día, en el horario indicado arriba.</span>
            </span>
            <span class="switch-control">
              <input type="checkbox" role="switch" v-model="days.today" />
              <span class="switch-track" aria-hidden="true"></span>
              <span class="switch-state" aria-hidden="true">{{ days.today ? "Sí" : "No" }}</span>
            </span>
          </label>
        </section>
        <div class="save-bar">
          <button :disabled="busy">Guardar cambios</button>
        </div>
      </form>
      <template v-if="view === 'admin'">
        <nav class="sms-tabs" aria-label="Secciones de SMS Manager">
          <button type="button" :class="{ active: tab === 'settings' }" :aria-pressed="tab === 'settings'" @click="openTab('settings')">Ajustes</button>
          <button type="button" :class="{ active: tab === 'history' }" :aria-pressed="tab === 'history'" :disabled="busy" @click="openTab('history')">Historial de SMS</button>
        </nav>
        <template v-if="tab === 'settings'">
        <section>
          <div class="gateway-header">
            <div class="heading-group"><h2>Dispositivo de envío</h2><p class="hint">SMS Gateway para Android</p></div>
            <div class="gateway-actions">
              <strong class="gateway-status" :class="{ ok: gateway.connected, warning: gateway.status === 'stale' || gateway.status === 'unknown' }">{{
                gateway.connected ? "Actividad reciente" : !gateway.linked ? "Desvinculado" : gateway.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar"
              }}</strong>
              <template v-if="gateway.linked">
                <button class="secondary compact" :disabled="busy" @click="run(refresh)">Actualizar</button>
                <button class="text-danger compact" :disabled="busy" @click="run(disconnect)">Desvincular</button>
              </template>
            </div>
          </div>
          <form v-if="!gateway.linked" @submit.prevent="connect">
            <div class="columns">
              <label
                >Usuario de SMSGate<input
                  v-model="link.username"
                  required
                  autocomplete="off"
              /></label>
              <label
                >Contraseña<input
                  type="password"
                  required
                  v-model="link.password"
                  autocomplete="new-password"
              /></label>
              <label
                >ID del dispositivo<input
                  required
                  maxlength="21"
                  v-model="link.device"
              /></label>
              <label
                >SIM Claro<select v-model.number="link.sim">
                  <option v-for="n in 3" :key="n" :value="n">
                    SIM {{ n }}
                  </option>
                </select></label
              >
            </div>
            <button :disabled="busy">Vincular celular</button>
          </form>
          <template v-else>
            <form class="test-form" @submit.prevent="test()">
              <label
                >Destinatario de prueba<input
                  type="tel"
                  v-model="phone"
                  required
                  placeholder="+51…"
                  pattern="\+[1-9][0-9]{7,14}"
              /></label>
              <button :disabled="busy || !phoneValid">Enviar SMS de prueba</button>
            </form>
          </template>
        </section>
        <section>
          <div>
            <h2>Plantillas globales</h2>
            <p class="hint">Mensajes de todas las empresas. Pulsa Editar para modificar una plantilla o Enviar prueba para probarla con una factura ficticia.</p>
            <div class="variables" v-if="editingTemplate"><span>Variables:</span> <code>{cliente}</code><code>{empresa}</code><code>{monto}</code><code>{vencimiento}</code><code>{enlace}</code></div>
          </div>
          <div class="template-grid">
          <div class="template-card" v-for="(template, key) in gateway.templates" :key="key">
            <h3>{{ template.label }}</h3>
            <template v-if="editingTemplate === key">
              <textarea v-model="templateDrafts[key]" :aria-label="'Mensaje de ' + template.label" rows="3" maxlength="600" spellcheck="true"></textarea>
              <p v-if="!templateValid(key)" class="hint template-error">Usa solo las variables indicadas y conserva {enlace}.</p>
              <div class="template-actions">
                <button class="compact" type="button" :disabled="busy || !templateDirty(key) || !templateValid(key)" @click="saveTemplate(key)">Guardar</button>
                <button class="secondary compact" type="button" :disabled="busy" @click="cancelTemplate(key)">Cancelar</button>
              </div>
            </template>
            <template v-else>
              <p>{{ template.text }}</p>
              <div class="template-actions">
                <button class="secondary compact" type="button" :disabled="busy || !!editingTemplate" @click="editTemplate(key)">Editar</button>
                <button class="secondary compact" type="button" :disabled="busy || !gateway.linked || !phoneValid" @click="test(key)">Enviar prueba</button>
              </div>
            </template>
          </div>
          </div>
        </section>
        <section class="retention-card">
          <div>
            <h2>Limpieza del historial</h2>
            <p class="hint">La limpieza se realiza diariamente. Los envíos pendientes y los que aún pueden recibir confirmación se conservan.</p>
          </div>
          <form class="retention-form" @submit.prevent="saveRetention">
            <label>Conservar como máximo
              <span class="select-wrap"><select v-model.number="retention.max_messages">
                <option v-for="n in [100, 500, 1000, 5000]" :key="n" :value="n">{{ n }} mensajes</option>
              </select></span>
            </label>
            <label>Eliminar envíos anteriores a
              <span class="select-wrap"><select v-model="retention.max_days">
                <option :value="null">Sin límite por días</option>
                <option v-for="n in [7, 30, 90, 180]" :key="n" :value="n">{{ n }} días</option>
              </select></span>
            </label>
            <button :disabled="busy">Guardar limpieza</button>
          </form>
        </section>
        </template>
        <section v-else class="history-card">
          <div class="history-toolbar">
            <div>
              <h2>Últimos envíos</h2>
              <p class="hint">Estado de los mensajes enviados desde Saldar.</p>
            </div>
            <div class="history-actions">
              <label class="page-size">Por página
                <span class="select-wrap"><select v-model.number="pageSize" :disabled="busy" @change="run(() => load(1))">
                  <option :value="25">25 envíos</option><option :value="50">50 envíos</option><option :value="100">100 envíos</option>
                </select></span>
              </label>
              <button class="secondary compact" :disabled="busy" @click="run(() => load(page))">Actualizar</button>
            </div>
          </div>
          <div class="scroll">
            <table class="history-table">
              <thead>
                <tr>
                  <th scope="col">Destinatario</th>
                  <th scope="col">Empresa</th>
                  <th scope="col">Factura</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Fecha programada (Perú)</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Mensaje</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="row in history" :key="row.id">
                <tr>
                  <td data-label="Destinatario" class="recipient-cell"><span v-if="row.recipient" class="recipient-number">{{ row.recipient }}</span><span v-else class="hint">No registrado</span></td>
                  <td data-label="Empresa">{{ row.company_id ? '#' + row.company_id : "—" }}</td>
                  <td data-label="Factura">{{ row.invoice_id ? '#' + row.invoice_id : "—" }}</td>
                  <td data-label="Tipo">{{ types[row.kind] ?? row.kind }}</td>
                  <td data-label="Fecha (Perú)" class="history-date">{{ date.format(row.scheduled_at * 1000) }}</td>
                  <td data-label="Estado"><span class="history-status" :class="row.state">{{ states[row.state] ?? row.state }}</span></td>
                  <td data-label="Mensaje"><button type="button" class="secondary compact message-toggle" :aria-expanded="expandedId === row.id" @click="expandedId = expandedId === row.id ? null : row.id">{{ expandedId === row.id ? "Ocultar" : "Ver mensaje" }}</button></td>
                </tr>
                <tr v-if="expandedId === row.id" class="message-details">
                  <td colspan="7">
                    <div class="message-panel">
                      <strong>Contenido del SMS</strong>
                      <p v-if="row.message" class="message-text">{{ row.message }}</p>
                      <p v-else class="hint">Contenido no registrado. Los envíos anteriores no guardaban el texto.</p>
                      <template v-if="row.state === 'failed'">
                        <strong class="failure-label">Detalle del fallo</strong>
                        <p class="message-text">{{ row.failure || "Motivo no registrado." }}</p>
                      </template>
                    </div>
                  </td>
                </tr>
                </template>
              </tbody>
            </table>
            <div v-if="!history.length && !busy" class="empty-history">
              <strong>Sin mensajes</strong>
              <p class="hint">Los envíos de prueba y los avisos aparecerán aquí.</p>
            </div>
            <p v-if="busy && !history.length" class="empty-history">Cargando envíos…</p>
          </div>
          <div class="history-footer">
            <span class="hint">{{ history.length ? `Mostrando ${historyStart}–${historyEnd}` : "0 envíos" }}</span>
            <div class="pagination" v-if="page > 1 || hasMore">
              <button class="secondary compact" :disabled="busy || page === 1" @click="run(() => load(page - 1))">Anterior</button>
              <span>Pág. {{ page }}</span>
              <button class="secondary compact" :disabled="busy || !hasMore" @click="run(() => load(page + 1))">Siguiente</button>
            </div>
          </div>
        </section>
      </template>
    </div>
  </BasePage>
</template>
<style scoped>
.sms-shell { width: 100%; max-width: 70rem; color: var(--color-body); font-size: .875rem; line-height: 1.4; }
section, form { display: grid; min-width: 0; gap: .9rem; }
section { margin-bottom: .85rem; background: var(--color-surface); border: 1px solid var(--color-line-default); border-radius: .8rem; padding: clamp(.9rem, 2vw, 1.35rem); }
.company-settings { gap: .7rem; max-width: 52rem; }
.company-settings section { margin: 0; }
h2 { margin: 0; font-size: 1rem; font-weight: 650; color: var(--color-heading); }
h3 { margin: 0; font-size: .9rem; font-weight: 650; color: var(--color-heading); }
p { margin: 0; }
.hint { color: var(--color-muted); font-size: .8rem; line-height: 1.45; margin-top: .2rem; }
.columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .8rem; }
label { display: grid; gap: .35rem; min-width: 0; font-weight: 550; color: var(--color-heading); }
input:not([type="checkbox"]), select, textarea {
  width: 100%; min-width: 0; min-height: 2.4rem; padding: .5rem .65rem; border: 1px solid var(--color-control-border);
  border-radius: .48rem; background: var(--color-surface); color: var(--color-heading); color-scheme: inherit; font: inherit;
}
input::placeholder { color: var(--color-muted); opacity: 1; }
.select-wrap { display: block; position: relative; min-width: 0; color: var(--color-heading); }
.select-wrap select { appearance: none; -webkit-appearance: none; padding-right: 2rem; cursor: pointer; }
.select-wrap::after { content: ""; position: absolute; right: .72rem; top: 50%; width: .5rem; height: .5rem; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: translateY(-65%) rotate(45deg); pointer-events: none; }
.time-field { display: block; }
.time-field input { cursor: pointer; }
.time-field input::-webkit-calendar-picker-indicator { cursor: pointer; opacity: 1; }
input:focus-visible, select:focus-visible, textarea:focus-visible, button:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.section-divider { border-top: 1px solid var(--color-line-default); }
.switch-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; cursor: pointer; min-height: 3.25rem; }
.switch-copy { display: grid; gap: .15rem; min-width: 0; }
.setting-label { color: var(--color-heading); font-size: .92rem; font-weight: 650; }
.switch-copy .hint { font-weight: 400; }
.switch-control { position: relative; display: flex; flex-direction: column; gap: .15rem; align-items: center; flex: 0 0 3.6rem; }
.switch-control input { position: absolute; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.switch-track { width: 2.6rem; height: 1.5rem; border-radius: 99rem; border: 1px solid var(--color-control-border); background: var(--color-surface-muted); display: flex; align-items: center; padding: .15rem; transition: background-color .18s, border-color .18s; }
.switch-track::after { content: ""; width: 1rem; height: 1rem; border-radius: 50%; background: var(--color-muted); transition: transform .18s; }
.switch-control input:checked + .switch-track { background: var(--color-btn-primary); border-color: var(--color-btn-primary); }
.switch-control input:checked + .switch-track::after { transform: translateX(1.05rem); background: var(--color-on-primary, #fff); }
.switch-control input:focus-visible + .switch-track { outline: 2px solid var(--color-focus); outline-offset: 3px; }
.switch-state { font-size: .7rem; color: var(--color-muted); font-weight: 600; }
.save-bar { display: flex; justify-content: flex-end; }
.bar, .history-toolbar { display: flex; gap: .65rem; justify-content: space-between; align-items: center; flex-wrap: wrap; }
button {
  justify-self: start; background: var(--color-btn-primary); color: var(--color-on-primary, #fff); min-height: 2.4rem; border: 1px solid transparent;
  font: inherit; font-weight: 650; border-radius: .48rem; padding: .5rem .85rem; cursor: pointer; line-height: 1.2; white-space: nowrap;
}
button.compact { min-height: 2.1rem; font-size: .8rem; padding: .35rem .7rem; }
button.secondary { background: var(--color-surface-secondary); color: var(--color-heading); border-color: var(--color-control-border); }
button.text-danger { background: transparent; color: var(--color-status-red); border-color: var(--color-line-default); }
button:not(:disabled):not(.secondary):not(.text-danger):hover { background: var(--color-btn-primary-hover); }
button.secondary:not(:disabled):hover, button.text-danger:not(:disabled):hover { background: var(--color-hover-strong); }
button:disabled { background: var(--color-surface-muted); color: var(--color-body); border-color: var(--color-line-strong); cursor: not-allowed; opacity: 1; }
.gateway-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .65rem; }
.gateway-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: .5rem; }
.test-form { display: grid; grid-template-columns: minmax(0, auto) auto; align-items: center; justify-content: start; gap: .65rem; }
.test-form > label { display: grid; grid-template-columns: auto minmax(0, 17rem); align-items: center; gap: .65rem; }
.test-form > label input { max-width: 17rem; }
.sms-tabs { display: flex; gap: .25rem; margin: 0 0 1rem; border-bottom: 1px solid var(--color-line-default); }
.sms-tabs button { min-height: 2.5rem; background: transparent; color: var(--color-body); border-radius: .35rem .35rem 0 0; border: 0; border-bottom: 2px solid transparent; padding: .5rem .9rem; }
.sms-tabs button:not(:disabled):not(.secondary):hover { background: var(--color-hover); color: var(--color-heading); }
.sms-tabs button.active { color: var(--color-heading); border-bottom-color: var(--color-btn-primary); background: var(--color-surface-secondary); }
.template-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
.template-card { display: grid; grid-template-rows: auto 1fr auto; gap: .55rem; border: 1px solid var(--color-line-default); border-radius: .65rem; padding: .85rem; background: var(--color-surface-secondary); }
.template-card p { overflow-wrap: anywhere; white-space: pre-wrap; line-height: 1.5; color: var(--color-body); font-size: .83rem; }
.template-card textarea { min-height: 5.1rem; resize: vertical; line-height: 1.45; font-size: .83rem; font-weight: 400; }
.template-actions { display: flex; gap: .45rem; align-items: center; flex-wrap: wrap; }
.template-card .template-error { color: var(--color-status-red); }
.variables { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; margin-top: .55rem; color: var(--color-muted); font-size: .76rem; }
.variables code, .hint code { color: var(--color-heading); background: var(--color-surface-muted); border-radius: .3rem; padding: .12rem .3rem; font-size: .76rem; }
.history-card { gap: .65rem; padding: 0; overflow: hidden; }
.history-toolbar { padding: .9rem 1rem .4rem; }
.history-actions, .pagination { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: .55rem; }
.page-size { display: flex; align-items: center; gap: .45rem; font-size: .8rem; white-space: nowrap; }
.page-size select { width: auto; min-width: 6.7rem; min-height: 2.1rem; padding: .3rem 2rem .3rem .55rem; }
.retention-form { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; align-items: end; gap: .7rem; }
.history-footer { display: flex; justify-content: space-between; align-items: center; gap: .65rem; flex-wrap: wrap; padding: .65rem 1rem .85rem; }
.pagination span { font-size: .8rem; font-weight: 600; white-space: nowrap; }
.scroll { overflow: auto; min-width: 0; }
.history-table { width: 100%; border-collapse: collapse; text-align: left; white-space: nowrap; font-size: .85rem; }
.history-table th { background: var(--color-surface-secondary); color: var(--color-heading); font-weight: 650; font-size: .78rem; }
.history-table td { color: var(--color-body); font-variant-numeric: tabular-nums; }
.history-table th, .history-table td { padding: .55rem .8rem; border-top: 1px solid var(--color-line-default); }
.history-table tbody tr:hover { background: var(--color-hover); }
.history-date { white-space: normal; }
.message-panel { display: grid; gap: .45rem; white-space: normal; padding: .75rem; border-radius: .5rem; background: var(--color-surface-secondary); color: var(--color-heading); }
.message-text { white-space: pre-wrap; overflow-wrap: anywhere; color: var(--color-body); margin: 0; }
.failure-label { color: var(--color-status-red); }
.message-toggle { min-height: 2rem; }
.recipient-number { color: var(--color-heading); font-weight: 550; font-variant-numeric: tabular-nums; }
.empty-history { padding: 1.8rem 1rem; text-align: center; border-top: 1px solid var(--color-line-default); }
.empty-history strong { color: var(--color-heading); }
.notice { padding: .65rem .85rem; border: 1px solid var(--color-line-strong); background: var(--color-surface-secondary); color: var(--color-heading); border-radius: .5rem; margin-bottom: .8rem; }
.gateway-status, .history-status { display: inline-flex; align-items: center; gap: .35rem; padding: .2rem .55rem; border-radius: 99rem; background: var(--color-status-gray-bg); color: var(--color-status-gray); font-size: .75rem; font-weight: 650; white-space: nowrap; }
.gateway-status::before, .history-status::before { content: ""; width: .4rem; height: .4rem; flex: 0 0 .4rem; border-radius: 50%; background: currentColor; }
.gateway-status.ok, .history-status.delivered { color: var(--color-status-green); background: var(--color-status-green-bg); }
.gateway-status.warning, .history-status.pending { color: var(--color-status-yellow); background: var(--color-status-yellow-bg); }
.history-status.sent { color: var(--color-status-blue); background: var(--color-status-blue-bg); }
.history-status.failed { color: var(--color-status-red); background: var(--color-status-red-bg); }
@media(max-width: 700px) {
  .template-grid, .columns, .retention-form { grid-template-columns: 1fr; }
  .retention-form button { justify-self: stretch; }
  .gateway-actions { justify-content: flex-start; }
  .test-form { grid-template-columns: minmax(0, 1fr) auto; justify-content: stretch; }
  .test-form > label { grid-template-columns: 1fr; gap: .35rem; }
  .test-form > label input { max-width: none; }
  .test-form { align-items: end; }
  .test-form button { justify-self: stretch; }
  .history-toolbar { align-items: flex-start; }
  .history-actions { justify-content: flex-start; }
  .history-table { white-space: normal; display: block; }
  .history-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .history-table tbody { display: grid; }
  .history-table tr { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .55rem; border-top: 1px solid var(--color-line-default); padding: .7rem 1rem; }
  .history-table td { display: grid; gap: .15rem; padding: 0; border: 0; }
  .history-table td::before { content: attr(data-label); font-size: .72rem; color: var(--color-muted); }
  .history-status { justify-self: start; }
  .history-table .recipient-cell, .history-table .message-details td { grid-column: 1 / -1; }
  .history-table .message-details td::before { display: none; }
  .history-footer { align-items: flex-start; }
  .history-status, .gateway-status { white-space: normal; }
}
@media(max-width: 520px) { .test-form { grid-template-columns: 1fr; } button, button.compact, input:not([type="checkbox"]), select { min-height: 2.75rem; } .sms-tabs { gap: .15rem; } .sms-tabs button { padding: .5rem .65rem; } .save-bar button { width: 100%; } }
@media(prefers-reduced-motion: reduce) { .switch-track, .switch-track::after { transition: none; } }
</style>
