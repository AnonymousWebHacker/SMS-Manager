const { Fragment: e, createBlock: t, createCommentVNode: n, createElementBlock: r, createElementVNode: i, createTextVNode: a, createVNode: ee, defineComponent: o, h: s, normalizeClass: c, onMounted: l, openBlock: u, reactive: d, ref: f, renderList: p, resolveComponent: m, toDisplayString: h, unref: te, vModelCheckbox: g, vModelSelect: _, vModelText: v, withCtx: ne, withDirectives: y, withModifiers: b } = window.__invoiceshelf_vue;
//#region \0plugin-vue:export-helper
var x = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, S = ["aria-busy"], re = {
	key: 0,
	role: "status"
}, C = { key: 1 }, ie = { class: "check" }, ae = { class: "columns" }, oe = { class: "columns" }, se = { class: "check" }, ce = ["disabled"], le = {
	class: "sms-tabs",
	"aria-label": "Secciones de SMS Manager"
}, ue = ["aria-pressed"], de = ["aria-pressed", "disabled"], fe = { class: "bar" }, pe = { class: "columns" }, me = ["value"], he = ["disabled"], ge = { class: "bar" }, _e = ["disabled"], w = ["disabled"], T = ["disabled"], E = ["disabled", "onClick"], D = { key: 1 }, O = { class: "bar" }, k = ["disabled"], A = ["disabled"], j = { class: "scroll" }, M = { key: 0 }, N = {
	key: 1,
	class: "bar pagination"
}, P = ["disabled"], F = ["disabled"], I = "/api/v1/sms-manager/", L = /* @__PURE__ */ x({
	__name: "Dashboard",
	props: { client: {
		type: Object,
		required: !0
	} },
	setup(o) {
		let s = f(""), x = f(!1), L = f(""), R = f(1), z = f(25), B = f(!1), V = f("settings"), H = f([]), U = f(""), W = f({}), G = f({ days: [] }), K = d({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), q = d({
			before: "",
			after: "",
			today: !1
		}), ve = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, ye = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, be = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function J(e) {
			if (!x.value) {
				x.value = !0, L.value = "";
				try {
					await e();
				} catch (e) {
					L.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					x.value = !1;
				}
			}
		}
		async function Y(e) {
			let t = await o.client.get(I + "history?page=" + e + "&per_page=" + z.value);
			H.value = t.data.data, B.value = t.data.has_more, R.value = t.data.page;
		}
		async function X() {
			W.value = (await o.client.get(I + "gateway")).data;
		}
		function Z(e) {
			V.value = e, e === "history" && J(() => Y(1));
		}
		l(() => J(async () => {
			if ((await o.client.get(I + "access")).data.admin) await X(), s.value = "admin";
			else {
				G.value = (await o.client.get(I + "settings")).data;
				let e = G.value.days;
				q.before = e.filter((e) => e < 0).map(Math.abs).join(", "), q.after = e.filter((e) => e > 0).join(", "), q.today = e.includes(0), s.value = "owner";
			}
		}));
		function Q(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function xe() {
			J(async () => {
				let e = [
					...Q(q.before, -1),
					...q.today ? [0] : [],
					...Q(q.after, 1)
				];
				G.value = (await o.client.put(I + "settings", {
					...G.value,
					days: [...new Set(e)]
				})).data, L.value = "Configuración guardada.";
			});
		}
		function Se() {
			J(async () => {
				try {
					W.value = (await o.client.post(I + "gateway", { ...K })).data;
				} finally {
					K.password = "";
				}
			});
		}
		async function Ce() {
			W.value = (await o.client.delete(I + "gateway")).data;
		}
		function $(e) {
			J(async () => {
				await o.client.post(I + "test", {
					phone: U.value,
					key: crypto.randomUUID(),
					...typeof e == "string" ? { template: e } : {}
				}), L.value = "Prueba procesada. Consulta su estado en el historial.";
			});
		}
		return (o, l) => {
			let d = m("BasePageHeader"), f = m("BasePage");
			return u(), t(f, null, {
				default: ne(() => [ee(d, { title: "SMS Manager" }), i("div", {
					class: "sms-shell",
					"aria-busy": x.value
				}, [
					L.value ? (u(), r("p", re, h(L.value), 1)) : n("", !0),
					!s.value && x.value ? (u(), r("p", C, "Cargando…")) : n("", !0),
					s.value === "owner" ? (u(), r("form", {
						key: 2,
						onSubmit: b(xe, ["prevent"])
					}, [i("section", null, [
						l[24] ||= i("h2", null, "Notificaciones por SMS", -1),
						i("label", ie, [y(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": l[0] ||= (e) => G.value.enabled = e
						}, null, 512), [[g, G.value.enabled]]), l[21] ||= a("Activar SMS para esta empresa", -1)]),
						l[25] ||= i("p", null, "Todos los horarios corresponden a Perú (America/Lima).", -1),
						i("div", ae, [i("label", null, [l[22] ||= a("Hora de envío de facturas", -1), y(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": l[1] ||= (e) => G.value.invoice_time = e
						}, null, 512), [[v, G.value.invoice_time]])]), i("label", null, [l[23] ||= a("Hora de los recordatorios", -1), y(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": l[2] ||= (e) => G.value.reminder_time = e
						}, null, 512), [[v, G.value.reminder_time]])])])
					]), i("section", null, [
						l[29] ||= i("h2", null, "Recordatorios de vencimiento", -1),
						l[30] ||= i("p", null, " Separa los días con comas, por ejemplo 1, 3, 7. Deja el campo vacío para omitirlos. ", -1),
						i("div", oe, [i("label", null, [l[26] ||= a("Días antes", -1), y(i("input", {
							"onUpdate:modelValue": l[3] ||= (e) => q.before = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[v, q.before]])]), i("label", null, [l[27] ||= a("Días después", -1), y(i("input", {
							"onUpdate:modelValue": l[4] ||= (e) => q.after = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[v, q.after]])])]),
						i("label", se, [y(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": l[5] ||= (e) => q.today = e
						}, null, 512), [[g, q.today]]), l[28] ||= a("El día del vencimiento", -1)]),
						i("button", { disabled: x.value }, "Guardar cambios", 8, ce)
					])], 32)) : n("", !0),
					s.value === "admin" ? (u(), r(e, { key: 3 }, [i("nav", le, [i("button", {
						type: "button",
						class: c({ active: V.value === "settings" }),
						"aria-pressed": V.value === "settings",
						onClick: l[6] ||= (e) => Z("settings")
					}, "Ajustes", 10, ue), i("button", {
						type: "button",
						class: c({ active: V.value === "history" }),
						"aria-pressed": V.value === "history",
						disabled: x.value,
						onClick: l[7] ||= (e) => Z("history")
					}, "Historial de SMS", 10, de)]), V.value === "settings" ? (u(), r(e, { key: 0 }, [i("section", null, [i("div", fe, [l[31] ||= i("h2", null, "SMS Gateway para Android", -1), i("strong", { class: c({ ok: W.value.connected }) }, h(W.value.connected ? "Actividad reciente" : W.value.linked ? W.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3)]), W.value.linked ? (u(), r(e, { key: 1 }, [i("div", ge, [i("button", {
						class: "secondary",
						disabled: x.value,
						onClick: l[12] ||= (e) => J(X)
					}, " Actualizar estado ", 8, _e), i("button", {
						class: "secondary",
						disabled: x.value,
						onClick: l[13] ||= (e) => J(Ce)
					}, " Desvincular ", 8, w)]), i("form", {
						class: "bar",
						onSubmit: l[15] ||= b((e) => $(), ["prevent"])
					}, [i("label", null, [l[36] ||= a("Número destinatario de prueba", -1), y(i("input", {
						type: "tel",
						"onUpdate:modelValue": l[14] ||= (e) => U.value = e,
						required: "",
						placeholder: "+51…",
						pattern: "\\+[1-9][0-9]{7,14}"
					}, null, 512), [[v, U.value]])]), i("button", { disabled: x.value }, "Enviar SMS de prueba", 8, T)], 32)], 64)) : (u(), r("form", {
						key: 0,
						onSubmit: b(Se, ["prevent"])
					}, [i("div", pe, [
						i("label", null, [l[32] ||= a("Usuario de SMSGate", -1), y(i("input", {
							"onUpdate:modelValue": l[8] ||= (e) => K.username = e,
							required: "",
							autocomplete: "off"
						}, null, 512), [[v, K.username]])]),
						i("label", null, [l[33] ||= a("Contraseña", -1), y(i("input", {
							type: "password",
							required: "",
							"onUpdate:modelValue": l[9] ||= (e) => K.password = e,
							autocomplete: "new-password"
						}, null, 512), [[v, K.password]])]),
						i("label", null, [l[34] ||= a("ID del dispositivo", -1), y(i("input", {
							required: "",
							maxlength: "21",
							"onUpdate:modelValue": l[10] ||= (e) => K.device = e
						}, null, 512), [[v, K.device]])]),
						i("label", null, [l[35] ||= a("SIM Claro", -1), y(i("select", { "onUpdate:modelValue": l[11] ||= (e) => K.sim = e }, [(u(), r(e, null, p(3, (e) => i("option", {
							key: e,
							value: e
						}, " SIM " + h(e), 9, me)), 64))], 512), [[
							_,
							K.sim,
							void 0,
							{ number: !0 }
						]])])
					]), i("button", { disabled: x.value }, "Vincular celular", 8, he)], 32))]), i("section", null, [l[37] ||= i("div", null, [i("h2", null, "Plantillas globales"), i("p", null, "Se usan para todas las empresas. Los envíos de prueba usan datos ficticios y el número destinatario indicado arriba.")], -1), (u(!0), r(e, null, p(W.value.templates, (e, t) => (u(), r("div", {
						class: "template-card",
						key: t
					}, [
						i("h3", null, h(e.label), 1),
						i("p", null, h(e.text), 1),
						i("button", {
							class: "secondary",
							type: "button",
							disabled: x.value || !W.value.linked || !/^\+[1-9][0-9]{7,14}$/.test(U.value),
							onClick: (e) => $(t)
						}, "Enviar prueba", 8, E)
					]))), 128))])], 64)) : (u(), r("section", D, [
						i("div", O, [
							l[40] ||= i("h2", null, "Historial de SMS", -1),
							i("label", null, [l[39] ||= a("Envíos por página ", -1), y(i("select", {
								"onUpdate:modelValue": l[16] ||= (e) => z.value = e,
								disabled: x.value,
								onChange: l[17] ||= (e) => J(() => Y(1))
							}, [...l[38] ||= [
								i("option", { value: 25 }, "25", -1),
								i("option", { value: 50 }, "50", -1),
								i("option", { value: 100 }, "100", -1)
							]], 40, k), [[
								_,
								z.value,
								void 0,
								{ number: !0 }
							]])]),
							i("button", {
								class: "secondary",
								disabled: x.value,
								onClick: l[18] ||= (e) => J(() => Y(R.value))
							}, " Actualizar ", 8, A)
						]),
						i("div", j, [i("table", null, [l[41] ||= i("thead", null, [i("tr", null, [
							i("th", null, "Empresa"),
							i("th", null, "Factura"),
							i("th", null, "Tipo"),
							i("th", null, "Fecha (Perú)"),
							i("th", null, "Estado")
						])], -1), i("tbody", null, [(u(!0), r(e, null, p(H.value, (e) => (u(), r("tr", { key: e.id }, [
							i("td", null, h(e.company_id ?? "—"), 1),
							i("td", null, h(e.invoice_id ?? "—"), 1),
							i("td", null, h(ye[e.kind]), 1),
							i("td", null, h(te(be).format(e.scheduled_at * 1e3)), 1),
							i("td", null, h(ve[e.state]), 1)
						]))), 128))])])]),
						H.value.length ? n("", !0) : (u(), r("p", M, "Sin mensajes en esta página.")),
						R.value > 1 || B.value ? (u(), r("div", N, [
							i("button", {
								class: "secondary",
								disabled: x.value || R.value === 1,
								onClick: l[19] ||= (e) => J(() => Y(R.value - 1))
							}, " Anterior ", 8, P),
							i("span", null, "Página " + h(R.value), 1),
							i("button", {
								class: "secondary",
								disabled: x.value || !B.value,
								onClick: l[20] ||= (e) => J(() => Y(R.value + 1))
							}, " Siguiente ", 8, F)
						])) : n("", !0)
					]))], 64)) : n("", !0)
				], 8, S)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-c739c63f"]]);
//#endregion
//#region resources/js/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	n.registerPage({
		id: "dashboard",
		module: "sms-manager",
		path: "dashboard",
		component: o({ setup: () => () => s(L, { client: n.client }) }),
		meta: { title: "SMS Manager" }
	});
});
//#endregion
