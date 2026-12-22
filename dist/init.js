const { Fragment: e, createBlock: t, createCommentVNode: n, createElementBlock: r, createElementVNode: i, createTextVNode: a, createVNode: o, defineComponent: s, h: c, normalizeClass: ee, onMounted: l, openBlock: u, reactive: d, ref: f, renderList: p, resolveComponent: m, toDisplayString: h, unref: g, vModelCheckbox: _, vModelSelect: v, vModelText: y, withCtx: b, withDirectives: x, withModifiers: S } = window.__invoiceshelf_vue;
//#region \0plugin-vue:export-helper
var C = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, te = ["aria-busy"], w = {
	key: 0,
	role: "status"
}, T = { key: 1 }, E = { class: "check" }, ne = { class: "columns" }, D = { class: "columns" }, re = { class: "check" }, ie = ["disabled"], ae = { class: "bar" }, oe = { class: "columns" }, O = ["value"], k = ["disabled"], A = { class: "bar" }, j = ["disabled"], M = ["disabled"], N = ["disabled"], P = { class: "bar" }, F = ["disabled"], I = { class: "scroll" }, L = { key: 0 }, R = {
	key: 1,
	class: "bar"
}, z = ["disabled"], B = ["disabled"], V = "/api/v1/sms-manager/", H = /* @__PURE__ */ C({
	__name: "Dashboard",
	props: { client: {
		type: Object,
		required: !0
	} },
	setup(s) {
		let c = f(""), C = f(!1), H = f(""), U = f(1), W = f([]), G = f(""), K = f({}), q = f({ days: [] }), J = d({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), Y = d({
			before: "",
			after: "",
			today: !1
		}), se = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, ce = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, le = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function X(e) {
			if (!C.value) {
				C.value = !0, H.value = "";
				try {
					await e();
				} catch (e) {
					H.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					C.value = !1;
				}
			}
		}
		async function Z(e) {
			W.value = (await s.client.get(V + "history?page=" + e)).data, U.value = e;
		}
		async function Q() {
			K.value = (await s.client.get(V + "gateway")).data, await Z(1);
		}
		l(() => X(async () => {
			if ((await s.client.get(V + "access")).data.admin) await Q(), c.value = "admin";
			else {
				q.value = (await s.client.get(V + "settings")).data;
				let e = q.value.days;
				Y.before = e.filter((e) => e < 0).map(Math.abs).join(", "), Y.after = e.filter((e) => e > 0).join(", "), Y.today = e.includes(0), c.value = "owner";
			}
		}));
		function $(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function ue() {
			X(async () => {
				let e = [
					...$(Y.before, -1),
					...Y.today ? [0] : [],
					...$(Y.after, 1)
				];
				q.value = (await s.client.put(V + "settings", {
					...q.value,
					days: [...new Set(e)]
				})).data, H.value = "Configuración guardada.";
			});
		}
		function de() {
			X(async () => {
				try {
					K.value = (await s.client.post(V + "gateway", { ...J })).data;
				} finally {
					J.password = "";
				}
			});
		}
		async function fe() {
			K.value = (await s.client.delete(V + "gateway")).data;
		}
		function pe() {
			X(async () => {
				W.value = (await s.client.post(V + "test", {
					phone: G.value,
					key: crypto.randomUUID()
				})).data, U.value = 1, G.value = "";
			});
		}
		return (s, l) => {
			let d = m("BasePageHeader"), f = m("BasePage");
			return u(), t(f, null, {
				default: b(() => [o(d, { title: "SMS Manager" }), i("div", {
					class: "sms-shell",
					"aria-busy": C.value
				}, [
					H.value ? (u(), r("p", w, h(H.value), 1)) : n("", !0),
					!c.value && C.value ? (u(), r("p", T, "Cargando…")) : n("", !0),
					c.value === "owner" ? (u(), r("form", {
						key: 2,
						onSubmit: S(ue, ["prevent"])
					}, [i("section", null, [
						l[19] ||= i("h2", null, "Notificaciones por SMS", -1),
						i("label", E, [x(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": l[0] ||= (e) => q.value.enabled = e
						}, null, 512), [[_, q.value.enabled]]), l[16] ||= a("Activar SMS para esta empresa", -1)]),
						l[20] ||= i("p", null, "Todos los horarios corresponden a Perú (America/Lima).", -1),
						i("div", ne, [i("label", null, [l[17] ||= a("Hora de envío de facturas", -1), x(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": l[1] ||= (e) => q.value.invoice_time = e
						}, null, 512), [[y, q.value.invoice_time]])]), i("label", null, [l[18] ||= a("Hora de los recordatorios", -1), x(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": l[2] ||= (e) => q.value.reminder_time = e
						}, null, 512), [[y, q.value.reminder_time]])])])
					]), i("section", null, [
						l[24] ||= i("h2", null, "Recordatorios de vencimiento", -1),
						l[25] ||= i("p", null, " Separa los días con comas, por ejemplo 1, 3, 7. Deja el campo vacío para omitirlos. ", -1),
						i("div", D, [i("label", null, [l[21] ||= a("Días antes", -1), x(i("input", {
							"onUpdate:modelValue": l[3] ||= (e) => Y.before = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[y, Y.before]])]), i("label", null, [l[22] ||= a("Días después", -1), x(i("input", {
							"onUpdate:modelValue": l[4] ||= (e) => Y.after = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[y, Y.after]])])]),
						i("label", re, [x(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": l[5] ||= (e) => Y.today = e
						}, null, 512), [[_, Y.today]]), l[23] ||= a("El día del vencimiento", -1)]),
						i("button", { disabled: C.value }, "Guardar cambios", 8, ie)
					])], 32)) : n("", !0),
					c.value === "admin" ? (u(), r(e, { key: 3 }, [i("section", null, [i("div", ae, [l[26] ||= i("h2", null, "SMS Gateway para Android", -1), i("strong", { class: ee({ ok: K.value.connected }) }, h(K.value.connected ? "Actividad reciente" : K.value.linked ? K.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3)]), K.value.linked ? (u(), r(e, { key: 1 }, [i("div", A, [i("button", {
						class: "secondary",
						disabled: C.value,
						onClick: l[10] ||= (e) => X(Q)
					}, " Actualizar estado ", 8, j), i("button", {
						class: "secondary",
						disabled: C.value,
						onClick: l[11] ||= (e) => X(fe)
					}, " Desvincular ", 8, M)]), i("form", {
						class: "bar",
						onSubmit: S(pe, ["prevent"])
					}, [i("label", null, [l[31] ||= a("Número destinatario de prueba", -1), x(i("input", {
						type: "tel",
						"onUpdate:modelValue": l[12] ||= (e) => G.value = e,
						required: "",
						placeholder: "+51…",
						pattern: "\\+[1-9][0-9]{7,14}"
					}, null, 512), [[y, G.value]])]), i("button", { disabled: C.value }, "Enviar SMS de prueba", 8, N)], 32)], 64)) : (u(), r("form", {
						key: 0,
						onSubmit: S(de, ["prevent"])
					}, [i("div", oe, [
						i("label", null, [l[27] ||= a("Usuario de SMSGate", -1), x(i("input", {
							"onUpdate:modelValue": l[6] ||= (e) => J.username = e,
							required: "",
							autocomplete: "off"
						}, null, 512), [[y, J.username]])]),
						i("label", null, [l[28] ||= a("Contraseña", -1), x(i("input", {
							type: "password",
							required: "",
							"onUpdate:modelValue": l[7] ||= (e) => J.password = e,
							autocomplete: "new-password"
						}, null, 512), [[y, J.password]])]),
						i("label", null, [l[29] ||= a("ID del dispositivo", -1), x(i("input", {
							required: "",
							maxlength: "21",
							"onUpdate:modelValue": l[8] ||= (e) => J.device = e
						}, null, 512), [[y, J.device]])]),
						i("label", null, [l[30] ||= a("SIM Claro", -1), x(i("select", { "onUpdate:modelValue": l[9] ||= (e) => J.sim = e }, [(u(), r(e, null, p(3, (e) => i("option", {
							key: e,
							value: e
						}, " SIM " + h(e), 9, O)), 64))], 512), [[
							v,
							J.sim,
							void 0,
							{ number: !0 }
						]])])
					]), i("button", { disabled: C.value }, "Vincular celular", 8, k)], 32))]), i("section", null, [
						i("div", P, [l[32] ||= i("h2", null, "Historial de SMS", -1), i("button", {
							class: "secondary",
							disabled: C.value,
							onClick: l[13] ||= (e) => X(() => Z(U.value))
						}, " Actualizar ", 8, F)]),
						i("div", I, [i("table", null, [l[33] ||= i("thead", null, [i("tr", null, [
							i("th", null, "Empresa"),
							i("th", null, "Factura"),
							i("th", null, "Tipo"),
							i("th", null, "Fecha (Perú)"),
							i("th", null, "Estado")
						])], -1), i("tbody", null, [(u(!0), r(e, null, p(W.value, (e) => (u(), r("tr", { key: e.id }, [
							i("td", null, h(e.company_id ?? "—"), 1),
							i("td", null, h(e.invoice_id ?? "—"), 1),
							i("td", null, h(ce[e.kind]), 1),
							i("td", null, h(g(le).format(e.scheduled_at * 1e3)), 1),
							i("td", null, h(se[e.state]), 1)
						]))), 128))])])]),
						W.value.length ? n("", !0) : (u(), r("p", L, "Sin mensajes en esta página.")),
						U.value > 1 || W.value.length === 25 ? (u(), r("div", R, [i("button", {
							class: "secondary",
							disabled: C.value || U.value === 1,
							onClick: l[14] ||= (e) => X(() => Z(U.value - 1))
						}, " Anterior ", 8, z), i("button", {
							class: "secondary",
							disabled: C.value || W.value.length < 25,
							onClick: l[15] ||= (e) => X(() => Z(U.value + 1))
						}, " Siguiente ", 8, B)])) : n("", !0)
					])], 64)) : n("", !0)
				], 8, te)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-af17d245"]]);
//#endregion
//#region resources/js/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	n.registerPage({
		id: "dashboard",
		module: "sms-manager",
		path: "dashboard",
		component: s({ setup: () => () => c(H, { client: n.client }) }),
		meta: { title: "SMS Manager" }
	});
});
//#endregion
