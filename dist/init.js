const { Fragment: e, createBlock: t, createCommentVNode: n, createElementBlock: r, createElementVNode: i, createTextVNode: a, createVNode: ee, defineComponent: o, h: s, normalizeClass: c, onMounted: l, openBlock: u, reactive: d, ref: f, renderList: p, resolveComponent: m, toDisplayString: h, unref: te, vModelCheckbox: g, vModelSelect: _, vModelText: v, withCtx: ne, withDirectives: y, withModifiers: b } = window.__invoiceshelf_vue;
//#region \0plugin-vue:export-helper
var x = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, re = ["aria-busy"], ie = {
	key: 0,
	class: "notice",
	role: "status"
}, ae = { key: 1 }, oe = { class: "check" }, se = { class: "columns" }, ce = { class: "columns" }, le = { class: "check" }, ue = ["disabled"], de = {
	class: "sms-tabs",
	"aria-label": "Secciones de SMS Manager"
}, fe = ["aria-pressed"], pe = ["aria-pressed", "disabled"], me = { class: "bar" }, he = { class: "columns" }, ge = ["value"], _e = ["disabled"], ve = { class: "bar" }, ye = ["disabled"], S = ["disabled"], C = ["disabled"], w = { class: "template-grid" }, T = ["disabled", "onClick"], E = { key: 1 }, D = { class: "bar" }, O = ["disabled"], k = ["disabled"], A = { class: "scroll" }, j = { key: 0 }, M = {
	key: 1,
	class: "bar pagination"
}, N = ["disabled"], P = ["disabled"], F = "/api/v1/sms-manager/", I = /* @__PURE__ */ x({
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
		let s = f(""), x = f(!1), I = f(""), L = f(1), R = f(25), z = f(!1), B = f("settings"), V = f([]), H = f(""), U = f({}), W = f({ days: [] }), G = d({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), K = d({
			before: "",
			after: "",
			today: !1
		}), be = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, xe = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, Se = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function q(e) {
			if (!x.value) {
				x.value = !0, I.value = "";
				try {
					await e();
				} catch (e) {
					I.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					x.value = !1;
				}
			}
		}
		async function J(e) {
			let t = await o.client.get(F + "history?page=" + e + "&per_page=" + R.value);
			V.value = t.data.data, z.value = t.data.has_more, L.value = t.data.page;
		}
		async function Y() {
			U.value = (await o.client.get(F + "gateway")).data;
		}
		function X(e) {
			B.value = e, e === "history" && q(() => J(1));
		}
		l(() => q(async () => {
			let e = o.scope === "company" ? { admin: !1 } : (await o.client.get(F + "access")).data;
			if (o.scope === "admin" && !e.admin) {
				I.value = "Acceso denegado.";
				return;
			}
			if (e.admin) await Y(), s.value = "admin";
			else {
				W.value = (await o.client.get(F + "settings")).data;
				let e = W.value.days;
				K.before = e.filter((e) => e < 0).map(Math.abs).join(", "), K.after = e.filter((e) => e > 0).join(", "), K.today = e.includes(0), s.value = "owner";
			}
		}));
		function Z(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function Ce() {
			q(async () => {
				let e = [
					...Z(K.before, -1),
					...K.today ? [0] : [],
					...Z(K.after, 1)
				];
				W.value = (await o.client.put(F + "settings", {
					...W.value,
					days: [...new Set(e)]
				})).data, I.value = "Configuración guardada.";
			});
		}
		function Q() {
			q(async () => {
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
			q(async () => {
				await o.client.post(F + "test", {
					phone: H.value,
					key: crypto.randomUUID(),
					...typeof e == "string" ? { template: e } : {}
				}), I.value = "Prueba procesada. Consulta su estado en el historial.";
			});
		}
		return (o, l) => {
			let d = m("BasePageHeader"), f = m("BasePage");
			return u(), t(f, null, {
				default: ne(() => [ee(d, { title: "SMS Manager" }), i("div", {
					class: "sms-shell",
					"aria-busy": x.value
				}, [
					I.value ? (u(), r("p", ie, h(I.value), 1)) : n("", !0),
					!s.value && x.value ? (u(), r("p", ae, "Cargando…")) : n("", !0),
					s.value === "owner" ? (u(), r("form", {
						key: 2,
						onSubmit: b(Ce, ["prevent"])
					}, [i("section", null, [
						l[24] ||= i("h2", null, "Notificaciones por SMS", -1),
						i("label", oe, [y(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": l[0] ||= (e) => W.value.enabled = e
						}, null, 512), [[g, W.value.enabled]]), l[21] ||= a("Activar SMS para esta empresa", -1)]),
						l[25] ||= i("p", null, "Todos los horarios corresponden a Perú (America/Lima).", -1),
						i("div", se, [i("label", null, [l[22] ||= a("Hora de envío de facturas", -1), y(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": l[1] ||= (e) => W.value.invoice_time = e
						}, null, 512), [[v, W.value.invoice_time]])]), i("label", null, [l[23] ||= a("Hora de los recordatorios", -1), y(i("input", {
							required: "",
							type: "time",
							"onUpdate:modelValue": l[2] ||= (e) => W.value.reminder_time = e
						}, null, 512), [[v, W.value.reminder_time]])])])
					]), i("section", null, [
						l[29] ||= i("h2", null, "Recordatorios de vencimiento", -1),
						l[30] ||= i("p", null, " Separa los días con comas, por ejemplo 1, 3, 7. Deja el campo vacío para omitirlos. ", -1),
						i("div", ce, [i("label", null, [l[26] ||= a("Días antes", -1), y(i("input", {
							"onUpdate:modelValue": l[3] ||= (e) => K.before = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[v, K.before]])]), i("label", null, [l[27] ||= a("Días después", -1), y(i("input", {
							"onUpdate:modelValue": l[4] ||= (e) => K.after = e,
							pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
						}, null, 512), [[v, K.after]])])]),
						i("label", le, [y(i("input", {
							type: "checkbox",
							"onUpdate:modelValue": l[5] ||= (e) => K.today = e
						}, null, 512), [[g, K.today]]), l[28] ||= a("El día del vencimiento", -1)]),
						i("button", { disabled: x.value }, "Guardar cambios", 8, ue)
					])], 32)) : n("", !0),
					s.value === "admin" ? (u(), r(e, { key: 3 }, [i("nav", de, [i("button", {
						type: "button",
						class: c({ active: B.value === "settings" }),
						"aria-pressed": B.value === "settings",
						onClick: l[6] ||= (e) => X("settings")
					}, "Ajustes", 10, fe), i("button", {
						type: "button",
						class: c({ active: B.value === "history" }),
						"aria-pressed": B.value === "history",
						disabled: x.value,
						onClick: l[7] ||= (e) => X("history")
					}, "Historial de SMS", 10, pe)]), B.value === "settings" ? (u(), r(e, { key: 0 }, [i("section", null, [i("div", me, [l[31] ||= i("h2", null, "SMS Gateway para Android", -1), i("strong", { class: c(["gateway-status", {
						ok: U.value.connected,
						warning: U.value.status === "stale" || U.value.status === "unknown"
					}]) }, h(U.value.connected ? "Actividad reciente" : U.value.linked ? U.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3)]), U.value.linked ? (u(), r(e, { key: 1 }, [i("div", ve, [i("button", {
						class: "secondary",
						disabled: x.value,
						onClick: l[12] ||= (e) => q(Y)
					}, " Actualizar estado ", 8, ye), i("button", {
						class: "secondary",
						disabled: x.value,
						onClick: l[13] ||= (e) => q(we)
					}, " Desvincular ", 8, S)]), i("form", {
						class: "bar",
						onSubmit: l[15] ||= b((e) => $(), ["prevent"])
					}, [i("label", null, [l[36] ||= a("Número destinatario de prueba", -1), y(i("input", {
						type: "tel",
						"onUpdate:modelValue": l[14] ||= (e) => H.value = e,
						required: "",
						placeholder: "+51…",
						pattern: "\\+[1-9][0-9]{7,14}"
					}, null, 512), [[v, H.value]])]), i("button", { disabled: x.value }, "Enviar SMS de prueba", 8, C)], 32)], 64)) : (u(), r("form", {
						key: 0,
						onSubmit: b(Q, ["prevent"])
					}, [i("div", he, [
						i("label", null, [l[32] ||= a("Usuario de SMSGate", -1), y(i("input", {
							"onUpdate:modelValue": l[8] ||= (e) => G.username = e,
							required: "",
							autocomplete: "off"
						}, null, 512), [[v, G.username]])]),
						i("label", null, [l[33] ||= a("Contraseña", -1), y(i("input", {
							type: "password",
							required: "",
							"onUpdate:modelValue": l[9] ||= (e) => G.password = e,
							autocomplete: "new-password"
						}, null, 512), [[v, G.password]])]),
						i("label", null, [l[34] ||= a("ID del dispositivo", -1), y(i("input", {
							required: "",
							maxlength: "21",
							"onUpdate:modelValue": l[10] ||= (e) => G.device = e
						}, null, 512), [[v, G.device]])]),
						i("label", null, [l[35] ||= a("SIM Claro", -1), y(i("select", { "onUpdate:modelValue": l[11] ||= (e) => G.sim = e }, [(u(), r(e, null, p(3, (e) => i("option", {
							key: e,
							value: e
						}, " SIM " + h(e), 9, ge)), 64))], 512), [[
							_,
							G.sim,
							void 0,
							{ number: !0 }
						]])])
					]), i("button", { disabled: x.value }, "Vincular celular", 8, _e)], 32))]), i("section", null, [l[37] ||= i("div", null, [i("h2", null, "Plantillas globales"), i("p", null, "Se usan para todas las empresas. Los envíos de prueba usan datos ficticios y el número destinatario indicado arriba.")], -1), i("div", w, [(u(!0), r(e, null, p(U.value.templates, (e, t) => (u(), r("div", {
						class: "template-card",
						key: t
					}, [
						i("h3", null, h(e.label), 1),
						i("p", null, h(e.text), 1),
						i("button", {
							class: "secondary",
							type: "button",
							disabled: x.value || !U.value.linked || !/^\+[1-9][0-9]{7,14}$/.test(H.value),
							onClick: (e) => $(t)
						}, "Enviar prueba", 8, T)
					]))), 128))])])], 64)) : (u(), r("section", E, [
						i("div", D, [
							l[40] ||= i("h2", null, "Historial de SMS", -1),
							i("label", null, [l[39] ||= a("Envíos por página ", -1), y(i("select", {
								"onUpdate:modelValue": l[16] ||= (e) => R.value = e,
								disabled: x.value,
								onChange: l[17] ||= (e) => q(() => J(1))
							}, [...l[38] ||= [
								i("option", { value: 25 }, "25", -1),
								i("option", { value: 50 }, "50", -1),
								i("option", { value: 100 }, "100", -1)
							]], 40, O), [[
								_,
								R.value,
								void 0,
								{ number: !0 }
							]])]),
							i("button", {
								class: "secondary",
								disabled: x.value,
								onClick: l[18] ||= (e) => q(() => J(L.value))
							}, " Actualizar ", 8, k)
						]),
						i("div", A, [i("table", null, [l[41] ||= i("thead", null, [i("tr", null, [
							i("th", null, "Empresa"),
							i("th", null, "Factura"),
							i("th", null, "Tipo"),
							i("th", null, "Fecha (Perú)"),
							i("th", null, "Estado")
						])], -1), i("tbody", null, [(u(!0), r(e, null, p(V.value, (e) => (u(), r("tr", { key: e.id }, [
							i("td", null, h(e.company_id ?? "—"), 1),
							i("td", null, h(e.invoice_id ?? "—"), 1),
							i("td", null, h(xe[e.kind]), 1),
							i("td", null, h(te(Se).format(e.scheduled_at * 1e3)), 1),
							i("td", null, [i("span", { class: c(["history-status", e.state]) }, h(be[e.state] ?? e.state), 3)])
						]))), 128))])])]),
						V.value.length ? n("", !0) : (u(), r("p", j, "Sin mensajes en esta página.")),
						L.value > 1 || z.value ? (u(), r("div", M, [
							i("button", {
								class: "secondary",
								disabled: x.value || L.value === 1,
								onClick: l[19] ||= (e) => q(() => J(L.value - 1))
							}, " Anterior ", 8, N),
							i("span", null, "Página " + h(L.value), 1),
							i("button", {
								class: "secondary",
								disabled: x.value || !z.value,
								onClick: l[20] ||= (e) => q(() => J(L.value + 1))
							}, " Siguiente ", 8, P)
						])) : n("", !0)
					]))], 64)) : n("", !0)
				], 8, re)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-5880a231"]]);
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
		component: r("auto"),
		meta: { title: "SMS Manager" }
	}), n.registerCompanySettingsPage({
		id: "sms-manager.company-settings",
		path: "sms-manager",
		title: "SMS Manager",
		icon: "ChatBubbleLeftRightIcon",
		component: r("company"),
		visible: () => !1,
		meta: {
			requiresAuth: !0,
			title: "SMS Manager"
		}
	}), n.registerAdminSettingsPage({
		id: "sms-manager.admin-settings",
		path: "sms-manager",
		title: "SMS Manager",
		icon: "ChatBubbleLeftRightIcon",
		component: r("admin"),
		meta: {
			requiresAuth: !0,
			isSuperAdmin: !0,
			usesAdminBootstrap: !0,
			title: "SMS Manager"
		}
	});
});
//#endregion
