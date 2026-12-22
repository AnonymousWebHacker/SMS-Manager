const { Fragment: e, createBlock: t, createCommentVNode: n, createElementBlock: r, createElementVNode: i, createTextVNode: a, createVNode: ee, defineComponent: o, h: s, normalizeClass: c, onMounted: te, openBlock: l, reactive: u, ref: d, renderList: f, resolveComponent: p, toDisplayString: m, unref: ne, vModelCheckbox: h, vModelSelect: g, vModelText: _, withCtx: re, withDirectives: v, withModifiers: y } = window.__invoiceshelf_vue;
//#region \0plugin-vue:export-helper
var b = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, ie = ["aria-busy"], ae = {
	key: 0,
	class: "notice",
	role: "status"
}, oe = { key: 1 }, se = { class: "check" }, ce = { class: "columns" }, le = { class: "columns" }, ue = { class: "check" }, de = ["disabled"], fe = {
	class: "sms-tabs",
	"aria-label": "Secciones de SMS Manager"
}, pe = ["aria-pressed"], me = ["aria-pressed", "disabled"], he = { class: "bar" }, ge = { class: "columns" }, _e = ["value"], ve = ["disabled"], ye = { class: "bar" }, x = ["disabled"], S = ["disabled"], C = ["disabled"], w = { class: "template-grid" }, T = ["disabled", "onClick"], E = { key: 1 }, D = { class: "bar" }, O = ["disabled"], k = ["disabled"], A = { class: "scroll" }, j = { key: 0 }, M = {
	key: 1,
	class: "bar pagination"
}, N = ["disabled"], P = ["disabled"], F = "/api/v1/sms-manager/", I = /* @__PURE__ */ b({
	__name: "Dashboard",
	props: {
		client: {
			type: Object,
			required: !0
		},
		scope: {
			type: String,
			default: "auto"
		}
	},
	setup(o) {
		let s = d(""), b = d(!1), I = d(""), L = d(1), R = d(25), z = d(!1), B = d("settings"), V = d([]), H = d(""), U = d({}), W = d({ days: [] }), G = u({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), K = u({
			before: "",
			after: "",
			today: !1
		}), be = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, q = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, xe = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function J(e) {
			if (!b.value) {
				b.value = !0, I.value = "";
				try {
					await e();
				} catch (e) {
					I.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					b.value = !1;
				}
			}
		}
		async function Y(e) {
			let t = await o.client.get(F + "history?page=" + e + "&per_page=" + R.value);
			V.value = t.data.data, z.value = t.data.has_more, L.value = t.data.page;
		}
		async function X() {
			U.value = (await o.client.get(F + "gateway")).data;
		}
		function Z(e) {
			B.value = e, e === "history" && J(() => Y(1));
		}
		te(() => J(async () => {
			let e = o.scope === "company" ? { admin: !1 } : (await o.client.get(F + "access")).data;
			if (o.scope === "admin" && !e.admin) {
				I.value = "Acceso denegado.";
				return;
			}
			if (e.admin) await X(), s.value = "admin";
			else {
				W.value = (await o.client.get(F + "settings")).data;
				let e = W.value.days;
				K.before = e.filter((e) => e < 0).map(Math.abs).join(", "), K.after = e.filter((e) => e > 0).join(", "), K.today = e.includes(0), s.value = "owner";
			}
		}));
		function Q(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function Se() {
			J(async () => {
				let e = [
					...Q(K.before, -1),
					...K.today ? [0] : [],
					...Q(K.after, 1)
				];
				W.value = (await o.client.put(F + "settings", {
					...W.value,
					days: [...new Set(e)]
				})).data, I.value = "Configuración guardada.";
			});
		}
		function Ce() {
			J(async () => {
				try {
					U.value = (await o.client.post(F + "gateway", { ...G })).data;
				} finally {
					G.password = "";
				}
			});
		}
		async function we() {
			U.value = (await o.client.delete(F + "gateway")).data;
		}
		function $(e) {
			J(async () => {
				await o.client.post(F + "test", {
					phone: H.value,
					key: crypto.randomUUID(),
					...typeof e == "string" ? { template: e } : {}
				}), I.value = "Prueba procesada. Consulta su estado en el historial.";
			});
		}
		return (te, u) => {
			let d = p("BasePageHeader"), F = p("BasePage");
			return l(), t(F, null, {
				default: re(() => [ee(d, { title: o.scope === "company" || s.value === "owner" ? "Notificaciones por SMS" : "SMS Manager" }, null, 8, ["title"]), i("div", {
					class: "sms-shell",
					"aria-busy": b.value
				}, [
					I.value ? (l(), r("p", ae, m(I.value), 1)) : n("", !0),
					!s.value && b.value ? (l(), r("p", oe, "Cargando…")) : n("", !0),
					s.value === "owner" ? (l(), r("form", {
						key: 2,
						onSubmit: y(Se, ["prevent"])
					}, [i("section", null, [
						u[24] ||= i("h2", null, "Notificaciones por SMS", -1),
						i("label", se, [v(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": u[0] ||= (e) => W.value.enabled = e
						}, null, 512), [[h, W.value.enabled]]), u[21] ||= a("Activar SMS para esta empresa", -1)]),
						u[25] ||= i("p", null, "Todos los horarios corresponden a Perú (America/Lima).", -1),
						i("div", ce, [i("label", null, [u[22] ||= a("Hora de envío de facturas", -1), v(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": u[1] ||= (e) => W.value.invoice_time = e
						}, null, 512), [[_, W.value.invoice_time]])]), i("label", null, [u[23] ||= a("Hora de los recordatorios", -1), v(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": u[2] ||= (e) => W.value.reminder_time = e
						}, null, 512), [[_, W.value.reminder_time]])])])
					]), i("section", null, [
						u[29] ||= i("h2", null, "Recordatorios de vencimiento", -1),
						u[30] ||= i("p", null, " Separa los días con comas, por ejemplo 1, 3, 7. Deja el campo vacío para omitirlos. ", -1),
						i("div", le, [i("label", null, [u[26] ||= a("Días antes", -1), v(i("input", {
							"onUpdate:modelValue": u[3] ||= (e) => K.before = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[_, K.before]])]), i("label", null, [u[27] ||= a("Días después", -1), v(i("input", {
							"onUpdate:modelValue": u[4] ||= (e) => K.after = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[_, K.after]])])]),
						i("label", ue, [v(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": u[5] ||= (e) => K.today = e
						}, null, 512), [[h, K.today]]), u[28] ||= a("El día del vencimiento", -1)]),
						i("button", { disabled: b.value }, "Guardar cambios", 8, de)
					])], 32)) : n("", !0),
					s.value === "admin" ? (l(), r(e, { key: 3 }, [i("nav", fe, [i("button", {
						type: "button",
						class: c({ active: B.value === "settings" }),
						"aria-pressed": B.value === "settings",
						onClick: u[6] ||= (e) => Z("settings")
					}, "Ajustes", 10, pe), i("button", {
						type: "button",
						class: c({ active: B.value === "history" }),
						"aria-pressed": B.value === "history",
						disabled: b.value,
						onClick: u[7] ||= (e) => Z("history")
					}, "Historial de SMS", 10, me)]), B.value === "settings" ? (l(), r(e, { key: 0 }, [i("section", null, [i("div", he, [u[31] ||= i("h2", null, "SMS Gateway para Android", -1), i("strong", { class: c(["gateway-status", {
						ok: U.value.connected,
						warning: U.value.status === "stale" || U.value.status === "unknown"
					}]) }, m(U.value.connected ? "Actividad reciente" : U.value.linked ? U.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3)]), U.value.linked ? (l(), r(e, { key: 1 }, [i("div", ye, [i("button", {
						class: "secondary",
						disabled: b.value,
						onClick: u[12] ||= (e) => J(X)
					}, " Actualizar estado ", 8, x), i("button", {
						class: "secondary",
						disabled: b.value,
						onClick: u[13] ||= (e) => J(we)
					}, " Desvincular ", 8, S)]), i("form", {
						class: "bar",
						onSubmit: u[15] ||= y((e) => $(), ["prevent"])
					}, [i("label", null, [u[36] ||= a("Número destinatario de prueba", -1), v(i("input", {
						type: "tel",
						"onUpdate:modelValue": u[14] ||= (e) => H.value = e,
						required: "",
						placeholder: "+51…",
						pattern: "\\+[1-9][0-9]{7,14}"
					}, null, 512), [[_, H.value]])]), i("button", { disabled: b.value }, "Enviar SMS de prueba", 8, C)], 32)], 64)) : (l(), r("form", {
						key: 0,
						onSubmit: y(Ce, ["prevent"])
					}, [i("div", ge, [
						i("label", null, [u[32] ||= a("Usuario de SMSGate", -1), v(i("input", {
							"onUpdate:modelValue": u[8] ||= (e) => G.username = e,
							required: "",
							autocomplete: "off"
						}, null, 512), [[_, G.username]])]),
						i("label", null, [u[33] ||= a("Contraseña", -1), v(i("input", {
							type: "password",
							required: "",
							"onUpdate:modelValue": u[9] ||= (e) => G.password = e,
							autocomplete: "new-password"
						}, null, 512), [[_, G.password]])]),
						i("label", null, [u[34] ||= a("ID del dispositivo", -1), v(i("input", {
							required: "",
							maxlength: "21",
							"onUpdate:modelValue": u[10] ||= (e) => G.device = e
						}, null, 512), [[_, G.device]])]),
						i("label", null, [u[35] ||= a("SIM Claro", -1), v(i("select", { "onUpdate:modelValue": u[11] ||= (e) => G.sim = e }, [(l(), r(e, null, f(3, (e) => i("option", {
							key: e,
							value: e
						}, " SIM " + m(e), 9, _e)), 64))], 512), [[
							g,
							G.sim,
							void 0,
							{ number: !0 }
						]])])
					]), i("button", { disabled: b.value }, "Vincular celular", 8, ve)], 32))]), i("section", null, [u[37] ||= i("div", null, [i("h2", null, "Plantillas globales"), i("p", null, "Se usan para todas las empresas. Los envíos de prueba usan datos ficticios y el número destinatario indicado arriba.")], -1), i("div", w, [(l(!0), r(e, null, f(U.value.templates, (e, t) => (l(), r("div", {
						class: "template-card",
						key: t
					}, [
						i("h3", null, m(e.label), 1),
						i("p", null, m(e.text), 1),
						i("button", {
							class: "secondary",
							type: "button",
							disabled: b.value || !U.value.linked || !/^\+[1-9][0-9]{7,14}$/.test(H.value),
							onClick: (e) => $(t)
						}, "Enviar prueba", 8, T)
					]))), 128))])])], 64)) : (l(), r("section", E, [
						i("div", D, [
							u[40] ||= i("h2", null, "Historial de SMS", -1),
							i("label", null, [u[39] ||= a("Envíos por página ", -1), v(i("select", {
								"onUpdate:modelValue": u[16] ||= (e) => R.value = e,
								disabled: b.value,
								onChange: u[17] ||= (e) => J(() => Y(1))
							}, [...u[38] ||= [
								i("option", { value: 25 }, "25", -1),
								i("option", { value: 50 }, "50", -1),
								i("option", { value: 100 }, "100", -1)
							]], 40, O), [[
								g,
								R.value,
								void 0,
								{ number: !0 }
							]])]),
							i("button", {
								class: "secondary",
								disabled: b.value,
								onClick: u[18] ||= (e) => J(() => Y(L.value))
							}, " Actualizar ", 8, k)
						]),
						i("div", A, [i("table", null, [u[41] ||= i("thead", null, [i("tr", null, [
							i("th", null, "Empresa"),
							i("th", null, "Factura"),
							i("th", null, "Tipo"),
							i("th", null, "Fecha (Perú)"),
							i("th", null, "Estado")
						])], -1), i("tbody", null, [(l(!0), r(e, null, f(V.value, (e) => (l(), r("tr", { key: e.id }, [
							i("td", null, m(e.company_id ?? "—"), 1),
							i("td", null, m(e.invoice_id ?? "—"), 1),
							i("td", null, m(q[e.kind]), 1),
							i("td", null, m(ne(xe).format(e.scheduled_at * 1e3)), 1),
							i("td", null, [i("span", { class: c(["history-status", e.state]) }, m(be[e.state] ?? e.state), 3)])
						]))), 128))])])]),
						V.value.length ? n("", !0) : (l(), r("p", j, "Sin mensajes en esta página.")),
						L.value > 1 || z.value ? (l(), r("div", M, [
							i("button", {
								class: "secondary",
								disabled: b.value || L.value === 1,
								onClick: u[19] ||= (e) => J(() => Y(L.value - 1))
							}, " Anterior ", 8, N),
							i("span", null, "Página " + m(L.value), 1),
							i("button", {
								class: "secondary",
								disabled: b.value || !z.value,
								onClick: u[20] ||= (e) => J(() => Y(L.value + 1))
							}, " Siguiente ", 8, P)
						])) : n("", !0)
					]))], 64)) : n("", !0)
				], 8, ie)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-f89d4255"]]);
//#endregion
//#region resources/js/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	let r = (e) => o({ setup: () => () => s(I, {
		client: n.client,
		scope: e
	}) });
	n.registerPage({
		id: "dashboard",
		module: "sms-manager",
		path: "dashboard",
		component: r("company"),
		meta: { title: "SMS Manager" }
	}), n.registerPage({
		id: "admin-dashboard",
		module: "sms-manager",
		path: "manage",
		component: r("admin"),
		meta: {
			title: "SMS Manager",
			isSuperAdmin: !0,
			usesAdminBootstrap: !0
		}
	}), n.registerCompanySettingsPage({
		id: "sms-manager.company-settings",
		path: "sms-manager",
		title: "Notificaciones por SMS",
		icon: "ChatBubbleLeftRightIcon",
		component: r("company"),
		visible: () => !1,
		meta: {
			requiresAuth: !0,
			title: "Notificaciones por SMS"
		}
	}), n.registerAdminSettingsPage({
		id: "sms-manager.admin-settings",
		path: "sms-manager",
		title: "SMS Manager",
		icon: "ChatBubbleLeftRightIcon",
		component: r("admin"),
		visible: () => !1,
		meta: {
			requiresAuth: !0,
			isSuperAdmin: !0,
			usesAdminBootstrap: !0,
			title: "SMS Manager"
		}
	});
});
//#endregion
