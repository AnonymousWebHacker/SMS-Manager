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
}, xe = ["aria-pressed"], Se = ["aria-pressed", "disabled"], Ce = { class: "gateway-header" }, we = { class: "gateway-actions" }, Te = ["disabled"], Ee = ["disabled"], De = { class: "columns" }, C = ["value"], w = ["disabled"], T = ["disabled"], E = {
	key: 0,
	class: "variables"
}, Oe = { class: "template-grid" }, ke = ["onUpdate:modelValue", "aria-label"], Ae = {
	key: 0,
	class: "hint template-error"
}, je = { class: "template-actions" }, Me = ["disabled", "onClick"], Ne = ["disabled", "onClick"], Pe = { class: "template-actions" }, Fe = ["disabled", "onClick"], Ie = ["disabled", "onClick"], Le = { class: "retention-card" }, Re = { class: "select-wrap" }, ze = ["value"], Be = { class: "select-wrap" }, Ve = ["value"], He = ["disabled"], Ue = {
	key: 1,
	class: "history-card"
}, We = { class: "history-toolbar" }, Ge = { class: "history-actions" }, Ke = { class: "page-size" }, qe = { class: "select-wrap" }, Je = ["disabled"], Ye = ["disabled"], Xe = { class: "scroll" }, Ze = { class: "history-table" }, Qe = {
	"data-label": "Destinatario",
	class: "recipient-cell"
}, $e = {
	key: 0,
	class: "recipient-number"
}, et = {
	key: 1,
	class: "hint"
}, tt = { "data-label": "Empresa" }, nt = { "data-label": "Factura" }, rt = { "data-label": "Tipo" }, it = {
	"data-label": "Fecha (Perú)",
	class: "history-date"
}, at = { "data-label": "Estado" }, ot = { "data-label": "Mensaje" }, st = ["aria-expanded", "onClick"], ct = {
	key: 0,
	class: "message-details"
}, lt = { colspan: "7" }, ut = { class: "message-panel" }, dt = {
	key: 0,
	class: "message-text"
}, D = {
	key: 1,
	class: "hint"
}, ft = { class: "message-text" }, pt = {
	key: 0,
	class: "empty-history"
}, mt = {
	key: 1,
	class: "empty-history"
}, ht = { class: "history-footer" }, gt = { class: "hint" }, _t = {
	key: 0,
	class: "pagination"
}, vt = ["disabled"], yt = ["disabled"], O = "/api/v1/sms-manager/", k = /* @__PURE__ */ S({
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
		let c = p(""), S = p(!1), k = p(""), A = p(1), j = p(25), M = p(!1), N = p("settings"), P = p([]), F = p(null), I = p(""), L = p({}), R = f({}), z = p(""), B = p({
			max_messages: 500,
			max_days: null
		}), V = p({ days: [] }), H = f({
			username: "",
			password: "",
			device: "",
			sim: 1
		}), U = f({
			before: "",
			after: "",
			today: !1
		}), W = t(() => /^\+[1-9][0-9]{7,14}$/.test(I.value)), G = t(() => P.value.length ? (A.value - 1) * j.value + 1 : 0), bt = t(() => P.value.length ? G.value + P.value.length - 1 : 0), xt = {
			pending: "Pendiente",
			sent: "Enviado",
			delivered: "Entregado",
			failed: "Fallido"
		}, St = {
			test: "Prueba",
			invoice: "Factura",
			reminder: "Recordatorio"
		}, Ct = new Intl.DateTimeFormat("es-PE", {
			dateStyle: "short",
			timeStyle: "short",
			timeZone: "America/Lima"
		});
		async function K(e) {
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
		async function q(e) {
			let t = await s.client.get(O + "history?page=" + e + "&per_page=" + j.value);
			P.value = t.data.data, F.value = null, M.value = t.data.has_more, A.value = t.data.page;
		}
		function J(e) {
			for (let [t, n] of Object.entries(e.templates ?? {})) {
				let e = L.value.templates?.[t]?.text;
				(!(t in R) || R[t] === e) && (R[t] = n.text);
			}
			L.value = e;
		}
		async function Y() {
			J((await s.client.get(O + "gateway")).data);
		}
		function wt(e) {
			R[e] = L.value.templates[e].text, z.value = e;
		}
		function Tt(e) {
			R[e] = L.value.templates[e].text, z.value = "";
		}
		function Et(e) {
			return R[e] !== L.value.templates?.[e]?.text;
		}
		function X(e) {
			let t = R[e] ?? "", n = t.replace(/\{(cliente|empresa|monto|vencimiento|enlace)\}/g, "");
			return t.trim().length > 0 && t.length <= 600 && t.includes("{enlace}") && !/[{}]/.test(n);
		}
		function Dt(e) {
			K(async () => {
				let { data: t } = await s.client.put(O + "templates/" + e, { text: R[e] });
				L.value = {
					...L.value,
					templates: t.templates
				}, R[e] = t.templates[e].text, z.value = "", k.value = "Plantilla guardada.";
			});
		}
		async function Ot() {
			B.value = (await s.client.get(O + "retention")).data;
		}
		function kt() {
			K(async () => {
				B.value = (await s.client.put(O + "retention", { ...B.value })).data, k.value = "Política de historial guardada.";
			});
		}
		function Z(e) {
			N.value = e, e === "history" && K(() => q(1));
		}
		u(() => K(async () => {
			let e = s.scope === "company" ? { admin: !1 } : (await s.client.get(O + "access")).data;
			if (s.scope === "admin" && !e.admin) {
				k.value = "Acceso denegado.";
				return;
			}
			if (e.admin) await Promise.all([Y(), Ot()]), c.value = "admin";
			else {
				V.value = (await s.client.get(O + "settings")).data;
				let e = V.value.days;
				U.before = e.filter((e) => e < 0).map(Math.abs).join(", "), U.after = e.filter((e) => e > 0).join(", "), U.today = e.includes(0), c.value = "owner";
			}
		}));
		function Q(e, t) {
			return e.trim() ? e.split(",").map((e) => Number(e) * t) : [];
		}
		function At() {
			K(async () => {
				let e = [
					...Q(U.before, -1),
					...U.today ? [0] : [],
					...Q(U.after, 1)
				];
				V.value = (await s.client.put(O + "settings", {
					...V.value,
					days: [...new Set(e)]
				})).data, k.value = "Configuración guardada.";
			});
		}
		function jt() {
			K(async () => {
				try {
					J((await s.client.post(O + "gateway", { ...H })).data);
				} finally {
					H.password = "";
				}
			});
		}
		async function Mt() {
			J((await s.client.delete(O + "gateway")).data);
		}
		function $(e) {
			K(async () => {
				await s.client.post(O + "test", {
					phone: I.value,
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
						onSubmit: x(At, ["prevent"])
					}, [
						a("section", oe, [
							a("label", se, [u[24] ||= a("span", { class: "switch-copy" }, [a("span", { class: "setting-label" }, "Enviar notificaciones por SMS"), a("span", { class: "hint" }, "Activa el envío automático de facturas y recordatorios de esta empresa.")], -1), a("span", ce, [
								b(a("input", {
									type: "checkbox",
									role: "switch",
									"onUpdate:modelValue": u[0] ||= (e) => V.value.enabled = e
								}, null, 512), [[_, V.value.enabled]]),
								u[23] ||= a("span", {
									class: "switch-track",
									"aria-hidden": "true"
								}, null, -1),
								a("span", le, g(V.value.enabled ? "Activo" : "Inactivo"), 1)
							])]),
							u[27] ||= a("div", { class: "section-divider" }, null, -1),
							u[28] ||= a("div", null, [a("h2", null, "Horarios de envío"), a("p", { class: "hint" }, "Hora local de Perú.")], -1),
							a("div", ue, [a("label", null, [u[25] ||= o("Facturas nuevas ", -1), a("span", de, [b(a("input", {
								required: "",
								type: "time",
								title: "Cambiar hora de facturas nuevas",
								"onUpdate:modelValue": u[1] ||= (e) => V.value.invoice_time = e
							}, null, 512), [[y, V.value.invoice_time]])])]), a("label", null, [u[26] ||= o("Recordatorios de pago ", -1), a("span", fe, [b(a("input", {
								required: "",
								type: "time",
								title: "Cambiar hora de recordatorios",
								"onUpdate:modelValue": u[2] ||= (e) => V.value.reminder_time = e
							}, null, 512), [[y, V.value.reminder_time]])])])])
						]),
						a("section", pe, [
							u[33] ||= a("div", null, [a("h2", null, "Recordatorios de vencimiento"), a("p", { class: "hint" }, "Indica los días de anticipación o de atraso. Por ejemplo, 1, 3, 7. Si no deseas recordatorios de ese tipo, deja el campo vacío.")], -1),
							a("div", me, [a("label", null, [u[29] ||= o("Días antes del vencimiento ", -1), b(a("input", {
								"onUpdate:modelValue": u[3] ||= (e) => U.before = e,
								placeholder: "Ej. 1, 3, 7",
								inputmode: "text",
								pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
							}, null, 512), [[y, U.before]])]), a("label", null, [u[30] ||= o("Días después del vencimiento ", -1), b(a("input", {
								"onUpdate:modelValue": u[4] ||= (e) => U.after = e,
								placeholder: "Ej. 1, 3, 7",
								inputmode: "text",
								pattern: "[1-9][0-9]*(, *[1-9][0-9]*)*"
							}, null, 512), [[y, U.after]])])]),
							u[34] ||= a("div", { class: "section-divider" }, null, -1),
							a("label", he, [u[32] ||= a("span", { class: "switch-copy" }, [a("span", { class: "setting-label" }, "Enviar también el día del vencimiento"), a("span", { class: "hint" }, "El cliente recibe un recordatorio el mismo día, en el horario indicado arriba.")], -1), a("span", ge, [
								b(a("input", {
									type: "checkbox",
									role: "switch",
									"onUpdate:modelValue": u[5] ||= (e) => U.today = e
								}, null, 512), [[_, U.today]]),
								u[31] ||= a("span", {
									class: "switch-track",
									"aria-hidden": "true"
								}, null, -1),
								a("span", _e, g(U.today ? "Sí" : "No"), 1)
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
							ok: L.value.connected,
							warning: L.value.status === "stale" || L.value.status === "unknown"
						}]) }, g(L.value.connected ? "Actividad reciente" : L.value.linked ? L.value.status === "stale" ? "Sin actividad reciente" : "Conexión sin verificar" : "Desvinculado"), 3), L.value.linked ? (d(), i(e, { key: 0 }, [a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[8] ||= (e) => K(Y)
						}, "Actualizar", 8, Te), a("button", {
							class: "text-danger compact",
							disabled: S.value,
							onClick: u[9] ||= (e) => K(Mt)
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
						}, null, 512), [[y, I.value]])]), a("button", { disabled: S.value || !W.value }, "Enviar SMS de prueba", 8, T)], 32)) : (d(), i("form", {
							key: 0,
							onSubmit: x(jt, ["prevent"])
						}, [a("div", De, [
							a("label", null, [u[36] ||= o("Usuario de SMSGate", -1), b(a("input", {
								"onUpdate:modelValue": u[10] ||= (e) => H.username = e,
								required: "",
								autocomplete: "off"
							}, null, 512), [[y, H.username]])]),
							a("label", null, [u[37] ||= o("Contraseña", -1), b(a("input", {
								type: "password",
								required: "",
								"onUpdate:modelValue": u[11] ||= (e) => H.password = e,
								autocomplete: "new-password"
							}, null, 512), [[y, H.password]])]),
							a("label", null, [u[38] ||= o("ID del dispositivo", -1), b(a("input", {
								required: "",
								maxlength: "21",
								"onUpdate:modelValue": u[12] ||= (e) => H.device = e
							}, null, 512), [[y, H.device]])]),
							a("label", null, [u[39] ||= o("SIM Claro", -1), b(a("select", { "onUpdate:modelValue": u[13] ||= (e) => H.sim = e }, [(d(), i(e, null, m(3, (e) => a("option", {
								key: e,
								value: e
							}, " SIM " + g(e), 9, C)), 64))], 512), [[
								v,
								H.sim,
								void 0,
								{ number: !0 }
							]])])
						]), a("button", { disabled: S.value }, "Vincular celular", 8, w)], 32))]),
						a("section", null, [a("div", null, [
							u[42] ||= a("h2", null, "Plantillas globales", -1),
							u[43] ||= a("p", { class: "hint" }, "Mensajes de todas las empresas. Pulsa Editar para modificar una plantilla o Enviar prueba para probarla con una factura ficticia.", -1),
							z.value ? (d(), i("div", E, [...u[41] ||= [
								a("span", null, "Variables:", -1),
								o(),
								a("code", null, "{cliente}", -1),
								a("code", null, "{empresa}", -1),
								a("code", null, "{monto}", -1),
								a("code", null, "{vencimiento}", -1),
								a("code", null, "{enlace}", -1)
							]])) : r("", !0)
						]), a("div", Oe, [(d(!0), i(e, null, m(L.value.templates, (t, n) => (d(), i("div", {
							class: "template-card",
							key: n
						}, [a("h3", null, g(t.label), 1), z.value === n ? (d(), i(e, { key: 0 }, [
							b(a("textarea", {
								"onUpdate:modelValue": (e) => R[n] = e,
								"aria-label": "Mensaje de " + t.label,
								rows: "3",
								maxlength: "600",
								spellcheck: "true"
							}, null, 8, ke), [[y, R[n]]]),
							X(n) ? r("", !0) : (d(), i("p", Ae, "Usa solo las variables indicadas y conserva {enlace}.")),
							a("div", je, [a("button", {
								class: "compact",
								type: "button",
								disabled: S.value || !Et(n) || !X(n),
								onClick: (e) => Dt(n)
							}, "Guardar", 8, Me), a("button", {
								class: "secondary compact",
								type: "button",
								disabled: S.value,
								onClick: (e) => Tt(n)
							}, "Cancelar", 8, Ne)])
						], 64)) : (d(), i(e, { key: 1 }, [a("p", null, g(t.text), 1), a("div", Pe, [a("button", {
							class: "secondary compact",
							type: "button",
							disabled: S.value || !!z.value,
							onClick: (e) => wt(n)
						}, "Editar", 8, Fe), a("button", {
							class: "secondary compact",
							type: "button",
							disabled: S.value || !L.value.linked || !W.value,
							onClick: (e) => $(n)
						}, "Enviar prueba", 8, Ie)])], 64))]))), 128))])]),
						a("section", Le, [u[47] ||= a("div", null, [a("h2", null, "Limpieza del historial"), a("p", { class: "hint" }, "La limpieza se realiza diariamente. Los envíos pendientes y los que aún pueden recibir confirmación se conservan.")], -1), a("form", {
							class: "retention-form",
							onSubmit: x(kt, ["prevent"])
						}, [
							a("label", null, [u[44] ||= o("Conservar como máximo ", -1), a("span", Re, [b(a("select", { "onUpdate:modelValue": u[16] ||= (e) => B.value.max_messages = e }, [(d(), i(e, null, m([
								100,
								500,
								1e3,
								5e3
							], (e) => a("option", {
								key: e,
								value: e
							}, g(e) + " mensajes", 9, ze)), 64))], 512), [[
								v,
								B.value.max_messages,
								void 0,
								{ number: !0 }
							]])])]),
							a("label", null, [u[46] ||= o("Eliminar envíos anteriores a ", -1), a("span", Be, [b(a("select", { "onUpdate:modelValue": u[17] ||= (e) => B.value.max_days = e }, [u[45] ||= a("option", { value: null }, "Sin límite por días", -1), (d(), i(e, null, m([
								7,
								30,
								90,
								180
							], (e) => a("option", {
								key: e,
								value: e
							}, g(e) + " días", 9, Ve)), 64))], 512), [[v, B.value.max_days]])])]),
							a("button", { disabled: S.value }, "Guardar limpieza", 8, He)
						], 32)])
					], 64)) : (d(), i("section", Ue, [
						a("div", We, [u[50] ||= a("div", null, [a("h2", null, "Últimos envíos"), a("p", { class: "hint" }, "Estado de los mensajes enviados desde Saldar.")], -1), a("div", Ge, [a("label", Ke, [u[49] ||= o("Por página ", -1), a("span", qe, [b(a("select", {
							"onUpdate:modelValue": u[18] ||= (e) => j.value = e,
							disabled: S.value,
							onChange: u[19] ||= (e) => K(() => q(1))
						}, [...u[48] ||= [
							a("option", { value: 25 }, "25 envíos", -1),
							a("option", { value: 50 }, "50 envíos", -1),
							a("option", { value: 100 }, "100 envíos", -1)
						]], 40, Je), [[
							v,
							j.value,
							void 0,
							{ number: !0 }
						]])])]), a("button", {
							class: "secondary compact",
							disabled: S.value,
							onClick: u[20] ||= (e) => K(() => q(A.value))
						}, "Actualizar", 8, Ye)])]),
						a("div", Xe, [
							a("table", Ze, [u[53] ||= a("thead", null, [a("tr", null, [
								a("th", { scope: "col" }, "Destinatario"),
								a("th", { scope: "col" }, "Empresa"),
								a("th", { scope: "col" }, "Factura"),
								a("th", { scope: "col" }, "Tipo"),
								a("th", { scope: "col" }, "Fecha programada (Perú)"),
								a("th", { scope: "col" }, "Estado"),
								a("th", { scope: "col" }, "Mensaje")
							])], -1), a("tbody", null, [(d(!0), i(e, null, m(P.value, (t) => (d(), i(e, { key: t.id }, [a("tr", null, [
								a("td", Qe, [t.recipient ? (d(), i("span", $e, g(t.recipient), 1)) : (d(), i("span", et, "No registrado"))]),
								a("td", tt, g(t.company_id ? "#" + t.company_id : "—"), 1),
								a("td", nt, g(t.invoice_id ? "#" + t.invoice_id : "—"), 1),
								a("td", rt, g(St[t.kind] ?? t.kind), 1),
								a("td", it, g(te(Ct).format(t.scheduled_at * 1e3)), 1),
								a("td", at, [a("span", { class: l(["history-status", t.state]) }, g(xt[t.state] ?? t.state), 3)]),
								a("td", ot, [a("button", {
									type: "button",
									class: "secondary compact message-toggle",
									"aria-expanded": F.value === t.id,
									onClick: (e) => F.value = F.value === t.id ? null : t.id
								}, g(F.value === t.id ? "Ocultar" : "Ver mensaje"), 9, st)])
							]), F.value === t.id ? (d(), i("tr", ct, [a("td", lt, [a("div", ut, [
								u[52] ||= a("strong", null, "Contenido del SMS", -1),
								t.message ? (d(), i("p", dt, g(t.message), 1)) : (d(), i("p", D, "Contenido no registrado. Los envíos anteriores no guardaban el texto.")),
								t.state === "failed" ? (d(), i(e, { key: 2 }, [u[51] ||= a("strong", { class: "failure-label" }, "Detalle del fallo", -1), a("p", ft, g(t.failure || "Motivo no registrado."), 1)], 64)) : r("", !0)
							])])])) : r("", !0)], 64))), 128))])]),
							!P.value.length && !S.value ? (d(), i("div", pt, [...u[54] ||= [a("strong", null, "Sin mensajes", -1), a("p", { class: "hint" }, "Los envíos de prueba y los avisos aparecerán aquí.", -1)]])) : r("", !0),
							S.value && !P.value.length ? (d(), i("p", mt, "Cargando envíos…")) : r("", !0)
						]),
						a("div", ht, [a("span", gt, g(P.value.length ? `Mostrando ${G.value}–${bt.value}` : "0 envíos"), 1), A.value > 1 || M.value ? (d(), i("div", _t, [
							a("button", {
								class: "secondary compact",
								disabled: S.value || A.value === 1,
								onClick: u[21] ||= (e) => K(() => q(A.value - 1))
							}, "Anterior", 8, vt),
							a("span", null, "Pág. " + g(A.value), 1),
							a("button", {
								class: "secondary compact",
								disabled: S.value || !M.value,
								onClick: u[22] ||= (e) => K(() => q(A.value + 1))
							}, "Siguiente", 8, yt)
						])) : r("", !0)])
					]))], 64)) : r("", !0)
				], 8, re)]),
				_: 1
			});
		};
	}
}, [["__scopeId", "data-v-f16cbd64"]]);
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
