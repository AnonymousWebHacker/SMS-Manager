const { Fragment: e, computed: t, createBlock: n, createCommentVNode: r, createElementBlock: i, createElementVNode: a, createTextVNode: o, createVNode: ee, defineComponent: s, h: c, normalizeClass: l, onMounted: u, openBlock: d, reactive: f, ref: p, renderList: m, resolveComponent: h, toDisplayString: g, unref: te, vModelCheckbox: _, vModelSelect: v, vModelText: y, withCtx: ne, withDirectives: b, withModifiers: x } = window.__invoiceshelf_vue;
//#region \0plugin-vue:export-helper
var S = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, re = ["aria-busy"], ie = {
	key: 0,
	class: "notice",
	role: "status"
}, ae = { key: 1 }, oe = { class: "settings-card" }, se = { class: "switch-row" }, ce = { class: "switch-control" }, le = {
	class: "switch-state",
	"aria-hidden": "true"
}, ue = { class: "columns" }, de = { class: "settings-card" }, fe = { class: "columns" }, pe = { class: "switch-row" }, me = { class: "switch-control" }, he = {
	class: "switch-state",
	"aria-hidden": "true"
}, ge = { class: "save-bar" }, _e = ["disabled"], ve = {
	class: "sms-tabs",
	"aria-label": "Secciones de SMS Manager"
}, ye = ["aria-pressed"], be = ["aria-pressed", "disabled"], xe = { class: "bar" }, C = { class: "columns" }, w = ["value"], T = ["disabled"], E = { class: "gateway-actions" }, D = ["disabled"], O = ["disabled"], k = ["disabled"], A = { class: "template-grid" }, j = ["disabled", "onClick"], M = {
	key: 1,
	class: "history-card"
}, Se = { class: "history-toolbar" }, Ce = { class: "history-actions" }, we = { class: "page-size" }, Te = ["disabled"], Ee = ["disabled"], De = { class: "scroll" }, Oe = { class: "history-table" }, ke = { "data-label": "Empresa" }, Ae = { "data-label": "Factura" }, je = { "data-label": "Tipo" }, Me = {
	"data-label": "Fecha (Perú)",
	class: "history-date"
}, Ne = { "data-label": "Estado" }, Pe = {
	key: 0,
	class: "empty-history"
}, Fe = {
	key: 1,
	class: "empty-history"
}, Ie = { class: "history-footer" }, Le = { class: "hint" }, Re = {
	key: 0,
	class: "pagination"
}, ze = ["disabled"], Be = ["disabled"], N = "/api/v1/sms-manager/", P = /* @__PURE__ */ S({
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
	setup(s) {
		let c = p(""), S = p(!1), P = p(""), F = p(1), I = p(25), L = p(!1), R = p("settings"), z = p([]), B = p(""), V = p({}), H = p({ days: [] }), U = f({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), W = f({
			before: "",
			after: "",
			today: !1
		}), G = t(() => /^\+[1-9][0-9]{7,14}$/.test(B.value)), K = t(() => z.value.length ? (F.value - 1) * I.value + 1 : 0), Ve = t(() => z.value.length ? K.value + z.value.length - 1 : 0), He = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, Ue = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, q = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function J(e) {
			if (!S.value) {
				S.value = !0, P.value = "";
				try {
					await e();
				} catch (e) {
					P.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					S.value = !1;
				}
			}
		}
		async function Y(e) {
			let t = await s.client.get(N + "history?page=" + e + "&per_page=" + I.value);
			z.value = t.data.data, L.value = t.data.has_more, F.value = t.data.page;
		}
		async function X() {
			V.value = (await s.client.get(N + "gateway")).data;
		}
		function Z(e) {
			R.value = e, e === "history" && J(() => Y(1));
		}
		u(() => J(async () => {
			let e = s.scope === "company" ? { admin: !1 } : (await s.client.get(N + "access")).data;
			if (s.scope === "admin" && !e.admin) {
				P.value = "Acceso denegado.";
				return;
			}
			if (e.admin) await X(), c.value = "admin";
			else {
				H.value = (await s.client.get(N + "settings")).data;
				let e = H.value.days;
				W.before = e.filter((e) => e < 0).map(Math.abs).join(", "), W.after = e.filter((e) => e > 0).join(", "), W.today = e.includes(0), c.value = "owner";
			}
		}));
		function Q(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function We() {
			J(async () => {
				let e = [
					...Q(W.before, -1),
					...W.today ? [0] : [],
					...Q(W.after, 1)
				];
				H.value = (await s.client.put(N + "settings", {
					...H.value,
					days: [...new Set(e)]
				})).data, P.value = "Configuración guardada.";
			});
		}
		function Ge() {
			J(async () => {
				try {
					V.value = (await s.client.post(N + "gateway", { ...U })).data;
				} finally {
					U.password = "";
				}
			});
		}
		async function Ke() {
			V.value = (await s.client.delete(N + "gateway")).data;
		}
		function $(e) {
			J(async () => {
				await s.client.post(N + "test", {
					phone: B.value,
					key: crypto.randomUUID(),
					...typeof e == "string" ? { template: e } : {}
				}), P.value = "Prueba procesada. Consulta su estado en el historial.";
			});
		}
		return (t, u) => {
			let f = h("BasePageHeader"), p = h("BasePage");
			return d(), n(p, null, {
				default: ne(() => [ee(f, { title: s.scope === "company" || c.value === "owner" ? "Notificaciones por SMS" : "SMS Manager" }, null, 8, ["title"]), a("div", {
					class: "sms-shell",
					"aria-busy": S.value
				}, [
					P.value ? (d(), i("p", ie, g(P.value), 1)) : r("", !0),
					!c.value && S.value ? (d(), i("p", ae, "Cargando…")) : r("", !0),
					c.value === "owner" ? (d(), i("form", {
						key: 2,
						class: "company-settings",
						onSubmit: x(We, ["prevent"])
					}, [
						a("section", oe, [
							a("label", se, [u[22] ||= a("span", { class: "switch-copy" }, [a("span", { class: "setting-label" }, "Enviar notificaciones por SMS"), a("span", { class: "hint" }, "Activa el envío automático de facturas y recordatorios de esta empresa.")], -1), a("span", ce, [
								b(a("input", {
									type: "checkbox",
									role: "switch",
									"onUpdate:modelValue": u[0] ||= (e) => H.value.enabled = e
								}, null, 512), [[_, H.value.enabled]]),
								u[21] ||= a("span", {
									class: "switch-track",
									"aria-hidden": "true"
								}, null, -1),
								a("span", le, g(H.value.enabled ? "Activo" : "Inactivo"), 1)
							])]),
							u[25] ||= a("div", { class: "section-divider" }, null, -1),
							u[26] ||= a("div", null, [a("h2", null, "Horarios de envío"), a("p", { class: "hint" }, "Hora local de Perú.")], -1),
							a("div", ue, [a("label", null, [u[23] ||= o("Facturas nuevas", -1), b(a("input", {
								required: "",
								type: "time",
								"onUpdate:modelValue": u[1] ||= (e) => H.value.invoice_time = e
							}, null, 512), [[y, H.value.invoice_time]])]), a("label", null, [u[24] ||= o("Recordatorios de pago", -1), b(a("input", {
								required: "",
								type: "time",
								"onUpdate:modelValue": u[2] ||= (e) => H.value.reminder_time = e
							}, null, 512), [[y, H.value.reminder_time]])])])
						]),
						a("section", de, [
							u[31] ||= a("div", null, [a("h2", null, "Recordatorios de vencimiento"), a("p", { class: "hint" }, "Indica los días de anticipación o de atraso. Por ejemplo, 1, 3, 7. Si no deseas recordatorios de ese tipo, deja el campo vacío.")], -1),
							a("div", fe, [a("label", null, [u[27] ||= o("Días antes del vencimiento ", -1), b(a("input", {
								"onUpdate:modelValue": u[3] ||= (e) => W.before = e,
								placeholder: "Ej. 1, 3, 7",
								inputmode: "text",
								pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
							}, null, 512), [[y, W.before]])]), a("label", null, [u[28] ||= o("Días después del vencimiento ", -1), b(a("input", {
								"onUpdate:modelValue": u[4] ||= (e) => W.after = e,
								placeholder: "Ej. 1, 3, 7",
								inputmode: "text",
								pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
							}, null, 512), [[y, W.after]])])]),
							u[32] ||= a("div", { class: "section-divider" }, null, -1),
							a("label", pe, [u[30] ||= a("span", { class: "switch-copy" }, [a("span", { class: "setting-label" }, "Enviar también el día del vencimiento"), a("span", { class: "hint" }, "El cliente recibe un recordatorio el mismo día, en el horario indicado arriba.")], -1), a("span", me, [
								b(a("input", {
									type: "checkbox",
									role: "switch",
									"onUpdate:modelValue": u[5] ||= (e) => W.today = e
								}, null, 512), [[_, W.today]]),
								u[29] ||= a("span", {
									class: "switch-track",
									"aria-hidden": "true"
								}, null, -1),
								a("span", he, g(W.today ? "Sí" : "No"), 1)
							])])
						]),
						a("div", ge, [a("button", { disabled: S.value }, "Guardar cambios", 8, _e)])
					], 32)) : r("", !0),
					c.value === "admin" ? (d(), i(e, { key: 3 }, [a("nav", ve, [a("button", {
						type: "button",
						class: l({ active: R.value === "settings" }),
						"aria-pressed": R.value === "settings",
						onClick: u[6] ||= (e) => Z("settings")
					}, "Ajustes", 10, ye), a("button", {
						type: "button",
						class: l({ active: R.value === "history" }),
						"aria-pressed": R.value === "history",
						disabled: S.value,
						onClick: u[7] ||= (e) => Z("history")
					}, "Historial de SMS", 10, be)]), R.value === "settings" ? (d(), i(e, { key: 0 }, [a("section", null, [a("div", xe, [u[33] ||= a("div", { class: "heading-group" }, [a("h2", null, "Dispositivo de envío"), a("p", { class: "hint" }, "SMS Gateway para Android")], -1), a("strong", { class: l(["gateway-status", {
						ok: V.value.connected,
						warning: V.value.status === "stale" || V.value.status === "unknown"
					}]) }, g(V.value.connected ? "Actividad reciente" : V.value.linked ? V.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3)]), V.value.linked ? (d(), i(e, { key: 1 }, [
						a("div", E, [a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[12] ||= (e) => J(X)
						}, "Actualizar estado", 8, D), a("button", {
							class: "text-danger compact",
							disabled: S.value,
							onClick: u[13] ||= (e) => J(Ke)
						}, "Desvincular", 8, O)]),
						u[39] ||= a("div", { class: "section-divider" }, null, -1),
						a("form", {
							class: "test-form",
							onSubmit: u[15] ||= x((e) => $(), ["prevent"])
						}, [a("label", null, [u[38] ||= o("Número destinatario de prueba", -1), b(a("input", {
							type: "tel",
							"onUpdate:modelValue": u[14] ||= (e) => B.value = e,
							required: "",
							placeholder: "+51…",
							pattern: "\\+[1-9][0-9]{7,14}"
						}, null, 512), [[y, B.value]])]), a("button", { disabled: S.value || !G.value }, "Enviar SMS de prueba", 8, k)], 32)
					], 64)) : (d(), i("form", {
						key: 0,
						onSubmit: x(Ge, ["prevent"])
					}, [a("div", C, [
						a("label", null, [u[34] ||= o("Usuario de SMSGate", -1), b(a("input", {
							"onUpdate:modelValue": u[8] ||= (e) => U.username = e,
							required: "",
							autocomplete: "off"
						}, null, 512), [[y, U.username]])]),
						a("label", null, [u[35] ||= o("Contraseña", -1), b(a("input", {
							type: "password",
							required: "",
							"onUpdate:modelValue": u[9] ||= (e) => U.password = e,
							autocomplete: "new-password"
						}, null, 512), [[y, U.password]])]),
						a("label", null, [u[36] ||= o("ID del dispositivo", -1), b(a("input", {
							required: "",
							maxlength: "21",
							"onUpdate:modelValue": u[10] ||= (e) => U.device = e
						}, null, 512), [[y, U.device]])]),
						a("label", null, [u[37] ||= o("SIM Claro", -1), b(a("select", { "onUpdate:modelValue": u[11] ||= (e) => U.sim = e }, [(d(), i(e, null, m(3, (e) => a("option", {
							key: e,
							value: e
						}, " SIM " + g(e), 9, w)), 64))], 512), [[
							v,
							U.sim,
							void 0,
							{ number: !0 }
						]])])
					]), a("button", { disabled: S.value }, "Vincular celular", 8, T)], 32))]), a("section", null, [u[40] ||= a("div", null, [a("h2", null, "Plantillas globales"), a("p", { class: "hint" }, "Mensajes fijos de Saldar para todas las empresas. Prueba cada plantilla con el número indicado arriba y datos ficticios.")], -1), a("div", A, [(d(!0), i(e, null, m(V.value.templates, (e, t) => (d(), i("div", {
						class: "template-card",
						key: t
					}, [
						a("h3", null, g(e.label), 1),
						a("p", null, g(e.text), 1),
						a("button", {
							class: "secondary compact",
							type: "button",
							disabled: S.value || !V.value.linked || !G.value,
							onClick: (e) => $(t)
						}, "Enviar prueba", 8, j)
					]))), 128))])])], 64)) : (d(), i("section", M, [
						a("div", Se, [u[43] ||= a("div", null, [a("h2", null, "Últimos envíos"), a("p", { class: "hint" }, "Estado de los mensajes enviados desde Saldar.")], -1), a("div", Ce, [a("label", we, [u[42] ||= o("Mostrar ", -1), b(a("select", {
							"onUpdate:modelValue": u[16] ||= (e) => I.value = e,
							disabled: S.value,
							onChange: u[17] ||= (e) => J(() => Y(1))
						}, [...u[41] ||= [
							a("option", { value: 25 }, "25", -1),
							a("option", { value: 50 }, "50", -1),
							a("option", { value: 100 }, "100", -1)
						]], 40, Te), [[
							v,
							I.value,
							void 0,
							{ number: !0 }
						]])]), a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[18] ||= (e) => J(() => Y(F.value))
						}, "Actualizar", 8, Ee)])]),
						a("div", De, [
							a("table", Oe, [u[44] ||= a("thead", null, [a("tr", null, [
								a("th", { scope: "col" }, "Empresa"),
								a("th", { scope: "col" }, "Factura"),
								a("th", { scope: "col" }, "Tipo"),
								a("th", { scope: "col" }, "Fecha programada (Perú)"),
								a("th", { scope: "col" }, "Estado")
							])], -1), a("tbody", null, [(d(!0), i(e, null, m(z.value, (e) => (d(), i("tr", { key: e.id }, [
								a("td", ke, g(e.company_id ? "#" + e.company_id : "—"), 1),
								a("td", Ae, g(e.invoice_id ? "#" + e.invoice_id : "—"), 1),
								a("td", je, g(Ue[e.kind] ?? e.kind), 1),
								a("td", Me, g(te(q).format(e.scheduled_at * 1e3)), 1),
								a("td", Ne, [a("span", { class: l(["history-status", e.state]) }, g(He[e.state] ?? e.state), 3)])
							]))), 128))])]),
							!z.value.length && !S.value ? (d(), i("div", Pe, [...u[45] ||= [a("strong", null, "Sin mensajes", -1), a("p", { class: "hint" }, "Los envíos de prueba y los avisos aparecerán aquí.", -1)]])) : r("", !0),
							S.value && !z.value.length ? (d(), i("p", Fe, "Cargando envíos…")) : r("", !0)
						]),
						a("div", Ie, [a("span", Le, g(z.value.length ? `Mostrando ${K.value}–${Ve.value}` : "0 envíos"), 1), F.value > 1 || L.value ? (d(), i("div", Re, [
							a("button", {
								class: "secondary compact",
								disabled: S.value || F.value === 1,
								onClick: u[19] ||= (e) => J(() => Y(F.value - 1))
							}, "Anterior", 8, ze),
							a("span", null, "Pág. " + g(F.value), 1),
							a("button", {
								class: "secondary compact",
								disabled: S.value || !L.value,
								onClick: u[20] ||= (e) => J(() => Y(F.value + 1))
							}, "Siguiente", 8, Be)
						])) : r("", !0)])
					]))], 64)) : r("", !0)
				], 8, re)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-fe08ee5f"]]);
//#endregion
//#region resources/js/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	let r = (e) => s({ setup: () => () => c(P, {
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
