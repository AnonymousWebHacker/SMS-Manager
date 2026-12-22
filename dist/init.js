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
}, ue = { class: "columns" }, de = { class: "time-field" }, fe = { class: "time-field" }, pe = { class: "settings-card" }, me = { class: "columns" }, he = { class: "switch-row" }, ge = { class: "switch-control" }, _e = {
	class: "switch-state",
	"aria-hidden": "true"
}, ve = { class: "save-bar" }, ye = ["disabled"], be = {
	class: "sms-tabs",
	"aria-label": "Secciones de SMS Manager"
}, xe = ["aria-pressed"], Se = ["aria-pressed", "disabled"], Ce = { class: "gateway-header" }, we = { class: "gateway-actions" }, Te = ["disabled"], Ee = ["disabled"], C = { class: "columns" }, w = ["value"], T = ["disabled"], E = ["disabled"], D = { class: "template-grid" }, De = ["onUpdate:modelValue", "aria-label"], Oe = {
	key: 0,
	class: "hint template-error"
}, ke = { class: "template-actions" }, Ae = ["disabled", "onClick"], je = ["disabled", "onClick"], Me = {
	key: 0,
	class: "hint"
}, Ne = { class: "retention-card" }, Pe = { class: "select-wrap" }, Fe = ["value"], Ie = { class: "select-wrap" }, Le = ["value"], Re = ["disabled"], ze = {
	key: 1,
	class: "history-card"
}, Be = { class: "history-toolbar" }, Ve = { class: "history-actions" }, He = { class: "page-size" }, Ue = { class: "select-wrap" }, We = ["disabled"], Ge = ["disabled"], Ke = { class: "scroll" }, qe = { class: "history-table" }, Je = {
	"data-label": "Destinatario",
	class: "recipient-cell"
}, Ye = {
	key: 0,
	class: "recipient-number"
}, Xe = {
	key: 1,
	class: "hint"
}, Ze = { "data-label": "Empresa" }, Qe = { "data-label": "Factura" }, $e = { "data-label": "Tipo" }, et = {
	"data-label": "Fecha (Perú)",
	class: "history-date"
}, tt = { "data-label": "Estado" }, O = {
	key: 0,
	class: "empty-history"
}, nt = {
	key: 1,
	class: "empty-history"
}, rt = { class: "history-footer" }, it = { class: "hint" }, at = {
	key: 0,
	class: "pagination"
}, ot = ["disabled"], st = ["disabled"], k = "/api/v1/sms-manager/", A = /* @__PURE__ */ S({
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
		let c = p(""), S = p(!1), A = p(""), j = p(1), M = p(25), N = p(!1), P = p("settings"), F = p([]), I = p(""), L = p({}), R = f({}), z = p({
			max_messages: 500,
			max_days: null
		}), B = p({ days: [] }), V = f({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), H = f({
			before: "",
			after: "",
			today: !1
		}), U = t(() => /^\+[1-9][0-9]{7,14}$/.test(I.value)), W = t(() => F.value.length ? (j.value - 1) * M.value + 1 : 0), ct = t(() => F.value.length ? W.value + F.value.length - 1 : 0), lt = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, ut = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, dt = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function G(e) {
			if (!S.value) {
				S.value = !0, A.value = "";
				try {
					await e();
				} catch (e) {
					A.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					S.value = !1;
				}
			}
		}
		async function K(e) {
			let t = await s.client.get(k + "history?page=" + e + "&per_page=" + M.value);
			F.value = t.data.data, N.value = t.data.has_more, j.value = t.data.page;
		}
		function q(e) {
			for (let [t, n] of Object.entries(e.templates ?? {})) {
				let e = L.value.templates?.[t]?.text;
				(!(t in R) || R[t] === e) && (R[t] = n.text);
			}
			L.value = e;
		}
		async function J() {
			q((await s.client.get(k + "gateway")).data);
		}
		function Y(e) {
			return R[e] !== L.value.templates?.[e]?.text;
		}
		function X(e) {
			let t = R[e] ?? "";
			return t.trim().length > 0 && t.length <= 600 && t.includes("{enlace}");
		}
		function ft(e) {
			G(async () => {
				let { data: t } = await s.client.put(k + "templates/" + e, { text: R[e] });
				L.value = {
					...L.value,
					templates: t.templates
				}, R[e] = t.templates[e].text, A.value = "Plantilla guardada.";
			});
		}
		async function pt() {
			z.value = (await s.client.get(k + "retention")).data;
		}
		function mt() {
			G(async () => {
				z.value = (await s.client.put(k + "retention", { ...z.value })).data, A.value = "Política de historial guardada.";
			});
		}
		function Z(e) {
			P.value = e, e === "history" && G(() => K(1));
		}
		u(() => G(async () => {
			let e = s.scope === "company" ? { admin: !1 } : (await s.client.get(k + "access")).data;
			if (s.scope === "admin" && !e.admin) {
				A.value = "Acceso denegado.";
				return;
			}
			if (e.admin) await Promise.all([J(), pt()]), c.value = "admin";
			else {
				B.value = (await s.client.get(k + "settings")).data;
				let e = B.value.days;
				H.before = e.filter((e) => e < 0).map(Math.abs).join(", "), H.after = e.filter((e) => e > 0).join(", "), H.today = e.includes(0), c.value = "owner";
			}
		}));
		function Q(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function ht() {
			G(async () => {
				let e = [
					...Q(H.before, -1),
					...H.today ? [0] : [],
					...Q(H.after, 1)
				];
				B.value = (await s.client.put(k + "settings", {
					...B.value,
					days: [...new Set(e)]
				})).data, A.value = "Configuración guardada.";
			});
		}
		function gt() {
			G(async () => {
				try {
					q((await s.client.post(k + "gateway", { ...V })).data);
				} finally {
					V.password = "";
				}
			});
		}
		async function _t() {
			q((await s.client.delete(k + "gateway")).data);
		}
		function $(e) {
			G(async () => {
				await s.client.post(k + "test", {
					phone: I.value,
					key: crypto.randomUUID(),
					...typeof e == "string" ? { template: e } : {}
				}), A.value = "Prueba procesada. Consulta su estado en el historial.";
			});
		}
		return (t, u) => {
			let f = h("BasePageHeader"), p = h("BasePage");
			return d(), n(p, null, {
				default: ne(() => [ee(f, { title: s.scope === "company" || c.value === "owner" ? "Notificaciones por SMS" : "SMS Manager" }, null, 8, ["title"]), a("div", {
					class: "sms-shell",
					"aria-busy": S.value
				}, [
					A.value ? (d(), i("p", ie, g(A.value), 1)) : r("", !0),
					!c.value && S.value ? (d(), i("p", ae, "Cargando…")) : r("", !0),
					c.value === "owner" ? (d(), i("form", {
						key: 2,
						class: "company-settings",
						onSubmit: x(ht, ["prevent"])
					}, [
						a("section", oe, [
							a("label", se, [u[24] ||= a("span", { class: "switch-copy" }, [a("span", { class: "setting-label" }, "Enviar notificaciones por SMS"), a("span", { class: "hint" }, "Activa el envío automático de facturas y recordatorios de esta empresa.")], -1), a("span", ce, [
								b(a("input", {
									type: "checkbox",
									role: "switch",
									"onUpdate:modelValue": u[0] ||= (e) => B.value.enabled = e
								}, null, 512), [[_, B.value.enabled]]),
								u[23] ||= a("span", {
									class: "switch-track",
									"aria-hidden": "true"
								}, null, -1),
								a("span", le, g(B.value.enabled ? "Activo" : "Inactivo"), 1)
							])]),
							u[27] ||= a("div", { class: "section-divider" }, null, -1),
							u[28] ||= a("div", null, [a("h2", null, "Horarios de envío"), a("p", { class: "hint" }, "Hora local de Perú.")], -1),
							a("div", ue, [a("label", null, [u[25] ||= o("Facturas nuevas ", -1), a("span", de, [b(a("input", {
								required: "",
								type: "time",
								title: "Cambiar hora de facturas nuevas",
								"onUpdate:modelValue": u[1] ||= (e) => B.value.invoice_time = e
							}, null, 512), [[y, B.value.invoice_time]])])]), a("label", null, [u[26] ||= o("Recordatorios de pago ", -1), a("span", fe, [b(a("input", {
								required: "",
								type: "time",
								title: "Cambiar hora de recordatorios",
								"onUpdate:modelValue": u[2] ||= (e) => B.value.reminder_time = e
							}, null, 512), [[y, B.value.reminder_time]])])])])
						]),
						a("section", pe, [
							u[33] ||= a("div", null, [a("h2", null, "Recordatorios de vencimiento"), a("p", { class: "hint" }, "Indica los días de anticipación o de atraso. Por ejemplo, 1, 3, 7. Si no deseas recordatorios de ese tipo, deja el campo vacío.")], -1),
							a("div", me, [a("label", null, [u[29] ||= o("Días antes del vencimiento ", -1), b(a("input", {
								"onUpdate:modelValue": u[3] ||= (e) => H.before = e,
								placeholder: "Ej. 1, 3, 7",
								inputmode: "text",
								pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
							}, null, 512), [[y, H.before]])]), a("label", null, [u[30] ||= o("Días después del vencimiento ", -1), b(a("input", {
								"onUpdate:modelValue": u[4] ||= (e) => H.after = e,
								placeholder: "Ej. 1, 3, 7",
								inputmode: "text",
								pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
							}, null, 512), [[y, H.after]])])]),
							u[34] ||= a("div", { class: "section-divider" }, null, -1),
							a("label", he, [u[32] ||= a("span", { class: "switch-copy" }, [a("span", { class: "setting-label" }, "Enviar también el día del vencimiento"), a("span", { class: "hint" }, "El cliente recibe un recordatorio el mismo día, en el horario indicado arriba.")], -1), a("span", ge, [
								b(a("input", {
									type: "checkbox",
									role: "switch",
									"onUpdate:modelValue": u[5] ||= (e) => H.today = e
								}, null, 512), [[_, H.today]]),
								u[31] ||= a("span", {
									class: "switch-track",
									"aria-hidden": "true"
								}, null, -1),
								a("span", _e, g(H.today ? "Sí" : "No"), 1)
							])])
						]),
						a("div", ve, [a("button", { disabled: S.value }, "Guardar cambios", 8, ye)])
					], 32)) : r("", !0),
					c.value === "admin" ? (d(), i(e, { key: 3 }, [a("nav", be, [a("button", {
						type: "button",
						class: l({ active: P.value === "settings" }),
						"aria-pressed": P.value === "settings",
						onClick: u[6] ||= (e) => Z("settings")
					}, "Ajustes", 10, xe), a("button", {
						type: "button",
						class: l({ active: P.value === "history" }),
						"aria-pressed": P.value === "history",
						disabled: S.value,
						onClick: u[7] ||= (e) => Z("history")
					}, "Historial de SMS", 10, Se)]), P.value === "settings" ? (d(), i(e, { key: 0 }, [
						a("section", null, [a("div", Ce, [u[35] ||= a("div", { class: "heading-group" }, [a("h2", null, "Dispositivo de envío"), a("p", { class: "hint" }, "SMS Gateway para Android")], -1), a("div", we, [a("strong", { class: l(["gateway-status", {
							ok: L.value.connected,
							warning: L.value.status === "stale" || L.value.status === "unknown"
						}]) }, g(L.value.connected ? "Actividad reciente" : L.value.linked ? L.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3), L.value.linked ? (d(), i(e, { key: 0 }, [a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[8] ||= (e) => G(J)
						}, "Actualizar", 8, Te), a("button", {
							class: "text-danger compact",
							disabled: S.value,
							onClick: u[9] ||= (e) => G(_t)
						}, "Desvincular", 8, Ee)], 64)) : r("", !0)])]), L.value.linked ? (d(), i("form", {
							key: 1,
							class: "test-form",
							onSubmit: u[15] ||= x((e) => $(), ["prevent"])
						}, [a("label", null, [u[40] ||= o("Destinatario de prueba", -1), b(a("input", {
							type: "tel",
							"onUpdate:modelValue": u[14] ||= (e) => I.value = e,
							required: "",
							placeholder: "+51…",
							pattern: "\\+[1-9][0-9]{7,14}"
						}, null, 512), [[y, I.value]])]), a("button", { disabled: S.value || !U.value }, "Enviar SMS de prueba", 8, E)], 32)) : (d(), i("form", {
							key: 0,
							onSubmit: x(gt, ["prevent"])
						}, [a("div", C, [
							a("label", null, [u[36] ||= o("Usuario de SMSGate", -1), b(a("input", {
								"onUpdate:modelValue": u[10] ||= (e) => V.username = e,
								required: "",
								autocomplete: "off"
							}, null, 512), [[y, V.username]])]),
							a("label", null, [u[37] ||= o("Contraseña", -1), b(a("input", {
								type: "password",
								required: "",
								"onUpdate:modelValue": u[11] ||= (e) => V.password = e,
								autocomplete: "new-password"
							}, null, 512), [[y, V.password]])]),
							a("label", null, [u[38] ||= o("ID del dispositivo", -1), b(a("input", {
								required: "",
								maxlength: "21",
								"onUpdate:modelValue": u[12] ||= (e) => V.device = e
							}, null, 512), [[y, V.device]])]),
							a("label", null, [u[39] ||= o("SIM Claro", -1), b(a("select", { "onUpdate:modelValue": u[13] ||= (e) => V.sim = e }, [(d(), i(e, null, m(3, (e) => a("option", {
								key: e,
								value: e
							}, " SIM " + g(e), 9, w)), 64))], 512), [[
								v,
								V.sim,
								void 0,
								{ number: !0 }
							]])])
						]), a("button", { disabled: S.value }, "Vincular celular", 8, T)], 32))]),
						a("section", null, [u[41] ||= a("div", null, [
							a("h2", null, "Plantillas globales"),
							a("p", { class: "hint" }, [
								o("Edita los mensajes de todas las empresas y prueba la versión guardada con datos ficticios. Conserva "),
								a("code", null, "{enlace}"),
								o(" para que el cliente pueda pagar.")
							]),
							a("div", { class: "variables" }, [
								a("span", null, "Variables:"),
								o(),
								a("code", null, "{cliente}"),
								a("code", null, "{empresa}"),
								a("code", null, "{monto}"),
								a("code", null, "{vencimiento}"),
								a("code", null, "{enlace}")
							])
						], -1), a("div", D, [(d(!0), i(e, null, m(L.value.templates, (e, t) => (d(), i("div", {
							class: "template-card",
							key: t
						}, [
							a("h3", null, g(e.label), 1),
							b(a("textarea", {
								"onUpdate:modelValue": (e) => R[t] = e,
								"aria-label": "Mensaje de " + e.label,
								rows: "3",
								maxlength: "600",
								spellcheck: "true"
							}, null, 8, De), [[y, R[t]]]),
							X(t) ? r("", !0) : (d(), i("p", Oe, "Escribe un mensaje que incluya {enlace}.")),
							a("div", ke, [
								a("button", {
									class: "compact",
									type: "button",
									disabled: S.value || !Y(t) || !X(t),
									onClick: (e) => ft(t)
								}, "Guardar", 8, Ae),
								a("button", {
									class: "secondary compact",
									type: "button",
									disabled: S.value || !L.value.linked || !U.value || Y(t),
									onClick: (e) => $(t)
								}, "Enviar prueba", 8, je),
								Y(t) ? (d(), i("span", Me, "Cambios sin guardar")) : r("", !0)
							])
						]))), 128))])]),
						a("section", Ne, [u[45] ||= a("div", null, [a("h2", null, "Limpieza del historial"), a("p", { class: "hint" }, "La limpieza se realiza diariamente. Los envíos pendientes y los que aún pueden recibir confirmación se conservan.")], -1), a("form", {
							class: "retention-form",
							onSubmit: x(mt, ["prevent"])
						}, [
							a("label", null, [u[42] ||= o("Conservar como máximo ", -1), a("span", Pe, [b(a("select", { "onUpdate:modelValue": u[16] ||= (e) => z.value.max_messages = e }, [(d(), i(e, null, m([
								100,
								500,
								1e3,
								5e3
							], (e) => a("option", {
								key: e,
								value: e
							}, g(e) + " mensajes", 9, Fe)), 64))], 512), [[
								v,
								z.value.max_messages,
								void 0,
								{ number: !0 }
							]])])]),
							a("label", null, [u[44] ||= o("Eliminar envíos anteriores a ", -1), a("span", Ie, [b(a("select", { "onUpdate:modelValue": u[17] ||= (e) => z.value.max_days = e }, [u[43] ||= a("option", { value: null }, "Sin límite por días", -1), (d(), i(e, null, m([
								7,
								30,
								90,
								180
							], (e) => a("option", {
								key: e,
								value: e
							}, g(e) + " días", 9, Le)), 64))], 512), [[v, z.value.max_days]])])]),
							a("button", { disabled: S.value }, "Guardar limpieza", 8, Re)
						], 32)])
					], 64)) : (d(), i("section", ze, [
						a("div", Be, [u[48] ||= a("div", null, [a("h2", null, "Últimos envíos"), a("p", { class: "hint" }, "Estado de los mensajes enviados desde Saldar.")], -1), a("div", Ve, [a("label", He, [u[47] ||= o("Por página ", -1), a("span", Ue, [b(a("select", {
							"onUpdate:modelValue": u[18] ||= (e) => M.value = e,
							disabled: S.value,
							onChange: u[19] ||= (e) => G(() => K(1))
						}, [...u[46] ||= [
							a("option", { value: 25 }, "25 envíos", -1),
							a("option", { value: 50 }, "50 envíos", -1),
							a("option", { value: 100 }, "100 envíos", -1)
						]], 40, We), [[
							v,
							M.value,
							void 0,
							{ number: !0 }
						]])])]), a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[20] ||= (e) => G(() => K(j.value))
						}, "Actualizar", 8, Ge)])]),
						a("div", Ke, [
							a("table", qe, [u[49] ||= a("thead", null, [a("tr", null, [
								a("th", { scope: "col" }, "Destinatario"),
								a("th", { scope: "col" }, "Empresa"),
								a("th", { scope: "col" }, "Factura"),
								a("th", { scope: "col" }, "Tipo"),
								a("th", { scope: "col" }, "Fecha programada (Perú)"),
								a("th", { scope: "col" }, "Estado")
							])], -1), a("tbody", null, [(d(!0), i(e, null, m(F.value, (e) => (d(), i("tr", { key: e.id }, [
								a("td", Je, [e.recipient ? (d(), i("span", Ye, g(e.recipient), 1)) : (d(), i("span", Xe, "No registrado"))]),
								a("td", Ze, g(e.company_id ? "#" + e.company_id : "—"), 1),
								a("td", Qe, g(e.invoice_id ? "#" + e.invoice_id : "—"), 1),
								a("td", $e, g(ut[e.kind] ?? e.kind), 1),
								a("td", et, g(te(dt).format(e.scheduled_at * 1e3)), 1),
								a("td", tt, [a("span", { class: l(["history-status", e.state]) }, g(lt[e.state] ?? e.state), 3)])
							]))), 128))])]),
							!F.value.length && !S.value ? (d(), i("div", O, [...u[50] ||= [a("strong", null, "Sin mensajes", -1), a("p", { class: "hint" }, "Los envíos de prueba y los avisos aparecerán aquí.", -1)]])) : r("", !0),
							S.value && !F.value.length ? (d(), i("p", nt, "Cargando envíos…")) : r("", !0)
						]),
						a("div", rt, [a("span", it, g(F.value.length ? `Mostrando ${W.value}–${ct.value}` : "0 envíos"), 1), j.value > 1 || N.value ? (d(), i("div", at, [
							a("button", {
								class: "secondary compact",
								disabled: S.value || j.value === 1,
								onClick: u[21] ||= (e) => G(() => K(j.value - 1))
							}, "Anterior", 8, ot),
							a("span", null, "Pág. " + g(j.value), 1),
							a("button", {
								class: "secondary compact",
								disabled: S.value || !N.value,
								onClick: u[22] ||= (e) => G(() => K(j.value + 1))
							}, "Siguiente", 8, st)
						])) : r("", !0)])
					]))], 64)) : r("", !0)
				], 8, re)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-406b8c1f"]]);
//#endregion
//#region resources/js/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	let r = (e) => s({ setup: () => () => c(A, {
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
