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
}, xe = ["aria-pressed"], Se = ["aria-pressed", "disabled"], Ce = { class: "gateway-header" }, we = { class: "gateway-actions" }, Te = ["disabled"], Ee = ["disabled"], C = { class: "columns" }, w = ["value"], T = ["disabled"], E = ["disabled"], D = {
	key: 0,
	class: "variables"
}, De = { class: "template-grid" }, Oe = ["onUpdate:modelValue", "aria-label"], ke = {
	key: 0,
	class: "hint template-error"
}, Ae = { class: "template-actions" }, je = ["disabled", "onClick"], Me = ["disabled", "onClick"], Ne = { class: "template-actions" }, Pe = ["disabled", "onClick"], Fe = ["disabled", "onClick"], Ie = { class: "retention-card" }, Le = { class: "select-wrap" }, Re = ["value"], ze = { class: "select-wrap" }, Be = ["value"], Ve = ["disabled"], He = {
	key: 1,
	class: "history-card"
}, Ue = { class: "history-toolbar" }, We = { class: "history-actions" }, Ge = { class: "page-size" }, Ke = { class: "select-wrap" }, qe = ["disabled"], Je = ["disabled"], Ye = { class: "scroll" }, Xe = { class: "history-table" }, Ze = {
	"data-label": "Destinatario",
	class: "recipient-cell"
}, Qe = {
	key: 0,
	class: "recipient-number"
}, $e = {
	key: 1,
	class: "hint"
}, et = { "data-label": "Empresa" }, tt = { "data-label": "Factura" }, nt = { "data-label": "Tipo" }, rt = {
	"data-label": "Fecha (Perú)",
	class: "history-date"
}, it = { "data-label": "Estado" }, at = {
	key: 0,
	class: "empty-history"
}, ot = {
	key: 1,
	class: "empty-history"
}, st = { class: "history-footer" }, ct = { class: "hint" }, lt = {
	key: 0,
	class: "pagination"
}, ut = ["disabled"], dt = ["disabled"], O = "/api/v1/sms-manager/", k = /* @__PURE__ */ S({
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
		let c = p(""), S = p(!1), k = p(""), A = p(1), j = p(25), M = p(!1), N = p("settings"), P = p([]), F = p(""), I = p({}), L = f({}), R = p(""), z = p({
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
		}), U = t(() => /^\+[1-9][0-9]{7,14}$/.test(F.value)), W = t(() => P.value.length ? (A.value - 1) * j.value + 1 : 0), ft = t(() => P.value.length ? W.value + P.value.length - 1 : 0), pt = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, mt = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, ht = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function G(e) {
			if (!S.value) {
				S.value = !0, k.value = "";
				try {
					await e();
				} catch (e) {
					k.value = e.response?.status === 403 ? "Acceso denegado." : "No se completó la operación. Revisa los datos y la conexión.";
				} finally {
					S.value = !1;
				}
			}
		}
		async function K(e) {
			let t = await s.client.get(O + "history?page=" + e + "&per_page=" + j.value);
			P.value = t.data.data, M.value = t.data.has_more, A.value = t.data.page;
		}
		function q(e) {
			for (let [t, n] of Object.entries(e.templates ?? {})) {
				let e = I.value.templates?.[t]?.text;
				(!(t in L) || L[t] === e) && (L[t] = n.text);
			}
			I.value = e;
		}
		async function J() {
			q((await s.client.get(O + "gateway")).data);
		}
		function gt(e) {
			L[e] = I.value.templates[e].text, R.value = e;
		}
		function Y(e) {
			L[e] = I.value.templates[e].text, R.value = "";
		}
		function _t(e) {
			return L[e] !== I.value.templates?.[e]?.text;
		}
		function X(e) {
			let t = L[e] ?? "", n = t.replace(/\{(cliente|empresa|monto|vencimiento|enlace)\}/g, "");
			return t.trim().length > 0 && t.length <= 600 && t.includes("{enlace}") && !/[{}]/.test(n);
		}
		function vt(e) {
			G(async () => {
				let { data: t } = await s.client.put(O + "templates/" + e, { text: L[e] });
				I.value = {
					...I.value,
					templates: t.templates
				}, L[e] = t.templates[e].text, R.value = "", k.value = "Plantilla guardada.";
			});
		}
		async function yt() {
			z.value = (await s.client.get(O + "retention")).data;
		}
		function bt() {
			G(async () => {
				z.value = (await s.client.put(O + "retention", { ...z.value })).data, k.value = "Política de historial guardada.";
			});
		}
		function Z(e) {
			N.value = e, e === "history" && G(() => K(1));
		}
		u(() => G(async () => {
			let e = s.scope === "company" ? { admin: !1 } : (await s.client.get(O + "access")).data;
			if (s.scope === "admin" && !e.admin) {
				k.value = "Acceso denegado.";
				return;
			}
			if (e.admin) await Promise.all([J(), yt()]), c.value = "admin";
			else {
				B.value = (await s.client.get(O + "settings")).data;
				let e = B.value.days;
				H.before = e.filter((e) => e < 0).map(Math.abs).join(", "), H.after = e.filter((e) => e > 0).join(", "), H.today = e.includes(0), c.value = "owner";
			}
		}));
		function Q(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function xt() {
			G(async () => {
				let e = [
					...Q(H.before, -1),
					...H.today ? [0] : [],
					...Q(H.after, 1)
				];
				B.value = (await s.client.put(O + "settings", {
					...B.value,
					days: [...new Set(e)]
				})).data, k.value = "Configuración guardada.";
			});
		}
		function St() {
			G(async () => {
				try {
					q((await s.client.post(O + "gateway", { ...V })).data);
				} finally {
					V.password = "";
				}
			});
		}
		async function Ct() {
			q((await s.client.delete(O + "gateway")).data);
		}
		function $(e) {
			G(async () => {
				await s.client.post(O + "test", {
					phone: F.value,
					key: crypto.randomUUID(),
					...typeof e == "string" ? { template: e } : {}
				}), k.value = "Prueba procesada. Consulta su estado en el historial.";
			});
		}
		return (t, u) => {
			let f = h("BasePageHeader"), p = h("BasePage");
			return d(), n(p, null, {
				default: ne(() => [ee(f, { title: s.scope === "company" || c.value === "owner" ? "Notificaciones por SMS" : "SMS Manager" }, null, 8, ["title"]), a("div", {
					class: "sms-shell",
					"aria-busy": S.value
				}, [
					k.value ? (d(), i("p", ie, g(k.value), 1)) : r("", !0),
					!c.value && S.value ? (d(), i("p", ae, "Cargando…")) : r("", !0),
					c.value === "owner" ? (d(), i("form", {
						key: 2,
						class: "company-settings",
						onSubmit: x(xt, ["prevent"])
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
						class: l({ active: N.value === "settings" }),
						"aria-pressed": N.value === "settings",
						onClick: u[6] ||= (e) => Z("settings")
					}, "Ajustes", 10, xe), a("button", {
						type: "button",
						class: l({ active: N.value === "history" }),
						"aria-pressed": N.value === "history",
						disabled: S.value,
						onClick: u[7] ||= (e) => Z("history")
					}, "Historial de SMS", 10, Se)]), N.value === "settings" ? (d(), i(e, { key: 0 }, [
						a("section", null, [a("div", Ce, [u[35] ||= a("div", { class: "heading-group" }, [a("h2", null, "Dispositivo de envío"), a("p", { class: "hint" }, "SMS Gateway para Android")], -1), a("div", we, [a("strong", { class: l(["gateway-status", {
							ok: I.value.connected,
							warning: I.value.status === "stale" || I.value.status === "unknown"
						}]) }, g(I.value.connected ? "Actividad reciente" : I.value.linked ? I.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3), I.value.linked ? (d(), i(e, { key: 0 }, [a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[8] ||= (e) => G(J)
						}, "Actualizar", 8, Te), a("button", {
							class: "text-danger compact",
							disabled: S.value,
							onClick: u[9] ||= (e) => G(Ct)
						}, "Desvincular", 8, Ee)], 64)) : r("", !0)])]), I.value.linked ? (d(), i("form", {
							key: 1,
							class: "test-form",
							onSubmit: u[15] ||= x((e) => $(), ["prevent"])
						}, [a("label", null, [u[40] ||= o("Destinatario de prueba", -1), b(a("input", {
							type: "tel",
							"onUpdate:modelValue": u[14] ||= (e) => F.value = e,
							required: "",
							placeholder: "+51…",
							pattern: "\\+[1-9][0-9]{7,14}"
						}, null, 512), [[y, F.value]])]), a("button", { disabled: S.value || !U.value }, "Enviar SMS de prueba", 8, E)], 32)) : (d(), i("form", {
							key: 0,
							onSubmit: x(St, ["prevent"])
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
						a("section", null, [a("div", null, [
							u[42] ||= a("h2", null, "Plantillas globales", -1),
							u[43] ||= a("p", { class: "hint" }, "Mensajes de todas las empresas. Pulsa Editar para modificar una plantilla o Enviar prueba para probarla con una factura ficticia.", -1),
							R.value ? (d(), i("div", D, [...u[41] ||= [
								a("span", null, "Variables:", -1),
								o(),
								a("code", null, "{cliente}", -1),
								a("code", null, "{empresa}", -1),
								a("code", null, "{monto}", -1),
								a("code", null, "{vencimiento}", -1),
								a("code", null, "{enlace}", -1)
							]])) : r("", !0)
						]), a("div", De, [(d(!0), i(e, null, m(I.value.templates, (t, n) => (d(), i("div", {
							class: "template-card",
							key: n
						}, [a("h3", null, g(t.label), 1), R.value === n ? (d(), i(e, { key: 0 }, [
							b(a("textarea", {
								"onUpdate:modelValue": (e) => L[n] = e,
								"aria-label": "Mensaje de " + t.label,
								rows: "3",
								maxlength: "600",
								spellcheck: "true"
							}, null, 8, Oe), [[y, L[n]]]),
							X(n) ? r("", !0) : (d(), i("p", ke, "Usa solo las variables indicadas y conserva {enlace}.")),
							a("div", Ae, [a("button", {
								class: "compact",
								type: "button",
								disabled: S.value || !_t(n) || !X(n),
								onClick: (e) => vt(n)
							}, "Guardar", 8, je), a("button", {
								class: "secondary compact",
								type: "button",
								disabled: S.value,
								onClick: (e) => Y(n)
							}, "Cancelar", 8, Me)])
						], 64)) : (d(), i(e, { key: 1 }, [a("p", null, g(t.text), 1), a("div", Ne, [a("button", {
							class: "secondary compact",
							type: "button",
							disabled: S.value || !!R.value,
							onClick: (e) => gt(n)
						}, "Editar", 8, Pe), a("button", {
							class: "secondary compact",
							type: "button",
							disabled: S.value || !I.value.linked || !U.value,
							onClick: (e) => $(n)
						}, "Enviar prueba", 8, Fe)])], 64))]))), 128))])]),
						a("section", Ie, [u[47] ||= a("div", null, [a("h2", null, "Limpieza del historial"), a("p", { class: "hint" }, "La limpieza se realiza diariamente. Los envíos pendientes y los que aún pueden recibir confirmación se conservan.")], -1), a("form", {
							class: "retention-form",
							onSubmit: x(bt, ["prevent"])
						}, [
							a("label", null, [u[44] ||= o("Conservar como máximo ", -1), a("span", Le, [b(a("select", { "onUpdate:modelValue": u[16] ||= (e) => z.value.max_messages = e }, [(d(), i(e, null, m([
								100,
								500,
								1e3,
								5e3
							], (e) => a("option", {
								key: e,
								value: e
							}, g(e) + " mensajes", 9, Re)), 64))], 512), [[
								v,
								z.value.max_messages,
								void 0,
								{ number: !0 }
							]])])]),
							a("label", null, [u[46] ||= o("Eliminar envíos anteriores a ", -1), a("span", ze, [b(a("select", { "onUpdate:modelValue": u[17] ||= (e) => z.value.max_days = e }, [u[45] ||= a("option", { value: null }, "Sin límite por días", -1), (d(), i(e, null, m([
								7,
								30,
								90,
								180
							], (e) => a("option", {
								key: e,
								value: e
							}, g(e) + " días", 9, Be)), 64))], 512), [[v, z.value.max_days]])])]),
							a("button", { disabled: S.value }, "Guardar limpieza", 8, Ve)
						], 32)])
					], 64)) : (d(), i("section", He, [
						a("div", Ue, [u[50] ||= a("div", null, [a("h2", null, "Últimos envíos"), a("p", { class: "hint" }, "Estado de los mensajes enviados desde Saldar.")], -1), a("div", We, [a("label", Ge, [u[49] ||= o("Por página ", -1), a("span", Ke, [b(a("select", {
							"onUpdate:modelValue": u[18] ||= (e) => j.value = e,
							disabled: S.value,
							onChange: u[19] ||= (e) => G(() => K(1))
						}, [...u[48] ||= [
							a("option", { value: 25 }, "25 envíos", -1),
							a("option", { value: 50 }, "50 envíos", -1),
							a("option", { value: 100 }, "100 envíos", -1)
						]], 40, qe), [[
							v,
							j.value,
							void 0,
							{ number: !0 }
						]])])]), a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[20] ||= (e) => G(() => K(A.value))
						}, "Actualizar", 8, Je)])]),
						a("div", Ye, [
							a("table", Xe, [u[51] ||= a("thead", null, [a("tr", null, [
								a("th", { scope: "col" }, "Destinatario"),
								a("th", { scope: "col" }, "Empresa"),
								a("th", { scope: "col" }, "Factura"),
								a("th", { scope: "col" }, "Tipo"),
								a("th", { scope: "col" }, "Fecha programada (Perú)"),
								a("th", { scope: "col" }, "Estado")
							])], -1), a("tbody", null, [(d(!0), i(e, null, m(P.value, (e) => (d(), i("tr", { key: e.id }, [
								a("td", Ze, [e.recipient ? (d(), i("span", Qe, g(e.recipient), 1)) : (d(), i("span", $e, "No registrado"))]),
								a("td", et, g(e.company_id ? "#" + e.company_id : "—"), 1),
								a("td", tt, g(e.invoice_id ? "#" + e.invoice_id : "—"), 1),
								a("td", nt, g(mt[e.kind] ?? e.kind), 1),
								a("td", rt, g(te(ht).format(e.scheduled_at * 1e3)), 1),
								a("td", it, [a("span", { class: l(["history-status", e.state]) }, g(pt[e.state] ?? e.state), 3)])
							]))), 128))])]),
							!P.value.length && !S.value ? (d(), i("div", at, [...u[52] ||= [a("strong", null, "Sin mensajes", -1), a("p", { class: "hint" }, "Los envíos de prueba y los avisos aparecerán aquí.", -1)]])) : r("", !0),
							S.value && !P.value.length ? (d(), i("p", ot, "Cargando envíos…")) : r("", !0)
						]),
						a("div", st, [a("span", ct, g(P.value.length ? `Mostrando ${W.value}–${ft.value}` : "0 envíos"), 1), A.value > 1 || M.value ? (d(), i("div", lt, [
							a("button", {
								class: "secondary compact",
								disabled: S.value || A.value === 1,
								onClick: u[21] ||= (e) => G(() => K(A.value - 1))
							}, "Anterior", 8, ut),
							a("span", null, "Pág. " + g(A.value), 1),
							a("button", {
								class: "secondary compact",
								disabled: S.value || !M.value,
								onClick: u[22] ||= (e) => G(() => K(A.value + 1))
							}, "Siguiente", 8, dt)
						])) : r("", !0)])
					]))], 64)) : r("", !0)
				], 8, re)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-e8bc5e4a"]]);
//#endregion
//#region resources/js/init.ts
window.InvoiceShelf.booting((e, t, n) => {
	let r = (e) => s({ setup: () => () => c(k, {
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
