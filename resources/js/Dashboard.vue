<script setup>
import { ref, onMounted, reactive } from "vue";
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
  phone = ref("");
const gateway = ref({}),
  form = ref({ days: [] }),
  link = reactive({ username: "", password: "", device: "", sim: 1 });
const days = reactive({ before: "", after: "", today: false });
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
  hasMore.value = response.data.has_more;
  page.value = response.data.page;
}
async function refresh() {
  gateway.value = (await client.get(url + "gateway")).data;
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
      await refresh();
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
      gateway.value = (await client.post(url + "gateway", { ...link })).data;
    } finally {
      link.password = "";
    }
  });
}
async function disconnect() {
  gateway.value = (await client.delete(url + "gateway")).data;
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
      <form v-if="view === 'owner'" @submit.prevent="save">
        <section>
          <h2>Notificaciones por SMS</h2>
          <label class="check"
            ><input type="checkbox" v-model="form.enabled" />Activar SMS para
            esta empresa</label
          >
          <p>Todos los horarios corresponden a Perú (America/Lima).</p>
          <div class="columns">
            <label
              >Hora de envío de facturas<input
                required
                type="time"
                v-model="form.invoice_time"
            /></label>
            <label
              >Hora de los recordatorios<input
                required
                type="time"
                v-model="form.reminder_time"
            /></label>
          </div>
        </section>
        <section>
          <h2>Recordatorios de vencimiento</h2>
          <p>
            Separa los días con comas, por ejemplo 1, 3, 7. Deja el campo vacío
            para omitirlos.
          </p>
          <div class="columns">
            <label
              >Días antes<input
                v-model="days.before"
                pattern="[1-9][0-9]*(, *[1-9][0-9]*)*"
            /></label>
            <label
              >Días después<input
                v-model="days.after"
                pattern="[1-9][0-9]*(, *[1-9][0-9]*)*"
            /></label>
          </div>
          <label class="check"
            ><input type="checkbox" v-model="days.today" />El día del
            vencimiento</label
          >
          <button :disabled="busy">Guardar cambios</button>
        </section>
      </form>
      <template v-if="view === 'admin'">
        <nav class="sms-tabs" aria-label="Secciones de SMS Manager">
          <button type="button" :class="{ active: tab === 'settings' }" :aria-pressed="tab === 'settings'" @click="openTab('settings')">Ajustes</button>
          <button type="button" :class="{ active: tab === 'history' }" :aria-pressed="tab === 'history'" :disabled="busy" @click="openTab('history')">Historial de SMS</button>
        </nav>
        <template v-if="tab === 'settings'">
        <section>
          <div class="bar">
            <h2>SMS Gateway para Android</h2>
            <strong class="gateway-status" :class="{ ok: gateway.connected, warning: gateway.status === 'stale' || gateway.status === 'unknown' }">{{
              gateway.connected ? "Actividad reciente" : !gateway.linked ? "Desvinculado" : gateway.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar"
            }}</strong>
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
            <div class="bar">
              <button class="secondary" :disabled="busy" @click="run(refresh)">
                Actualizar estado
              </button>
              <button
                class="secondary"
                :disabled="busy"
                @click="run(disconnect)"
              >
                Desvincular
              </button>
            </div>
            <form class="bar" @submit.prevent="test()">
              <label
                >Número destinatario de prueba<input
                  type="tel"
                  v-model="phone"
                  required
                  placeholder="+51…"
                  pattern="\+[1-9][0-9]{7,14}"
              /></label>
              <button :disabled="busy">Enviar SMS de prueba</button>
            </form>
          </template>
        </section>
        <section>
          <div>
            <h2>Plantillas globales</h2>
            <p>Se usan para todas las empresas. Los envíos de prueba usan datos ficticios y el número destinatario indicado arriba.</p>
          </div>
          <div class="template-grid">
          <div class="template-card" v-for="(template, key) in gateway.templates" :key="key">
            <h3>{{ template.label }}</h3>
            <p>{{ template.text }}</p>
            <button class="secondary" type="button" :disabled="busy || !gateway.linked || !/^\+[1-9][0-9]{7,14}$/.test(phone)" @click="test(key)">Enviar prueba</button>
          </div>
          </div>
        </section>
        </template>
        <section v-else>
          <div class="bar">
            <h2>Historial de SMS</h2>
            <label>Envíos por página
              <select v-model.number="pageSize" :disabled="busy" @change="run(() => load(1))">
                <option :value="25">25</option><option :value="50">50</option><option :value="100">100</option>
              </select>
            </label>
            <button
              class="secondary"
              :disabled="busy"
              @click="run(() => load(page))"
            >
              Actualizar
            </button>
          </div>
          <div class="scroll">
            <table>
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>Factura</th>
                  <th>Tipo</th>
                  <th>Fecha (Perú)</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in history" :key="row.id">
                  <td>{{ row.company_id ?? "—" }}</td>
                  <td>{{ row.invoice_id ?? "—" }}</td>
                  <td>{{ types[row.kind] }}</td>
                  <td>{{ date.format(row.scheduled_at * 1000) }}</td>
                  <td><span class="history-status" :class="row.state">{{ states[row.state] ?? row.state }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="!history.length">Sin mensajes en esta página.</p>
          <div class="bar pagination" v-if="page > 1 || hasMore">
            <button
              class="secondary"
              :disabled="busy || page === 1"
              @click="run(() => load(page - 1))"
            >
              Anterior
            </button>
            <span>Página {{ page }}</span>
            <button
              class="secondary"
              :disabled="busy || !hasMore"
              @click="run(() => load(page + 1))"
            >
              Siguiente
            </button>
          </div>
        </section>
      </template>
    </div>
  </BasePage>
</template>
<style scoped>
.sms-shell {
  max-width: 72rem;
  color: var(--color-body);
  font-size: 0.9rem;
}
section,
form {
  display: grid;
  min-width: 0;
  gap: 1.25rem;
}
section {
  margin-bottom: 1rem;
  background: var(--color-surface);
  border: 1px solid var(--color-line-default);
  border-radius: 1rem;
  padding: clamp(1rem, 3vw, 2rem);
}
h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-heading);
}
.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}
label {
  display: grid;
  gap: 0.45rem;
  min-width: 0;
}
input:not([type="checkbox"]),
select {
  width: 100%;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--color-control-border);
  border-radius: 0.5rem;
  background: var(--color-surface);
  color: var(--color-heading);
  color-scheme: inherit;
}
input::placeholder {
  color: var(--color-muted);
  opacity: 1;
}
input[type="checkbox"] {
  accent-color: var(--color-btn-primary);
  width: 1.1rem;
  height: 1.1rem;
}
input:focus-visible, select:focus-visible, button:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
.check,
.bar {
  display: flex;
  gap: 0.8rem;
  align-items: center;
  flex-wrap: wrap;
}
.bar {
  justify-content: space-between;
  align-items: end;
}
button {
  justify-self: start;
  background: var(--color-btn-primary);
  color: var(--color-on-primary, #fff);
  min-height: 2.75rem;
  border: 1px solid transparent;
  font-weight: 600;
  border-radius: 0.55rem;
  padding: 0.65rem 1rem;
  cursor: pointer;
}
.secondary {
  background: var(--color-surface-secondary);
  color: var(--color-heading);
  border-color: var(--color-control-border);
}
button:not(:disabled):not(.secondary):hover { background: var(--color-btn-primary-hover); }
button.secondary:not(:disabled):hover { background: var(--color-hover-strong); }
button:disabled {
  background: var(--color-surface-muted);
  color: var(--color-body);
  border-color: var(--color-line-strong);
  cursor: not-allowed;
  opacity: 1;
}
.sms-tabs {
  display: flex;
  gap: 0.5rem;
  border-bottom: 1px solid var(--color-line-default);
  margin-bottom: 1.25rem;
}
.sms-tabs button {
  background: transparent;
  color: var(--color-body);
  border-radius: 0;
  border-bottom: 2px solid transparent;
}
.sms-tabs button:not(:disabled):not(.secondary):hover {
  background: var(--color-hover);
  color: var(--color-heading);
}
.sms-tabs button.active {
  color: var(--color-heading);
  border-bottom-color: var(--color-btn-primary);
}
.template-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.template-card {
  display: grid;
  gap: .75rem;
  border: 1px solid var(--color-line-default);
  border-radius: .75rem;
  padding: 1rem;
}
.template-card h3 { font-weight: 600; color: var(--color-heading); }
.template-card p { overflow-wrap: anywhere; white-space: pre-wrap; line-height: 1.55; }
@media(max-width: 700px) { .template-grid { grid-template-columns: 1fr; } }
.scroll {
  overflow: auto;
  min-width: 0;
}
table {
  width: 100%;
  text-align: left;
  white-space: nowrap;
}
th,
td {
  padding: 0.8rem;
  border-bottom: 1px solid var(--color-line-default);
}
.notice {
  padding: .85rem 1rem;
  border: 1px solid var(--color-line-strong);
  background: var(--color-surface-secondary);
  color: var(--color-heading);
  border-radius: .55rem;
  margin-bottom: 1rem;
}
.gateway-status, .history-status {
  display: inline-block;
  padding: .25rem .65rem;
  border-radius: 99rem;
  background: var(--color-status-gray-bg);
  color: var(--color-status-gray);
  font-weight: 600;
}
.gateway-status.ok, .history-status.delivered {
  color: var(--color-status-green);
  background: var(--color-status-green-bg);
}
.gateway-status.warning, .history-status.pending {
  color: var(--color-status-yellow);
  background: var(--color-status-yellow-bg);
}
.history-status.sent {
  color: var(--color-status-blue);
  background: var(--color-status-blue-bg);
}
.history-status.failed {
  color: var(--color-status-red);
  background: var(--color-status-red-bg);
}
@media(max-width: 520px) {
  .sms-tabs { gap: .15rem; }
  .sms-tabs button { padding: .65rem .7rem; }
  .bar > label { flex: 1 1 100%; }
  .bar > button { flex: 0 1 auto; }
}

</style>
