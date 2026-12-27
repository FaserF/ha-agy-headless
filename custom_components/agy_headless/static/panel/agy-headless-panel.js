// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: ee } = Object, m = globalThis, h = m.trustedTypes, g = h ? h.emptyScript : "", te = m.reactiveElementPolyfillSupport, _ = (e, t) => e, v = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? g : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ne = (e, t) => !l(e, t), re = {
	attribute: !0,
	type: String,
	converter: v,
	reflect: !1,
	useDefault: !1,
	hasChanged: ne
};
Symbol.metadata ??= Symbol("metadata"), m.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var y = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = re) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? re;
	}
	static _$Ei() {
		if (this.hasOwnProperty(_("elementProperties"))) return;
		let e = ee(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(_("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(_("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? v : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? v : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ne)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[_("elementProperties")] = /* @__PURE__ */ new Map(), y[_("finalized")] = /* @__PURE__ */ new Map(), te?.({ ReactiveElement: y }), (m.reactiveElementVersions ??= []).push("2.1.2");
// ../../repo-template/frontend-template/node_modules/lit-html/lit-html.js
var b = globalThis, ie = (e) => e, ae = b.trustedTypes, oe = ae ? ae.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, se = "$lit$", ce = `lit$${Math.random().toFixed(9).slice(2)}$`, le = "?" + ce, ue = `<${le}>`, de = document, fe = () => de.createComment(""), pe = (e) => e === null || typeof e != "object" && typeof e != "function", me = Array.isArray, he = (e) => me(e) || typeof e?.[Symbol.iterator] == "function", ge = "[ 	\n\f\r]", _e = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, et = /-->/g, tt = />/g, nt = RegExp(`>|${ge}(?:([^\\s"'>=/]+)(${ge}*=${ge}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`, "g"), rt = /'/g, it = /"/g, at = /^(?:script|style|textarea|title)$/i, ot = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), x = ot(1), S = ot(2), st = Symbol.for("lit-noChange"), C = Symbol.for("lit-nothing"), ct = /* @__PURE__ */ new WeakMap(), lt = de.createTreeWalker(de, 129);
function ut(e, t) {
	if (!me(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return oe === void 0 ? t : oe.createHTML(t);
}
var dt = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = _e;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === _e ? c[1] === "!--" ? o = et : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = nt) : (at.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = nt) : o = tt : o === nt ? c[0] === ">" ? (o = i ?? _e, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? nt : c[3] === "\"" ? it : rt) : o === it || o === rt ? o = nt : o === et || o === tt ? o = _e : (o = nt, i = void 0);
		let d = o === nt && e[t + 1].startsWith("/>") ? " " : "";
		a += o === _e ? n + ue : l >= 0 ? (r.push(s), n.slice(0, l) + se + n.slice(l) + ce + d) : n + ce + (l === -2 ? t : d);
	}
	return [ut(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, ft = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = dt(t, n);
		if (this.el = e.createElement(l, r), lt.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = lt.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(se)) {
					let t = u[o++], n = i.getAttribute(e).split(ce), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? T : r[1] === "?" ? gt : r[1] === "@" ? _t : ht
					}), i.removeAttribute(e);
				} else e.startsWith(ce) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (at.test(i.tagName)) {
					let e = i.textContent.split(ce), t = e.length - 1;
					if (t > 0) {
						i.textContent = ae ? ae.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], fe()), lt.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], fe());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === le) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(ce, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += ce.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = de.createElement("template");
		return n.innerHTML = e, n;
	}
};
function pt(e, t, n = e, r) {
	if (t === st) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = pe(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = pt(e, i._$AS(e, t.values), i, r)), t;
}
var mt = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? de).importNode(t, !0);
		lt.currentNode = r;
		let i = lt.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new w(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new en(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = lt.nextNode(), a++);
		}
		return lt.currentNode = de, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, w = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = C, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = pt(this, e, t), pe(e) ? e === C || e == null || e === "" ? (this._$AH !== C && this._$AR(), this._$AH = C) : e !== this._$AH && e !== st && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? he(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== C && pe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(de.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = ft.createElement(ut(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new mt(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ct.get(e.strings);
		return t === void 0 && ct.set(e.strings, t = new ft(e)), t;
	}
	k(t) {
		me(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(fe()), this.O(fe()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ie(e).nextSibling;
			ie(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, ht = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = C, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = C;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = pt(this, e, t, 0), (a = !pe(e) || e !== this._$AH && e !== st) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = pt(this, r[n + o], t, o)) === st && (s = this._$AH[o]), a ||= !pe(s) || s !== this._$AH[o], s === C ? e = C : e !== C && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === C ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, T = class extends ht {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === C ? void 0 : e;
	}
}, gt = class extends ht {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== C);
	}
}, _t = class extends ht {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = pt(this, e, t, 0) ?? C) === st) return;
		let n = this._$AH, r = e === C && n !== C || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== C && (n === C || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, en = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		pt(this, e);
	}
};
(0, b.litHtmlPolyfillSupport)?.(ft, w), (b.litHtmlVersions ??= []).push("3.3.3");
var tn = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new w(t.insertBefore(fe(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, nn = globalThis, E = class extends y {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = tn(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return st;
	}
};
E._$litElement$ = !0, E.finalized = !0, nn.litElementHydrateSupport?.({ LitElement: E }), (0, nn.litElementPolyfillSupport)?.({ LitElement: E }), (nn.litElementVersions ??= []).push("4.2.2");
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/custom-element.js
var rn = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, an = {
	attribute: !0,
	type: String,
	converter: v,
	reflect: !1,
	hasChanged: ne
}, on = (e = an, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function D(e) {
	return (t, n) => typeof n == "object" ? on(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/state.js
function O(e) {
	return D({
		...e,
		state: !0,
		attribute: !1
	});
}
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/base.js
var sn = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n), cn = "faserf-theme", ln = "faserf-oled", un = "data-faserf-eco", dn = "data-faserf-brand", fn = "data-faserf-theme", pn = "data-faserf-oled", mn = [
	"faserf_addon_theme",
	"faserf_theme",
	"faserf-theme-pref",
	"theme"
];
function hn(e) {
	if (!e) return null;
	let t = e.trim().toLowerCase();
	return t === "auto" ? { theme: "auto" } : t === "light" ? {
		theme: "light",
		oled: !1
	} : t === "dark" ? { theme: "dark" } : t === "glass" ? {
		theme: "dark",
		oled: !1
	} : t === "minimal" ? {
		theme: "light",
		oled: !1
	} : t === "oled" ? {
		theme: "dark",
		oled: !0
	} : null;
}
function gn(e) {
	try {
		return globalThis.localStorage?.getItem(e) ?? null;
	} catch {
		return null;
	}
}
function _n(e, t) {
	try {
		globalThis.localStorage?.setItem(e, t);
	} catch {}
}
function er(e) {
	let t = e.trim().toLowerCase();
	if (!t) return null;
	let n = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);
	if (n) {
		let e = n[1], t = e.length === 3 ? e.split("").map((e) => e + e).join("") : e, r = Number.parseInt(t.slice(0, 2), 16) / 255, i = Number.parseInt(t.slice(2, 4), 16) / 255, a = Number.parseInt(t.slice(4, 6), 16) / 255;
		return .2126 * r + .7152 * i + .0722 * a;
	}
	let r = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/.exec(t);
	if (r) {
		let e = Number(r[1]) / 255, t = Number(r[2]) / 255, n = Number(r[3]) / 255;
		return .2126 * e + .7152 * t + .0722 * n;
	}
	let i = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(t);
	if (i) {
		let e = i[2] === "%" ? Number(i[1]) / 100 : Number(i[1]);
		return Math.max(0, Math.min(1, e * e));
	}
	let a = /^hsla?\(\s*[\d.]+(?:deg|rad|turn|grad)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/.exec(t);
	if (a) {
		let e = Number(a[2]) / 100;
		return Math.max(0, Math.min(1, e));
	}
	return null;
}
function tr(e, t) {
	if (typeof e?.themes?.darkMode == "boolean") return e.themes.darkMode;
	let n = t ?? globalThis.document?.documentElement;
	if (n && typeof globalThis.getComputedStyle == "function") {
		let e = er(globalThis.getComputedStyle(n).getPropertyValue("--primary-background-color"));
		if (e !== null) return e < .5;
	}
	return null;
}
function nr(e, t, n) {
	if (e === "light") return "light";
	if (e === "dark") return "dark";
	let r = tr(t, n);
	return r === null ? typeof globalThis.matchMedia == "function" && globalThis.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark" : r ? "dark" : "light";
}
function rr(e = globalThis.document?.documentElement ?? null) {
	let t = gn(cn), n = gn(ln), r = hn(t);
	if (r) {
		let e = n === "1" || n !== "0" && !!r.oled;
		return t !== r.theme && _n(cn, r.theme), n === null && r.oled !== void 0 && _n(ln, e ? "1" : "0"), {
			theme: r.theme,
			oled: e
		};
	}
	for (let e of mn) {
		let t = hn(gn(e));
		if (t) {
			let e = !!t.oled;
			return _n(cn, t.theme), _n(ln, e ? "1" : "0"), {
				theme: t.theme,
				oled: e
			};
		}
	}
	let i = hn(e?.getAttribute("data-theme"));
	if (i) {
		let e = !!i.oled;
		return _n(cn, i.theme), _n(ln, e ? "1" : "0"), {
			theme: i.theme,
			oled: e
		};
	}
	return {
		theme: "auto",
		oled: n === "1"
	};
}
function ir(e, t, n) {
	let r = n?.root ?? globalThis.document?.documentElement ?? null, i = nr(e, n?.hass, r), a = i === "dark" && t;
	return n?.persist !== !1 && (_n(cn, e), _n(ln, t ? "1" : "0")), r && (r.setAttribute(fn, e), r.style.colorScheme = i, a ? r.setAttribute(pn, "") : r.removeAttribute(pn), n?.eco && r.setAttribute(un, n.eco), n?.brand && r.setAttribute(dn, n.brand), r.dispatchEvent(new CustomEvent("faserf:theme-change", {
		bubbles: !0,
		detail: {
			theme: e,
			oled: t,
			resolved: i
		}
	}))), {
		theme: e,
		oled: t,
		resolved: i
	};
}
function ar(e, t) {
	if (typeof globalThis.matchMedia != "function") return () => void 0;
	let n = globalThis.matchMedia("(prefers-color-scheme: light)"), r = () => {
		let n = rr(t?.root);
		n.theme === "auto" && e(ir("auto", n.oled, {
			root: t?.root,
			hass: t?.hass,
			persist: !1
		}));
	};
	return n.addEventListener?.("change", r), () => n.removeEventListener?.("change", r);
}
function or(e) {
	if (e && typeof e == "string") try {
		return Intl.getCanonicalLocales(e.replace("_", "-"))[0];
	} catch {}
}
function sr(e) {
	if (typeof e == "string") return or(e) ?? sr();
	let t = e ?? {}, n = t.hass ?? (t.locale && typeof t.locale == "object" ? t : void 0), r = [
		typeof t.locale == "string" ? t.locale : void 0,
		n?.locale && typeof n.locale == "object" ? n.locale.language : void 0,
		n?.language ?? (typeof t.language == "string" ? t.language : void 0),
		typeof document < "u" ? document.documentElement?.lang : void 0,
		typeof navigator < "u" ? navigator.language : void 0
	];
	for (let e of r) {
		let t = or(e);
		if (t) return t;
	}
	return "en";
}
function cr(e) {
	return e == null ? !0 : typeof e == "string" ? e.trim() === "" : typeof e == "number" ? !Number.isFinite(e) : e instanceof Date && Number.isNaN(e.getTime());
}
function lr(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "bigint") return Number(e);
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
function ur(e) {
	if (e == null || e === "") return null;
	let t = e instanceof Date ? e : new Date(e);
	return Number.isNaN(t.getTime()) ? null : t;
}
function dr(e) {
	let { locale: t, hass: n, fallback: r, ...i } = e ?? {};
	return {
		locale: sr({
			locale: t,
			hass: n
		}),
		fallback: r ?? "—",
		intl: i
	};
}
function fr(e, t) {
	let { locale: n, fallback: r, intl: i } = dr(t), a = lr(e);
	if (a === null) return r;
	try {
		return new Intl.NumberFormat(n, {
			maximumFractionDigits: 2,
			...i
		}).format(a);
	} catch {
		return String(a);
	}
}
function pr(e, t) {
	let { locale: n, fallback: r, intl: i } = dr(t), a = ur(e);
	if (!a) return r;
	let o = Object.keys(i).some((e) => e !== "timeZone" && e !== "hour12");
	try {
		return new Intl.DateTimeFormat(n, o ? i : {
			dateStyle: "medium",
			...i
		}).format(a);
	} catch {
		return a.toISOString();
	}
}
function mr(e, t) {
	let n = t?.fallback ?? "—";
	if (cr(e)) return n;
	if (typeof e == "string") {
		let t = e.trim();
		return t === "undefined" || t === "null" || t === "NaN" || t === "Invalid Date" || t === "[object Object]" ? n : e;
	}
	if (typeof e == "number" || typeof e == "bigint") return fr(e, t);
	if (typeof e == "boolean") return e ? "✓" : "✗";
	if (e instanceof Date) return function(e, t) {
		return pr(e, {
			dateStyle: "medium",
			timeStyle: "short",
			...t
		});
	}(e, t);
	if (Array.isArray(e)) {
		let r = e.map((e) => mr(e, {
			...t,
			fallback: ""
		})).filter(Boolean);
		return r.length ? r.join(", ") : n;
	}
	if (typeof e == "object") {
		let r = e;
		for (let e of [
			"label",
			"name",
			"title",
			"value",
			"state"
		]) if (e in r && !cr(r[e]) && typeof r[e] != "object") return mr(r[e], t);
		let i = e.toString;
		if (i && i !== Object.prototype.toString) {
			let t = String(e);
			return t && t !== "[object Object]" ? t : n;
		}
		return n;
	}
	return n;
}
function hr(e, t = "Unexpected error") {
	if (cr(e)) return t;
	if (typeof e == "string") return e;
	if (e instanceof Error) return e.message || e.name || t;
	if (typeof e == "object") {
		let t = e;
		for (let e of [
			"message",
			"error",
			"detail",
			"statusText",
			"reason"
		]) {
			let n = t[e];
			if (typeof n == "string" && n.trim()) return n;
			if (n && typeof n == "object") {
				let e = hr(n, "");
				if (e) return e;
			}
		}
		if (typeof t.status == "number") return `HTTP ${t.status}`;
	}
	return mr(e, { fallback: t });
}
// ../../repo-template/frontend-template/ui-core/dist/components/states.js
var gr, _r, ei, ti = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ni = class extends E {
	constructor() {
		super(...arguments), this.heading = "No data available", this.description = "", this.actionLabel = "";
	}
	render() {
		return x`
      <div class="wrap" role="status" data-faserf-empty>
        <h3>${this.heading}</h3>
        ${this.description ? x`<p>${this.description}</p>` : null}
        <slot></slot>
        ${this.actionLabel ? x`
              <button
                type="button"
                @click=${() => this.dispatchEvent(new CustomEvent("action", {
			bubbles: !0,
			composed: !0
		}))}
              >
                ${this.actionLabel}
              </button>
            ` : null}
      </div>
    `;
	}
};
gr = ni, gr.styles = o`
    :host {
      display: block;
    }
    .wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: var(--faserf-space-xs, 0.5rem);
      padding: var(--faserf-space-2xl, 2.5rem) var(--faserf-space-md, 1rem);
      border: 1px dashed var(--faserf-border, rgba(127, 127, 127, 0.28));
      border-radius: var(--faserf-radius-lg, 18px);
      background: var(--faserf-surface, transparent);
      color: var(--faserf-text-muted, #94a3b8);
    }
    h3 {
      margin: 0;
      font-size: var(--faserf-text-base, 1rem);
      font-weight: 600;
      color: var(--faserf-text, #f3f6fb);
    }
    p {
      margin: 0;
      max-width: 44ch;
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    button {
      margin-top: var(--faserf-space-xs, 0.5rem);
      appearance: none;
      border: 1px solid transparent;
      border-radius: var(--faserf-radius-full, 999px);
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-lg, 1.25rem);
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
      font: inherit;
      font-size: var(--faserf-text-sm, 0.875rem);
      font-weight: 600;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `, ti([D({ type: String })], ni.prototype, "heading", void 0), ti([D({ type: String })], ni.prototype, "description", void 0), ti([D({
	type: String,
	attribute: "action-label"
})], ni.prototype, "actionLabel", void 0);
var ri = class extends E {
	constructor() {
		super(...arguments), this.heading = "Something went wrong", this.message = "", this.retryLabel = "Retry", this.hideRetry = !1;
	}
	_onRetry() {
		this.dispatchEvent(new CustomEvent("retry", {
			bubbles: !0,
			composed: !0
		})), this.dispatchEvent(new CustomEvent("faserf-retry", {
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return x`
      <div class="wrap" role="alert" data-faserf-error>
        <h3>${this.heading}</h3>
        ${this.message ? x`<p>${this.message}</p>` : null}
        <slot></slot>
        ${this.hideRetry ? null : x`<button type="button" data-retry-btn @click=${this._onRetry}>${this.retryLabel}</button>`}
      </div>
    `;
	}
};
_r = ri, _r.styles = o`
    :host {
      display: block;
    }
    .wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: var(--faserf-space-xs, 0.5rem);
      padding: var(--faserf-space-xl, 2rem) var(--faserf-space-md, 1rem);
      border: 1px solid color-mix(in oklch, var(--faserf-err, #ef4444) 40%, transparent);
      border-radius: var(--faserf-radius-lg, 18px);
      background: var(--faserf-err-soft, rgba(239, 68, 68, 0.08));
      color: var(--faserf-text, #f3f6fb);
    }
    h3 {
      margin: 0;
      font-size: var(--faserf-text-base, 1rem);
      font-weight: 700;
      color: var(--faserf-err, #ef4444);
    }
    p {
      margin: 0;
      max-width: 48ch;
      font-size: var(--faserf-text-sm, 0.875rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    button {
      margin-top: var(--faserf-space-xs, 0.5rem);
      appearance: none;
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      border-radius: var(--faserf-radius-full, 999px);
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-lg, 1.25rem);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.16));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-sm, 0.875rem);
      font-weight: 600;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `, ti([D({ type: String })], ri.prototype, "heading", void 0), ti([D({ type: String })], ri.prototype, "message", void 0), ti([D({
	type: String,
	attribute: "retry-label"
})], ri.prototype, "retryLabel", void 0), ti([D({
	type: Boolean,
	attribute: "hide-retry"
})], ri.prototype, "hideRetry", void 0);
var ii = class extends E {
	constructor() {
		super(...arguments), this.count = 3, this.height = "1.25rem", this.label = "Loading…";
	}
	render() {
		let e = Array.from({ length: Math.max(1, this.count) });
		return x`
      <div class="stack" role="status" aria-busy="true" aria-label=${this.label} data-faserf-skeleton>
        ${e.map(() => x`<div class="bar" style=${`--skeleton-height:${this.height}`}></div>`)}
      </div>
    `;
	}
};
ei = ii, ei.styles = o`
    :host {
      display: block;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-xs, 0.5rem);
    }
    .bar {
      position: relative;
      overflow: hidden;
      border-radius: var(--faserf-radius-sm, 10px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.14));
      height: var(--skeleton-height, 1.25rem);
    }
    .bar::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        color-mix(in oklch, var(--faserf-text, #ffffff) 12%, transparent) 50%,
        transparent 100%
      );
      animation: shimmer 1.35s var(--faserf-ease-standard, ease) infinite;
    }
    @keyframes shimmer {
      from {
        transform: translate3d(-100%, 0, 0);
      }
      to {
        transform: translate3d(100%, 0, 0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bar::after {
        animation: none;
      }
    }
  `, ti([D({ type: Number })], ii.prototype, "count", void 0), ti([D({ type: String })], ii.prototype, "height", void 0), ti([D({ type: String })], ii.prototype, "label", void 0), customElements.get("faserf-empty-state") || customElements.define("faserf-empty-state", ni), customElements.get("faserf-error-state") || customElements.define("faserf-error-state", ri), customElements.get("faserf-skeleton") || customElements.define("faserf-skeleton", ii);
// ../../repo-template/frontend-template/ui-core/dist/tokens.generated.js
var ai = {
	snappy: {
		cssVar: "--faserf-spring-snappy",
		linear: "linear(0, 0.0085 1.7%, 0.0318 3.3%, 0.1101 6.7%, 0.5267 19.2%, 0.7155 25.8%, 0.8516 32.5%, 0.9387 39.2%, 0.9921 46.7%, 1.0096 51.7%, 1.0177 56.7%, 1.019 65.8%, 1)",
		durationMs: 356
	},
	fluid: {
		cssVar: "--faserf-spring-fluid",
		linear: "linear(0, 0.0194 2.5%, 0.0901 5.8%, 0.5185 19.2%, 0.6956 25.8%, 0.8229 32.5%, 0.9062 39.2%, 0.9407 43.3%, 0.965 47.5%, 0.9841 52.5%, 0.9967 58.3%, 1.005 71.7%, 1)",
		durationMs: 468
	},
	bouncy: {
		cssVar: "--faserf-spring-bouncy",
		linear: "linear(0, 0.0279 2.5%, 0.1319 5.8%, 0.6487 16.7%, 0.8779 22.5%, 1.0082 27.5%, 1.08 32.5%, 1.104 36.7%, 1.1031 41.7%, 1.0181 60%, 0.993 70%, 0.9889 80%, 1)",
		durationMs: 484
	},
	playerSheet: {
		cssVar: "--faserf-spring-player-sheet",
		linear: "linear(0, 0.0209 2.5%, 0.0726 5%, 0.4553 17.5%, 0.627 24.2%, 0.7536 30.8%, 0.85 38.3%, 0.8937 43.3%, 0.9252 48.3%, 0.9509 54.2%, 0.968 60%, 0.9896 75%, 1)",
		durationMs: 630
	},
	tabPill: {
		cssVar: "--faserf-spring-tab-pill",
		linear: "linear(0, 0.0076 1.7%, 0.0285 3.3%, 0.1005 6.7%, 0.5608 20.8%, 0.7464 27.5%, 0.8811 34.2%, 0.9673 40.8%, 0.995 44.2%, 1.0183 48.3%, 1.0316 52.5%, 1.038 57.5%, 1.0356 65%, 1)",
		durationMs: 426
	},
	spatialSnappy: {
		cssVar: "--faserf-spring-spatial-snappy",
		linear: "linear(0, 0.0034 0.8%, 0.0284 2.5%, 0.1332 5.8%, 0.6399 16.7%, 0.8329 21.7%, 0.9672 26.7%, 1.0452 31.7%, 1.0756 35.8%, 1.0831 40.8%, 1.0718 45.8%, 1.0183 60%, 0.9998 68.3%, 0.993 80%, 1)",
		durationMs: 380
	},
	spatialStandard: {
		cssVar: "--faserf-spring-spatial-standard",
		linear: "linear(0, 0.0085 1.7%, 0.0317 3.3%, 0.1099 6.7%, 0.526 19.2%, 0.7148 25.8%, 0.851 32.5%, 0.9383 39.2%, 0.9919 46.7%, 1.0095 51.7%, 1.0177 56.7%, 1.0191 65.8%, 1)",
		durationMs: 416
	},
	spatialGentle: {
		cssVar: "--faserf-spring-spatial-gentle",
		linear: "linear(0, 0.0186 2.5%, 0.0863 5.8%, 0.4997 19.2%, 0.6738 25.8%, 0.8013 32.5%, 0.8873 39.2%, 0.9241 43.3%, 0.9552 48.3%, 0.9756 53.3%, 0.99 59.2%, 1.0022 73.3%, 1)",
		durationMs: 508
	},
	pressScale: {
		cssVar: "--faserf-spring-press-scale",
		linear: "linear(0, 0.0052 0.8%, 0.0436 2.5%, 0.1547 5%, 0.694 13.3%, 0.9213 17.5%, 1.0727 21.7%, 1.1113 23.3%, 1.1478 25.8%, 1.1623 28.3%, 1.1555 31.7%, 1.1294 35%, 1.0187 45.8%, 0.9917 50%, 0.9773 54.2%, 0.9747 60.8%, 1.003 81.7%, 1)",
		durationMs: 322
	},
	transportPress: {
		cssVar: "--faserf-spring-transport-press",
		linear: "linear(0, 0.0034 0.8%, 0.0282 2.5%, 0.1329 5.8%, 0.6454 16.7%, 0.8425 21.7%, 0.9796 26.7%, 1.0587 31.7%, 1.0884 35.8%, 1.0945 40%, 1.0826 45%, 1.018 60%, 0.9977 68.3%, 0.991 79.2%, 1)",
		durationMs: 378
	},
	nextKick: {
		cssVar: "--faserf-spring-next-kick",
		linear: "linear(0, 0.0052 0.8%, 0.043 2.5%, 0.1522 5%, 0.6793 13.3%, 0.9017 17.5%, 1.0515 21.7%, 1.1285 25.8%, 1.1474 29.2%, 1.1395 32.5%, 1.0177 46.7%, 0.9943 50.8%, 0.9818 55%, 0.979 61.7%, 1.0023 83.3%, 1)",
		durationMs: 534
	},
	glyphSwap: {
		cssVar: "--faserf-spring-glyph-swap",
		linear: "linear(0, 0.0049 0.8%, 0.0411 2.5%, 0.1453 5%, 0.6958 14.2%, 0.8991 18.3%, 1.035 22.5%, 1.106 26.7%, 1.1255 30%, 1.1215 33.3%, 1.0178 48.3%, 0.9987 52.5%, 0.9867 57.5%, 0.9846 64.2%, 1.0011 85.8%, 1)",
		durationMs: 608
	},
	pauseShrink: {
		cssVar: "--faserf-spring-pause-shrink",
		linear: "linear(0, 0.008 1.7%, 0.0301 3.3%, 0.1052 6.7%, 0.5437 20%, 0.7307 26.7%, 0.866 33.3%, 0.9525 40%, 0.9807 43.3%, 1.0047 47.5%, 1.019 51.7%, 1.027 56.7%, 1.0268 65%, 1)",
		durationMs: 556
	},
	navRepulsion: {
		cssVar: "--faserf-spring-nav-repulsion",
		linear: "linear(0, 0.0415 1.7%, 0.1519 3.3%, 1.0837 12.5%, 1.2326 15%, 1.3018 17.5%, 1.3081 19.2%, 1.2885 20.8%, 0.9827 30.8%, 0.9331 33.3%, 0.9139 35%, 0.9052 36.7%, 0.9137 40%, 1.0026 49.2%, 1.019 51.7%, 1.029 55%, 1.0256 59.2%, 1.0001 67.5%, 0.9917 72.5%, 1.0025 90.8%, 1)",
		durationMs: 1036
	},
	containerMorph: {
		cssVar: "--faserf-spring-container-morph",
		linear: "linear(0, 0.0194 2.5%, 0.0905 5.8%, 0.5291 19.2%, 0.712 25.8%, 0.8289 31.7%, 0.9177 38.3%, 0.9537 42.5%, 0.9783 46.7%, 0.9965 51.7%, 1.0062 56.7%, 1.0109 68.3%, 1)",
		durationMs: 452
	},
	focusGlide: {
		cssVar: "--faserf-spring-focus-glide",
		linear: "linear(0, 0.0085 1.7%, 0.0318 3.3%, 0.1101 6.7%, 0.5267 19.2%, 0.7155 25.8%, 0.8516 32.5%, 0.9387 39.2%, 0.9921 46.7%, 1.0096 51.7%, 1.0177 56.7%, 1.019 65.8%, 1)",
		durationMs: 356
	},
	dragSettle: {
		cssVar: "--faserf-spring-drag-settle",
		linear: "linear(0, 0.0079 1.7%, 0.0297 3.3%, 0.1042 6.7%, 0.5689 20.8%, 0.7513 27.5%, 0.8682 33.3%, 0.9559 40%, 0.9844 43.3%, 1.0086 47.5%, 1.0229 51.7%, 1.0305 56.7%, 1.0294 65%, 1)",
		durationMs: 364
	},
	predictiveBack: {
		cssVar: "--faserf-spring-predictive-back",
		linear: "linear(0, 0.0071 1.7%, 0.0264 3.3%, 0.0911 6.7%, 0.485 20.8%, 0.6612 28.3%, 0.7783 35%, 0.87 42.5%, 0.9059 46.7%, 0.9379 51.7%, 0.9635 57.5%, 0.98 63.3%, 0.9976 77.5%, 1)",
		durationMs: 362
	}
};
// ../../repo-template/frontend-template/ui-core/dist/motion.js
function oi(e, t, n = 1) {
	return Number((2 * e * Math.sqrt(t * n)).toFixed(2));
}
oi(.78, 520), oi(.86, 320), oi(.58, 420);
function k(e) {
	let t = globalThis.document;
	if (!t || typeof t.startViewTransition != "function" || typeof globalThis.matchMedia == "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) try {
		let t = e();
		return t instanceof Promise ? t.then(() => void 0) : Promise.resolve();
	} catch (e) {
		return Promise.reject(e);
	}
	try {
		let n = t.startViewTransition(() => e());
		return Promise.resolve(n?.finished ?? n?.updateCallbackDone).then(() => void 0, () => void 0);
	} catch {
		let t = e();
		return t instanceof Promise ? t.then(() => void 0) : Promise.resolve();
	}
}
[
	{
		name: "private_key",
		pattern: "-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\\s\\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----",
		replacement: "[REDACTED_PRIVATE_KEY]",
		ignore_case: !1
	},
	{
		name: "github_token",
		pattern: "\\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,255}\\b|\\bgithub_pat_[A-Za-z0-9_]{20,255}\\b",
		replacement: "[REDACTED_TOKEN]",
		ignore_case: !1
	},
	{
		name: "jwt",
		pattern: "\\beyJ[A-Za-z0-9_-]{8,}\\.eyJ[A-Za-z0-9_-]{8,}\\.[A-Za-z0-9_-]{8,}\\b",
		replacement: "[REDACTED_TOKEN]",
		ignore_case: !1
	},
	{
		name: "known_api_token",
		pattern: "\\b(?:sk-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|\\d{8,10}:[A-Za-z0-9_-]{35})\\b",
		replacement: "[REDACTED_TOKEN]",
		ignore_case: !1
	},
	{
		name: "auth_header",
		pattern: "((?:Authorization|X-Api-Key|X-Auth-Token|Cookie|Set-Cookie)\\s*[:=]\\s*(?:(?:Bearer|Basic|Token)\\s+)?)([^\\s;\"']+)",
		replacement: "$1[REDACTED_TOKEN]",
		ignore_case: !0
	},
	{
		name: "bearer_inline",
		pattern: "(\\bBearer\\s+)([A-Za-z0-9._~+/=-]{8,})",
		replacement: "$1[REDACTED_TOKEN]",
		ignore_case: !0
	},
	{
		name: "url_credentials",
		pattern: "\\b([a-zA-Z][a-zA-Z0-9+.-]*://)([^:@/\\s]+):([^@/\\s]+)@",
		replacement: "$1[REDACTED_CRED]@",
		ignore_case: !1
	},
	{
		name: "kv_secret",
		pattern: "((?:password|passwd|pwd|secret|token|api[_-]?key|access_token|refresh_token|client_secret|pin|passphrase|session_id|session_token|cookie)\\s*[:=]\\s*['\"]?)([^\\s'\",;}\\]]+)",
		replacement: "$1[REDACTED_SECRET]",
		ignore_case: !0
	},
	{
		name: "private_domain",
		pattern: "\\b[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\\.[a-zA-Z0-9-]+)*\\.(?:tailnet\\.[a-zA-Z0-9.-]+|ts\\.net|local|lan|home\\.arpa|internal|fritz\\.box)\\b",
		replacement: "[REDACTED_HOST]",
		ignore_case: !0
	},
	{
		name: "email",
		pattern: "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b",
		replacement: "[REDACTED_EMAIL]",
		ignore_case: !1
	},
	{
		name: "ipv4",
		pattern: "\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b",
		replacement: "[REDACTED_IP]",
		ignore_case: !1
	},
	{
		name: "mac",
		pattern: "\\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\\b",
		replacement: "[REDACTED_MAC]",
		ignore_case: !1
	},
	{
		name: "uuid",
		pattern: "\\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\\b",
		replacement: "[REDACTED_UUID]",
		ignore_case: !1
	},
	{
		name: "unix_user_path",
		pattern: "(?:/home|/Users)/[^/\\s]+",
		replacement: "/home/[REDACTED_USER]",
		ignore_case: !1
	},
	{
		name: "win_user_path",
		pattern: "C:\\\\Users\\\\[^\\\\\\s]+",
		replacement: "C:\\Users\\[REDACTED_USER]",
		ignore_case: !0
	}
].map((e) => [new RegExp(e.pattern, e.ignore_case ? "gi" : "g"), e.replacement]);
// ../../repo-template/frontend-template/ui-core/dist/settings-pillars.js
var si = [
	"media_cinema",
	"music_player",
	"video_hub",
	"streaming_hub",
	"hermes_agents",
	"remote_cast_handoff",
	"automations_messaging",
	"plugins_extensions"
];
(function(e = "web_pwa") {
	let t = [];
	return e === "android_tv" || e === "android_phone" ? t.push({
		id: "os_settings",
		label: "Android Settings",
		iconKey: "android_settings",
		order: 0
	}) : e === "windows_desktop" && t.push({
		id: "os_settings",
		label: "Windows Settings",
		iconKey: "android_settings",
		order: 0
	}), t.push({
		id: "launcher_settings",
		label: "Launcher Settings",
		iconKey: "launcher",
		order: 1
	}, {
		id: "in_app_settings",
		label: "In-App Settings",
		iconKey: "apps",
		order: 2,
		modules: si
	}, {
		id: "updates",
		label: "Updates",
		iconKey: "updates",
		order: 3,
		defaultHiddenInLauncher: !0
	}, {
		id: "about",
		label: "About",
		iconKey: "about",
		order: 4
	}), t;
})("web_pwa");
// ../../repo-template/frontend-template/ui-core/dist/components/connector-badge.js
var ci, li = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ui = {
	connected: {
		label: "Connected",
		icon: "●",
		tone: "ok"
	},
	degraded: {
		label: "Degraded",
		icon: "◐",
		tone: "warn"
	},
	auth_required: {
		label: "Auth Required",
		icon: "!",
		tone: "err"
	},
	discovering: {
		label: "Discovering…",
		icon: "○",
		tone: "info"
	},
	unconfigured: {
		label: "Not Linked",
		icon: "○",
		tone: "muted"
	}
}, di = class extends E {
	constructor() {
		super(...arguments), this.service = "", this.label = "", this.status = "unconfigured", this.href = "", this.actionLabel = "";
	}
	_emit(e) {
		this.dispatchEvent(new CustomEvent(e, {
			bubbles: !0,
			composed: !0,
			detail: {
				service: this.service,
				status: this.status,
				href: this.href
			}
		}));
	}
	render() {
		let e = ui[this.status] ?? ui.unconfigured, t = this.label || this.service || "Service", n = typeof this.latencyMs == "number" && Number.isFinite(this.latencyMs) && this.latencyMs >= 0, r = this.status === "auth_required" ? "Re-auth" : this.status === "unconfigured" ? "Connect" : this.href ? "Open" : "", i = this.actionLabel || r, a = this.status === "auth_required" ? "reauth" : "connect";
		return x`
      <span
        class=${`badge ${e.tone}`}
        role="status"
        data-faserf-connector=${this.service || t}
        data-status=${this.status}
      >
        <span class="dot" aria-hidden="true">${e.icon}</span>
        <span class="label">${t}</span>
        <span class="meta">${e.label}${n ? ` · ${Math.round(this.latencyMs)}ms` : ""}</span>
        ${i && this.href && this.status === "connected" ? x`<a class="link" href=${this.href}>${i}</a>` : i ? x`
                <button type="button" class="action" @click=${() => this._emit(a)}>
                  ${i}
                </button>
              ` : null}
      </span>
    `;
	}
};
ci = di, ci.styles = o`
    :host {
      display: inline-block;
      max-width: 100%;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      max-width: 100%;
      padding: 0.35rem 0.75rem;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.28));
      background: var(--faserf-surface, rgba(25, 32, 46, 0.92));
      color: var(--faserf-text, #f3f6fb);
      font-size: var(--faserf-text-xs, 0.78rem);
      line-height: 1.25;
      vertical-align: middle;
    }
    .badge.ok {
      border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 42%, transparent);
      background: var(--faserf-ok-soft, rgba(34, 197, 94, 0.12));
    }
    .badge.warn {
      border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 45%, transparent);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.12));
    }
    .badge.err {
      border-color: color-mix(in oklch, var(--faserf-err, #ef4444) 48%, transparent);
      background: var(--faserf-err-soft, rgba(239, 68, 68, 0.12));
    }
    .badge.info {
      border-color: color-mix(in oklch, var(--faserf-info, #38bdf8) 45%, transparent);
      background: var(--faserf-info-soft, rgba(56, 189, 248, 0.12));
    }
    .dot {
      font-size: 0.7rem;
      font-weight: 800;
      flex: 0 0 auto;
    }
    .ok .dot {
      color: var(--faserf-ok, #22c55e);
    }
    .warn .dot {
      color: var(--faserf-warn, #f59e0b);
    }
    .err .dot {
      color: var(--faserf-err, #ef4444);
    }
    .info .dot {
      color: var(--faserf-info, #38bdf8);
    }
    .muted .dot {
      color: var(--faserf-text-muted, #94a3b8);
    }
    .label {
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .meta {
      color: var(--faserf-text-muted, #94a3b8);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .action,
    a.link {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: var(--faserf-tap-min, 44px);
      min-width: var(--faserf-tap-min, 44px);
      margin-block: -0.35rem;
      margin-inline-end: -0.5rem;
      padding: 0 0.7rem;
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.16));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-xs, 0.76rem);
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      white-space: nowrap;
    }
    .action:hover,
    a.link:hover {
      border-color: var(--faserf-accent, oklch(0.58 0.17 265));
    }
    .action:focus-visible,
    a.link:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `, li([D({ type: String })], di.prototype, "service", void 0), li([D({ type: String })], di.prototype, "label", void 0), li([D({ type: String })], di.prototype, "status", void 0), li([D({
	type: Number,
	attribute: "latency-ms"
})], di.prototype, "latencyMs", void 0), li([D({ type: String })], di.prototype, "href", void 0), li([D({
	type: String,
	attribute: "action-label"
})], di.prototype, "actionLabel", void 0), customElements.get("faserf-connector-badge") || customElements.define("faserf-connector-badge", di);
// ../../repo-template/frontend-template/ui-core/dist/components/peer-onboarding.js
var fi, pi = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, mi = class extends E {
	constructor() {
		super(...arguments), this.peers = [], this.scanning = !1, this.heading = "Connected FaserF Services", this.description = "Auto-discovered peers on your network via MQTT/mDNS.", this.allowManual = !0, this._manualUrl = "", this._manualError = "";
	}
	_onManualSubmit(e) {
		e.preventDefault();
		let t = this._manualUrl.trim();
		try {
			let e = new URL(t);
			if (e.protocol !== "http:" && e.protocol !== "https:") throw Error("URL must start with http:// or https://");
			this._manualError = "", this.dispatchEvent(new CustomEvent("manual-connect", {
				bubbles: !0,
				composed: !0,
				detail: { base_url: e.origin + e.pathname.replace(/\/$/, "") }
			})), this._manualUrl = "";
		} catch {
			this._manualError = "Enter a valid URL starting with http:// or https://";
		}
	}
	render() {
		return x`
      <section class="panel" aria-label=${this.heading} data-faserf-peer-onboarding>
        <div class="head">
          <div>
            <h3>${this.heading}</h3>
            <p class="sub">${this.description}</p>
          </div>
          <button
            type="button"
            @click=${() => this.dispatchEvent(new CustomEvent("refresh", {
			bubbles: !0,
			composed: !0
		}))}
          >
            ${this.scanning ? "Scanning…" : "Scan Again"}
          </button>
        </div>

        ${this.scanning && !this.peers.length ? x`<faserf-skeleton count="2" height="3.5rem" label="Scanning for peer services"></faserf-skeleton>` : this.peers.length ? x`
                <div class="peer-list">
                  ${this.peers.map((e) => x`
                      <article class="peer" data-peer=${e.service}>
                        <div class="peer-info">
                          <faserf-connector-badge
                            service=${e.service}
                            label=${`${e.service} (${e.instance_id})`}
                            status=${e.status ?? "unconfigured"}
                            .latencyMs=${e.latency_ms}
                            href=${e.base_url}
                            @connect=${() => this.dispatchEvent(new CustomEvent("pair", {
			bubbles: !0,
			composed: !0,
			detail: e
		}))}
                            @reauth=${() => this.dispatchEvent(new CustomEvent("reauth", {
			bubbles: !0,
			composed: !0,
			detail: e
		}))}
                          ></faserf-connector-badge>
                          <span class="peer-url">${e.base_url} · v${e.version}</span>
                          ${e.capabilities.length ? x`
                                <div class="chips">
                                  ${e.capabilities.map((e) => x`<span class="chip">${e.replace(/_/g, " ")}</span>`)}
                                </div>
                              ` : null}
                        </div>
                      </article>
                    `)}
                </div>
              ` : x`<div class="empty">No peers discovered yet. Start a peer service or add a URL manually below.</div>`}
        ${this.allowManual ? x`
              <form class="manual" novalidate @submit=${this._onManualSubmit}>
                <input
                  type="url"
                  required
                  placeholder="https://service.local:8080"
                  aria-label="Manual service URL"
                  .value=${this._manualUrl}
                  @input=${(e) => {
			this._manualUrl = e.target.value, this._manualError &&= "";
		}}
                />
                <button type="submit" class="primary">Add URL</button>
                ${this._manualError ? x`<p class="err-msg" role="alert">${this._manualError}</p>` : null}
              </form>
            ` : null}
      </section>
    `;
	}
};
fi = mi, fi.styles = o`
    :host {
      display: block;
    }
    .panel {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-md, 1rem);
      padding: var(--faserf-space-lg, 1.25rem);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.28));
      border-radius: var(--faserf-radius-lg, 18px);
      background: var(--faserf-surface, #141923);
      color: var(--faserf-text, #f3f6fb);
    }
    .head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      flex-wrap: wrap;
    }
    h3 {
      margin: 0;
      font-size: var(--faserf-text-base, 1rem);
      font-weight: 700;
    }
    .sub {
      margin: 0.25rem 0 0;
      font-size: var(--faserf-text-xs, 0.8rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .peer-list {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-sm, 0.75rem);
    }
    .peer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      flex-wrap: wrap;
      padding: 0.85rem 1rem;
      border-radius: var(--faserf-radius-md, 14px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.24));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.08));
    }
    .peer-info {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      min-width: 0;
      flex: 1 1 200px;
    }
    .peer-url {
      font-size: var(--faserf-text-xs, 0.76rem);
      color: var(--faserf-text-muted, #94a3b8);
      font-family: var(--faserf-font-mono, ui-monospace, monospace);
      word-break: break-all;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.3rem;
    }
    .chip {
      padding: 0.15rem 0.5rem;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.18));
      font-size: 0.72rem;
      color: var(--faserf-text-muted, #cbd5e1);
    }
    .empty {
      padding: 1.25rem;
      text-align: center;
      border: 1px dashed var(--faserf-border, rgba(127, 127, 127, 0.28));
      border-radius: var(--faserf-radius-md, 14px);
      color: var(--faserf-text-muted, #94a3b8);
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    form.manual {
      display: flex;
      gap: var(--faserf-space-xs, 0.5rem);
      flex-wrap: wrap;
      align-items: flex-start;
      padding-top: var(--faserf-space-xs, 0.5rem);
      border-top: 1px dashed var(--faserf-border, rgba(127, 127, 127, 0.24));
    }
    input[type="url"] {
      flex: 1 1 220px;
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 0.85rem;
      border-radius: var(--faserf-radius-md, 12px);
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.08));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    input[type="url"]:user-invalid {
      border-color: var(--faserf-err, #ef4444);
    }
    button {
      appearance: none;
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 1rem;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.16));
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-sm, 0.85rem);
      font-weight: 600;
      cursor: pointer;
    }
    button.primary {
      border-color: transparent;
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
    }
    button:focus-visible,
    input:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    .err-msg {
      width: 100%;
      margin: 0;
      font-size: var(--faserf-text-xs, 0.78rem);
      color: var(--faserf-err, #ef4444);
    }
  `, pi([D({ type: Array })], mi.prototype, "peers", void 0), pi([D({ type: Boolean })], mi.prototype, "scanning", void 0), pi([D({ type: String })], mi.prototype, "heading", void 0), pi([D({ type: String })], mi.prototype, "description", void 0), pi([D({
	type: Boolean,
	attribute: "allow-manual"
})], mi.prototype, "allowManual", void 0), pi([O()], mi.prototype, "_manualUrl", void 0), pi([O()], mi.prototype, "_manualError", void 0), customElements.get("faserf-peer-onboarding") || customElements.define("faserf-peer-onboarding", mi);
// ../../repo-template/frontend-template/ui-core/dist/components/app-shell.js
var hi, gi = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, _i = class extends E {
	constructor() {
		super(...arguments), this.heading = "", this.subtitle = "", this.hasNav = !1, this.headingLevel = 1;
	}
	_renderHeading() {
		if (!this.heading) return null;
		switch (this.headingLevel) {
			case 2: return x`<h2 class="title">${this.heading}</h2>`;
			case 3: return x`<h3 class="title">${this.heading}</h3>`;
			case 4: return x`<h4 class="title">${this.heading}</h4>`;
			case 5: return x`<h5 class="title">${this.heading}</h5>`;
			case 6: return x`<h6 class="title">${this.heading}</h6>`;
			default: return x`<h1 class="title">${this.heading}</h1>`;
		}
	}
	render() {
		return x`
      <a class="skip-link" href="#main-content">Skip to content</a>
      <header>
        <div class="brand">
          <slot name="brand"></slot>
          ${this.heading || this.subtitle ? x`
                <div class="titles">
                  ${this._renderHeading()}
                  ${this.subtitle ? x`<p class="subtitle">${this.subtitle}</p>` : null}
                </div>
              ` : null}
        </div>
        <div class="actions"><slot name="actions"></slot></div>
      </header>
      <div class=${`layout ${this.hasNav ? "has-nav" : ""}`}>
        <aside aria-label="Sidebar navigation"><slot name="nav"></slot></aside>
        <main id="main-content">
          <slot name="banners"></slot>
          <slot></slot>
          <slot name="footer"></slot>
        </main>
      </div>
      <div class="dock"><slot name="dock"></slot></div>
    `;
	}
};
hi = _i, hi.styles = o`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
      background: var(--faserf-bg, #0b0f17);
      color: var(--faserf-text, #f3f6fb);
    }
    header {
      position: sticky;
      top: 0;
      z-index: var(--faserf-z-sticky, 30);
      min-height: var(--faserf-nav-height, 3.75rem);
      padding: env(safe-area-inset-top, 0px) var(--faserf-space-md, 1rem) 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      background: var(--faserf-glass-elevated, var(--faserf-surface, rgba(16, 22, 32, 0.85)));
      border-bottom: 1px solid var(--faserf-glass-border, var(--faserf-border, rgba(127, 127, 127, 0.22)));
      backdrop-filter: var(--faserf-nav-blur, blur(20px) saturate(160%));
      -webkit-backdrop-filter: var(--faserf-nav-blur, blur(20px) saturate(160%));
    }
    .skip-link {
      position: absolute;
      inset-inline-start: 0.75rem;
      inset-block-start: -100%;
      z-index: var(--faserf-z-toast, 100);
      padding: 0.6rem 1rem;
      border-radius: var(--faserf-radius-md, 12px);
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
      font-weight: 600;
      text-decoration: none;
    }
    .skip-link:focus {
      inset-block-start: 0.75rem;
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: reduce) {
      header {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        background: var(--faserf-surface, #101620);
      }
    }
    .brand {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      min-width: 0;
    }
    .titles {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .title {
      margin: 0;
      font-size: var(--faserf-text-base, 1rem);
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .subtitle {
      margin: 0;
      font-size: var(--faserf-text-xs, 0.75rem);
      color: var(--faserf-text-muted, #94a3b8);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .layout {
      flex: 1;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      width: 100%;
      max-width: var(--faserf-container-max, 1200px);
      margin: 0 auto;
    }
    @media (min-width: 641px) {
      .layout.has-nav {
        grid-template-columns: 14rem minmax(0, 1fr);
      }
      .dock {
        display: none;
      }
    }
    aside {
      display: none;
      padding: var(--faserf-space-md, 1rem);
      border-inline-end: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
    }
    @media (min-width: 641px) {
      .layout.has-nav aside {
        display: block;
      }
    }
    main {
      padding: var(--faserf-space-md, 1rem);
      padding-bottom: calc(5.5rem + env(safe-area-inset-bottom, 0px));
      min-width: 0;
    }
    @media (min-width: 641px) {
      main {
        padding: var(--faserf-space-lg, 1.5rem);
      }
    }
    .dock {
      position: fixed;
      inset-inline: var(--faserf-space-sm, 0.75rem);
      bottom: max(var(--faserf-space-sm, 0.75rem), env(safe-area-inset-bottom, 0px));
      z-index: var(--faserf-z-sticky, 40);
      display: flex;
      justify-content: center;
      pointer-events: none;
    }
    .dock ::slotted(*) {
      pointer-events: auto;
    }
  `, gi([D({ type: String })], _i.prototype, "heading", void 0), gi([D({ type: String })], _i.prototype, "subtitle", void 0), gi([D({
	type: Boolean,
	attribute: "has-nav"
})], _i.prototype, "hasNav", void 0), gi([D({
	type: Number,
	attribute: "heading-level"
})], _i.prototype, "headingLevel", void 0), customElements.get("faserf-app-shell") || customElements.define("faserf-app-shell", _i);
// ../../repo-template/frontend-template/ui-core/dist/components/footer.js
var ea, ta = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, na = "https://github.com/FaserF", ra = "https://github.com/FaserF/repo-template", A = "AI Transparency: Artificial intelligence assists in developing, reviewing, and maintaining FaserF open-source repositories under human oversight.", ia = class extends E {
	constructor() {
		super(...arguments), this.repoUrl = ra, this.profileUrl = na, this.sponsorUrl = "", this.attributionUrl = ra, this.attributionLabel = "FaserF/repo-template", this.showAiNotice = !0, this.aiNotice = A;
	}
	render() {
		return x`
      <footer data-faserf-footer>
        <div class="extra"><slot></slot></div>
        <div class="links">
          <a href=${this.repoUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-repo>
            GitHub Repository ↗
          </a>
          <a href=${this.profileUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-profile>
            @FaserF ↗
          </a>
          ${this.sponsorUrl ? x`<a href=${this.sponsorUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-sponsor class="sponsor">♥ Support / Donate</a>` : null}
          <a href=${this.attributionUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-attribution>
            ${this.attributionLabel}
          </a>
        </div>
        ${this.showAiNotice ? x`<p class="ai" data-faserf-ai-notice>${this.aiNotice}</p>` : null}
      </footer>
    `;
	}
};
ea = ia, ea.styles = o`
    :host {
      display: block;
      margin-top: var(--faserf-space-xl, 2rem);
    }
    footer {
      border-top: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      padding: var(--faserf-space-lg, 1.5rem) var(--faserf-space-md, 1rem) calc(var(--faserf-space-lg, 1.5rem) + env(safe-area-inset-bottom, 0px));
      color: var(--faserf-text-muted, #94a3b8);
      font-size: var(--faserf-text-xs, 0.8rem);
      text-align: center;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--faserf-space-xs, 0.5rem) var(--faserf-space-md, 1rem);
    }
    a {
      color: var(--faserf-text-muted, #94a3b8);
      text-decoration: none;
      min-height: var(--faserf-tap-min, 44px);
      display: inline-flex;
      align-items: center;
      padding-inline: var(--faserf-space-2xs, 0.25rem);
      border-radius: var(--faserf-radius-sm, 8px);
    }
    a:hover {
      color: var(--faserf-accent-text, var(--faserf-accent, oklch(0.58 0.17 265)));
      text-decoration: underline;
    }
    a:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    .sponsor {
      color: var(--faserf-accent-text, var(--faserf-accent, oklch(0.58 0.17 265)));
      font-weight: 600;
    }
    .ai {
      margin: var(--faserf-space-sm, 0.75rem) auto 0;
      max-width: 60ch;
      line-height: 1.5;
      color: var(--faserf-text-subtle, #94a3b8);
    }
    .extra {
      margin-bottom: var(--faserf-space-sm, 0.75rem);
    }
  `, ta([D({
	type: String,
	attribute: "repo-url"
})], ia.prototype, "repoUrl", void 0), ta([D({
	type: String,
	attribute: "profile-url"
})], ia.prototype, "profileUrl", void 0), ta([D({
	type: String,
	attribute: "sponsor-url"
})], ia.prototype, "sponsorUrl", void 0), ta([D({
	type: String,
	attribute: "attribution-url"
})], ia.prototype, "attributionUrl", void 0), ta([D({
	type: String,
	attribute: "attribution-label"
})], ia.prototype, "attributionLabel", void 0), ta([D({
	type: Boolean,
	attribute: "show-ai-notice"
})], ia.prototype, "showAiNotice", void 0), ta([D({
	type: String,
	attribute: "ai-notice"
})], ia.prototype, "aiNotice", void 0), customElements.get("faserf-footer") || customElements.define("faserf-footer", ia);
// ../../repo-template/frontend-template/ui-core/dist/components/theme-switch.js
var aa, oa = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, sa = a(ai.tabPill.linear), ca = a(`${ai.tabPill.durationMs}ms`), la = class extends E {
	constructor() {
		super(...arguments), this.theme = "auto", this.oled = !1, this.hideOled = !1, this._onExternalChange = (e) => {
			let t = e.detail;
			t && (this.theme = t.theme, this.oled = t.oled);
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = rr();
		this.theme = e.theme, this.oled = e.oled, ir(this.theme, this.oled, { persist: !1 }), this._unwatch = ar((e) => {
			this.theme = e.theme, this.oled = e.oled;
		}), globalThis.document?.documentElement?.addEventListener("faserf:theme-change", this._onExternalChange);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._unwatch?.(), globalThis.document?.documentElement?.removeEventListener("faserf:theme-change", this._onExternalChange);
	}
	updated() {
		this._syncThumb();
	}
	_syncThumb() {
		let e = this.renderRoot.querySelector(".group"), t = e?.querySelector("[role=\"radio\"][aria-checked=\"true\"]");
		if (!e || !t) return;
		let n = t.offsetWidth;
		n > 0 && (e.style.setProperty("--thumb-x", `${t.offsetLeft}px`), e.style.setProperty("--thumb-w", `${n}px`), e.dataset.thumbReady = "true");
	}
	_selectTheme(e) {
		k(() => {
			this.theme = e;
			let t = ir(e, this.oled, { persist: !0 });
			this.dispatchEvent(new CustomEvent("change", {
				bubbles: !0,
				composed: !0,
				detail: t
			}));
		});
	}
	_toggleOled() {
		k(() => {
			this.oled = !this.oled;
			let e = ir(this.theme, this.oled, { persist: !0 });
			this.dispatchEvent(new CustomEvent("change", {
				bubbles: !0,
				composed: !0,
				detail: e
			}));
		});
	}
	_onRadioKeyDown(e, t) {
		let n = [
			"auto",
			"light",
			"dark"
		], r = -1;
		if (e.key === "ArrowRight" || e.key === "ArrowDown") r = (t + 1) % n.length;
		else if (e.key === "ArrowLeft" || e.key === "ArrowUp") r = (t - 1 + n.length) % n.length;
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = n.length - 1;
		else return;
		e.preventDefault();
		let i = n[r];
		this._selectTheme(i), this.renderRoot.querySelectorAll("[role=\"radio\"]")[r]?.focus();
	}
	render() {
		let e = [
			{
				id: "auto",
				label: "Auto"
			},
			{
				id: "light",
				label: "Light"
			},
			{
				id: "dark",
				label: "Dark"
			}
		], t = this.theme === "light";
		return x`
      <div class="group" role="radiogroup" aria-label="Color theme">
        <span class="thumb" aria-hidden="true"></span>
        ${e.map((e, t) => x`
            <button
              type="button"
              role="radio"
              data-theme-option=${e.id}
              aria-checked=${String(this.theme === e.id)}
              tabindex=${this.theme === e.id ? 0 : -1}
              @click=${() => this._selectTheme(e.id)}
              @keydown=${(e) => this._onRadioKeyDown(e, t)}
            >
              ${e.label}
            </button>
          `)}
      </div>
      ${this.hideOled ? null : x`
            <button
              type="button"
              class="oled"
              data-oled-toggle
              aria-pressed=${String(this.oled && !t)}
              ?disabled=${t}
              @click=${this._toggleOled}
            >
              OLED
            </button>
          `}
    `;
	}
};
aa = la, aa.styles = o`
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      flex-wrap: wrap;
    }
    .group {
      position: relative;
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.1));
      gap: 2px;
      isolation: isolate;
    }
    .thumb {
      position: absolute;
      top: 3px;
      bottom: 3px;
      left: 0;
      z-index: 0;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      pointer-events: none;
      opacity: 0;
      transform: translate3d(var(--thumb-x, 3px), 0, 0);
      width: var(--thumb-w, 0px);
      transition:
        transform var(--faserf-spring-tab-pill-dur, ${ca}) var(--faserf-spring-tab-pill, ${sa}),
        width var(--faserf-spring-tab-pill-dur, ${ca}) var(--faserf-spring-tab-pill, ${sa}),
        opacity var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease);
    }
    .group[data-thumb-ready="true"] .thumb {
      opacity: 1;
    }
    button {
      position: relative;
      z-index: 1;
      appearance: none;
      border: 1px solid transparent;
      background: transparent;
      color: var(--faserf-text-muted, oklch(0.712 0.012 286));
      font: inherit;
      font-size: var(--faserf-text-xs, 0.78rem);
      font-weight: 600;
      min-height: var(--faserf-tap-min, 44px);
      min-width: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-sm, 0.75rem);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition:
        color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        border-color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        transform var(--faserf-duration-xs, 120ms) var(--faserf-ease-emphasized, ease-out);
    }
    button:hover:not(:disabled) {
      color: var(--faserf-text, oklch(0.985 0 0));
    }
    button:active:not(:disabled) {
      transform: scale(0.97);
    }
    button[aria-pressed="true"],
    button[aria-checked="true"] {
      color: var(--faserf-on-accent, oklch(0.99 0 0));
    }
    .group:not([data-thumb-ready="true"]) button[aria-checked="true"],
    .oled[aria-pressed="true"] {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent, oklch(0.58 0.17 265)));
      outline-offset: 2px;
    }
    .oled {
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.1));
    }
    .oled:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    @media (prefers-reduced-motion: reduce) {
      .thumb,
      button {
        transition: none;
      }
      button:active:not(:disabled) {
        transform: none;
      }
    }
  `, oa([D({ type: String })], la.prototype, "theme", void 0), oa([D({ type: Boolean })], la.prototype, "oled", void 0), oa([D({
	type: Boolean,
	attribute: "hide-oled"
})], la.prototype, "hideOled", void 0), customElements.get("faserf-theme-switch") || customElements.define("faserf-theme-switch", la);
// ../../repo-template/frontend-template/ui-core/dist/components/about-sheet.js
var ua, da = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, fa = class extends E {
	constructor() {
		super(...arguments), this.open = !1, this.heading = "About", this.version = "", this.license = "MIT", this.githubRepo = "", this.credits = [], this._lastFocus = null;
	}
	_getDeepActiveElement() {
		let e = globalThis.document?.activeElement ?? null;
		for (; e && "shadowRoot" in e && e.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
		return e;
	}
	updated(e) {
		if (!e.has("open")) return;
		let t = this._dialog;
		t && (this.open ? (this._lastFocus = this._getDeepActiveElement(), t.open || (typeof t.showModal == "function" ? t.showModal() : t.setAttribute("open", ""))) : t.open && (typeof t.close == "function" ? t.close() : t.removeAttribute("open"), this._lastFocus?.focus?.(), this._lastFocus = null));
	}
	_requestClose() {
		this.open && (this.open = !1, this.dispatchEvent(new CustomEvent("close", {
			bubbles: !0,
			composed: !0
		})));
	}
	_onBackdropClick(e) {
		e.target === this._dialog && this._requestClose();
	}
	render() {
		let e = this.githubRepo ? `https://github.com/${this.githubRepo}` : "", t = e ? `${e}/issues/new/choose` : "";
		return x`
      <dialog
        aria-labelledby="about-sheet-title"
        @cancel=${(e) => {
			e.preventDefault(), this._requestClose();
		}}
        @click=${this._onBackdropClick}
      >
        <div class="panel">
          <header>
            <div>
              <h2 id="about-sheet-title">${this.heading}</h2>
              <p class="meta">
                ${this.version ? `v${this.version} · ` : ""}${this.license}
              </p>
            </div>
            <button type="button" class="close" aria-label="Close dialog" @click=${this._requestClose}>
              ✕
            </button>
          </header>
          <div class="body">
            <div class="actions">
              ${e ? x`<a class="action" href=${e} target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>` : null}
              ${t ? x`<a class="action primary" href=${t} target="_blank" rel="noopener noreferrer">Report Issue ↗</a>` : null}
            </div>
            ${this.credits.length > 0 ? x`
                  <div class="credits">
                    ${this.credits.map((e) => x`<span class="chip">${e}</span>`)}
                  </div>
                ` : null}
            <slot></slot>
          </div>
        </div>
      </dialog>
    `;
	}
};
ua = fa, ua.styles = o`
    dialog {
      padding: 0;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      border-radius: var(--faserf-radius-xl, 24px);
      background: var(--faserf-surface, #141923);
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-4, 0 24px 64px rgba(0, 0, 0, 0.45));
      width: min(34rem, calc(100vw - 2rem));
      max-height: min(86dvh, 42rem);
      overflow: hidden;
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
      transition:
        opacity var(--faserf-duration-base, 220ms) var(--faserf-ease-emphasized, cubic-bezier(0.22, 1, 0.36, 1)),
        transform var(--faserf-duration-base, 220ms) var(--faserf-ease-emphasized, cubic-bezier(0.22, 1, 0.36, 1)),
        overlay var(--faserf-duration-base, 220ms) allow-discrete,
        display var(--faserf-duration-base, 220ms) allow-discrete;
    }
    @starting-style {
      dialog[open] {
        opacity: 0;
        transform: translate3d(0, 14px, 0) scale(0.97);
      }
      dialog[open]::backdrop {
        opacity: 0;
      }
    }
    dialog::backdrop {
      background: var(--faserf-overlay, rgba(0, 0, 0, 0.6));
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      opacity: 1;
      transition:
        opacity var(--faserf-duration-base, 220ms) ease,
        overlay var(--faserf-duration-base, 220ms) allow-discrete,
        display var(--faserf-duration-base, 220ms) allow-discrete;
    }
    @media (prefers-reduced-motion: reduce) {
      dialog,
      dialog::backdrop {
        transition: none;
        transform: none;
      }
      dialog::backdrop {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
      }
    }
    .panel {
      display: flex;
      flex-direction: column;
      max-height: min(86dvh, 42rem);
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-md, 1rem) var(--faserf-space-lg, 1.5rem);
      border-bottom: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
    }
    h2 {
      margin: 0;
      font-size: var(--faserf-text-lg, 1.125rem);
      font-weight: 700;
    }
    .meta {
      margin: 2px 0 0;
      font-size: var(--faserf-text-xs, 0.8rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .close {
      appearance: none;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
      color: var(--faserf-text, #f3f6fb);
      min-width: var(--faserf-tap-min, 44px);
      min-height: var(--faserf-tap-min, 44px);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      font: inherit;
      font-weight: 600;
    }
    .close:focus-visible,
    .action:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
    .body {
      padding: var(--faserf-space-lg, 1.5rem);
      overflow-y: auto;
      overscroll-behavior: contain;
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-md, 1rem);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--faserf-space-xs, 0.5rem);
    }
    .action {
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-full, 999px);
      display: inline-flex;
      align-items: center;
      text-decoration: none;
      font-size: var(--faserf-text-sm, 0.875rem);
      font-weight: 600;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      color: var(--faserf-text, #f3f6fb);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
    }
    .action.primary {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
      border-color: transparent;
    }
    .credits {
      display: flex;
      flex-wrap: wrap;
      gap: var(--faserf-space-2xs, 0.35rem);
    }
    .chip {
      padding: 4px 10px;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
      font-size: var(--faserf-text-xs, 0.78rem);
    }
  `, da([D({
	type: Boolean,
	reflect: !0
})], fa.prototype, "open", void 0), da([D({ type: String })], fa.prototype, "heading", void 0), da([D({ type: String })], fa.prototype, "version", void 0), da([D({ type: String })], fa.prototype, "license", void 0), da([D({
	type: String,
	attribute: "github-repo"
})], fa.prototype, "githubRepo", void 0), da([D({ type: Array })], fa.prototype, "credits", void 0), da([function(e, t) {
	return (t, n, r) => {
		let i = (t) => t.renderRoot?.querySelector(e) ?? null;
		return sn(t, n, { get() {
			return i(this);
		} });
	};
}("dialog")], fa.prototype, "_dialog", void 0), customElements.get("faserf-about-sheet") || customElements.define("faserf-about-sheet", fa);
// ../../repo-template/frontend-template/ui-core/dist/components/status-banner.js
var pa, ma = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ha = class extends E {
	constructor() {
		super(...arguments), this.mode = "hidden", this.message = "", this.autoListen = !0, this._updateCallback = null, this._onNeedRefresh = (e) => {
			let t = e.detail;
			this._updateCallback = typeof t?.updateSW == "function" ? t.updateSW : null, this.mode = "update", this.message = t?.message ?? "A new version is available.";
		}, this._onOfflineReady = (e) => {
			let t = e.detail;
			this.mode = "offline-ready", this.message = t?.message ?? "App is ready to work offline.";
		}, this._onOffline = () => {
			this.mode = "offline", this.message = "You are offline. Changes will sync when reconnected.";
		}, this._onOnline = () => {
			this.mode === "offline" && (this.mode = "hidden");
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.autoListen && globalThis.window !== void 0 && (globalThis.window.addEventListener("faserf:sw-need-refresh", this._onNeedRefresh), globalThis.window.addEventListener("faserf:sw-offline-ready", this._onOfflineReady), globalThis.window.addEventListener("offline", this._onOffline), globalThis.window.addEventListener("online", this._onOnline), globalThis.navigator !== void 0 && globalThis.navigator.onLine === !1 && this.mode === "hidden" && this._onOffline());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), globalThis.window !== void 0 && (globalThis.window.removeEventListener("faserf:sw-need-refresh", this._onNeedRefresh), globalThis.window.removeEventListener("faserf:sw-offline-ready", this._onOfflineReady), globalThis.window.removeEventListener("offline", this._onOffline), globalThis.window.removeEventListener("online", this._onOnline));
	}
	_onReload() {
		this._updateCallback ? this._updateCallback() : globalThis.location?.reload(), this.dispatchEvent(new CustomEvent("reload", {
			bubbles: !0,
			composed: !0
		}));
	}
	_onDismiss() {
		this.mode = "hidden", this.dispatchEvent(new CustomEvent("dismiss", {
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		if (this.mode === "hidden") return null;
		let e = this.mode === "offline" ? "warn" : this.mode === "offline-ready" ? "ok" : "info", t = this.message || (this.mode === "offline" ? "You are currently offline." : this.mode === "update" ? "A new version is available." : "App is ready to work offline.");
		return x`
      <div class=${`banner ${e}`} role="status" aria-live="polite" data-faserf-status-banner=${this.mode}>
        <span>${t}</span>
        <div class="actions">
          ${this.mode === "update" ? x`<button type="button" class="primary" @click=${this._onReload}>Reload</button>` : null}
          <button type="button" aria-label="Dismiss status message" @click=${this._onDismiss}>Dismiss</button>
        </div>
      </div>
    `;
	}
};
pa = ha, pa.styles = o`
    :host {
      display: block;
    }
    .banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-sm, 0.75rem) var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-md, 14px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, #18202c);
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-2, 0 8px 28px rgba(0, 0, 0, 0.2));
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    .banner.warn {
      border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 45%, transparent);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.12));
    }
    .banner.ok {
      border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 45%, transparent);
      background: var(--faserf-ok-soft, rgba(34, 197, 94, 0.12));
    }
    .banner.info {
      border-color: color-mix(in oklch, var(--faserf-info, var(--faserf-accent)) 45%, transparent);
      background: var(--faserf-info-soft, var(--faserf-accent-soft));
    }
    .actions {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
    }
    button {
      appearance: none;
      min-height: var(--faserf-tap-min, 44px);
      padding: 0 var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border-strong, rgba(127, 127, 127, 0.35));
      background: var(--faserf-surface, transparent);
      color: var(--faserf-text, #f3f6fb);
      font: inherit;
      font-size: var(--faserf-text-xs, 0.8rem);
      font-weight: 600;
      cursor: pointer;
    }
    button.primary {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
      border-color: transparent;
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `, ma([D({ type: String })], ha.prototype, "mode", void 0), ma([D({ type: String })], ha.prototype, "message", void 0), ma([D({
	type: Boolean,
	attribute: "auto-listen"
})], ha.prototype, "autoListen", void 0), ma([O()], ha.prototype, "_updateCallback", void 0), customElements.get("faserf-status-banner") || customElements.define("faserf-status-banner", ha);
// ../../repo-template/frontend-template/ui-core/dist/components/toast.js
var ga, _a = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, j = class extends E {
	constructor() {
		super(...arguments), this.open = !1, this.message = "", this.tone = "info", this.actionLabel = "";
	}
	render() {
		return !this.open || !this.message ? null : x`
      <div class=${`toast ${this.tone}`} role="status" aria-live="polite" data-faserf-toast>
        <span>${this.message}</span>
        <div class="actions">
          ${this.actionLabel ? x`
                <button
                  type="button"
                  @click=${() => this.dispatchEvent(new CustomEvent("action", {
			bubbles: !0,
			composed: !0
		}))}
                >
                  ${this.actionLabel}
                </button>
              ` : null}
          <button
            type="button"
            aria-label="Dismiss notification"
            @click=${() => {
			this.open = !1, this.dispatchEvent(new CustomEvent("dismiss", {
				bubbles: !0,
				composed: !0
			}));
		}}
          >
            ✕
          </button>
        </div>
      </div>
    `;
	}
};
ga = j, ga.styles = o`
    :host {
      display: block;
    }
    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-xs, 0.5rem) var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, #18202c);
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-3, 0 18px 44px rgba(0, 0, 0, 0.35));
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    .toast.ok {
      border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 50%, transparent);
    }
    .toast.warn {
      border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 50%, transparent);
    }
    .toast.err {
      border-color: color-mix(in oklch, var(--faserf-err, #ef4444) 50%, transparent);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-2xs, 0.25rem);
    }
    button {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--faserf-text, #f3f6fb);
      min-width: var(--faserf-tap-min, 44px);
      min-height: var(--faserf-tap-min, 44px);
      padding-inline: var(--faserf-space-xs, 0.5rem);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      font: inherit;
      font-weight: 600;
    }
    button:hover {
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.14));
    }
    button:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent));
      outline-offset: 2px;
    }
  `, _a([D({
	type: Boolean,
	reflect: !0
})], j.prototype, "open", void 0), _a([D({ type: String })], j.prototype, "message", void 0), _a([D({ type: String })], j.prototype, "tone", void 0), _a([D({
	type: String,
	attribute: "action-label"
})], j.prototype, "actionLabel", void 0), customElements.get("faserf-toast") || customElements.define("faserf-toast", j);
// ../../repo-template/frontend-template/ui-core/dist/components/faserf-live-card.js
var eo, M = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, N = class extends E {
	constructor() {
		super(...arguments), this.open = !0, this.variant = "card", this.tone = "info", this.heading = "", this.message = "", this.badge = "", this.occurrenceCount = 1, this.progress = null, this.eta = "", this.details = "", this.expanded = !1, this.checklist = [], this.silent = !1, this.actions = [], this.undoLabel = "", this.dismissible = !0;
	}
	emit(e, t) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		if (!this.open) return C;
		let e = this.progress !== null && Number.isFinite(this.progress) ? Math.min(100, Math.max(0, this.progress)) : null, t = this.silent ? "off" : this.tone === "err" ? "assertive" : "polite";
		return x`
      <section class=${`shell ${this.tone}`} role=${this.silent ? "region" : "status"} aria-live=${t} data-faserf-live-card>
        <div class="top">
          <div class="pills">
            ${this.badge ? x`<span class="pill" data-live-badge>${this.badge}</span>` : C}
            ${this.occurrenceCount > 1 ? x`<span class="pill count" data-occurrence-count>×${this.occurrenceCount}</span>` : C}
            ${this.silent ? x`<span class="pill silent" data-silent-indicator>Silent</span>` : C}
            ${this.heading ? x`<h3>${this.heading}</h3>` : C}
          </div>
          ${this.dismissible ? x`<button type="button" class="link" aria-label="Dismiss notification" data-dismiss-btn @click=${() => {
			this.open = !1, this.emit("dismiss");
		}}>✕</button>` : C}
        </div>
        ${this.message ? x`<p class="msg">${this.message}</p>` : C}
        ${e !== null || this.eta ? x`
              <div class="progress-wrap">
                <div class="progress-meta">
                  ${e === null ? C : x`<span class="eta">${Math.round(e)}%</span>`}
                  ${this.eta ? x`<span class="eta" data-live-eta>${this.eta}</span>` : C}
                </div>
                ${e === null ? C : x`<div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(e)}><div class="fill" style=${`width:${e}%`}></div></div>`}
              </div>
            ` : C}
        ${this.checklist.length > 0 ? x`
              <ul class="checklist" data-live-checklist>
                ${this.checklist.map((e) => x`
                  <li>
                    <label>
                      <input type="checkbox" .checked=${e.checked} @change=${(t) => this.emit("checklist-toggle", {
			id: e.id,
			checked: t.target.checked
		})} />
                      <span>${e.label}</span>
                    </label>
                  </li>
                `)}
              </ul>
            ` : C}
        ${this.details ? x`
              <div>
                <button type="button" class="link" aria-expanded=${String(this.expanded)} data-details-toggle @click=${() => {
			this.expanded = !this.expanded, this.emit("details-toggle", { expanded: this.expanded });
		}}>
                  ${this.expanded ? "Hide details" : "Show details"}
                </button>
                ${this.expanded ? x`<div class="details-box" data-details-panel>${this.details}</div>` : C}
              </div>
            ` : C}
        ${this.actions.length > 0 || this.undoLabel ? x`
              <div class="actions">
                ${this.undoLabel ? x`<button type="button" data-undo-btn @click=${() => this.emit("undo")}>${this.undoLabel}</button>` : C}
                ${this.actions.map((e) => x`
                  <button type="button" class=${e.tone ?? ""} data-action-id=${e.id} @click=${() => this.emit("live-action", { actionId: e.id })}>${e.label}</button>
                `)}
              </div>
            ` : C}
      </section>
    `;
	}
};
eo = N, eo.styles = o`
    :host {
      display: block;
      container-type: inline-size;
    }
    .shell {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-xs, 0.5rem);
      padding: var(--faserf-space-md, 1rem) var(--faserf-space-lg, 1.25rem);
      border-radius: var(--faserf-radius-lg, 18px);
      border: 1px solid var(--faserf-glass-border, var(--faserf-border, rgba(127, 127, 127, 0.22)));
      background: var(--faserf-glass-bg, var(--faserf-surface, #18202c));
      color: var(--faserf-text, #f3f6fb);
      box-shadow: var(--faserf-shadow-2, 0 8px 28px rgba(0, 0, 0, 0.24));
      font-family: var(--faserf-font-sans, system-ui, sans-serif);
    }
    :host([variant="toast"]) .shell {
      padding: var(--faserf-space-xs, 0.5rem) var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-xl, 24px);
    }
    .shell.ok { border-color: color-mix(in oklch, var(--faserf-ok, #22c55e) 50%, transparent); }
    .shell.warn { border-color: color-mix(in oklch, var(--faserf-warn, #f59e0b) 50%, transparent); }
    .shell.err { border-color: color-mix(in oklch, var(--faserf-err, #ef4444) 55%, transparent); }
    .top, .pills, .progress-meta, .actions {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-2xs, 0.25rem);
      flex-wrap: wrap;
    }
    .top, .progress-meta { justify-content: space-between; }
    .pill {
      display: inline-flex;
      align-items: center;
      padding: 2px var(--faserf-space-xs, 0.5rem);
      border-radius: var(--faserf-radius-full, 999px);
      font-size: var(--faserf-text-xs, 0.75rem);
      font-weight: 600;
      background: var(--faserf-accent-soft, rgba(99, 102, 241, 0.16));
      color: var(--faserf-accent-text, var(--faserf-text, #f3f6fb));
    }
    .pill.count {
      font-family: var(--faserf-font-mono, monospace);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.16));
      color: var(--faserf-warn, #f59e0b);
    }
    .pill.silent {
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.18));
      color: var(--faserf-text-muted, #94a3b8);
    }
    h3 { margin: 0; font-size: var(--faserf-text-base, 0.95rem); font-weight: 700; }
    .msg { margin: 0; font-size: var(--faserf-text-sm, 0.875rem); color: var(--faserf-text-muted, #cbd5e1); }
    .track {
      width: 100%;
      height: 6px;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-3, rgba(127, 127, 127, 0.22));
      overflow: hidden;
    }
    .fill {
      height: 100%;
      border-radius: inherit;
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      transition: width 180ms ease;
    }
    .eta { font-family: var(--faserf-font-mono, monospace); font-size: var(--faserf-text-xs, 0.75rem); color: var(--faserf-text-muted, #94a3b8); }
    .details-box {
      padding: var(--faserf-space-xs, 0.5rem);
      border-radius: var(--faserf-radius-md, 12px);
      background: var(--faserf-surface-2, rgba(15, 23, 42, 0.5));
      font-size: var(--faserf-text-xs, 0.78rem);
      color: var(--faserf-text-muted, #94a3b8);
      white-space: pre-wrap;
    }
    .checklist { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
    .checklist label { display: flex; align-items: center; gap: var(--faserf-space-xs, 0.5rem); font-size: var(--faserf-text-sm, 0.85rem); cursor: pointer; }
    button {
      appearance: none;
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.12));
      color: var(--faserf-text, #f3f6fb);
      min-height: var(--faserf-tap-min, 44px);
      min-width: var(--faserf-tap-min, 44px);
      padding-inline: var(--faserf-space-sm, 0.75rem);
      border-radius: var(--faserf-radius-full, 999px);
      cursor: pointer;
      font: inherit;
      font-size: var(--faserf-text-xs, 0.78rem);
      font-weight: 600;
    }
    button.primary { background: var(--faserf-accent, oklch(0.58 0.17 265)); color: var(--faserf-on-accent, #0b1220); border-color: transparent; }
    button.danger { background: var(--faserf-err-soft, rgba(239, 68, 68, 0.16)); color: var(--faserf-err, #ef4444); }
    button.link { border: none; background: transparent; min-height: 32px; padding-inline: var(--faserf-space-2xs, 0.25rem); color: var(--faserf-accent-text, #38bdf8); }
    button:focus-visible { outline: 2px solid var(--faserf-focus-ring, var(--faserf-accent)); outline-offset: 2px; }
  `, M([D({
	type: Boolean,
	reflect: !0
})], N.prototype, "open", void 0), M([D({
	type: String,
	reflect: !0
})], N.prototype, "variant", void 0), M([D({
	type: String,
	reflect: !0
})], N.prototype, "tone", void 0), M([D({ type: String })], N.prototype, "heading", void 0), M([D({ type: String })], N.prototype, "message", void 0), M([D({ type: String })], N.prototype, "badge", void 0), M([D({
	type: Number,
	attribute: "occurrence-count"
})], N.prototype, "occurrenceCount", void 0), M([D({ type: Number })], N.prototype, "progress", void 0), M([D({ type: String })], N.prototype, "eta", void 0), M([D({ type: String })], N.prototype, "details", void 0), M([D({ type: Boolean })], N.prototype, "expanded", void 0), M([D({ attribute: !1 })], N.prototype, "checklist", void 0), M([D({
	type: Boolean,
	reflect: !0
})], N.prototype, "silent", void 0), M([D({ attribute: !1 })], N.prototype, "actions", void 0), M([D({
	type: String,
	attribute: "undo-label"
})], N.prototype, "undoLabel", void 0), M([D({ type: Boolean })], N.prototype, "dismissible", void 0), customElements.get("faserf-live-card") || customElements.define("faserf-live-card", N);
// ../../repo-template/frontend-template/ui-core/dist/components/card.js
var to, no = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ro = class extends E {
	constructor() {
		super(...arguments), this.heading = "", this.subtitle = "", this.interactive = !1;
	}
	render() {
		return x`
      <article data-faserf-card>
        ${this.heading || this.subtitle ? x`
              <header>
                <div>
                  ${this.heading ? x`<h3>${this.heading}</h3>` : null}
                  ${this.subtitle ? x`<p class="sub">${this.subtitle}</p>` : null}
                </div>
                <slot name="actions"></slot>
              </header>
            ` : null}
        <div class="body"><slot></slot></div>
        <div class="footer"><slot name="footer"></slot></div>
      </article>
    `;
	}
};
to = ro, to.styles = o`
    :host {
      display: block;
      container-type: inline-size;
    }
    article {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-sm, 0.75rem);
      padding: var(--faserf-space-lg, 1.25rem);
      border-radius: var(--faserf-radius-lg, 18px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      background: var(--faserf-surface, rgba(20, 25, 35, 0.8));
      box-shadow: var(--faserf-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.12));
      color: var(--faserf-text, #f3f6fb);
    }
    :host([interactive]) article:hover {
      border-color: var(--faserf-accent, oklch(0.58 0.17 265));
      box-shadow: var(--faserf-shadow-2, 0 8px 28px rgba(0, 0, 0, 0.2));
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--faserf-space-xs, 0.5rem);
    }
    h3 {
      margin: 0;
      font-size: var(--faserf-text-lg, 1.05rem);
      font-weight: 700;
    }
    .sub {
      margin: 2px 0 0;
      font-size: var(--faserf-text-xs, 0.82rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .footer:empty {
      display: none;
    }
  `, no([D({ type: String })], ro.prototype, "heading", void 0), no([D({ type: String })], ro.prototype, "subtitle", void 0), no([D({
	type: Boolean,
	reflect: !0
})], ro.prototype, "interactive", void 0), customElements.get("faserf-card") || customElements.define("faserf-card", ro);
// ../../repo-template/frontend-template/ui-core/dist/components/stat.js
var io, ao = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, oo = class extends E {
	constructor() {
		super(...arguments), this.label = "", this.value = "", this.delta = "", this.trend = "neutral", this.subtitle = "";
	}
	render() {
		return x`
      <div class="stat" data-faserf-stat>
        <div class="label">${this.label}</div>
        <div class="value">${mr(this.value)}</div>
        ${this.delta || this.subtitle ? x`
              <div class="meta">
                ${this.delta ? x`<span class=${`delta ${this.trend}`}>${this.delta}</span>` : null}
                ${this.subtitle ? x`<span>${this.subtitle}</span>` : null}
              </div>
            ` : null}
      </div>
    `;
	}
};
io = oo, io.styles = o`
    :host {
      display: block;
    }
    .stat {
      display: flex;
      flex-direction: column;
      gap: var(--faserf-space-2xs, 0.25rem);
      padding: var(--faserf-space-md, 1rem);
      border-radius: var(--faserf-radius-md, 14px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      background: var(--faserf-surface, rgba(20, 25, 35, 0.8));
    }
    .label {
      font-size: var(--faserf-text-xs, 0.78rem);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--faserf-text-muted, #94a3b8);
    }
    .value {
      font-size: var(--faserf-text-3xl, clamp(1.5rem, 3vw, 2.1rem));
      font-weight: 800;
      letter-spacing: -0.025em;
      font-variant-numeric: tabular-nums;
      color: var(--faserf-text, #f3f6fb);
    }
    .meta {
      display: flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      font-size: var(--faserf-text-xs, 0.8rem);
      color: var(--faserf-text-muted, #94a3b8);
    }
    .delta {
      font-weight: 700;
      padding: 2px 8px;
      border-radius: var(--faserf-radius-full, 999px);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.14));
    }
    .delta.ok {
      color: var(--faserf-ok, #22c55e);
      background: var(--faserf-ok-soft, rgba(34, 197, 94, 0.14));
    }
    .delta.warn {
      color: var(--faserf-warn, #f59e0b);
      background: var(--faserf-warn-soft, rgba(245, 158, 11, 0.14));
    }
    .delta.err {
      color: var(--faserf-err, #ef4444);
      background: var(--faserf-err-soft, rgba(239, 68, 68, 0.14));
    }
  `, ao([D({ type: String })], oo.prototype, "label", void 0), ao([D({ type: String })], oo.prototype, "value", void 0), ao([D({ type: String })], oo.prototype, "delta", void 0), ao([D({ type: String })], oo.prototype, "trend", void 0), ao([D({ type: String })], oo.prototype, "subtitle", void 0), customElements.get("faserf-stat") || customElements.define("faserf-stat", oo);
// ../../repo-template/frontend-template/ui-core/dist/components/data-table.js
var so, co = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, lo = class extends E {
	constructor() {
		super(...arguments), this.columns = [], this.rows = [], this.loading = !1, this.error = "", this.emptyTitle = "No records found", this.emptyDescription = "", this.caption = "";
	}
	render() {
		return this.loading ? x`<faserf-skeleton count="4" height="2.25rem"></faserf-skeleton>` : this.error ? x`
        <faserf-error-state
          heading="Failed to load data"
          .message=${hr(this.error)}
          @retry=${(e) => {
			e.stopPropagation(), this.dispatchEvent(new CustomEvent("retry", {
				bubbles: !0,
				composed: !0
			}));
		}}
        ></faserf-error-state>
      ` : this.rows.length ? x`
      <div class="table-wrap" data-faserf-data-table>
        <table role="table">
          ${this.caption ? x`<caption>${this.caption}</caption>` : null}
          <thead role="rowgroup">
            <tr role="row">
              ${this.columns.map((e) => x`<th scope="col" role="columnheader" class=${`align-${e.align ?? "left"}`}>${e.label}</th>`)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${this.rows.map((e) => x`
                <tr role="row">
                  ${this.columns.map((t) => x`
                      <td role="cell" data-label=${t.label} class=${`align-${t.align ?? "left"}`}>
                        ${mr(e[t.key])}
                      </td>
                    `)}
                </tr>
              `)}
          </tbody>
        </table>
      </div>
    ` : x`
        <faserf-empty-state
          .heading=${this.emptyTitle}
          .description=${this.emptyDescription}
        ></faserf-empty-state>
      `;
	}
};
so = lo, so.styles = o`
    :host {
      display: block;
      container-type: inline-size;
    }
    .table-wrap {
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
      border-radius: var(--faserf-radius-lg, 18px);
      background: var(--faserf-surface, rgba(20, 25, 35, 0.8));
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--faserf-text-sm, 0.875rem);
    }
    th,
    td {
      padding: var(--faserf-space-sm, 0.75rem) var(--faserf-space-md, 1rem);
      border-bottom: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.16));
      text-align: start;
      font-variant-numeric: tabular-nums;
    }
    .align-left {
      text-align: start;
    }
    .align-right {
      text-align: end;
    }
    .align-center {
      text-align: center;
    }
    th {
      font-size: var(--faserf-text-xs, 0.75rem);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--faserf-text-muted, #94a3b8);
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.06));
    }
    tr:last-child td {
      border-bottom: none;
    }
    @container (max-width: 34rem) {
      table,
      thead,
      tbody,
      tr,
      td {
        display: block;
        width: 100%;
        box-sizing: border-box;
      }
      thead {
        display: none;
      }
      tr {
        border-bottom: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
        padding: var(--faserf-space-xs, 0.5rem) var(--faserf-space-sm, 0.75rem);
      }
      td,
      td.align-left,
      td.align-right,
      td.align-center {
        display: flex;
        justify-content: space-between;
        gap: var(--faserf-space-sm, 0.75rem);
        border-bottom: none;
        padding: 4px 0;
        text-align: end;
      }
      td::before {
        content: attr(data-label);
        font-weight: 600;
        color: var(--faserf-text-muted, #94a3b8);
        text-align: start;
      }
    }
  `, co([D({ type: Array })], lo.prototype, "columns", void 0), co([D({ type: Array })], lo.prototype, "rows", void 0), co([D({ type: Boolean })], lo.prototype, "loading", void 0), co([D({ type: String })], lo.prototype, "error", void 0), co([D({
	type: String,
	attribute: "empty-title"
})], lo.prototype, "emptyTitle", void 0), co([D({
	type: String,
	attribute: "empty-description"
})], lo.prototype, "emptyDescription", void 0), co([D({ type: String })], lo.prototype, "caption", void 0), customElements.get("faserf-data-table") || customElements.define("faserf-data-table", lo);
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-shell/styles.js
var uo = o`
  ${o`
  :host {
    position: relative;
    isolation: isolate;
    overflow-x: clip;
    display: block;
    min-height: 100dvh;
    background: var(--ha-panel-background, var(--primary-background-color, var(--faserf-bg)));
    color: var(--primary-text-color, var(--faserf-text));
    font-family: var(--ha-font-family-body, var(--faserf-font-sans));
    -webkit-font-smoothing: antialiased;
    --accent: var(--primary-color, var(--faserf-accent));
    --accent-fg: var(--text-primary-color, var(--faserf-on-accent));
    --surface: var(--ha-card-background, var(--card-background-color, var(--faserf-surface)));
    --surface-2: var(--secondary-background-color, var(--faserf-surface-2));
    --border: var(--divider-color, var(--faserf-border));
    --muted: var(--secondary-text-color, var(--faserf-text-muted));
    --pos: var(--success-color, var(--faserf-ok));
    --neg: var(--error-color, var(--faserf-err));
    --warn: var(--warning-color, var(--faserf-warn));
    --card-radius: var(--ha-card-border-radius, var(--faserf-radius-md));
    --ha-rail-width: 224px;
  }

  :host::before {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    background: var(--ha-ui-ambient-mesh, none);
  }

  :host([data-faserf-oled])::before,
  :host([data-faserf-eco])::before {
    background: none;
  }

  .ha-topbar,
  .ha-content {
    position: relative;
    z-index: 1;
  }

  * {
    box-sizing: border-box;
  }

  .ha-topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    width: 100%;
    max-width: 100%;
    height: calc(56px + env(safe-area-inset-top, 0px));
    padding: env(safe-area-inset-top, 0px) max(10px, env(safe-area-inset-right, 0px)) 0 max(8px, env(safe-area-inset-left, 0px));
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: var(--ha-panel-toolbar-background, var(--ha-ui-glass-elevated, var(--surface)));
    color: var(--app-header-text-color, var(--primary-text-color));
    border-bottom: 1px solid var(--ha-ui-glass-border, var(--border));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(185%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(185%));
    transition:
      height 260ms var(--ha-ui-spring, cubic-bezier(0.22, 1, 0.36, 1)),
      box-shadow 220ms ease,
      background 220ms ease;
  }

  :host([data-scroll-compact]) .ha-topbar {
    height: calc(46px + env(safe-area-inset-top, 0px));
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-soft);
  }

  .ha-topbar-left,
  .ha-topbar-right {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  .ha-topbar-left {
    flex: 1 1 auto;
    overflow: hidden;
  }

  .ha-topbar-right {
    flex: 0 0 auto;
  }

  @media (max-width: 519px) {
    .ha-topbar {
      gap: 4px;
      padding-left: max(4px, env(safe-area-inset-left, 0px));
      padding-right: max(6px, env(safe-area-inset-right, 0px));
    }
    .ha-topbar-left,
    .ha-topbar-right {
      gap: 2px;
    }
    .ha-topbar .ha-icon-btn {
      min-width: 38px;
      min-height: 38px;
      width: 38px;
      height: 38px;
    }
    .ha-topbar-title {
      font-size: 0.96rem;
    }
  }

  .ha-mobile-more-wrap {
    display: inline-flex;
    position: relative;
  }

  .ha-desktop-action {
    display: none !important;
  }

  @media (min-width: 520px) {
    .ha-mobile-more-wrap {
      display: none !important;
    }
    .ha-desktop-action {
      display: inline-flex !important;
    }
  }

  .ha-overflow-menu {
    position: absolute;
    top: 48px;
    right: 0;
    z-index: 60;
    min-width: 196px;
    max-width: calc(100vw - 24px);
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    border-radius: 14px;
    box-shadow: var(--ha-ui-shadow-float, var(--faserf-shadow-3));
    backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ha-overflow-item {
    border: none;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.84rem;
    min-height: var(--faserf-tap-min, 44px);
    padding: 9px 10px;
    border-radius: 9px;
    text-align: left;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ha-overflow-item:hover {
    background: var(--surface-2);
  }

  .ha-topbar-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    margin-left: 2px;
  }

  .ha-topbar-icon {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    background: color-mix(in oklch, var(--accent) 16%, transparent);
    color: var(--accent);
  }

  .ha-topbar-title {
    margin: 0;
    font-size: 1.04rem;
    font-weight: 700;
    letter-spacing: -0.015em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ha-icon-btn {
    position: relative;
    min-width: var(--faserf-tap-min, 44px);
    min-height: var(--faserf-tap-min, 44px);
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--app-header-text-color, var(--primary-text-color));
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, transform 0.14s ease;
  }

  .ha-icon-btn:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, var(--accent));
    outline-offset: 2px;
  }

  .ha-icon-btn:hover:not(:disabled) {
    background: var(--surface-2);
  }

  .ha-icon-btn:active:not(:disabled) {
    transform: scale(0.94);
  }

  .ha-icon-btn.active {
    color: var(--accent);
    background: color-mix(in oklch, var(--accent) 14%, transparent);
  }

  .ha-icon-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .ha-badge-dot {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    border: 2px solid var(--app-header-background-color, var(--surface));
  }

  @keyframes ha-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .ha-spin {
    animation: ha-spin 0.9s linear infinite;
  }

  .ha-dock {
    position: fixed;
    left: max(12px, env(safe-area-inset-left, 0px));
    right: max(12px, env(safe-area-inset-right, 0px));
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    z-index: 35;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    pointer-events: none;
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 1;
    will-change: transform, opacity;
    transition:
      transform 320ms var(--ha-ui-spring, cubic-bezier(0.22, 1, 0.36, 1)),
      opacity 220ms ease;
  }

  :host([data-scroll-hidden]) .ha-dock {
    transform: translate3d(0, calc(100% + 28px), 0) scale(0.94);
    opacity: 0;
  }

  :host([data-scroll-hidden]) .ha-dock .ha-nav-strip,
  :host([data-scroll-hidden]) .ha-dock .ha-dock-action {
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .ha-topbar,
    .ha-dock,
    .ha-icon-btn,
    .ha-nav-strip button,
    .ha-dock-action,
    .ha-skeleton {
      transition: none !important;
      animation: none !important;
    }
  }

  .ha-nav-strip {
    pointer-events: auto;
    flex: 1 1 auto;
    min-width: 0;
    max-width: 480px;
    overflow: hidden;
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    gap: 2px;
    padding: 4px;
    border-radius: 999px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, var(--faserf-shadow-3));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
  }

  .ha-dock-action {
    pointer-events: auto;
    width: 54px;
    height: 54px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    background: var(--ha-ui-glass-elevated, var(--surface));
    color: var(--primary-text-color);
    font: inherit;
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, var(--faserf-shadow-3));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    cursor: pointer;
    transition: transform var(--ha-ui-spring-fast, 200ms ease), color 160ms ease, border-color 160ms ease;
  }

  .ha-dock-action-label {
    display: none;
    font-size: 0.84rem;
    font-weight: 600;
  }
`}

  .ha-dock-action:hover {
    border-color: var(--accent);
  }

  .ha-dock-action:active {
    transform: scale(0.94);
  }

  .ha-dock-action.active {
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 45%, var(--ha-ui-glass-border));
    background: color-mix(in srgb, var(--accent) 16%, var(--ha-ui-glass-elevated));
  }

  .ha-nav-strip button {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    min-height: var(--faserf-tap-min, 44px);
    border: none;
    border-radius: 999px;
    padding: 7px 8px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.69rem;
    font-weight: 600;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    transition: background 180ms ease, color 180ms ease, transform 140ms ease;
  }

  .ha-nav-strip button:focus-visible,
  .ha-dock-action:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, var(--accent));
    outline-offset: 2px;
  }

  .ha-nav-strip button .ha-nav-label {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ha-nav-badge {
    font-size: 0.66rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--accent);
    display: none;
  }

  .ha-nav-strip button:hover {
    color: var(--primary-text-color);
    background: var(--surface-2);
  }

  .ha-nav-strip button.active {
    background: color-mix(in oklch, var(--accent) 14%, transparent);
    color: var(--accent);
  }

  .ha-content {
    max-width: 1280px;
    margin: 0 auto;
    padding: 14px max(12px, env(safe-area-inset-right, 0px)) calc(104px + env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
  }

  .ha-kpi-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }

  .ha-desktop-only {
    display: none;
  }

  .ha-mobile-only {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ha-mobile-row {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 10px 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }

  @keyframes ha-shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }

  .ha-skeleton {
    border-radius: 10px;
    background: linear-gradient(
      90deg,
      var(--surface-2) 25%,
      color-mix(in srgb, var(--muted) 18%, transparent) 50%,
      var(--surface-2) 75%
    );
    background-size: 200% 100%;
    animation: ha-shimmer 1.3s ease-in-out infinite;
  }

  .ha-toast {
    position: fixed;
    left: max(12px, env(safe-area-inset-left, 0px));
    right: max(12px, env(safe-area-inset-right, 0px));
    bottom: calc(76px + env(safe-area-inset-bottom, 0px));
    z-index: 45;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    color: var(--primary-text-color);
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    border-left: 4px solid var(--accent);
    backdrop-filter: var(--ha-ui-glass-blur, blur(20px));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(20px));
    box-shadow: var(--ha-ui-shadow-float, var(--faserf-shadow-3));
    font-size: 0.85rem;
  }

  .ha-toast.ok {
    border-left-color: var(--pos);
  }

  .ha-toast.err {
    border-left-color: var(--neg);
  }

  @media (min-width: 641px) {
    .ha-kpi-grid {
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 12px;
    }
    .ha-desktop-only {
      display: block;
    }
    .ha-mobile-only {
      display: none;
    }
    .ha-dock {
      top: calc(56px + env(safe-area-inset-top, 0px) + 10px);
      bottom: auto;
    }
    .ha-content {
      padding-top: 76px;
      padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
    }
    .ha-toast {
      left: auto;
      right: max(20px, env(safe-area-inset-right, 0px));
      bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      max-width: 420px;
    }
  }

  @media (min-width: 960px) {
    .ha-topbar {
      padding-left: calc(var(--ha-rail-width) + 16px);
      padding-right: 18px;
    }
    .ha-dock {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      right: auto;
      width: var(--ha-rail-width);
      flex-direction: column;
      justify-content: flex-start;
      align-items: stretch;
      padding: calc(14px + env(safe-area-inset-top, 0px)) 10px calc(16px + env(safe-area-inset-bottom, 0px));
      background: var(--ha-ui-glass-elevated, var(--surface));
      border-right: 1px solid var(--ha-ui-glass-border, var(--border));
      backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
      -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
      pointer-events: auto;
      gap: 12px;
      transform: none !important;
      opacity: 1 !important;
    }
    .ha-nav-strip {
      position: sticky;
      top: 14px;
      max-width: none;
      flex-direction: column;
      justify-content: flex-start;
      gap: 4px;
      padding: 0;
      border-radius: 0;
      background: transparent;
      border: none;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    .ha-nav-strip button {
      flex: 0 0 auto;
      flex-direction: row;
      justify-content: flex-start;
      gap: 10px;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 0.84rem;
    }
    .ha-nav-badge {
      display: inline-block;
      margin-left: auto;
    }
    .ha-dock-action {
      width: 100%;
      height: auto;
      border-radius: 12px;
      padding: 10px 12px;
      justify-content: flex-start;
      box-shadow: none;
      background: var(--surface-2);
    }
    .ha-dock-action-label {
      display: inline;
    }
    .ha-content {
      max-width: none;
      margin-left: var(--ha-rail-width);
      padding: 20px 24px 36px;
    }
  }
`;
function fo(e, t = !1) {
	let n = e || "/";
	try {
		let e = window.parent && window.parent !== window ? window.parent : window;
		if (e.history?.pushState) {
			t ? e.history.replaceState(e.history.state, "", n) : e.history.pushState(null, "", n), e.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: t } }));
			return;
		}
	} catch {}
	try {
		window.parent?.location?.assign(n);
	} catch {
		window.location.assign(n);
	}
}
function po() {
	try {
		if (window.parent && window.parent !== window) {
			if (window.parent.history.length > 1) {
				window.parent.history.back();
				return;
			}
			window.parent.location.assign("/");
			return;
		}
	} catch {}
	window.history.length > 1 ? window.history.back() : window.location.assign("/");
}
function mo(e, t) {
	let n = rr(e), r = typeof t == "boolean" ? t : e.hass?.themes?.darkMode, i = n.theme === "auto" && typeof r == "boolean" ? r ? "dark" : "light" : n.theme;
	return ir(i, i === "dark" && n.oled, {
		root: e,
		persist: !1
	}), i;
}
function ho(e) {
	e.host.hasAttribute("data-faserf-theme") || mo(e.host);
	let t = e.standalone ? !1 : e.showSidebarToggle ?? !0, n = e.standalone ? !1 : e.showBack ?? !0;
	return x`
    <header class="ha-topbar">
      <div class="ha-topbar-left">
        ${t ? x`
              <button
                class="ha-icon-btn"
                title="Toggle Home Assistant sidebar"
                aria-label="Toggle Home Assistant sidebar"
                @click=${() => function(e) {
		e.dispatchEvent(new CustomEvent("hass-toggle-menu", {
			bubbles: !0,
			composed: !0
		}));
		try {
			((window.parent?.document)?.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-toggle-menu", {
				bubbles: !0,
				composed: !0
			}));
		} catch {}
	}(e.host)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
                </svg>
              </button>
            ` : C}
        ${n ? x`
              <button
                class="ha-icon-btn"
                title="Back to Home Assistant"
                aria-label="Back to Home Assistant"
                @click=${() => e.onBack ? e.onBack() : po()}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </button>
            ` : C}
        <div class="ha-topbar-title-wrap">
          <div class="ha-topbar-icon" aria-hidden="true">${e.icon}</div>
          <h1 class="ha-topbar-title">${e.title}</h1>
        </div>
      </div>
      <div class="ha-topbar-right">${e.actions ?? C}</div>
    </header>
  `;
}
function go(e, t, n, r = "Panel sections", i) {
	let a = x`
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  `;
	return x`
    <div class="ha-dock">
      <nav class="ha-nav-strip" aria-label=${r}>
        ${e.map((e) => x`
            <button
              class=${t === e.id ? "active" : ""}
              aria-current=${t === e.id ? "page" : "false"}
              @click=${() => n(e.id)}
            >
              ${e.icon ?? C}
              <span class="ha-nav-label">${e.shortLabel ?? e.label}</span>
              ${e.badge === void 0 ? C : x`<span class="ha-nav-badge">${e.badge}</span>`}
            </button>
          `)}
      </nav>
      ${i ? x`
            <button
              class="ha-dock-action ${i.active ? "active" : ""}"
              title=${i.label ?? "Settings & About"}
              aria-label=${i.label ?? "Settings & About"}
              @click=${i.onClick}
            >
              ${i.icon ?? a}
              <span class="ha-dock-action-label">${i.label ?? "System"}</span>
            </button>
          ` : C}
    </div>
  `;
}
function _o(e, t = typeof window < "u" ? window.location.search : "", n = typeof window < "u" ? window.location.pathname : "", r = typeof window < "u" ? window.location.hash : "") {
	let i = new URLSearchParams(t), a = function(e) {
		let t = (e || "").replace(/^#/, "").trim();
		return t ? t.includes("=") ? new URLSearchParams(t) : new URLSearchParams(`tab=${encodeURIComponent(t)}`) : new URLSearchParams();
	}(r), o = i.get("config_entry") || a.get("config_entry") || void 0, s = i.get("step") || a.get("step") || void 0, c = (i.get("tab") || i.get("view") || a.get("tab") || a.get("view") || "").toLowerCase(), l = (i.get("sub") || a.get("sub") || "").toLowerCase(), u = i.get("section") || a.get("section") || void 0, d = (n || "").replace(/\/+$/, "").toLowerCase();
	if (o || c === "settings" || c === "config" || d.endsWith("/settings") || d.endsWith("/config")) return {
		tab: "system",
		sysTab: "config",
		entryId: o,
		...s ? { stepId: s } : {}
	};
	if (c === "about" || d.endsWith("/about")) return {
		tab: "system",
		sysTab: "about",
		aboutSubTab: l === "readme" || l === "issues" || l === "overview" ? l : void 0,
		readmeSectionId: u
	};
	if (c === "custom" && e?.customSubpage?.enabled !== !1) return {
		tab: "custom",
		sysTab: "config"
	};
	if (c === "overview" && e?.overviewMode !== "disabled") return {
		tab: "overview",
		sysTab: "config"
	};
	let f = e?.startTab;
	return f === "settings" ? {
		tab: "system",
		sysTab: "config"
	} : f === "about" ? {
		tab: "system",
		sysTab: "about"
	} : f === "custom" && e?.customSubpage?.enabled !== !1 || e?.overviewMode === "disabled" && e?.customSubpage?.enabled !== !1 ? {
		tab: "custom",
		sysTab: "config"
	} : {
		tab: "overview",
		sysTab: "config"
	};
}
function es(e, t) {
	let n = `/config/integrations/integration/${encodeURIComponent(e)}`;
	return t ? `${n}#config_entry=${encodeURIComponent(t)}` : n;
}
function ts(e) {
	if (typeof window < "u" && window.history?.replaceState) try {
		let t = new URL(window.location.href), n = t.searchParams;
		n.delete("config_entry"), n.delete("step"), n.delete("sub"), n.delete("section"), e.tab === "system" ? e.sysTab === "about" ? (n.set("tab", "about"), e.aboutSubTab && e.aboutSubTab !== "overview" && (n.set("sub", e.aboutSubTab), e.aboutSubTab === "readme" && e.readmeSectionId && n.set("section", e.readmeSectionId))) : (n.set("tab", "settings"), e.entryId && n.set("config_entry", e.entryId), e.stepId && n.set("step", e.stepId)) : e.tab && e.tab !== "overview" ? n.set("tab", e.tab) : n.delete("tab");
		let r = n.toString(), i = `${t.pathname}${r ? `?${r}` : ""}${t.hash}`;
		i !== `${window.location.pathname}${window.location.search}${window.location.hash}` && window.history.replaceState(window.history.state, "", i);
	} catch {}
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-shell/scroll-chrome.js
var ns = class {
	constructor(e, t = {}) {
		this._lastY = 0, this._raf = 0, this._hidden = !1, this._compact = !1, this._onScrollBound = () => this._schedule(), this._host = e, this._hideDelta = t.hideThresholdPx ?? 24, this._showDelta = t.showThresholdPx ?? 10, this._minScroll = t.minScrollToHidePx ?? 48, this._container = t.container ?? null;
	}
	attach(e) {
		this.detach(), e !== void 0 && (this._container = e), this._lastY = this._readY(), globalThis.window?.addEventListener("scroll", this._onScrollBound, { passive: !0 }), this._container?.addEventListener("scroll", this._onScrollBound, { passive: !0 });
	}
	detach() {
		this._raf &&= (globalThis.cancelAnimationFrame?.(this._raf), 0), globalThis.window?.removeEventListener("scroll", this._onScrollBound), this._container?.removeEventListener("scroll", this._onScrollBound);
	}
	reveal() {
		this._setHidden(!1), this._setCompact(this._readY() > 24);
	}
	_readY() {
		return this._container && this._container.scrollHeight > this._container.clientHeight + 4 ? this._container.scrollTop : globalThis.window?.scrollY ?? globalThis.document?.documentElement?.scrollTop ?? 0;
	}
	_isNearBottom() {
		if (this._container && this._container.scrollHeight > this._container.clientHeight + 4) return this._container.scrollHeight - this._container.scrollTop - this._container.clientHeight <= 32;
		let e = globalThis.document?.documentElement;
		return e ? e.scrollHeight - (globalThis.window?.scrollY ?? 0) - (globalThis.window?.innerHeight ?? 0) <= 32 : !1;
	}
	_schedule() {
		this._raf ||= globalThis.requestAnimationFrame?.(() => {
			this._raf = 0, this._update();
		}) ?? 0;
	}
	_update() {
		let e = this._readY(), t = e - this._lastY;
		this._setCompact(e > 28), e <= 24 || this._isNearBottom() ? (this._setHidden(!1), this._lastY = e) : t > this._hideDelta && e > this._minScroll ? (this._setHidden(!0), this._lastY = e) : t < -this._showDelta && (this._setHidden(!1), this._lastY = e);
	}
	_setHidden(e) {
		this._hidden !== e && (this._hidden = e, e ? this._host.setAttribute("data-scroll-hidden", "") : this._host.removeAttribute("data-scroll-hidden"));
	}
	_setCompact(e) {
		this._compact !== e && (this._compact = e, e ? this._host.setAttribute("data-scroll-compact", "") : this._host.removeAttribute("data-scroll-compact"));
	}
};
o`
  .rf-card {
    background: var(--faserf-surface, var(--ha-card-background));
    border: 1px solid var(--faserf-border, var(--divider-color));
    border-radius: var(--faserf-radius-lg, 16px);
    padding: 0.875rem 1rem;
    color: var(--faserf-text, var(--primary-text-color));
  }
  .rf-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  .rf-title-group {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }
  .rf-dot {
    width: 10px;
    height: 10px;
    border-radius: 999px;
    flex: 0 0 auto;
    background: var(--faserf-text-subtle);
  }
  .rf-dot.is-online {
    background: var(--faserf-ok);
  }
  .rf-dot.is-offline {
    background: var(--faserf-err);
  }
  .rf-title {
    font-weight: 600;
    font-size: 0.95rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rf-sub {
    font-size: 0.8rem;
    color: var(--faserf-text-muted, var(--secondary-text-color));
  }
  .rf-actions {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }
  .rf-btn {
    min-width: var(--faserf-tap-min, 44px);
    min-height: var(--faserf-tap-min, 44px);
    padding: 0 0.75rem;
    border-radius: var(--faserf-radius-md, 10px);
    border: 1px solid var(--faserf-border);
    background: var(--faserf-surface-2);
    color: inherit;
    font: inherit;
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
  }
  .rf-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .rf-metric {
    background: var(--faserf-surface-2);
    border-radius: var(--faserf-radius-sm, 8px);
    padding: 0.5rem 0.65rem;
  }
  .rf-metric-label {
    font-size: 0.75rem;
    color: var(--faserf-text-muted);
  }
  .rf-metric-val {
    font-size: 0.95rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
`;
// ../../repo-template/frontend-template/node_modules/lit-html/directive.js
var rs = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, is = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), as = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, os = class extends as {
	constructor(e) {
		if (super(e), this.it = C, e.type !== rs.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === C || e == null) return this._t = void 0, this.it = e;
		if (e === st) return e;
		if (typeof e != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
		if (e === this.it) return this._t;
		this.it = e;
		let t = [e];
		return t.raw = t, this._t = {
			_$litType$: this.constructor.resultType,
			strings: t,
			values: []
		};
	}
};
os.directiveName = "unsafeHTML", os.resultType = 1;
var ss = is(os), cs = o`
  .ha-subtabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 14px;
  }
  .ha-subtab {
    border: 1px solid var(--faserf-border, var(--border));
    background: var(--faserf-surface, var(--surface));
    color: var(--faserf-text-muted, var(--muted));
    border-radius: 999px;
    min-height: var(--faserf-tap-min, 44px);
    padding: 8px 14px;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 180ms var(--ha-ui-spring);
  }
  .ha-subtab:focus-visible,
  .ha-link-tile:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, var(--accent));
    outline-offset: 2px;
  }
  .ha-subtab.active {
    background: var(--faserf-accent, var(--accent));
    color: var(--faserf-on-accent, var(--accent-fg));
    border-color: transparent;
  }
  .ha-link-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }
  .ha-link-tile {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    min-height: var(--faserf-tap-min, 44px);
    padding: 13px 15px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--ha-ui-glass-bg, var(--faserf-surface, var(--surface)));
    border: 1px solid var(--ha-ui-glass-border, var(--faserf-border, var(--border)));
    color: var(--faserf-text, var(--primary-text-color));
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    transition: transform var(--ha-ui-spring-fast), border-color 180ms ease;
  }
  button.ha-link-tile {
    width: 100%;
  }
  .ha-link-tile:hover {
    border-color: var(--accent);
    transform: translate3d(0, -1px, 0);
  }
  .ha-link-tile-sub {
    font-size: 0.74rem;
    color: var(--muted);
  }
  .ha-about-owner {
    color: var(--accent);
    font-weight: 600;
    text-decoration: none;
  }
  .ha-about-owner:hover {
    text-decoration: underline;
  }
  .ha-md h4 {
    margin: 14px 0 6px;
    font-size: 0.94rem;
    color: var(--primary-text-color);
  }
  .ha-md p,
  .ha-md li {
    font-size: 0.85rem;
    line-height: 1.55;
    color: var(--primary-text-color);
  }
  .ha-md code {
    padding: 1px 5px;
    border-radius: 5px;
    background: var(--surface-2);
    font-size: 0.8em;
  }
  .ha-md pre {
    overflow-x: auto;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    font-size: 0.78rem;
  }
  .ha-md a {
    color: var(--accent);
  }
  .ha-issue-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    padding: 11px 0;
    border-bottom: 1px solid var(--ha-ui-glass-border);
    text-decoration: none;
    color: inherit;
  }
  .ha-issue-row:last-child {
    border-bottom: none;
  }
  .ha-issue-row:hover strong {
    color: var(--accent);
  }
  .ha-about-footer {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--ha-ui-glass-border);
    font-size: 0.75rem;
    color: var(--muted);
    text-align: center;
  }
  .ha-about-footer a {
    color: var(--accent);
    margin: 0 8px;
    text-decoration: none;
    font-weight: 500;
  }
  .ha-about-footer a:hover {
    text-decoration: underline;
  }
  @media (prefers-reduced-motion: reduce) {
    .ha-subtab,
    .ha-link-tile {
      transition: none !important;
    }
  }
`, ls = o`
  .ha-glass-card,
  .ha-ui-card {
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-glass-border);
    border-radius: var(--card-radius, 14px);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-card-box-shadow, 0 4px 18px rgba(0, 0, 0, 0.08));
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    padding: 16px;
    margin-bottom: 12px;
    contain: layout style;
    transition:
      transform var(--ha-ui-spring-fast),
      border-color 160ms ease,
      box-shadow 180ms ease;
  }

  .ha-glass-card.interactive:hover,
  .ha-ui-card.interactive:hover {
    border-color: color-mix(in srgb, var(--accent) 44%, var(--ha-ui-glass-border));
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float);
    transform: translate3d(0, -2px, 0);
  }

  .ha-glass-card.interactive:active,
  .ha-ui-card.interactive:active {
    transform: translate3d(0, 0, 0) scale(0.985);
  }

  .ha-hero-card {
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(
        120% 90% at 10% 0%,
        color-mix(in srgb, var(--accent) 16%, transparent) 0%,
        transparent 60%
      ),
      var(--ha-ui-glass-elevated);
    border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--ha-ui-glass-border));
    border-radius: calc(var(--card-radius, 14px) + 2px);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-soft);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    padding: 18px 20px;
    margin-bottom: 14px;
  }

  .ha-hero-eyebrow {
    font-size: 0.74rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }

  .ha-hero-value {
    font-size: clamp(1.7rem, 3.6vw, 2.35rem);
    font-weight: 800;
    letter-spacing: -0.03em;
    margin: 4px 0 6px;
    line-height: 1.1;
  }

  .ha-hero-sub {
    font-size: 0.84rem;
    color: var(--muted);
  }

  .ha-ui-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--primary-text-color);
    border: 1px solid transparent;
    white-space: nowrap;
  }

  .ha-ui-pill.pos {
    background: rgba(16, 185, 129, 0.14);
    border-color: rgba(16, 185, 129, 0.25);
    color: var(--pos);
  }

  .ha-ui-pill.neg {
    background: rgba(239, 68, 68, 0.14);
    border-color: rgba(239, 68, 68, 0.25);
    color: var(--neg);
  }

  .ha-ui-pill.warn {
    background: rgba(245, 158, 11, 0.14);
    border-color: rgba(245, 158, 11, 0.25);
    color: var(--warn);
  }

  .ha-ui-pill.accent {
    background: color-mix(in srgb, var(--accent) 16%, transparent);
    border-color: color-mix(in srgb, var(--accent) 30%, transparent);
    color: color-mix(in srgb, var(--accent) 82%, var(--primary-text-color));
  }

  .ha-ui-btn {
    border: 1px solid var(--ha-ui-glass-border);
    border-radius: 10px;
    padding: 8px 14px;
    cursor: pointer;
    font: inherit;
    font-size: 0.84rem;
    font-weight: 600;
    background: var(--surface);
    color: var(--primary-text-color);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition:
      transform 120ms var(--ha-ui-spring),
      border-color 160ms ease,
      background-color 160ms ease;
  }

  .ha-ui-btn:hover:not(:disabled) {
    border-color: var(--accent);
  }

  .ha-ui-btn:active:not(:disabled) {
    transform: scale(0.97);
  }

  .ha-ui-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .ha-ui-btn.primary {
    background: var(--accent);
    color: var(--accent-fg, #ffffff);
    border-color: transparent;
  }

  .ha-ui-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .ha-ui-modal {
    width: min(560px, 100%);
    max-height: 86vh;
    overflow-y: auto;
    border-radius: 16px;
    background: var(--ha-ui-glass-elevated);
    border: 1px solid var(--ha-ui-glass-border);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    padding: 18px 20px;
    animation: ha-modal-in 240ms var(--ha-ui-spring) both;
  }

  .ha-ui-empty {
    text-align: center;
    padding: 28px 16px;
    color: var(--muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .ha-ui-empty-title {
    font-size: 0.96rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }

  .ha-ui-skeleton {
    position: relative;
    overflow: hidden;
    border-radius: 12px;
    background: var(--surface-2);
    contain: strict;
  }

  .ha-ui-skeleton::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      color-mix(in srgb, var(--muted) 16%, transparent) 50%,
      transparent 100%
    );
    animation: ha-shimmer-gpu 1.35s var(--ha-ui-spring) infinite;
    will-change: transform;
  }

  @keyframes ha-shimmer-gpu {
    from {
      transform: translate3d(-100%, 0, 0);
    }
    to {
      transform: translate3d(100%, 0, 0);
    }
  }

  /* Shared layout, typography, and compact control utilities */
  .ha-stack { display: flex; flex-direction: column; gap: 12px; }
  .ha-stack-sm { display: flex; flex-direction: column; gap: 8px; }
  .ha-stack-xs { display: flex; flex-direction: column; gap: 4px; }
  .ha-row { display: flex; align-items: center; gap: 8px; }
  .ha-row-wrap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .ha-row-between { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
  .ha-row-around { display: flex; justify-content: space-around; align-items: center; flex-wrap: wrap; gap: 16px; }
  .ha-flex-1 { flex: 1; min-width: 0; }
  .ha-divider-top { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--ha-ui-glass-border); }
  .ha-heading-sm { margin: 0; font-size: 0.96rem; font-weight: 600; }
  .ha-muted { color: var(--muted); font-size: 0.85rem; }
  .ha-caption { color: var(--muted); font-size: 0.76rem; }
  .ha-mono { font-family: var(--faserf-font-mono, "IBM Plex Mono", ui-monospace, monospace); }
  .ha-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ha-text-pos { color: var(--pos); }
  .ha-text-warn { color: var(--warn); }
  .ha-text-neg { color: var(--neg); }
  .ha-text-accent { color: var(--accent); }
  .ha-check-label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-size: 0.82rem; }
  .ha-card-danger { border-color: color-mix(in srgb, var(--neg) 45%, transparent); }
  .ha-ui-btn.sm { min-height: 28px; padding: 3px 9px; font-size: 0.74rem; border-radius: 8px; }
  .ha-ui-btn.danger { color: var(--neg); }
  .ha-ui-input-code {
    width: 100%; box-sizing: border-box; font-family: var(--faserf-font-mono, "IBM Plex Mono", ui-monospace, monospace);
    font-size: 0.78rem; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2); color: inherit;
  }
  a.ha-ui-btn { text-decoration: none; }
  .ha-card-warn { border-color: color-mix(in srgb, var(--warn) 45%, transparent); }
  .ha-kpi-value { font-size: 1.35rem; font-weight: 800; margin-top: 4px; font-variant-numeric: tabular-nums; }
  .ha-kpi-value.lg { font-size: 1.45rem; }
  .ha-kpi-value.sm { font-size: 1.15rem; }
  .ha-kpi-label { font-size: 0.74rem; color: var(--muted); }
  .ha-code-block {
    margin: 0; padding: 10px; border-radius: 10px;
    background: var(--surface-2); overflow: auto; font-size: 0.76rem;
    font-family: var(--faserf-font-mono, "IBM Plex Mono", ui-monospace, monospace);
  }
  .ha-input {
    border: 1px solid var(--ha-ui-glass-border); border-radius: 10px;
    background: var(--surface-2); color: inherit; padding: 6px 10px;
    font-size: 0.82rem; font-weight: 400; text-align: left; box-sizing: border-box;
  }
  .ha-input.full { width: 100%; }
  .ha-btn-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
  .ha-btn-row.end { justify-content: flex-end; }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/primitives.js
function P(e, t = "neutral") {
	return x`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function us(e) {
	return x`
    <section class="ha-hero-card gpu-layer">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div>
          <div class="ha-hero-eyebrow">${e.eyebrow}</div>
          <div class="ha-hero-value">${e.value}</div>
          ${e.subtitle ? x`<div class="ha-hero-sub">${e.subtitle}</div>` : C}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${e.badge ?? C}
          ${e.actions ?? C}
        </div>
      </div>
    </section>
  `;
}
function ds(e = 4, t = 88) {
	return x`
    <div class="ha-kpi-grid" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: e }).map(() => x`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function fs(e = 4, t = 44) {
	return x`
    <div style="display:flex;flex-direction:column;gap:8px" aria-busy="true">
      ${Array.from({ length: e }).map(() => x`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function F(e) {
	return x`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? x`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : C}
      ${e.actionLabel && e.onAction ? x`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : C}
    </div>
  `;
}
function ps(e) {
	if (!e.open) return C;
	let t = typeof document < "u" ? document.activeElement : null, n = () => {
		e.onClose(), t && typeof t.focus == "function" && t.isConnected && queueMicrotask(() => t.focus());
	};
	return x`
    <div
      class="ha-ui-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label=${e.title}
      tabindex="-1"
      @keydown=${(e) => {
		e.key === "Escape" && (e.stopPropagation(), n());
	}}
      @click=${(e) => {
		e.target === e.currentTarget && n();
	}}
    >
      <div class="ha-ui-modal gpu-layer">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px">
          <h3 style="margin:0;font-size:1.05rem;font-weight:700">${e.title}</h3>
          <button type="button" class="ha-icon-btn" aria-label="Close" @click=${n}>✕</button>
        </div>
        <div>${e.body}</div>
        ${e.footer ? x`<div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px">${e.footer}</div>` : C}
      </div>
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/about-view.js
var ms = 3e5, hs = /* @__PURE__ */ new Map();
async function gs(e, t = !1, n) {
	if (!e) return [];
	let r = hs.get(e);
	if (!t && r && Date.now() - r.at < ms) return r.items;
	let i = `/repos/${e}/issues?state=open&per_page=8`;
	if (n && typeof n.callWS == "function") try {
		let t = await n.callWS({
			type: "ha_sentinel/github_proxy",
			path: i
		});
		if (t?.status === 200 && Array.isArray(t.data)) {
			let n = t.data.filter((e) => !e.pull_request);
			return hs.set(e, {
				at: Date.now(),
				items: n
			}), n;
		}
	} catch {}
	let a = typeof AbortController < "u" ? new AbortController() : void 0, o = a ? setTimeout(() => a.abort(), 5e3) : void 0;
	try {
		let t = await fetch(`https://api.github.com${i}`, {
			headers: { Accept: "application/vnd.github+json" },
			signal: a?.signal
		});
		if (!t.ok) throw Error(`GitHub API ${t.status}`);
		let n = (await t.json()).filter((e) => !e.pull_request);
		return hs.set(e, {
			at: Date.now(),
			items: n
		}), n;
	} catch (e) {
		if (r) return r.items;
		throw e;
	} finally {
		o !== void 0 && clearTimeout(o);
	}
}
function _s(e, t, n, r, i) {
	let a = i?.locale === "de", o = e.issueTracker ? `${e.issueTracker.replace(/\/$/, "")}/new/choose` : "", s = e.githubRepo ? `https://github.com/${e.githubRepo}/releases` : "", c = es(e.domain), l = (e) => {
		i?.onNavigateHa ? i.onNavigateHa(e) : fo(e);
	}, u = `${e.domain} v${e.version}`;
	return x`
    <div class="ha-tab-enter">
      ${us({
		eyebrow: e.domain,
		value: e.name,
		subtitle: `${a ? "Lizenz" : "License"}: ${e.license}${e.codeowners.length ? ` • ${a ? "Betreuer" : "Maintainers"}: ${e.codeowners.join(", ")}` : ""}`,
		badge: P(`v${e.version}`, "accent"),
		actions: x`
          ${i?.onOpenSettings ? x`
                <button type="button" class="ha-ui-btn" @click=${i.onOpenSettings}>
                  ${a ? "Einstellungen" : "Settings"}
                </button>
              ` : C}
          ${o ? x`
                <a class="ha-ui-btn primary" href=${o} target="_blank" rel="noopener noreferrer">
                  ${a ? "Problem melden" : "Report Issue"}
                </a>
              ` : C}
        `
	})}

      <div class="ha-subtabs" role="tablist" aria-label=${a ? "Über-Bereiche" : "About sections"}>
        <button
          type="button"
          role="tab"
          aria-selected=${t.subTab === "overview" ? "true" : "false"}
          class="ha-subtab ${t.subTab === "overview" ? "active" : ""}"
          @click=${() => n({ subTab: "overview" })}
        >
          ${a ? "Übersicht & Credits" : "Overview & Credits"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected=${t.subTab === "readme" ? "true" : "false"}
          class="ha-subtab ${t.subTab === "readme" ? "active" : ""}"
          @click=${() => n({ subTab: "readme" })}
        >
          README (${e.readmeSections.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected=${t.subTab === "issues" ? "true" : "false"}
          class="ha-subtab ${t.subTab === "issues" ? "active" : ""}"
          @click=${() => n({ subTab: "issues" })}
        >
          ${a ? "Offene Issues" : "Open Issues"} ${t.issues ? `(${t.issues.length})` : ""}
        </button>
      </div>

      ${t.subTab === "overview" ? x`
            <div class="ha-link-grid">
              ${e.documentation ? x`
                    <a class="ha-link-tile" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Repository</span>
                      <strong>GitHub &amp; Docs ↗</strong>
                      <span class="ha-link-tile-sub">${e.githubRepo || (a ? "Dokumentation öffnen" : "Open documentation")}</span>
                    </a>
                  ` : C}
              ${s ? x`
                    <a class="ha-link-tile" href=${s} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">${a ? "Änderungen" : "Changelog"}</span>
                      <strong>${a ? "Releases & Hinweise ↗" : "Releases & Notes ↗"}</strong>
                      <span class="ha-link-tile-sub">v${e.version}</span>
                    </a>
                  ` : C}
              ${e.issueTracker ? x`
                    <a class="ha-link-tile" href=${e.issueTracker} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Support</span>
                      <strong>Issue Tracker ↗</strong>
                      <span class="ha-link-tile-sub">${a ? "Bugs & Ideen melden" : "Report bugs & features"}</span>
                    </a>
                  ` : C}
              ${i?.standalone ? C : x`
                    <a
                      class="ha-link-tile"
                      href=${c}
                      target="_top"
                      @click=${(e) => {
		i?.onNavigateHa && (e.preventDefault(), l(c));
	}}
                    >
                      <span class="ha-hero-eyebrow">Home Assistant</span>
                      <strong>${a ? "Geräte & Dienste ↗" : "Devices & Services ↗"}</strong>
                      <span class="ha-link-tile-sub">${e.domain}</span>
                    </a>
                  `}
              ${i?.onCopyText ? x`
                    <button
                      type="button"
                      class="ha-link-tile"
                      @click=${() => i.onCopyText?.(u)}
                    >
                      <span class="ha-hero-eyebrow">${a ? "Diagnose-Info" : "Diagnostic Info"}</span>
                      <strong>${u}</strong>
                      <span class="ha-link-tile-sub">${a ? "Zum Kopieren tippen" : "Tap to copy for bug reports"}</span>
                    </button>
                  ` : x`
                    <div class="ha-link-tile" style="cursor:default">
                      <span class="ha-hero-eyebrow">${a ? "Lizenz" : "License"}</span>
                      <strong>${e.license}</strong>
                      <span class="ha-link-tile-sub">${u}</span>
                    </div>
                  `}
            </div>

            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">${a ? "Credits & Danksagung" : "Credits & Attribution"}</div>
              <p style="margin:8px 0 0;font-size:0.86rem;line-height:1.55">
                ${a ? "Basierend auf dem " : "Powered by the "}
                <a href="https://github.com/FaserF/repo-template" target="_blank" rel="noopener noreferrer" class="ha-about-owner">
                  HA-UI Standard (FaserF/repo-template) ↗
                </a>
                ${a ? " — einem einheitlichen, modernen Home-Assistant-Panel- und Konfigurationsframework von " : " — a unified, glassmorphic Home Assistant panel & configuration framework maintained by "}
                <a href="https://github.com/FaserF" target="_blank" rel="noopener noreferrer" class="ha-about-owner">@FaserF</a>${e.codeowners.length ? x` (${function(e) {
		return x`${e.map((e, t) => {
			let n = e.replace(/^@/, "").trim();
			return x`${t > 0 ? ", " : ""}<a class="ha-about-owner" href=${`https://github.com/${encodeURIComponent(n)}`} target="_blank" rel="noopener noreferrer">@${n}</a>`;
		})}`;
	}(e.codeowners)})` : ""}.
              </p>
              ${e.credits.length ? x`
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
                      ${e.credits.map((e) => P(e, "neutral"))}
                    </div>
                  ` : C}
            </div>
          ` : t.subTab === "readme" ? ec(e, t, n, a) : tc(e, t, o, a, r)}

      ${function(e, t) {
		return x`
    <footer class="ha-about-footer" data-faserf-footer>
      <div>
        <a href="https://github.com/FaserF" target="_blank" rel="noopener noreferrer" data-faserf-footer-profile>@FaserF ↗</a>
        ${""}
        <a href="https://github.com/FaserF/repo-template" target="_blank" rel="noopener noreferrer" data-faserf-footer-attribution>FaserF/repo-template</a>
      </div>
      <div data-faserf-ai-notice style="margin-top:6px;opacity:0.82;">
        ${e ? "KI-Transparenz: Künstliche Intelligenz unterstützt die Entwicklung und Wartung von FaserF Open-Source-Repositories unter menschlicher Kontrolle." : "AI Transparency: Artificial intelligence assists in developing and maintaining FaserF open-source repositories under human oversight."}
      </div>
    </footer>
  `;
	}(a)}
    </div>
  `;
}
function ec(e, t, n, r) {
	if (!e.readmeSections.length) return F({
		title: r ? "Keine README gefunden" : "No README found",
		subtitle: r ? "Lege eine README.md im Repository-Root an." : "Add a README.md to the repository root."
	});
	let i = e.readmeSections.find((e) => e.id === t.readmeSectionId) ?? e.readmeSections[0];
	return x`
    <div class="ha-subtabs" role="tablist" aria-label=${r ? "README-Kapitel" : "README chapters"}>
      ${e.readmeSections.map((e) => x`
          <button
            type="button"
            role="tab"
            aria-selected=${e.id === i.id ? "true" : "false"}
            class="ha-subtab ${e.id === i.id ? "active" : ""}"
            @click=${() => n({ readmeSectionId: e.id })}
          >
            ${e.title}
          </button>
        `)}
    </div>
    <div class="ha-glass-card ha-md">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0;font-size:1.05rem">${i.title}</h3>
        ${e.documentation ? x`
              <a class="ha-ui-btn" style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            ` : C}
      </div>
      ${ss(i.html)}
    </div>
  `;
}
function tc(e, t, n, r, i) {
	if (t.issuesLoading) return fs(4, 52);
	if (t.issuesError) return F({
		title: r ? "GitHub-Issues konnten nicht geladen werden" : "Could not load GitHub issues",
		subtitle: t.issuesError,
		actionLabel: i ? r ? "Erneut versuchen" : "Retry" : void 0,
		onAction: i
	});
	let a = t.issues ?? [];
	return a.length ? x`
    <div class="ha-glass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap">
        <span class="ha-hero-eyebrow">${r ? "Offene GitHub-Issues" : "Open GitHub Issues"} (${e.githubRepo})</span>
        ${i ? x`<button type="button" class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem;min-height:var(--faserf-tap-min,44px)" @click=${i}>${r ? "Aktualisieren" : "Refresh"}</button>` : C}
      </div>
      ${a.map((e) => x`
          <a class="ha-issue-row" href=${e.html_url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>#${e.number} ${e.title}</strong>
              <div style="font-size:0.76rem;color:var(--muted);margin-top:3px">
                ${r ? "Erstellt am" : "Opened"} ${e.created_at.slice(0, 10)}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${(e.labels ?? []).slice(0, 2).map((e) => P(e.name, "accent"))}
            </div>
          </a>
        `)}
    </div>
  ` : F({
		title: r ? "Keine offenen Issues" : "No Open Issues",
		subtitle: e.githubRepo ? r ? `Alles sieht sauber aus in ${e.githubRepo}.` : `Everything looks clean in ${e.githubRepo}.` : r ? "Kein GitHub-Repository verknüpft." : "No GitHub repository linked.",
		actionLabel: n ? r ? "Neues Issue öffnen" : "Open New Issue" : void 0,
		onAction: n ? () => window.open(n, "_blank", "noopener,noreferrer") : void 0
	});
}
// ../../repo-template/frontend-template/node_modules/dompurify/dist/purify.es.mjs
function nc(e, t) {
	this.v = e, this.k = t;
}
function rc(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function ic(e, t) {
	var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (Array.isArray(e) && (n == null || n === (typeof Symbol < "u" && [][Symbol.iterator]) || n === []["@@iterator"])) return e;
	if (n != null) {
		var r, i, a, o, s = [], c = !0, l = !1;
		try {
			if (a = (n = n.call(e)).next, t === 0) {
				if (Object(n) !== n) return;
				c = !1;
			} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
		} catch (e) {
			l = !0, i = e;
		} finally {
			try {
				if (!c && (o = n.return) != null && (o = o.call(n), Object(o) !== o)) return;
			} finally {
				if (l) throw i;
			}
		}
		return s;
	}
}
function ac(e, t) {
	return ic(e, t) || oc(e, t) || function() {
		throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}();
}
function oc(e, t) {
	if (e) {
		if (typeof e == "string") return rc(e, t);
		var n = {}.toString.call(e).slice(8, -1);
		return n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set" ? Array.from(e) : n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? rc(e, t) : void 0;
	}
}
function sc(e) {
	var t, n;
	function r(t, n) {
		try {
			var a = e[t](n), o = a.value, s = o instanceof nc;
			Promise.resolve(s ? o.v : o).then(function(n) {
				if (s) {
					var c = t === "return" && o.k ? t : "next";
					if (!o.k || n.done) return r(c, n);
					n = e[c](n).value;
				}
				i(!!a.done, n);
			}, function(e) {
				r("throw", e);
			});
		} catch (e) {
			i(2, e);
		}
	}
	function i(e, i) {
		e === 2 ? t.reject(i) : t.resolve({
			value: i,
			done: e
		}), (t = t.next) ? r(t.key, t.arg) : n = null;
	}
	this._invoke = function(e, i) {
		return new Promise(function(a, o) {
			var s = {
				key: e,
				arg: i,
				resolve: a,
				reject: o,
				next: null
			};
			n ? n = n.next = s : (t = n = s, r(e, i));
		});
	}, typeof e.return != "function" && (this.return = void 0);
}
sc.prototype[typeof Symbol == "function" && Symbol.asyncIterator || "@@asyncIterator"] = function() {
	return this;
}, sc.prototype.next = function(e) {
	return this._invoke("next", e);
}, sc.prototype.throw = function(e) {
	return this._invoke("throw", e);
}, sc.prototype.return = function(e) {
	return this._invoke("return", e);
};
var cc = Object.entries, lc = Object.keys, uc = Object.setPrototypeOf, dc = Object.getPrototypeOf, fc = Object.getOwnPropertyDescriptor, I = Object.freeze, L = Object.seal, pc = Object.create, mc = Reflect.apply, hc = Reflect.construct, R = {
	element: 1,
	text: 3,
	processingInstruction: 7,
	comment: 8,
	document: 9,
	documentFragment: 11
}, z = U(Array.prototype.forEach), gc = U(Array.prototype.lastIndexOf), _c = U(Array.prototype.pop), el = U(Array.prototype.push), tl = U(Array.prototype.slice), nl = U(Array.prototype.splice), rl = Array.isArray, il = au(Set), al = U(Set.prototype.add), ol = U(Set.prototype.has), sl = U(Set.prototype.delete), cl = au(Map), ll = U(Map.prototype.get), ul = U(Map.prototype.set), dl = U(String.prototype.toLowerCase), fl = U(String.prototype.toString), pl = U(String.prototype.match), ml = U(String.prototype.replace), B = U(String.prototype.indexOf), hl = U(String.prototype.trim), gl = U(Number.prototype.toString), _l = U(Boolean.prototype.toString), eu = typeof BigInt > "u" ? null : U(BigInt.prototype.toString), tu = typeof Symbol > "u" ? null : U(Symbol.prototype.toString), V = U(Object.prototype.hasOwnProperty), nu = U(Object.prototype.toString), ru = RegExp.prototype.test, H = function(e, t) {
	return e instanceof RegExp && (e.lastIndex = 0), mc(ru, e, [t]);
}, iu = au(TypeError);
function U(e) {
	return function(t) {
		return mc(e, t, [...arguments].slice(1));
	};
}
function au(e) {
	return function() {
		return hc(e, [...arguments]);
	};
}
function W(e, t) {
	let n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : dl;
	if (uc(e, null), !rl(t)) return e;
	let r = t.length;
	for (; r--;) {
		let i = t[r];
		e[typeof i == "string" ? n(i) : i] = !0;
	}
	return e;
}
function ou(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) t[n] = V(e, n) ? e[n] : null;
	return t;
}
function su(e) {
	let t = pc(null);
	for (let r of cc(e)) {
		var n = ac(r, 2);
		let e = n[0], i = n[1];
		t[e] = rl(i) ? ou(i) : i && typeof i == "object" && i.constructor === Object ? su(i) : i;
	}
	return t;
}
function cu(e) {
	let t = pc(null), n = lc(e), r = n.length;
	for (; r--;) t[n[r]] = e[n[r]];
	return t;
}
function lu(e) {
	switch (typeof e) {
		case "string": return e;
		case "number": return gl(e);
		case "boolean": return _l(e);
		case "bigint": return eu ? eu(e) : "0";
		case "symbol": return tu ? tu(e) : "Symbol()";
		case "undefined": return nu(e);
		case "function":
		case "object": {
			if (e === null) return nu(e);
			let t = e, n = uu(t, "toString");
			if (typeof n == "function") {
				let e = n(t);
				return typeof e == "string" ? e : nu(e);
			}
			return nu(e);
		}
		default: return nu(e);
	}
}
function uu(e, t) {
	for (; e !== null;) {
		let n = fc(e, t);
		if (n) {
			if (n.get) return U(n.get);
			if (typeof n.value == "function") return U(n.value);
		}
		e = dc(e);
	}
	return function() {
		return null;
	};
}
function du(e, t) {
	for (; e !== null;) {
		let n = fc(e, t);
		if (n) return n.get ? U(n.get) : null;
		e = dc(e);
	}
	return null;
}
function fu(e) {
	if (!e) return !1;
	try {
		return H(e, ""), !0;
	} catch {
		return !1;
	}
}
var pu = I(/* @__PURE__ */ "a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr".split(".")), mu = I(/* @__PURE__ */ "svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.filter.font.g.glyph.glyphref.hkern.image.line.lineargradient.marker.mask.metadata.mpath.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern".split(".")), hu = I([
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feDropShadow",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence"
]), gu = I([
	"animate",
	"color-profile",
	"cursor",
	"discard",
	"font-face",
	"font-face-format",
	"font-face-name",
	"font-face-src",
	"font-face-uri",
	"foreignobject",
	"hatch",
	"hatchpath",
	"mesh",
	"meshgradient",
	"meshpatch",
	"meshrow",
	"missing-glyph",
	"script",
	"set",
	"solidcolor",
	"unknown",
	"use"
]), _u = I(/* @__PURE__ */ "math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts".split(".")), ed = I([
	"maction",
	"maligngroup",
	"malignmark",
	"mlongdiv",
	"mscarries",
	"mscarry",
	"msgroup",
	"mstack",
	"msline",
	"msrow",
	"semantics",
	"annotation",
	"annotation-xml",
	"none"
]), td = I(["#text"]), nd = I(/* @__PURE__ */ "accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns".split(".")), rd = I(/* @__PURE__ */ "accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan".split(".")), id = I(/* @__PURE__ */ "accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns".split(".")), ad = I([
	"xlink:href",
	"xml:id",
	"xlink:title",
	"xml:space",
	"xmlns:xlink"
]), od = L(/{{[\w\W]*|^[\w\W]*}}/g), sd = L(/<%[\w\W]*|^[\w\W]*%>/g), cd = L(/\${[\w\W]*/g), ld = L(/{{|}}|\${|<%|%>/), ud = L(/[{}%$<]+$/g), dd = L(/[^\t\n\f\r ]/), fd = L(/\u0000/g), pd = L(/^data-[\-\w.\u00B7-\uFFFF]+$/), md = L(/^aria-[\-\w]+$/), hd = L(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i), gd = L(/^(?:\w+script|data):/i), _d = L(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g), ef = L(/^html$/i), tf = L(/^[a-z][.\w]*(-[.\w]+)+$/i), nf = L(/<[/\w!]/g), rf = L(/<[/\w]/g), af = L(/<[/\w]|^-?>|--!?>|<!-$/g), of = L(/<\/no(script|embed|frames)/i), sf = L(/\/>/i), cf = L(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i), lf = L(/^[\r\n\t ]+/);
function uf(e) {
	let t = e.getAttributes, n = e.getChildNodes, r = e.getParentNode, i = e.getShadowRoot, a = e.removeChild, o = e.MutationObserver, s = e.readNodeType, c = e.readNodeName, l = e.isDocumentFragment, u = e.stripAttributeNode, d = e.isPatchLinkageAttribute, f = e.transformCase, p = e.isAllowedAttribute, ee = e.isSafeForXml, m = e.getRemoved, h = e.createNodeIterator, g = e.sanitizeNode, te = e.runShadowNodeHooks, _ = null, v = null, ne = function() {
		return {
			visitedNodes: _,
			returnCounts: v
		};
	}, re = function() {
		_ = il(), v = cl();
	}, y = function(e) {
		_ = e.visitedNodes, v = e.returnCounts;
	}, b = function(e, t) {
		let r = arguments.length > 2 && arguments[2] !== void 0 && arguments[2], a = [e];
		for (; a.length > 0;) {
			let e = a.pop();
			if (t(e) === !1) continue;
			if (r && s(e) === R.element) {
				let t = i(e);
				l(t) && a.push(t);
			}
			let o = n(e);
			if (o) for (let e = o.length - 1; e >= 0; --e) a.push(o[e]);
		}
	}, ie = function(e, n) {
		let r = t(e);
		if (r) for (let t = r.length - 1; t >= 0; --t) {
			let i = r[t], a = i && i.name;
			typeof a == "string" && !(n && p(a)) && u(e, i, a);
		}
	}, ae = function(e) {
		b(e, (e) => {
			s(e) === R.element && ie(e, !0);
		});
	}, oe = function(e) {
		ae(e);
		let t = n(e);
		t && z(tl(t), (t) => {
			try {
				a(e, t);
			} catch {}
		}), s(e) === R.element && ie(e, !1);
	}, se = function(e) {
		let t = [];
		return b(e, (e) => {
			t.push(e);
		}, !0), t;
	}, ce = function(e) {
		let t = null;
		return o && z(e, (e) => {
			s(e) === R.element && f(c(e)) === "selectedcontent" && (t ||= new o(() => void 0)).observe(e, { childList: !0 });
		}), t;
	}, le = function(e) {
		z(e.takeRecords(), (e) => {
			z(e.addedNodes, ae), z(e.removedNodes, ae);
		}), e.disconnect();
	}, ue = function(e, t) {
		let n = il();
		z(se(e), (e) => {
			s(e) === R.element && al(n, e);
		}), z(t, (e) => {
			s(e) === R.element && !ol(n, e) && ie(e, !0);
		});
	}, de = function(e, t) {
		let n = !1;
		return z(m(), (t) => {
			t.element && (n ||= t.element === e, ae(t.element));
		}), ue(e, t), n;
	}, fe = function(e, t) {
		oe(e), de(e, t);
	}, pe = "the tree kept changing during in-place sanitization; refusing to return it", me = function(e) {
		if (!_) return;
		al(_, e);
		let t = ll(v, e);
		if (t !== void 0) {
			if (t >= 8) throw iu(pe);
			ul(v, e, t + 1);
		}
	}, he = function(e) {
		_ && (sl(_, e), ll(v, e) === void 0 && ul(v, e, 0));
	}, ge = function(e, t, n, r) {
		let i = h(e), a;
		for (; a = i.nextNode();) ol(r, a) && !ol(_, a) && (t && te(a), g(a, n));
	};
	return {
		saveTracking: ne,
		startTracking: re,
		restoreTracking: y,
		markVisited: me,
		unmarkVisited: he,
		neutralizeSubtree: ae,
		neutralizePatchLinkage: function(e) {
			ee() && b(e, (t) => {
				let n = s(t);
				if (n === R.processingInstruction || n === R.comment && H(rf, t.data)) {
					let n = t === e ? null : r(t);
					return n && (el(m(), { element: t }), a(n, t)), !1;
				}
				if (n === R.element) {
					let e = t, n = f(c(t));
					try {
						e.hasAttribute && e.hasAttribute("patchsrc") && e.removeAttribute("patchsrc"), e.hasAttribute && e.hasAttribute("for") && d("for", n) && e.removeAttribute("for");
					} catch {}
				}
				return !0;
			});
		},
		collectLiveNodes: se,
		observeMirrorTargets: ce,
		neutralizeMirrorCopies: le,
		sanitizeUnvisitedNodes: function(e, t) {
			let n = _, r = null, i = () => (r || (r = il(), z(t, (e) => {
				al(r, e);
			})), r);
			for (let t = 0;; t++) {
				let r = se(e), a = [e], o = !1;
				if (z(r, (e) => {
					s(e) === R.documentFragment ? el(a, e) : !o && !ol(n, e) && (o = ol(i(), e));
				}), !o) return;
				if (t >= 8) throw iu(pe);
				z(a, (t, n) => {
					ge(t, n > 0, e, i());
				});
			}
		},
		neutralizeDiscarded: de,
		failClosed: fe
	};
}
var df = I(W({}, [
	"style",
	"script",
	"xmp",
	"iframe",
	"noembed",
	"noframes",
	"plaintext",
	"noscript"
])), ff = I(W({}, ["textarea", "title"])), pf = I(W({}, [
	"area",
	"base",
	"basefont",
	"bgsound",
	"br",
	"col",
	"embed",
	"frame",
	"hr",
	"img",
	"input",
	"keygen",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
])), mf = function() {
	return typeof window > "u" ? null : window;
}, hf = function(e, t) {
	if (typeof e != "object" || typeof e.createPolicy != "function") return null;
	let n = null, r = "data-tt-policy-suffix";
	t && t.hasAttribute(r) && (n = t.getAttribute(r));
	let i = "dompurify" + (n ? "#" + n : "");
	try {
		return e.createPolicy(i, {
			createHTML(e) {
				return e;
			},
			createScriptURL(e) {
				return e;
			}
		});
	} catch {
		return console.warn("TrustedTypes policy " + i + " could not be created."), null;
	}
}, gf = function() {
	return {
		afterSanitizeAttributes: [],
		afterSanitizeElements: [],
		afterSanitizeShadowDOM: [],
		beforeSanitizeAttributes: [],
		beforeSanitizeElements: [],
		beforeSanitizeShadowDOM: [],
		uponSanitizeAttribute: [],
		uponSanitizeElement: [],
		uponSanitizeShadowNode: []
	};
}, _f = function(e, t, n, r) {
	return V(e, t) && rl(e[t]) ? W(r.base ? cu(r.base) : {}, e[t], r.transform) : n;
}, ep = function(e, t, n) {
	let r = V(e, t) ? e[t] : void 0;
	return r && typeof r == "object" ? su(r) : n;
};
function tp() {
	let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : mf(), t = (e) => tp(e);
	if (t.version = "3.5.2", t.removed = [], !e || !e.document || e.document.nodeType !== R.document || !e.Element) return t.isSupported = !1, t;
	let n = e.document, r = n, i = e.HTMLTemplateElement, a = e.Node, o = e.Element, s = e.NodeFilter, c = e.DOMParser, l = e.MutationObserver, u = e.trustedTypes, d = o.prototype, f = uu(d, "removeChild"), p = uu(d, "removeAttributeNode"), ee = uu(d, "nextSibling"), m = uu(d, "closest"), h = uu(d, "childNodes"), g = uu(d, "parentNode"), te = uu(d, "shadowRoot"), _ = uu(d, "attributes"), v = a && a.prototype ? uu(a.prototype, "nodeType") : null, ne = a && a.prototype ? uu(a.prototype, "nodeName") : null, re = a && a.prototype ? uu(a.prototype, "ownerDocument") : null, y = function(e) {
		return v ? v(e) : e.nodeType;
	}, b = function(e) {
		return ne ? ne(e) : e.nodeName;
	}, ie = r.currentScript, ae = ie && ne && dl(ne(ie)) === "script" ? ie : null, oe = du(d, "namespaceURI"), se = function(e) {
		return oe ? oe(e) : e.namespaceURI;
	}, ce = function(e) {
		return y(e) === R.element ? _(e) : null;
	};
	if (typeof i == "function") {
		let e = n.createElement("template");
		e.content && e.content.ownerDocument && (n = e.content.ownerDocument);
	}
	let le, ue = "", de, fe = !1, pe = 0, me = function() {
		if (pe > 0) throw iu("A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the \"DOMPurify and Trusted Types\" section of the README.");
	}, he = function(e, t) {
		me(), pe++;
		try {
			return le[e](t);
		} finally {
			pe--;
		}
	}, ge = function(e) {
		return he("createHTML", e);
	}, _e = function(e) {
		return he("createScriptURL", e);
	}, et = function(e) {
		return le && hn ? ge(e) : e;
	}, tt = function() {
		return fe ||= (de = hf(u, ae), !0), de;
	}, nt = n, rt = nt.implementation, it = nt.createNodeIterator, at = nt.createDocumentFragment, ot = nt.getElementsByTagName, x = r.importNode, S = gf();
	t.isSupported = !!rt && typeof rt.createDocument == "function";
	let st = od, C = sd, ct = cd, lt = pd, ut = md, dt = gd, ft = _d, pt = tf, mt = hd, w = null, ht = W({}, [
		...pu,
		...mu,
		...hu,
		..._u,
		...td
	]), T = null, gt = W({}, [
		...nd,
		...rd,
		...id,
		...ad
	]), _t = null, en = null, tn = null, nn = null, E = null, rn = !0, an = !0, on = !1, D = !0, O = !1, sn = !0, cn = !1, ln = !1, un = null, dn = null, fn = !1, pn = !1, mn = !1, hn = !1, gn = !0, _n = !1, er = "user-content-", tr = !0, nr = !1, rr = null, ir = !1, ar = null, or = W({}, /* @__PURE__ */ "annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp".split(".")), sr = null, cr = W({}, [
		"audio",
		"video",
		"img",
		"source",
		"image",
		"track"
	]), lr = null, ur = W({}, [
		"alt",
		"class",
		"for",
		"id",
		"label",
		"name",
		"pattern",
		"placeholder",
		"role",
		"summary",
		"title",
		"value",
		"style",
		"xmlns"
	]), dr = "http://www.w3.org/1998/Math/MathML", fr = "http://www.w3.org/2000/svg", pr = "http://www.w3.org/1999/xhtml", mr = pr, hr = null, gr = W({}, [
		dr,
		fr,
		pr
	], fl), _r = I(W({}, [
		"mi",
		"mo",
		"mn",
		"ms",
		"mtext"
	])), ei = null, ti = I(W({}, ["annotation-xml"])), ni = null, ri = I(pc(null)), ii = W({}, [
		"title",
		"style",
		"font",
		"a",
		"script"
	]), ai = null, oi = ["application/xhtml+xml", "text/html"], k = null, si = null, ci = null, li = n.createElement("form"), ui = function(e) {
		return e instanceof RegExp || e instanceof Function;
	}, di = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		e && typeof e == "object" || (e = {}), e = su(e), ai = oi.indexOf(e.PARSER_MEDIA_TYPE) === -1 ? "text/html" : e.PARSER_MEDIA_TYPE, k = ai === "application/xhtml+xml" ? fl : dl, w = _f(e, "ALLOWED_TAGS", ht, { transform: k }), T = _f(e, "ALLOWED_ATTR", gt, { transform: k }), hr = _f(e, "ALLOWED_NAMESPACES", gr, { transform: fl }), lr = _f(e, "ADD_URI_SAFE_ATTR", ur, {
			transform: k,
			base: ur
		}), sr = _f(e, "ADD_DATA_URI_TAGS", cr, {
			transform: k,
			base: cr
		}), ar = _f(e, "FORBID_CONTENTS", or, { transform: k }), en = _f(e, "FORBID_TAGS", pc(null), { transform: k }), tn = _f(e, "FORBID_ATTR", pc(null), { transform: k }), ir = V(e, "USE_PROFILES") ? e.USE_PROFILES && typeof e.USE_PROFILES == "object" ? su(e.USE_PROFILES) : e.USE_PROFILES : !1, rn = e.ALLOW_ARIA_ATTR !== !1, an = e.ALLOW_DATA_ATTR !== !1, on = e.ALLOW_UNKNOWN_PROTOCOLS || !1, D = e.ALLOW_SELF_CLOSE_IN_ATTR !== !1, O = e.SAFE_FOR_TEMPLATES || !1, sn = e.SAFE_FOR_XML !== !1, cn = e.WHOLE_DOCUMENT || !1, pn = e.RETURN_DOM || !1, mn = e.RETURN_DOM_FRAGMENT || !1, hn = e.RETURN_TRUSTED_TYPE || !1, fn = e.FORCE_BODY || !1, gn = e.SANITIZE_DOM !== !1, _n = e.SANITIZE_NAMED_PROPS || !1, tr = e.KEEP_CONTENT !== !1, nr = e.IN_PLACE || !1, mt = fu(e.ALLOWED_URI_REGEXP) ? e.ALLOWED_URI_REGEXP : hd, mr = typeof e.NAMESPACE == "string" ? e.NAMESPACE : pr, ei = ep(e, "MATHML_TEXT_INTEGRATION_POINTS", _r), ni = ep(e, "HTML_INTEGRATION_POINTS", ti);
		let t = ep(e, "CUSTOM_ELEMENT_HANDLING", ri);
		if (_t = pc(null), V(t, "tagNameCheck") && ui(t.tagNameCheck) && (_t.tagNameCheck = t.tagNameCheck), V(t, "attributeNameCheck") && ui(t.attributeNameCheck) && (_t.attributeNameCheck = t.attributeNameCheck), V(t, "allowCustomizedBuiltInElements") && typeof t.allowCustomizedBuiltInElements == "boolean" && (_t.allowCustomizedBuiltInElements = t.allowCustomizedBuiltInElements), L(_t), O && (an = !1), mn && (pn = !0), ir && ((V(e, "ALLOWED_TAGS") || V(e, "ALLOWED_ATTR")) && typeof console < "u" && typeof console.warn == "function" && console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."), w = W({}, td), T = pc(null), ir.html === !0 && (W(w, pu), W(T, nd)), ir.svg === !0 && (W(w, mu), W(T, rd), W(T, ad)), ir.svgFilters === !0 && (W(w, hu), W(T, rd), W(T, ad)), ir.mathMl === !0 && (W(w, _u), W(T, id), W(T, ad))), nn = null, E = null, V(e, "ADD_TAGS") && (typeof e.ADD_TAGS == "function" ? nn = e.ADD_TAGS : rl(e.ADD_TAGS) && (w === ht && (w = cu(w)), W(w, e.ADD_TAGS, k))), V(e, "ADD_ATTR") && (typeof e.ADD_ATTR == "function" ? E = e.ADD_ATTR : rl(e.ADD_ATTR) && (T === gt && (T = cu(T)), W(T, e.ADD_ATTR, k))), V(e, "ADD_FORBID_CONTENTS") && rl(e.ADD_FORBID_CONTENTS) && (ar === or && (ar = cu(ar)), W(ar, e.ADD_FORBID_CONTENTS, k)), tr && (w["#text"] = !0), cn && W(w, [
			"html",
			"head",
			"body"
		]), w.table && (w.tbody = !0, delete en.tbody), e.TRUSTED_TYPES_POLICY) {
			if (typeof e.TRUSTED_TYPES_POLICY.createHTML != "function") throw iu("TRUSTED_TYPES_POLICY configuration option must provide a \"createHTML\" hook.");
			if (typeof e.TRUSTED_TYPES_POLICY.createScriptURL != "function") throw iu("TRUSTED_TYPES_POLICY configuration option must provide a \"createScriptURL\" hook.");
			let t = le;
			le = e.TRUSTED_TYPES_POLICY;
			try {
				ue = ge("");
			} catch (e) {
				throw le = t, e;
			}
		} else e.TRUSTED_TYPES_POLICY === null ? (le = void 0, ue = "") : (le === void 0 && (le = tt()), le && typeof ue == "string" && (ue = ge("")));
		si = I(e);
	}, fi = W({}, [
		...mu,
		...hu,
		...gu
	]), pi = W({}, [..._u, ...ed]), mi = function(e, t, n) {
		return t === pr ? e === "svg" : t === dr ? e === "svg" && (n === "annotation-xml" || ei[n]) : !!fi[e];
	}, hi = function(e, t, n) {
		return t === pr ? e === "math" : t === fr ? e === "math" && ni[n] : !!pi[e];
	}, gi = function(e, t, n) {
		return t === fr && !ni[n] || t === dr && !ei[n] ? !1 : !pi[e] && (ii[e] || !fi[e]);
	}, _i = function(e) {
		let t = se(e), n = dl(b(e)), r = g(e), i = mr, a = "template";
		return r && y(r) === R.element && (i = se(r), a = dl(b(r))), hr[t] ? t === fr ? mi(n, i, a) : t === dr ? hi(n, i, a) : t === pr ? gi(n, i, a) : ai === "application/xhtml+xml" : !1;
	}, ea = function(e) {
		el(t.removed, { element: e }), A.unmarkVisited(e);
		let n = e ? g(e) : null;
		if (!n) throw iu("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
		f(n, e);
	}, ta = function(e, t, n) {
		try {
			p(e, t);
		} catch {
			try {
				e.removeAttribute(n);
			} catch {}
		}
	}, na = function(e, n, r) {
		if (!r) try {
			r = n.getAttributeNode(e);
		} catch {
			r = null;
		}
		if (el(t.removed, {
			attribute: r || null,
			from: n
		}), r) ta(n, r, e);
		else try {
			n.removeAttribute(e);
		} catch {}
		if (e === "is") {
			if (pn || mn) try {
				ea(n);
			} catch {}
			else try {
				n.setAttribute(e, "");
			} catch {}
		}
	}, ra = function(e, t) {
		return sn ? e === "patchsrc" || e === "for" && t !== "label" && t !== "output" : !1;
	}, A = uf({
		getAttributes: _,
		getChildNodes: h,
		getParentNode: g,
		getShadowRoot: te,
		removeChild: f,
		MutationObserver: l,
		readNodeType: y,
		readNodeName: b,
		isDocumentFragment: (e) => ga(e),
		stripAttributeNode: ta,
		isPatchLinkageAttribute: ra,
		transformCase: (e) => k(e),
		isAllowedAttribute: (e) => !!T[k(e)],
		isSafeForXml: () => sn,
		getRemoved: () => t.removed,
		createNodeIterator: (e) => oa(e),
		sanitizeNode(e, t) {
			po(e, t);
		},
		runShadowNodeHooks(e) {
			j(S.uponSanitizeShadowNode, e, null);
		}
	}), ia = function(e) {
		let t = h(e)[0];
		t && dl(b(t)) === "remove" && ea(t);
	}, aa = function(e) {
		let t = null, r = null;
		if (fn) e = "<remove></remove>" + e;
		else {
			let t = pl(e, lf);
			r = t && t[0];
		}
		ai === "application/xhtml+xml" && mr === pr && (e = "<html xmlns=\"http://www.w3.org/1999/xhtml\"><head></head><body>" + e + "</body></html>");
		let i = le ? ge(e) : e;
		if (mr === pr) try {
			t = new c().parseFromString(i, ai);
		} catch {}
		if (!t || !t.documentElement) {
			t = rt.createDocument(mr, "template", null);
			try {
				t.documentElement.innerHTML = i;
			} catch {}
		}
		let a = t.body || t.documentElement;
		return fn && ia(a), e && r && a.insertBefore(n.createTextNode(r), a.childNodes[0] || null), mr === pr ? ot.call(t, cn ? "html" : "body")[0] : cn ? t.documentElement : a;
	}, oa = function(e) {
		let t = arguments.length > 1 && arguments[1] !== void 0 && arguments[1], n = re ? re(e) : e.ownerDocument;
		return it.call(n || e, e, (t ? 0 : s.SHOW_ELEMENT) | s.SHOW_COMMENT | s.SHOW_TEXT | s.SHOW_PROCESSING_INSTRUCTION | s.SHOW_CDATA_SECTION, null);
	}, sa = function(e) {
		return e = ml(e, st, " "), e = ml(e, C, " "), e = ml(e, ct, " ");
	}, ca = function(e) {
		pa(e);
		let t = e.querySelectorAll?.call(e, "template");
		t && z(t, (e) => {
			ga(e.content) && ca(e.content);
		});
	}, la = W({}, [
		"caption",
		"colgroup",
		"col",
		"thead",
		"tbody",
		"tfoot",
		"tr",
		"td",
		"th",
		"style",
		"script",
		"template"
	]), ua = function(e) {
		if (ai === "application/xhtml+xml") return;
		let t = e.querySelectorAll?.call(e, "table,tbody,thead,tfoot,tr,colgroup");
		t && t.length !== 0 && z(t, (t) => {
			z(tl(h(t)), (n) => {
				let r = y(n);
				if (!(r === R.text ? H(dd, n.data) : r === R.element && !la[dl(b(n))])) return;
				let i = t;
				for (; i && dl(b(i)) !== "table";) i = i === e ? null : g(i);
				let a = i && i !== e ? g(i) : null;
				if (a) try {
					a.insertBefore(n, i);
				} catch {}
			});
		});
	}, da = function(e) {
		if (ai === "application/xhtml+xml") return !1;
		let t = e.querySelectorAll?.call(e, "caption caption,caption col,caption colgroup,caption tbody,caption td,caption tfoot,caption th,caption thead,caption tr,td caption,td col,td colgroup,td tbody,td td,td tfoot,td th,td thead,td tr,th caption,th col,th colgroup,th tbody,th td,th tfoot,th th,th thead,th tr");
		if (!t || t.length === 0) return !1;
		let n = !1;
		return z(t, (e) => {
			if (n) return;
			let t = g(e), r = t && y(t) === R.element ? m(t, "table,caption,td,th") : null;
			r && dl(b(r)) !== "table" && (n = !0);
		}), n;
	}, fa = function(e, t) {
		return B(e, "{") !== -1 && B(t, "{") !== -1 || B(e, "}") !== -1 && B(t, "}") !== -1 || B(e, "$") !== -1 && B(t, "{") !== -1 || B(e, "<") !== -1 && B(t, "%") !== -1 || B(e, "%") !== -1 && B(t, ">") !== -1;
	}, pa = function(e) {
		ua(e), e.normalize();
		let t = oa(e, !0), n = null, r = [], i = "", a = "", o = t.nextNode();
		for (; o;) {
			let e = o.data;
			if (H(fd, e) && (e = ml(e, fd, ""), o.data = e), H(ld, e) && (e = sa(e), o.data = e), e && y(o) === R.text) {
				let t = e[0], s = e.slice(-1);
				if (B("{}%$<", s) !== -1 && (i += s, el(r, o)), B("{}%>", t) !== -1 && (a += t), n) {
					let t = n.data;
					H(ld, t[t.length - 1] + e[0]) && (n.data = sa(t + e[0]));
				}
				n = o;
			}
			o = t.nextNode();
		}
		fa(i, a) && da(e) && z(r, (e) => {
			e.data = ml(e.data, ud, "");
		});
	}, ma = function(e) {
		let t = ne ? ne(e) : null;
		return typeof t != "string" || k(t) !== "form" ? !1 : typeof e.nodeName != "string" || typeof e.textContent != "string" || typeof e.removeChild != "function" || e.attributes !== _(e) || typeof e.removeAttribute != "function" || typeof e.removeAttributeNode != "function" || typeof e.getAttributeNode != "function" || typeof e.setAttribute != "function" || typeof e.namespaceURI != "string" || typeof e.insertBefore != "function" || typeof e.hasChildNodes != "function" || e.nodeType !== v(e) || e.childNodes !== h(e);
	}, ha = function(e) {
		if (!v || typeof e != "object" || !e) return null;
		try {
			let t = v(e);
			return typeof t == "number" ? t : null;
		} catch {
			return null;
		}
	}, ga = function(e) {
		return ha(e) === R.documentFragment;
	}, _a = function(e) {
		return ha(e) !== null;
	};
	function j(e, n, r) {
		e.length !== 0 && z(e, (e) => {
			e.call(t, n, r, si);
		});
	}
	let eo = function(e, t) {
		let n = !!pf[t], r = !!df[t];
		return !n && !r && !ff[t] || se(e) !== pr ? !1 : n ? e.hasChildNodes() : _a(e.firstElementChild) ? !0 : r && typeof e.textContent == "string" && H(nf, e.textContent);
	}, M = function(e, t, n, r) {
		return !!(sn && n === R.element && (t !== "body" || g(e) !== r) && e.hasChildNodes() && !_a(e.firstElementChild) && H(nf, e.textContent) && H(nf, e.innerHTML) || sn && n === R.element && eo(e, t) || n === R.processingInstruction || sn && n === R.comment && H(af, e.data));
	}, N = function(e, t) {
		return e instanceof RegExp ? H(e, t) : e instanceof Function && !!e(t, ...[...arguments].slice(2));
	}, to = function(e, t, n) {
		if (!en[t] && so(t) && N(_t.tagNameCheck, t)) return !1;
		if (tr && !ar[t] && !ar[dl(t)]) {
			let t = g(e), r = h(e);
			if (r && t && e !== n) {
				let n = r.length;
				for (let i = n - 1; i >= 0; --i) t.insertBefore(r[i], ee(e));
			}
		}
		return ea(e), !0;
	}, no = function(e, t, n, r) {
		return e.length === 0 ? t : t === n || t === r ? cu(t) : t;
	}, ro = function(e, t) {
		return e === t || g(e) !== null ? !1 : (nr && A.neutralizeSubtree(e), A.unmarkVisited(e), !0);
	}, io = function(e, n) {
		if (A.markVisited(e), j(S.beforeSanitizeElements, e, null), ro(e, n)) return !0;
		if (ma(e)) return ea(e), !0;
		let r = k(b(e)), i = y(e);
		if (w = no(S.uponSanitizeElement, w, ht, un), j(S.uponSanitizeElement, e, {
			tagName: r,
			allowedTags: w
		}), ro(e, n)) return !0;
		if (M(e, r, i, n)) return ea(e), !0;
		if ((en[r] || !w[r] && !(nn && nn(r))) && to(e, r, n)) return !0;
		if (i === R.element && !_i(e) || (r === "noscript" || r === "noembed" || r === "noframes") && H(of, e.innerHTML)) return ea(e), !0;
		if (O && i === R.text) {
			let n = e.textContent, r = sa(n);
			n !== r && (el(t.removed, { element: e.cloneNode() }), e.textContent = r);
		}
		return j(S.afterSanitizeElements, e, null), ro(e, n);
	}, ao = function(e, t, r) {
		if (tn[t] || ra(t, e) || gn && (t === "id" || t === "name") && (r in n || r in li)) return !1;
		if (an && H(lt, t) || rn && H(ut, t)) return !0;
		if (!(T[t] || E && E(t, e))) return so(e) && N(_t.tagNameCheck, e) && N(_t.attributeNameCheck, t, e) || t === "is" && _t.allowCustomizedBuiltInElements && N(_t.tagNameCheck, r);
		if (lr[t]) return !0;
		let i = ml(r, ft, "");
		return H(mt, i) || (t === "src" || t === "xlink:href" || t === "href") && e !== "script" && B(r, "data:") === 0 && sr[e] || on && !H(dt, i) ? !0 : !r;
	}, oo = W({}, [
		"annotation-xml",
		"color-profile",
		"font-face",
		"font-face-format",
		"font-face-name",
		"font-face-src",
		"font-face-uri",
		"missing-glyph"
	]), so = function(e) {
		return !oo[dl(e)] && H(pt, e);
	}, co = function(e, t, n, r) {
		if (le && typeof u == "object" && typeof u.getAttributeType == "function" && !n) switch (u.getAttributeType(e, t)) {
			case "TrustedHTML": return ge(r);
			case "TrustedScriptURL": return _e(r);
		}
		return r;
	}, lo = function(e, t, n, r) {
		try {
			return n ? e.setAttributeNS(n, t, r) : e.setAttribute(t, r), !ma(e) || (ea(e), !1);
		} catch {
			return na(t, e), !1;
		}
	}, uo = function(e, t) {
		return sn && H(cf, t) ? !0 : dl(e) === "attributename" && B(t, "href") !== -1;
	}, fo = function(e, n) {
		if (j(S.beforeSanitizeAttributes, e, null), ro(e, n)) return;
		let r = ce(e);
		if (!r || ma(e)) return;
		T = no(S.uponSanitizeAttribute, T, gt, dn);
		let i = {
			attrName: "",
			attrValue: "",
			keepAttr: !0,
			allowedAttributes: T,
			forceKeepAttr: void 0
		}, a = r.length, o = k(b(e));
		for (; a--;) {
			let n = r[a];
			if (!n) continue;
			let s = n.name, c = n.namespaceURI, l = n.value, u = k(s), d = l, f = s === "value" ? d : hl(d), p = !1;
			i.attrName = u, i.attrValue = f, i.keepAttr = !0, i.forceKeepAttr = void 0, j(S.uponSanitizeAttribute, e, i), f = i.attrValue, _n && (u === "id" || u === "name") && B(f, er) !== 0 && (na(s, e, n), f = er + f, p = !0), uo(s, f) ? na(s, e, n) : i.forceKeepAttr || (i.keepAttr ? !D && H(sf, f) ? na(s, e, n) : (O && (f = sa(f)), ao(o, u, f) ? (f = co(o, u, c, f)) !== d && lo(e, s, c, f) && p && _c(t.removed) : na(s, e, n)) : na(s, e, n));
		}
		j(S.afterSanitizeAttributes, e, null), ro(e, n);
	}, po = function(e, t) {
		io(e, t), fo(e, t), ga(e.content) && go(e.content);
	}, mo = function(e) {
		if (!w.selectedcontent && !nn) return;
		let t = e.querySelectorAll?.call(e, "selectedcontent");
		t && t.length !== 0 && z(tl(t), (e) => {
			let t = oa(e), n = t.nextNode();
			for (; n = t.nextNode();) po(n, e);
		});
	}, ho = function(e) {
		return rr !== null && ol(rr, e);
	}, go = function(e) {
		rr && al(rr, e);
		let t = null, n = oa(e);
		for (j(S.beforeSanitizeShadowDOM, e, null); t = n.nextNode();) if (j(S.uponSanitizeShadowNode, t, null), po(t, e), y(t) === R.element) {
			let e = te(t);
			ga(e) && !ho(e) && (_o(e), go(e));
		}
		mo(e), O && pa(e), j(S.afterSanitizeShadowDOM, e, null);
	}, _o = function(e) {
		let t = [{
			node: e,
			shadow: null
		}];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e.shadow) {
				ho(e.shadow) || go(e.shadow);
				continue;
			}
			let n = e.node, r = y(n) === R.element, i = h(n);
			if (i) for (let e = i.length - 1; e >= 0; --e) t.push({
				node: i[e],
				shadow: null
			});
			if (r) {
				let e = ne ? ne(n) : null;
				if (typeof e == "string" && k(e) === "template") {
					let e = n.content;
					ga(e) && t.push({
						node: e,
						shadow: null
					});
				}
			}
			if (r) {
				let e = te(n);
				ga(e) && t.push({
					node: null,
					shadow: e
				}, {
					node: e,
					shadow: null
				});
			}
		}
	}, es = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, i = null, a = null, o = null, s = null;
		if (typeof (e ||= "") != "string" && !_a(e) && typeof (e = lu(e)) != "string") throw iu("dirty is not a string, aborting");
		if (!t.isSupported) return e;
		ln ? (w = un, T = dn) : di(n), ci = si, t.removed = [];
		let c = nr && typeof e != "string" && _a(e), l = [], u = A.saveTracking();
		if (rr = _a(e) ? il() : null, c) {
			A.neutralizePatchLinkage(e), l = A.collectLiveNodes(e);
			let t = b(e);
			if (typeof t == "string") {
				let n = k(t);
				if (!w[n] || en[n]) throw A.failClosed(e, l), iu("root node is forbidden and cannot be sanitized in-place");
			}
			if (ma(e)) throw A.failClosed(e, l), iu("root node is clobbered and cannot be sanitized in-place");
			A.startTracking();
		} else if (_a(e)) {
			i = aa("<!---->");
			let t = i.ownerDocument;
			a = t.importNode(e, !0);
			let n = a.nodeType === R.element && se(a) === pr;
			n && t.body && a.nodeName === "BODY" ? (t.documentElement.replaceChild(a, t.body), i = a) : n && a.nodeName === "HTML" ? (t.replaceChild(a, t.documentElement), i = a) : i.appendChild(a), _o(i);
		} else {
			if (!pn && !O && !cn && e.indexOf("<") === -1) return et(e);
			if (!(i = aa(e))) return pn ? null : hn ? ue : "";
		}
		let d = c ? e : i, f = null;
		try {
			c && (f = A.observeMirrorTargets(l), _o(e));
			let t = oa(d);
			for (; o = t.nextNode();) po(o, d);
			c ? A.sanitizeUnvisitedNodes(e, l) : mo(i);
		} catch (t) {
			throw c && A.failClosed(e, l), t;
		} finally {
			f && A.neutralizeMirrorCopies(f), A.restoreTracking(u);
		}
		if (c) {
			if (A.neutralizeDiscarded(e, l)) throw iu("a node selected for removal could not be safely returned; refusing to sanitize in place");
			return O && ca(e), e;
		}
		if (pn) {
			if (O && ca(i), mn) for (s = at.call(i.ownerDocument); i.firstChild;) s.appendChild(i.firstChild);
			else s = i;
			return (T.shadowroot || T.shadowrootmode) && (s = x.call(r, s, !0)), s;
		}
		O && pa(i);
		let p = cn ? i.outerHTML : i.innerHTML;
		return cn && w["!doctype"] && i.ownerDocument && i.ownerDocument.doctype && i.ownerDocument.doctype.name && H(ef, i.ownerDocument.doctype.name) && (p = "<!DOCTYPE " + i.ownerDocument.doctype.name + ">\n" + p), et(p);
	};
	return t.sanitize = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, r = ci, i = w, a = T, o = t.removed, s = rr;
		ci = null;
		try {
			return es(e, n);
		} finally {
			ci = r, rr = s, r && (ln || di(r), w = i, T = a, t.removed = o);
		}
	}, t.setConfig = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		di(e), ln = !0, un = w, dn = T;
	}, t.clearConfig = function() {
		si = null, ln = !1, un = null, dn = null, le = de, ue = "";
	}, t.isValidAttribute = function(e, t, n) {
		si || di({});
		let r = k(e), i = k(t);
		return typeof n == "string" && (uo(t, n) || !D && H(sf, n)) ? !1 : ao(r, i, n);
	}, t.addHook = function(e, t) {
		typeof t == "function" && V(S, e) && el(S[e], t);
	}, t.removeHook = function(e, t) {
		if (V(S, e)) {
			if (t !== void 0) {
				let n = gc(S[e], t);
				return n === -1 ? void 0 : nl(S[e], n, 1)[0];
			}
			return _c(S[e]);
		}
	}, t.removeHooks = function(e) {
		V(S, e) && (S[e] = []);
	}, t.removeAllHooks = function() {
		S = gf();
	}, t;
}
var np = tp();
// \0@oxc-project+runtime@0.163.0/helpers/esm/typeof.js
function rp(e) {
	"@babel/helpers - typeof";
	return rp = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, rp(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/toPrimitive.js
function ip(e, t) {
	if (rp(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (rp(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/defineProperty.js
function G(e, t, n) {
	return (t = function(e) {
		var t = ip(e, "string");
		return rp(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// ../../repo-template/frontend-template/node_modules/marked/lib/marked.esm.js
var ap;
function op() {
	return {
		async: !1,
		breaks: !1,
		extensions: null,
		gfm: !0,
		hooks: null,
		pedantic: !1,
		renderer: null,
		silent: !1,
		tokenizer: null,
		walkTokens: null
	};
}
var sp = op();
function cp(e) {
	sp = e;
}
var lp = { exec: () => null };
function K(e, t = "") {
	let n = typeof e == "string" ? e : e.source, r = {
		replace: (e, t) => {
			let i = typeof t == "string" ? t : t.source;
			return i = i.replace(q.caret, "$1"), n = n.replace(e, i), r;
		},
		getRegex: () => new RegExp(n, t)
	};
	return r;
}
var q = {
	codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
	outputLinkReplace: /\\([\[\]])/g,
	indentCodeCompensation: /^(\s+)(?:```)/,
	beginningSpace: /^\s+/,
	endingHash: /#$/,
	startingSpaceChar: /^ /,
	endingSpaceChar: / $/,
	nonSpaceChar: /[^ ]/,
	newLineCharGlobal: /\n/g,
	tabCharGlobal: /\t/g,
	multipleSpaceGlobal: /\s+/g,
	blankLine: /^[ \t]*$/,
	doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
	blockquoteStart: /^ {0,3}>/,
	blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
	blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
	listReplaceTabs: /^\t+/,
	listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
	listIsTask: /^\[[ xX]\] /,
	listReplaceTask: /^\[[ xX]\] +/,
	anyLine: /\n.*\n/,
	hrefBrackets: /^<(.*)>$/,
	tableDelimiter: /[:|]/,
	tableAlignChars: /^\||\| *$/g,
	tableRowBlankLine: /\n[ \t]*$/,
	tableAlignRight: /^ *-+: *$/,
	tableAlignCenter: /^ *:-+: *$/,
	tableAlignLeft: /^ *:-+ *$/,
	startATag: /^<a /i,
	endATag: /^<\/a>/i,
	startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
	endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
	startAngleBracket: /^</,
	endAngleBracket: />$/,
	pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
	unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
	escapeTest: /[&<>"']/,
	escapeReplace: /[&<>"']/g,
	escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
	escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
	unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/gi,
	caret: /(^|[^\[])\^/g,
	percentDecode: /%25/g,
	findPipe: /\|/g,
	splitPipe: / \|/,
	slashPipe: /\\\|/g,
	carriageReturn: /\r\n|\r/g,
	spaceLine: /^ +$/gm,
	notSpaceStart: /^\S*/,
	endingNewline: /\n$/,
	listItemRegex: (e) => RegExp(`^( {0,3}${e})((?:[	 ][^\\n]*)?(?:\\n|$))`),
	nextBulletRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
	hrRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
	fencesBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}(?:\`\`\`|~~~)`),
	headingBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}#`),
	htmlBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}<(?:[a-z].*>|!--)`, "i")
}, up = /^(?:[ \t]*(?:\n|$))+/, dp = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/, fp = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/, pp = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/, mp = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/, hp = /(?:[*+-]|\d{1,9}[.)])/, gp = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/, _p = K(gp).replace(/bull/g, hp).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex(), em = K(gp).replace(/bull/g, hp).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(), tm = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/, nm = /^[^\n]+/, rm = /(?!\s*\])(?:\\.|[^\[\]\\])+/, im = K(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", rm).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(), am = K(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, hp).getRegex(), om = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul", sm = /<!--(?:-?>|[\s\S]*?(?:-->|$))/, cm = K("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", sm).replace("tag", om).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(), lm = K(tm).replace("hr", pp).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", om).getRegex(), um = {
	blockquote: K(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", lm).getRegex(),
	code: dp,
	def: im,
	fences: fp,
	heading: mp,
	hr: pp,
	html: cm,
	lheading: _p,
	list: am,
	newline: up,
	paragraph: lm,
	table: lp,
	text: nm
}, dm = K("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", pp).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", om).getRegex(), fm = {
	...um,
	lheading: em,
	table: dm,
	paragraph: K(tm).replace("hr", pp).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", dm).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", om).getRegex()
}, pm = {
	...um,
	html: K("^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:\"[^\"]*\"|'[^']*'|\\s[^'\"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))").replace("comment", sm).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
	def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
	heading: /^(#{1,6})(.*)(?:\n+|$)/,
	fences: lp,
	lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
	paragraph: K(tm).replace("hr", pp).replace("heading", " *#{1,6} *[^\n]").replace("lheading", _p).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
}, mm = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/, hm = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/, gm = /^( {2,}|\\)\n(?!\s*$)/, _m = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/, eh = /[\p{P}\p{S}]/u, th = /[\s\p{P}\p{S}]/u, nh = /[^\s\p{P}\p{S}]/u, rh = K(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, th).getRegex(), ih = /(?!~)[\p{P}\p{S}]/u, ah = /(?!~)[\s\p{P}\p{S}]/u, oh = /(?:[^\s\p{P}\p{S}]|~)/u, sh = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g, ch = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/, lh = K(ch, "u").replace(/punct/g, eh).getRegex(), uh = K(ch, "u").replace(/punct/g, ih).getRegex(), dh = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)", fh = K(dh, "gu").replace(/notPunctSpace/g, nh).replace(/punctSpace/g, th).replace(/punct/g, eh).getRegex(), ph = K(dh, "gu").replace(/notPunctSpace/g, oh).replace(/punctSpace/g, ah).replace(/punct/g, ih).getRegex(), mh = K("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, nh).replace(/punctSpace/g, th).replace(/punct/g, eh).getRegex(), hh = K(/\\(punct)/, "gu").replace(/punct/g, eh).getRegex(), gh = K(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(), _h = K(sm).replace("(?:-->|$)", "-->").getRegex(), eg = K("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", _h).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(), tg = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/, ng = K(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", tg).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(), rg = K(/^!?\[(label)\]\[(ref)\]/).replace("label", tg).replace("ref", rm).getRegex(), ig = K(/^!?\[(ref)\](?:\[\])?/).replace("ref", rm).getRegex(), ag = {
	_backpedal: lp,
	anyPunctuation: hh,
	autolink: gh,
	blockSkip: sh,
	br: gm,
	code: hm,
	del: lp,
	emStrongLDelim: lh,
	emStrongRDelimAst: fh,
	emStrongRDelimUnd: mh,
	escape: mm,
	link: ng,
	nolink: ig,
	punctuation: rh,
	reflink: rg,
	reflinkSearch: K("reflink|nolink(?!\\()", "g").replace("reflink", rg).replace("nolink", ig).getRegex(),
	tag: eg,
	text: _m,
	url: lp
}, og = {
	...ag,
	link: K(/^!?\[(label)\]\((.*?)\)/).replace("label", tg).getRegex(),
	reflink: K(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", tg).getRegex()
}, sg = {
	...ag,
	emStrongRDelimAst: ph,
	emStrongLDelim: uh,
	url: K(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
	_backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
	del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
	text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
}, cg = {
	...sg,
	br: K(gm).replace("{2,}", "*").getRegex(),
	text: K(sg.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
}, lg = {
	normal: um,
	gfm: fm,
	pedantic: pm
}, ug = {
	normal: ag,
	gfm: sg,
	breaks: cg,
	pedantic: og
}, dg = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
}, fg = (e) => dg[e];
function pg(e, t) {
	if (t) {
		if (q.escapeTest.test(e)) return e.replace(q.escapeReplace, fg);
	} else if (q.escapeTestNoEncode.test(e)) return e.replace(q.escapeReplaceNoEncode, fg);
	return e;
}
function mg(e) {
	try {
		e = encodeURI(e).replace(q.percentDecode, "%");
	} catch {
		return null;
	}
	return e;
}
function hg(e, t) {
	let n = e.replace(q.findPipe, (e, t, n) => {
		let r = !1, i = t;
		for (; --i >= 0 && n[i] === "\\";) r = !r;
		return r ? "|" : " |";
	}).split(q.splitPipe), r = 0;
	if (n[0].trim() || n.shift(), n.length > 0 && !n.at(-1)?.trim() && n.pop(), t) {
		if (n.length > t) n.splice(t);
		else for (; n.length < t;) n.push("");
	}
	for (; r < n.length; r++) n[r] = n[r].trim().replace(q.slashPipe, "|");
	return n;
}
function gg(e, t, n) {
	let r = e.length;
	if (r === 0) return "";
	let i = 0;
	for (; i < r;) {
		let a = e.charAt(r - i - 1);
		if (a === t && !n) i++;
		else if (a !== t && n) i++;
		else break;
	}
	return e.slice(0, r - i);
}
function _g(e, t) {
	if (e.indexOf(t[1]) === -1) return -1;
	let n = 0;
	for (let r = 0; r < e.length; r++) if (e[r] === "\\") r++;
	else if (e[r] === t[0]) n++;
	else if (e[r] === t[1] && --n < 0) return r;
	return n > 0 ? -2 : -1;
}
function e_(e, t, n, r, i) {
	let a = t.href, o = t.title || null, s = e[1].replace(i.other.outputLinkReplace, "$1");
	r.state.inLink = !0;
	let c = {
		type: e[0].charAt(0) === "!" ? "image" : "link",
		raw: n,
		href: a,
		title: o,
		text: s,
		tokens: r.inlineTokens(s)
	};
	return r.state.inLink = !1, c;
}
function t_(e, t, n) {
	let r = e.match(n.other.indentCodeCompensation);
	if (r === null) return t;
	let i = r[1];
	return t.split("\n").map((e) => {
		let t = e.match(n.other.beginningSpace);
		if (t === null) return e;
		let [r] = t;
		return r.length >= i.length ? e.slice(i.length) : e;
	}).join("\n");
}
var n_ = class {
	constructor(e) {
		G(this, "options", void 0), G(this, "rules", void 0), G(this, "lexer", void 0), this.options = e || sp;
	}
	space(e) {
		let t = this.rules.block.newline.exec(e);
		if (t && t[0].length > 0) return {
			type: "space",
			raw: t[0]
		};
	}
	code(e) {
		let t = this.rules.block.code.exec(e);
		if (t) {
			let e = t[0].replace(this.rules.other.codeRemoveIndent, "");
			return {
				type: "code",
				raw: t[0],
				codeBlockStyle: "indented",
				text: this.options.pedantic ? e : gg(e, "\n")
			};
		}
	}
	fences(e) {
		let t = this.rules.block.fences.exec(e);
		if (t) {
			let e = t[0], n = t_(e, t[3] || "", this.rules);
			return {
				type: "code",
				raw: e,
				lang: t[2] ? t[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : t[2],
				text: n
			};
		}
	}
	heading(e) {
		let t = this.rules.block.heading.exec(e);
		if (t) {
			let e = t[2].trim();
			if (this.rules.other.endingHash.test(e)) {
				let t = gg(e, "#");
				(this.options.pedantic || !t || this.rules.other.endingSpaceChar.test(t)) && (e = t.trim());
			}
			return {
				type: "heading",
				raw: t[0],
				depth: t[1].length,
				text: e,
				tokens: this.lexer.inline(e)
			};
		}
	}
	hr(e) {
		let t = this.rules.block.hr.exec(e);
		if (t) return {
			type: "hr",
			raw: gg(t[0], "\n")
		};
	}
	blockquote(e) {
		let t = this.rules.block.blockquote.exec(e);
		if (t) {
			let e = gg(t[0], "\n").split("\n"), n = "", r = "", i = [];
			for (; e.length > 0;) {
				let t = !1, a = [], o = 0;
				for (; o < e.length; o++) if (this.rules.other.blockquoteStart.test(e[o])) a.push(e[o]), t = !0;
				else if (!t) a.push(e[o]);
				else break;
				e = e.slice(o);
				let s = a.join("\n"), c = s.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
				n = n ? `${n}
${s}` : s, r = r ? `${r}
${c}` : c;
				let l = this.lexer.state.top;
				if (this.lexer.state.top = !0, this.lexer.blockTokens(c, i, !0), this.lexer.state.top = l, e.length === 0) break;
				let u = i.at(-1);
				if (u?.type === "code") break;
				if (u?.type === "blockquote") {
					let t = u, a = t.raw + "\n" + e.join("\n"), o = this.blockquote(a);
					i[i.length - 1] = o, n = n.substring(0, n.length - t.raw.length) + o.raw, r = r.substring(0, r.length - t.text.length) + o.text;
					break;
				}
				if (u?.type === "list") {
					let t = u, a = t.raw + "\n" + e.join("\n"), o = this.list(a);
					i[i.length - 1] = o, n = n.substring(0, n.length - u.raw.length) + o.raw, r = r.substring(0, r.length - t.raw.length) + o.raw, e = a.substring(i.at(-1).raw.length).split("\n");
				}
			}
			return {
				type: "blockquote",
				raw: n,
				tokens: i,
				text: r
			};
		}
	}
	list(e) {
		let t = this.rules.block.list.exec(e);
		if (t) {
			let n = t[1].trim(), r = n.length > 1, i = {
				type: "list",
				raw: "",
				ordered: r,
				start: r ? +n.slice(0, -1) : "",
				loose: !1,
				items: []
			};
			n = r ? `\\d{1,9}\\${n.slice(-1)}` : `\\${n}`, this.options.pedantic && (n = r ? n : "[*+-]");
			let a = this.rules.other.listItemRegex(n), o = !1;
			for (; e;) {
				let n = !1, r = "", s = "";
				if (!(t = a.exec(e)) || this.rules.block.hr.test(e)) break;
				r = t[0], e = e.substring(r.length);
				let c = t[2].split("\n", 1)[0].replace(this.rules.other.listReplaceTabs, (e) => " ".repeat(3 * e.length)), l = e.split("\n", 1)[0], u = !c.trim(), d = 0;
				if (this.options.pedantic ? (d = 2, s = c.trimStart()) : u ? d = t[1].length + 1 : (d = t[2].search(this.rules.other.nonSpaceChar), d = d > 4 ? 1 : d, s = c.slice(d), d += t[1].length), u && this.rules.other.blankLine.test(l) && (r += l + "\n", e = e.substring(l.length + 1), n = !0), !n) {
					let t = this.rules.other.nextBulletRegex(d), n = this.rules.other.hrRegex(d), i = this.rules.other.fencesBeginRegex(d), a = this.rules.other.headingBeginRegex(d), o = this.rules.other.htmlBeginRegex(d);
					for (; e;) {
						let f = e.split("\n", 1)[0], p;
						if (l = f, this.options.pedantic ? (l = l.replace(this.rules.other.listReplaceNesting, "  "), p = l) : p = l.replace(this.rules.other.tabCharGlobal, "    "), i.test(l) || a.test(l) || o.test(l) || t.test(l) || n.test(l)) break;
						if (p.search(this.rules.other.nonSpaceChar) >= d || !l.trim()) s += "\n" + p.slice(d);
						else {
							if (u || c.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || i.test(c) || a.test(c) || n.test(c)) break;
							s += "\n" + l;
						}
						!u && !l.trim() && (u = !0), r += f + "\n", e = e.substring(f.length + 1), c = p.slice(d);
					}
				}
				i.loose || (o ? i.loose = !0 : this.rules.other.doubleBlankLine.test(r) && (o = !0));
				let f = null, p;
				this.options.gfm && (f = this.rules.other.listIsTask.exec(s)) && (p = f[0] !== "[ ] ", s = s.replace(this.rules.other.listReplaceTask, "")), i.items.push({
					type: "list_item",
					raw: r,
					task: !!f,
					checked: p,
					loose: !1,
					text: s,
					tokens: []
				}), i.raw += r;
			}
			let s = i.items.at(-1);
			if (s) s.raw = s.raw.trimEnd(), s.text = s.text.trimEnd();
			else return;
			i.raw = i.raw.trimEnd();
			for (let e = 0; e < i.items.length; e++) if (this.lexer.state.top = !1, i.items[e].tokens = this.lexer.blockTokens(i.items[e].text, []), !i.loose) {
				let t = i.items[e].tokens.filter((e) => e.type === "space");
				i.loose = t.length > 0 && t.some((e) => this.rules.other.anyLine.test(e.raw));
			}
			if (i.loose) for (let e = 0; e < i.items.length; e++) i.items[e].loose = !0;
			return i;
		}
	}
	html(e) {
		let t = this.rules.block.html.exec(e);
		if (t) return {
			type: "html",
			block: !0,
			raw: t[0],
			pre: t[1] === "pre" || t[1] === "script" || t[1] === "style",
			text: t[0]
		};
	}
	def(e) {
		let t = this.rules.block.def.exec(e);
		if (t) {
			let e = t[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " "), n = t[2] ? t[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "", r = t[3] ? t[3].substring(1, t[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : t[3];
			return {
				type: "def",
				tag: e,
				raw: t[0],
				href: n,
				title: r
			};
		}
	}
	table(e) {
		let t = this.rules.block.table.exec(e);
		if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
		let n = hg(t[1]), r = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), i = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [], a = {
			type: "table",
			raw: t[0],
			header: [],
			align: [],
			rows: []
		};
		if (n.length === r.length) {
			for (let e of r) this.rules.other.tableAlignRight.test(e) ? a.align.push("right") : this.rules.other.tableAlignCenter.test(e) ? a.align.push("center") : this.rules.other.tableAlignLeft.test(e) ? a.align.push("left") : a.align.push(null);
			for (let e = 0; e < n.length; e++) a.header.push({
				text: n[e],
				tokens: this.lexer.inline(n[e]),
				header: !0,
				align: a.align[e]
			});
			for (let e of i) a.rows.push(hg(e, a.header.length).map((e, t) => ({
				text: e,
				tokens: this.lexer.inline(e),
				header: !1,
				align: a.align[t]
			})));
			return a;
		}
	}
	lheading(e) {
		let t = this.rules.block.lheading.exec(e);
		if (t) return {
			type: "heading",
			raw: t[0],
			depth: t[2].charAt(0) === "=" ? 1 : 2,
			text: t[1],
			tokens: this.lexer.inline(t[1])
		};
	}
	paragraph(e) {
		let t = this.rules.block.paragraph.exec(e);
		if (t) {
			let e = t[1].charAt(t[1].length - 1) === "\n" ? t[1].slice(0, -1) : t[1];
			return {
				type: "paragraph",
				raw: t[0],
				text: e,
				tokens: this.lexer.inline(e)
			};
		}
	}
	text(e) {
		let t = this.rules.block.text.exec(e);
		if (t) return {
			type: "text",
			raw: t[0],
			text: t[0],
			tokens: this.lexer.inline(t[0])
		};
	}
	escape(e) {
		let t = this.rules.inline.escape.exec(e);
		if (t) return {
			type: "escape",
			raw: t[0],
			text: t[1]
		};
	}
	tag(e) {
		let t = this.rules.inline.tag.exec(e);
		if (t) return !this.lexer.state.inLink && this.rules.other.startATag.test(t[0]) ? this.lexer.state.inLink = !0 : this.lexer.state.inLink && this.rules.other.endATag.test(t[0]) && (this.lexer.state.inLink = !1), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(t[0]) ? this.lexer.state.inRawBlock = !0 : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(t[0]) && (this.lexer.state.inRawBlock = !1), {
			type: "html",
			raw: t[0],
			inLink: this.lexer.state.inLink,
			inRawBlock: this.lexer.state.inRawBlock,
			block: !1,
			text: t[0]
		};
	}
	link(e) {
		let t = this.rules.inline.link.exec(e);
		if (t) {
			let e = t[2].trim();
			if (!this.options.pedantic && this.rules.other.startAngleBracket.test(e)) {
				if (!this.rules.other.endAngleBracket.test(e)) return;
				let t = gg(e.slice(0, -1), "\\");
				if ((e.length - t.length) % 2 == 0) return;
			} else {
				let e = _g(t[2], "()");
				if (e === -2) return;
				if (e > -1) {
					let n = (t[0].indexOf("!") === 0 ? 5 : 4) + t[1].length + e;
					t[2] = t[2].substring(0, e), t[0] = t[0].substring(0, n).trim(), t[3] = "";
				}
			}
			let n = t[2], r = "";
			if (this.options.pedantic) {
				let e = this.rules.other.pedanticHrefTitle.exec(n);
				e && (n = e[1], r = e[3]);
			} else r = t[3] ? t[3].slice(1, -1) : "";
			return n = n.trim(), this.rules.other.startAngleBracket.test(n) && (n = this.options.pedantic && !this.rules.other.endAngleBracket.test(e) ? n.slice(1) : n.slice(1, -1)), e_(t, {
				href: n && n.replace(this.rules.inline.anyPunctuation, "$1"),
				title: r && r.replace(this.rules.inline.anyPunctuation, "$1")
			}, t[0], this.lexer, this.rules);
		}
	}
	reflink(e, t) {
		let n;
		if ((n = this.rules.inline.reflink.exec(e)) || (n = this.rules.inline.nolink.exec(e))) {
			let e = t[(n[2] || n[1]).replace(this.rules.other.multipleSpaceGlobal, " ").toLowerCase()];
			if (!e) {
				let e = n[0].charAt(0);
				return {
					type: "text",
					raw: e,
					text: e
				};
			}
			return e_(n, e, n[0], this.lexer, this.rules);
		}
	}
	emStrong(e, t, n = "") {
		let r = this.rules.inline.emStrongLDelim.exec(e);
		if (r && !(r[3] && n.match(this.rules.other.unicodeAlphaNumeric)) && (!(r[1] || r[2]) || !n || this.rules.inline.punctuation.exec(n))) {
			let n = [...r[0]].length - 1, i, a, o = n, s = 0, c = r[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
			for (c.lastIndex = 0, t = t.slice(-1 * e.length + n); (r = c.exec(t)) != null;) {
				if (!(i = r[1] || r[2] || r[3] || r[4] || r[5] || r[6])) continue;
				if (a = [...i].length, r[3] || r[4]) {
					o += a;
					continue;
				}
				if ((r[5] || r[6]) && n % 3 && !((n + a) % 3)) {
					s += a;
					continue;
				}
				if ((o -= a) > 0) continue;
				a = Math.min(a, a + o + s);
				let t = [...r[0]][0].length, c = e.slice(0, n + r.index + t + a);
				if (Math.min(n, a) % 2) {
					let e = c.slice(1, -1);
					return {
						type: "em",
						raw: c,
						text: e,
						tokens: this.lexer.inlineTokens(e)
					};
				}
				let l = c.slice(2, -2);
				return {
					type: "strong",
					raw: c,
					text: l,
					tokens: this.lexer.inlineTokens(l)
				};
			}
		}
	}
	codespan(e) {
		let t = this.rules.inline.code.exec(e);
		if (t) {
			let e = t[2].replace(this.rules.other.newLineCharGlobal, " "), n = this.rules.other.nonSpaceChar.test(e), r = this.rules.other.startingSpaceChar.test(e) && this.rules.other.endingSpaceChar.test(e);
			return n && r && (e = e.substring(1, e.length - 1)), {
				type: "codespan",
				raw: t[0],
				text: e
			};
		}
	}
	br(e) {
		let t = this.rules.inline.br.exec(e);
		if (t) return {
			type: "br",
			raw: t[0]
		};
	}
	del(e) {
		let t = this.rules.inline.del.exec(e);
		if (t) return {
			type: "del",
			raw: t[0],
			text: t[2],
			tokens: this.lexer.inlineTokens(t[2])
		};
	}
	autolink(e) {
		let t = this.rules.inline.autolink.exec(e);
		if (t) {
			let e, n;
			return t[2] === "@" ? (e = t[1], n = "mailto:" + e) : (e = t[1], n = e), {
				type: "link",
				raw: t[0],
				text: e,
				href: n,
				tokens: [{
					type: "text",
					raw: e,
					text: e
				}]
			};
		}
	}
	url(e) {
		let t;
		if (t = this.rules.inline.url.exec(e)) {
			let e, n;
			if (t[2] === "@") e = t[0], n = "mailto:" + e;
			else {
				let r;
				do
					r = t[0], t[0] = this.rules.inline._backpedal.exec(t[0])?.[0] ?? "";
				while (r !== t[0]);
				e = t[0], n = t[1] === "www." ? "http://" + t[0] : t[0];
			}
			return {
				type: "link",
				raw: t[0],
				text: e,
				href: n,
				tokens: [{
					type: "text",
					raw: e,
					text: e
				}]
			};
		}
	}
	inlineText(e) {
		let t = this.rules.inline.text.exec(e);
		if (t) {
			let e = this.lexer.state.inRawBlock;
			return {
				type: "text",
				raw: t[0],
				text: t[0],
				escaped: e
			};
		}
	}
}, r_ = class e {
	constructor(e) {
		G(this, "tokens", void 0), G(this, "options", void 0), G(this, "state", void 0), G(this, "tokenizer", void 0), G(this, "inlineQueue", void 0), this.tokens = [], this.tokens.links = /* @__PURE__ */ Object.create(null), this.options = e || sp, this.options.tokenizer = this.options.tokenizer || new n_(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = {
			inLink: !1,
			inRawBlock: !1,
			top: !0
		};
		let t = {
			other: q,
			block: lg.normal,
			inline: ug.normal
		};
		this.options.pedantic ? (t.block = lg.pedantic, t.inline = ug.pedantic) : this.options.gfm && (t.block = lg.gfm, t.inline = this.options.breaks ? ug.breaks : ug.gfm), this.tokenizer.rules = t;
	}
	static get rules() {
		return {
			block: lg,
			inline: ug
		};
	}
	static lex(t, n) {
		return new e(n).lex(t);
	}
	static lexInline(t, n) {
		return new e(n).inlineTokens(t);
	}
	lex(e) {
		e = e.replace(q.carriageReturn, "\n"), this.blockTokens(e, this.tokens);
		for (let e = 0; e < this.inlineQueue.length; e++) {
			let t = this.inlineQueue[e];
			this.inlineTokens(t.src, t.tokens);
		}
		return this.inlineQueue = [], this.tokens;
	}
	blockTokens(e, t = [], n = !1) {
		for (this.options.pedantic && (e = e.replace(q.tabCharGlobal, "    ").replace(q.spaceLine, "")); e;) {
			let r;
			if (this.options.extensions?.block?.some((n) => (r = n.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), !0) : !1)) continue;
			if (r = this.tokenizer.space(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				r.raw.length === 1 && n !== void 0 ? n.raw += "\n" : t.push(r);
				continue;
			}
			if (r = this.tokenizer.code(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				n?.type === "paragraph" || n?.type === "text" ? (n.raw += "\n" + r.raw, n.text += "\n" + r.text, this.inlineQueue.at(-1).src = n.text) : t.push(r);
				continue;
			}
			if ((r = this.tokenizer.fences(e)) || (r = this.tokenizer.heading(e)) || (r = this.tokenizer.hr(e)) || (r = this.tokenizer.blockquote(e)) || (r = this.tokenizer.list(e)) || (r = this.tokenizer.html(e))) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.def(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				n?.type === "paragraph" || n?.type === "text" ? (n.raw += "\n" + r.raw, n.text += "\n" + r.raw, this.inlineQueue.at(-1).src = n.text) : this.tokens.links[r.tag] || (this.tokens.links[r.tag] = {
					href: r.href,
					title: r.title
				});
				continue;
			}
			if ((r = this.tokenizer.table(e)) || (r = this.tokenizer.lheading(e))) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			let i = e;
			if (this.options.extensions?.startBlock) {
				let t = 1e400, n = e.slice(1), r;
				this.options.extensions.startBlock.forEach((e) => {
					typeof (r = e.call({ lexer: this }, n)) == "number" && r >= 0 && (t = Math.min(t, r));
				}), t < 1e400 && t >= 0 && (i = e.substring(0, t + 1));
			}
			if (this.state.top && (r = this.tokenizer.paragraph(i))) {
				let a = t.at(-1);
				n && a?.type === "paragraph" ? (a.raw += "\n" + r.raw, a.text += "\n" + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = a.text) : t.push(r), n = i.length !== e.length, e = e.substring(r.raw.length);
			} else if (r = this.tokenizer.text(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				n?.type === "text" ? (n.raw += "\n" + r.raw, n.text += "\n" + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = n.text) : t.push(r);
			} else if (e) {
				let t = "Infinite loop on byte: " + e.charCodeAt(0);
				if (this.options.silent) {
					console.error(t);
					break;
				}
				throw Error(t);
			}
		}
		return this.state.top = !0, t;
	}
	inline(e, t = []) {
		return this.inlineQueue.push({
			src: e,
			tokens: t
		}), t;
	}
	inlineTokens(e, t = []) {
		let n = e, r = null;
		if (this.tokens.links) {
			let e = Object.keys(this.tokens.links);
			if (e.length > 0) for (; (r = this.tokenizer.rules.inline.reflinkSearch.exec(n)) != null;) e.includes(r[0].slice(r[0].lastIndexOf("[") + 1, -1)) && (n = n.slice(0, r.index) + "[" + "a".repeat(r[0].length - 2) + "]" + n.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex));
		}
		for (; (r = this.tokenizer.rules.inline.anyPunctuation.exec(n)) != null;) n = n.slice(0, r.index) + "++" + n.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
		for (; (r = this.tokenizer.rules.inline.blockSkip.exec(n)) != null;) n = n.slice(0, r.index) + "[" + "a".repeat(r[0].length - 2) + "]" + n.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
		let i = !1, a = "";
		for (; e;) {
			i || (a = ""), i = !1;
			let r;
			if (this.options.extensions?.inline?.some((n) => (r = n.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), !0) : !1)) continue;
			if ((r = this.tokenizer.escape(e)) || (r = this.tokenizer.tag(e)) || (r = this.tokenizer.link(e))) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.reflink(e, this.tokens.links)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				r.type === "text" && n?.type === "text" ? (n.raw += r.raw, n.text += r.text) : t.push(r);
				continue;
			}
			if ((r = this.tokenizer.emStrong(e, n, a)) || (r = this.tokenizer.codespan(e)) || (r = this.tokenizer.br(e)) || (r = this.tokenizer.del(e)) || (r = this.tokenizer.autolink(e)) || !this.state.inLink && (r = this.tokenizer.url(e))) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			let o = e;
			if (this.options.extensions?.startInline) {
				let t = 1e400, n = e.slice(1), r;
				this.options.extensions.startInline.forEach((e) => {
					typeof (r = e.call({ lexer: this }, n)) == "number" && r >= 0 && (t = Math.min(t, r));
				}), t < 1e400 && t >= 0 && (o = e.substring(0, t + 1));
			}
			if (r = this.tokenizer.inlineText(o)) {
				e = e.substring(r.raw.length), r.raw.slice(-1) !== "_" && (a = r.raw.slice(-1)), i = !0;
				let n = t.at(-1);
				n?.type === "text" ? (n.raw += r.raw, n.text += r.text) : t.push(r);
			} else if (e) {
				let t = "Infinite loop on byte: " + e.charCodeAt(0);
				if (this.options.silent) {
					console.error(t);
					break;
				}
				throw Error(t);
			}
		}
		return t;
	}
}, i_ = class {
	constructor(e) {
		G(this, "options", void 0), G(this, "parser", void 0), this.options = e || sp;
	}
	space(e) {
		return "";
	}
	code({ text: e, lang: t, escaped: n }) {
		let r = (t || "").match(q.notSpaceStart)?.[0], i = e.replace(q.endingNewline, "") + "\n";
		return r ? "<pre><code class=\"language-" + pg(r) + "\">" + (n ? i : pg(i, !0)) + "</code></pre>\n" : "<pre><code>" + (n ? i : pg(i, !0)) + "</code></pre>\n";
	}
	blockquote({ tokens: e }) {
		return `<blockquote>
${this.parser.parse(e)}</blockquote>
`;
	}
	html({ text: e }) {
		return e;
	}
	heading({ tokens: e, depth: t }) {
		return `<h${t}>${this.parser.parseInline(e)}</h${t}>
`;
	}
	hr(e) {
		return "<hr>\n";
	}
	list(e) {
		let t = e.ordered, n = e.start, r = "";
		for (let t = 0; t < e.items.length; t++) {
			let n = e.items[t];
			r += this.listitem(n);
		}
		let i = t ? "ol" : "ul", a = t && n !== 1 ? " start=\"" + n + "\"" : "";
		return "<" + i + a + ">\n" + r + "</" + i + ">\n";
	}
	listitem(e) {
		let t = "";
		if (e.task) {
			let n = this.checkbox({ checked: !!e.checked });
			e.loose ? e.tokens[0]?.type === "paragraph" ? (e.tokens[0].text = n + " " + e.tokens[0].text, e.tokens[0].tokens && e.tokens[0].tokens.length > 0 && e.tokens[0].tokens[0].type === "text" && (e.tokens[0].tokens[0].text = n + " " + pg(e.tokens[0].tokens[0].text), e.tokens[0].tokens[0].escaped = !0)) : e.tokens.unshift({
				type: "text",
				raw: n + " ",
				text: n + " ",
				escaped: !0
			}) : t += n + " ";
		}
		return t += this.parser.parse(e.tokens, !!e.loose), `<li>${t}</li>
`;
	}
	checkbox({ checked: e }) {
		return "<input " + (e ? "checked=\"\" " : "") + "disabled=\"\" type=\"checkbox\">";
	}
	paragraph({ tokens: e }) {
		return `<p>${this.parser.parseInline(e)}</p>
`;
	}
	table(e) {
		let t = "", n = "";
		for (let t = 0; t < e.header.length; t++) n += this.tablecell(e.header[t]);
		t += this.tablerow({ text: n });
		let r = "";
		for (let t = 0; t < e.rows.length; t++) {
			let i = e.rows[t];
			n = "";
			for (let e = 0; e < i.length; e++) n += this.tablecell(i[e]);
			r += this.tablerow({ text: n });
		}
		return r &&= `<tbody>${r}</tbody>`, "<table>\n<thead>\n" + t + "</thead>\n" + r + "</table>\n";
	}
	tablerow({ text: e }) {
		return `<tr>
${e}</tr>
`;
	}
	tablecell(e) {
		let t = this.parser.parseInline(e.tokens), n = e.header ? "th" : "td";
		return (e.align ? `<${n} align="${e.align}">` : `<${n}>`) + t + `</${n}>
`;
	}
	strong({ tokens: e }) {
		return `<strong>${this.parser.parseInline(e)}</strong>`;
	}
	em({ tokens: e }) {
		return `<em>${this.parser.parseInline(e)}</em>`;
	}
	codespan({ text: e }) {
		return `<code>${pg(e, !0)}</code>`;
	}
	br(e) {
		return "<br>";
	}
	del({ tokens: e }) {
		return `<del>${this.parser.parseInline(e)}</del>`;
	}
	link({ href: e, title: t, tokens: n }) {
		let r = this.parser.parseInline(n), i = mg(e);
		if (i === null) return r;
		e = i;
		let a = "<a href=\"" + e + "\"";
		return t && (a += " title=\"" + pg(t) + "\""), a += ">" + r + "</a>";
	}
	image({ href: e, title: t, text: n, tokens: r }) {
		r && (n = this.parser.parseInline(r, this.parser.textRenderer));
		let i = mg(e);
		if (i === null) return pg(n);
		e = i;
		let a = `<img src="${e}" alt="${n}"`;
		return t && (a += ` title="${pg(t)}"`), a += ">";
	}
	text(e) {
		return "tokens" in e && e.tokens ? this.parser.parseInline(e.tokens) : "escaped" in e && e.escaped ? e.text : pg(e.text);
	}
}, a_ = class {
	strong({ text: e }) {
		return e;
	}
	em({ text: e }) {
		return e;
	}
	codespan({ text: e }) {
		return e;
	}
	del({ text: e }) {
		return e;
	}
	html({ text: e }) {
		return e;
	}
	text({ text: e }) {
		return e;
	}
	link({ text: e }) {
		return "" + e;
	}
	image({ text: e }) {
		return "" + e;
	}
	br() {
		return "";
	}
}, o_ = class e {
	constructor(e) {
		G(this, "options", void 0), G(this, "renderer", void 0), G(this, "textRenderer", void 0), this.options = e || sp, this.options.renderer = this.options.renderer || new i_(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new a_();
	}
	static parse(t, n) {
		return new e(n).parse(t);
	}
	static parseInline(t, n) {
		return new e(n).parseInline(t);
	}
	parse(e, t = !0) {
		let n = "";
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (this.options.extensions?.renderers?.[i.type]) {
				let e = i, t = this.options.extensions.renderers[e.type].call({ parser: this }, e);
				if (t !== !1 || ![
					"space",
					"hr",
					"heading",
					"code",
					"table",
					"blockquote",
					"list",
					"html",
					"paragraph",
					"text"
				].includes(e.type)) {
					n += t || "";
					continue;
				}
			}
			let a = i;
			switch (a.type) {
				case "space":
					n += this.renderer.space(a);
					continue;
				case "hr":
					n += this.renderer.hr(a);
					continue;
				case "heading":
					n += this.renderer.heading(a);
					continue;
				case "code":
					n += this.renderer.code(a);
					continue;
				case "table":
					n += this.renderer.table(a);
					continue;
				case "blockquote":
					n += this.renderer.blockquote(a);
					continue;
				case "list":
					n += this.renderer.list(a);
					continue;
				case "html":
					n += this.renderer.html(a);
					continue;
				case "paragraph":
					n += this.renderer.paragraph(a);
					continue;
				case "text": {
					let i = a, o = this.renderer.text(i);
					for (; r + 1 < e.length && e[r + 1].type === "text";) i = e[++r], o += "\n" + this.renderer.text(i);
					n += t ? this.renderer.paragraph({
						type: "paragraph",
						raw: o,
						text: o,
						tokens: [{
							type: "text",
							raw: o,
							text: o,
							escaped: !0
						}]
					}) : o;
					continue;
				}
				default: {
					let e = "Token with \"" + a.type + "\" type was not found.";
					if (this.options.silent) return console.error(e), "";
					throw Error(e);
				}
			}
		}
		return n;
	}
	parseInline(e, t = this.renderer) {
		let n = "";
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (this.options.extensions?.renderers?.[i.type]) {
				let e = this.options.extensions.renderers[i.type].call({ parser: this }, i);
				if (e !== !1 || ![
					"escape",
					"html",
					"link",
					"image",
					"strong",
					"em",
					"codespan",
					"br",
					"del",
					"text"
				].includes(i.type)) {
					n += e || "";
					continue;
				}
			}
			let a = i;
			switch (a.type) {
				case "escape":
					n += t.text(a);
					break;
				case "html":
					n += t.html(a);
					break;
				case "link":
					n += t.link(a);
					break;
				case "image":
					n += t.image(a);
					break;
				case "strong":
					n += t.strong(a);
					break;
				case "em":
					n += t.em(a);
					break;
				case "codespan":
					n += t.codespan(a);
					break;
				case "br":
					n += t.br(a);
					break;
				case "del":
					n += t.del(a);
					break;
				case "text":
					n += t.text(a);
					break;
				default: {
					let e = "Token with \"" + a.type + "\" type was not found.";
					if (this.options.silent) return console.error(e), "";
					throw Error(e);
				}
			}
		}
		return n;
	}
}, s_ = (ap = class {
	constructor(e) {
		G(this, "options", void 0), G(this, "block", void 0), this.options = e || sp;
	}
	preprocess(e) {
		return e;
	}
	postprocess(e) {
		return e;
	}
	processAllTokens(e) {
		return e;
	}
	provideLexer() {
		return this.block ? r_.lex : r_.lexInline;
	}
	provideParser() {
		return this.block ? o_.parse : o_.parseInline;
	}
}, G(ap, "passThroughHooks", /* @__PURE__ */ new Set([
	"preprocess",
	"postprocess",
	"processAllTokens"
])), ap), c_ = class {
	constructor(...e) {
		G(this, "defaults", op()), G(this, "options", this.setOptions), G(this, "parse", this.parseMarkdown(!0)), G(this, "parseInline", this.parseMarkdown(!1)), G(this, "Parser", o_), G(this, "Renderer", i_), G(this, "TextRenderer", a_), G(this, "Lexer", r_), G(this, "Tokenizer", n_), G(this, "Hooks", s_), this.use(...e);
	}
	walkTokens(e, t) {
		let n = [];
		for (let r of e) switch (n = n.concat(t.call(this, r)), r.type) {
			case "table": {
				let e = r;
				for (let r of e.header) n = n.concat(this.walkTokens(r.tokens, t));
				for (let r of e.rows) for (let e of r) n = n.concat(this.walkTokens(e.tokens, t));
				break;
			}
			case "list": {
				let e = r;
				n = n.concat(this.walkTokens(e.items, t));
				break;
			}
			default: {
				let e = r;
				this.defaults.extensions?.childTokens?.[e.type] ? this.defaults.extensions.childTokens[e.type].forEach((r) => {
					let i = e[r].flat(1e400);
					n = n.concat(this.walkTokens(i, t));
				}) : e.tokens && (n = n.concat(this.walkTokens(e.tokens, t)));
			}
		}
		return n;
	}
	use(...e) {
		let t = this.defaults.extensions || {
			renderers: {},
			childTokens: {}
		};
		return e.forEach((e) => {
			let n = { ...e };
			if (n.async = this.defaults.async || n.async || !1, e.extensions && (e.extensions.forEach((e) => {
				if (!e.name) throw Error("extension name required");
				if ("renderer" in e) {
					let n = t.renderers[e.name];
					n ? t.renderers[e.name] = function(...t) {
						let r = e.renderer.apply(this, t);
						return r === !1 && (r = n.apply(this, t)), r;
					} : t.renderers[e.name] = e.renderer;
				}
				if ("tokenizer" in e) {
					if (!e.level || e.level !== "block" && e.level !== "inline") throw Error("extension level must be 'block' or 'inline'");
					let n = t[e.level];
					n ? n.unshift(e.tokenizer) : t[e.level] = [e.tokenizer], e.start && (e.level === "block" ? t.startBlock ? t.startBlock.push(e.start) : t.startBlock = [e.start] : e.level === "inline" && (t.startInline ? t.startInline.push(e.start) : t.startInline = [e.start]));
				}
				"childTokens" in e && e.childTokens && (t.childTokens[e.name] = e.childTokens);
			}), n.extensions = t), e.renderer) {
				let t = this.defaults.renderer || new i_(this.defaults);
				for (let n in e.renderer) {
					if (!(n in t)) throw Error(`renderer '${n}' does not exist`);
					if (["options", "parser"].includes(n)) continue;
					let r = n, i = e.renderer[r], a = t[r];
					t[r] = (...e) => {
						let n = i.apply(t, e);
						return n === !1 && (n = a.apply(t, e)), n || "";
					};
				}
				n.renderer = t;
			}
			if (e.tokenizer) {
				let t = this.defaults.tokenizer || new n_(this.defaults);
				for (let n in e.tokenizer) {
					if (!(n in t)) throw Error(`tokenizer '${n}' does not exist`);
					if ([
						"options",
						"rules",
						"lexer"
					].includes(n)) continue;
					let r = n, i = e.tokenizer[r], a = t[r];
					t[r] = (...e) => {
						let n = i.apply(t, e);
						return n === !1 && (n = a.apply(t, e)), n;
					};
				}
				n.tokenizer = t;
			}
			if (e.hooks) {
				let t = this.defaults.hooks || new s_();
				for (let n in e.hooks) {
					if (!(n in t)) throw Error(`hook '${n}' does not exist`);
					if (["options", "block"].includes(n)) continue;
					let r = n, i = e.hooks[r], a = t[r];
					t[r] = s_.passThroughHooks.has(n) ? (e) => {
						if (this.defaults.async) return Promise.resolve(i.call(t, e)).then((e) => a.call(t, e));
						let n = i.call(t, e);
						return a.call(t, n);
					} : (...e) => {
						let n = i.apply(t, e);
						return n === !1 && (n = a.apply(t, e)), n;
					};
				}
				n.hooks = t;
			}
			if (e.walkTokens) {
				let t = this.defaults.walkTokens, r = e.walkTokens;
				n.walkTokens = function(e) {
					let n = [];
					return n.push(r.call(this, e)), t && (n = n.concat(t.call(this, e))), n;
				};
			}
			this.defaults = {
				...this.defaults,
				...n
			};
		}), this;
	}
	setOptions(e) {
		return this.defaults = {
			...this.defaults,
			...e
		}, this;
	}
	lexer(e, t) {
		return r_.lex(e, t ?? this.defaults);
	}
	parser(e, t) {
		return o_.parse(e, t ?? this.defaults);
	}
	parseMarkdown(e) {
		return (t, n) => {
			let r = { ...n }, i = {
				...this.defaults,
				...r
			}, a = this.onError(!!i.silent, !!i.async);
			if (this.defaults.async === !0 && r.async === !1) return a(/* @__PURE__ */ Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
			if (t == null) return a(/* @__PURE__ */ Error("marked(): input parameter is undefined or null"));
			if (typeof t != "string") return a(/* @__PURE__ */ Error("marked(): input parameter is of type " + Object.prototype.toString.call(t) + ", string expected"));
			i.hooks && (i.hooks.options = i, i.hooks.block = e);
			let o = i.hooks ? i.hooks.provideLexer() : e ? r_.lex : r_.lexInline, s = i.hooks ? i.hooks.provideParser() : e ? o_.parse : o_.parseInline;
			if (i.async) return Promise.resolve(i.hooks ? i.hooks.preprocess(t) : t).then((e) => o(e, i)).then((e) => i.hooks ? i.hooks.processAllTokens(e) : e).then((e) => i.walkTokens ? Promise.all(this.walkTokens(e, i.walkTokens)).then(() => e) : e).then((e) => s(e, i)).then((e) => i.hooks ? i.hooks.postprocess(e) : e).catch(a);
			try {
				i.hooks && (t = i.hooks.preprocess(t));
				let e = o(t, i);
				i.hooks && (e = i.hooks.processAllTokens(e)), i.walkTokens && this.walkTokens(e, i.walkTokens);
				let n = s(e, i);
				return i.hooks && (n = i.hooks.postprocess(n)), n;
			} catch (e) {
				return a(e);
			}
		};
	}
	onError(e, t) {
		return (n) => {
			if (n.message += "\nPlease report this to https://github.com/markedjs/marked.", e) {
				let e = "<p>An error occurred:</p><pre>" + pg(n.message + "", !0) + "</pre>";
				return t ? Promise.resolve(e) : e;
			}
			if (t) return Promise.reject(n);
			throw n;
		};
	}
}, l_ = new c_();
function J(e, t) {
	return l_.parse(e, t);
}
J.options = J.setOptions = function(e) {
	return l_.setOptions(e), J.defaults = l_.defaults, cp(J.defaults), J;
}, J.getDefaults = op, J.defaults = sp, J.use = function(...e) {
	return l_.use(...e), J.defaults = l_.defaults, cp(J.defaults), J;
}, J.walkTokens = function(e, t) {
	return l_.walkTokens(e, t);
}, J.parseInline = l_.parseInline, J.Parser = o_, J.parser = o_.parse, J.Renderer = i_, J.TextRenderer = a_, J.Lexer = r_, J.lexer = r_.lex, J.Tokenizer = n_, J.Hooks = s_, J.parse = J, J.options, J.setOptions, J.use, J.walkTokens, J.parseInline, o_.parse, r_.lex;
// ../../repo-template/frontend-template/update-client/dist/markdown.js
function u_(e) {
	return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function d_(e, t = {}) {
	let n = function(e, t) {
		let n = e;
		return t && (n = n.replace(/(^|[\s(>])#(\d{1,6})(?=\b)/g, (e, n, r) => `${n}<a href="https://github.com/${u_(t)}/issues/${r}" target="_blank" rel="noopener noreferrer">#${r}</a>`)), n = n.replace(/(^|[\s(>])@([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38}))(?=\b)/g, (e, t, n) => `${t}<a href="https://github.com/${u_(n)}" target="_blank" rel="noopener noreferrer">@${n}</a>`);
	}(new c_({
		gfm: !0,
		breaks: !1,
		renderer: {
			html({ text: e }) {
				return u_(e);
			},
			link({ href: e, title: t, text: n }) {
				if (e && /^file:\/\//i.test(e)) return `<button type="button" class="ha-file-badge" data-copy-path="${u_(e)}" title="Tap to copy path">${n}</button>`;
				let r = e && /^https?:\/\//i.test(e) ? u_(e) : "", i = t ? ` title="${u_(t)}"` : "";
				return r ? `<a href="${r}" target="_blank" rel="noopener noreferrer"${i}>${n}</a>` : n;
			},
			image({ href: e, title: t, text: n }) {
				let r = e && /^https?:\/\//i.test(e) ? u_(e) : "";
				if (!r) return n ? u_(n) : "";
				let i = t ? ` title="${u_(t)}"` : "";
				return `<img src="${r}" alt="${u_(n || "")}" loading="lazy" style="max-width:100%;height:auto;border-radius:8px"${i} />`;
			}
		}
	}).parse(e || ""), t.githubRepo);
	return typeof np?.sanitize == "function" && np.isSupported ? np.sanitize(n, {
		ADD_ATTR: [
			"target",
			"rel",
			"loading",
			"data-copy-path"
		],
		ALLOW_UNKNOWN_PROTOCOLS: !1
	}) : n;
}
function f_(e) {
	return x`
    <div
      class="ha-md-rich"
      @click=${(e) => {
		let t = (e.target?.closest("[data-copy-path]"))?.getAttribute("data-copy-path");
		t && navigator.clipboard && navigator.clipboard.writeText(t.replace(/^file:\/\//, ""));
	}}
    >
      ${ss(function(e, t) {
		return d_(e || "", { githubRepo: t });
	}(e))}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/chat-styles.js
var p_ = [o`
  .ha-md-rich {
    font-size: 0.88rem;
    line-height: 1.52;
    word-break: break-word;
  }
  .ha-md-rich h1,
  .ha-md-rich h2,
  .ha-md-rich h3,
  .ha-md-rich h4 {
    margin: 10px 0 4px;
    font-weight: 700;
    line-height: 1.3;
  }
  .ha-md-rich p {
    margin: 0 0 8px;
  }
  .ha-md-rich p:last-child {
    margin-bottom: 0;
  }
  .ha-md-rich ul,
  .ha-md-rich ol {
    margin: 4px 0 8px;
    padding-left: 20px;
  }
  .ha-md-rich blockquote {
    margin: 6px 0;
    padding: 6px 12px;
    border-left: 3px solid var(--accent);
    background: var(--surface-2);
    border-radius: 0 8px 8px 0;
    color: var(--muted);
  }
  .ha-md-rich code {
    font-family: var(--paper-font-code_-_font-family, ui-monospace, SFMono-Regular, monospace);
    font-size: 0.82em;
    padding: 1px 5px;
    border-radius: 5px;
    background: var(--surface-2);
  }
  .ha-md-rich pre {
    margin: 8px 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.28);
    border: 1px solid var(--ha-ui-glass-border);
    overflow-x: auto;
    font-size: 0.8rem;
  }
  .ha-md-rich pre code {
    background: transparent;
    padding: 0;
  }
  .ha-md-rich table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    font-size: 0.82rem;
  }
  .ha-md-rich th,
  .ha-md-rich td {
    padding: 6px 8px;
    border: 1px solid var(--ha-ui-glass-border);
    text-align: left;
  }
  .ha-file-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 1px 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
    color: var(--accent);
    font-family: var(--paper-font-code_-_font-family, ui-monospace, monospace);
    font-size: 0.78em;
    cursor: pointer;
    text-decoration: none;
  }
`, o`
    .ha-chat-shell {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ha-chat-master-detail {
      display: grid;
      grid-template-columns: 320px minmax(0, 1fr);
      min-height: min(68dvh, 720px);
      height: min(74dvh, 780px);
      border-radius: 18px;
      overflow: hidden;
      border: 1px solid var(--ha-ui-glass-border);
      background: var(--ha-ui-glass-bg);
      backdrop-filter: var(--ha-ui-glass-blur);
      -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    }
    .ha-chat-sidebar {
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--ha-ui-glass-border);
      background: var(--surface-1, var(--ha-ui-glass-bg));
      min-height: 0;
    }
    .ha-chat-sidebar-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 12px 14px;
      border-bottom: 1px solid var(--ha-ui-glass-border);
    }
    .ha-chat-sidebar-search {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 8px 10px;
      border-bottom: 1px solid var(--ha-ui-glass-border);
    }
    .ha-chat-sidebar-search input {
      width: 100%;
      box-sizing: border-box;
      border-radius: 10px;
      border: 1px solid var(--ha-ui-glass-border);
      background: var(--surface-2, rgba(255, 255, 255, 0.04));
      color: var(--primary-text-color);
      padding: 7px 10px;
      font: inherit;
      font-size: 0.82rem;
    }
    .ha-chat-sidebar-search input:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, Highlight);
      outline-offset: 2px;
      border-color: color-mix(in srgb, var(--accent) 55%, var(--ha-ui-glass-border));
    }
    .ha-chat-sidebar-filters {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
      font-size: 0.72rem;
      color: var(--muted);
    }
    .ha-chat-session-list {
      flex: 1 1 auto;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      padding: 6px;
      gap: 4px;
    }
    .ha-chat-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-bottom: 4px;
    }
    .ha-chat-group-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
      padding: 6px 8px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .ha-chat-group-head:hover {
      background: var(--surface-2, rgba(255, 255, 255, 0.04));
      color: var(--primary-text-color);
    }
    .ha-chat-group-body {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding-left: 2px;
    }
    .ha-chat-session-wrap {
      position: relative;
      display: flex;
      align-items: stretch;
      border-radius: 12px;
      border: 1px solid transparent;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .ha-chat-session-wrap:hover {
      background: var(--surface-2, rgba(255, 255, 255, 0.05));
    }
    .ha-chat-session-wrap.active {
      background: color-mix(in srgb, var(--accent) 16%, var(--ha-ui-glass-elevated));
      border-color: color-mix(in srgb, var(--accent) 34%, var(--ha-ui-glass-border));
    }
    .ha-chat-session-item {
      display: flex;
      align-items: center;
      gap: 9px;
      flex: 1 1 auto;
      min-width: 0;
      text-align: left;
      padding: 8px 10px;
      border: none;
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
      font: inherit;
    }
    .ha-chat-avatar {
      position: relative;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      font-size: 0.76rem;
      font-weight: 700;
      background: color-mix(in srgb, var(--accent) 20%, var(--surface-2));
      color: var(--primary-text-color);
    }
    .ha-chat-avatar-dot {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--pos, #22c55e);
      border: 2px solid var(--surface-1, var(--ha-ui-glass-bg));
    }
    .ha-chat-session-content {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1 1 auto;
      min-width: 0;
    }
    .ha-chat-session-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
    }
    .ha-chat-session-title {
      font-size: 0.84rem;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ha-chat-session-sub {
      font-size: 0.72rem;
      color: var(--muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ha-chat-session-actions {
      display: none;
      align-items: center;
      gap: 2px;
      padding-right: 4px;
      flex-shrink: 0;
    }
    .ha-chat-session-wrap:hover .ha-chat-session-actions,
    .ha-chat-session-wrap:focus-within .ha-chat-session-actions,
    .ha-chat-session-wrap.active .ha-chat-session-actions {
      display: flex;
    }
    .ha-chat-mini-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      border: none;
      background: transparent;
      color: var(--muted);
      cursor: pointer;
      font-size: 0.74rem;
      padding: 0;
    }
    .ha-chat-mini-btn:hover {
      background: var(--surface-2, rgba(255, 255, 255, 0.1));
      color: var(--primary-text-color);
    }
    .ha-chat-mini-btn.danger:hover {
      color: var(--neg);
    }
    .ha-chat-detail {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }
    .ha-chat-detail-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 14px;
      border-bottom: 1px solid var(--ha-ui-glass-border);
      background: var(--ha-ui-glass-elevated);
      flex-wrap: wrap;
    }
    .ha-chat-readonly-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 14px;
      font-size: 0.76rem;
      color: var(--warn, #f59e0b);
      background: color-mix(in srgb, var(--warn, #f59e0b) 10%, transparent);
      border-bottom: 1px solid var(--ha-ui-glass-border);
    }
    .ha-chat-detail-body {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 12px 14px;
      min-height: 0;
    }
    .ha-chat-detail-foot {
      padding: 10px 12px;
      border-top: 1px solid var(--ha-ui-glass-border);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ha-chat-toolbar {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      font-size: 0.74rem;
    }
    .ha-chat-back-btn {
      display: none;
    }
    @media (max-width: 780px) {
      .ha-chat-master-detail {
        grid-template-columns: 1fr;
        height: calc(100dvh - 180px - env(safe-area-inset-bottom, 0px));
        min-height: 440px;
      }
      .ha-chat-master-detail.show-detail .ha-chat-sidebar {
        display: none;
      }
      .ha-chat-master-detail:not(.show-detail) .ha-chat-detail {
        display: none;
      }
      .ha-chat-back-btn {
        display: inline-flex;
      }
      .ha-chat-session-actions {
        display: flex;
      }
    }
    .ha-chat-feed {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 58vh;
      overflow-y: auto;
      padding: 4px 2px;
    }
    .ha-chat-detail-body .ha-chat-feed {
      max-height: none;
      height: 100%;
    }
    .ha-chat-msg {
      max-width: min(88%, 720px);
      padding: 11px 14px;
      border-radius: 16px;
      border: 1px solid var(--ha-ui-glass-border);
      background: var(--ha-ui-glass-bg);
      backdrop-filter: var(--ha-ui-glass-blur);
      -webkit-backdrop-filter: var(--ha-ui-glass-blur);
      animation: ha-tab-enter 200ms var(--ha-ui-spring) both;
    }
    .ha-chat-msg.user {
      align-self: flex-end;
      background: color-mix(in srgb, var(--accent) 18%, var(--ha-ui-glass-elevated));
      border-color: color-mix(in srgb, var(--accent) 34%, var(--ha-ui-glass-border));
      border-bottom-right-radius: 5px;
    }
    .ha-chat-msg.assistant {
      align-self: flex-start;
      border-bottom-left-radius: 5px;
    }
    .ha-chat-msg.system {
      align-self: center;
      max-width: 100%;
      font-size: 0.78rem;
      color: var(--muted);
    }
    .ha-chat-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.72rem;
      color: var(--muted);
      margin-bottom: 5px;
    }
    .ha-chat-time {
      font-size: 0.68rem;
      color: var(--muted);
      text-align: right;
      margin-top: 5px;
      opacity: 0.78;
    }
    @keyframes ha-blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .ha-stream-cursor {
      display: inline-block;
      width: 7px;
      height: 14px;
      margin-left: 2px;
      vertical-align: text-bottom;
      border-radius: 2px;
      background: var(--accent);
      animation: ha-blink 900ms steps(1) infinite;
    }
    .ha-steps-card,
    .ha-tool-group {
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 12px;
      background: var(--surface-2);
      border: 1px solid var(--ha-ui-glass-border);
      font-size: 0.8rem;
    }
    .ha-step-row {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 3px 0;
    }
    .ha-diff-block {
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid var(--ha-ui-glass-border);
      font-family: var(--paper-font-code_-_font-family, ui-monospace, monospace);
      font-size: 0.76rem;
      white-space: pre-wrap;
      overflow-x: auto;
    }
    .ha-quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .ha-chat-composer {
      display: flex;
      gap: 8px;
      align-items: flex-end;
      padding: 8px;
      border-radius: 16px;
      background: var(--ha-ui-glass-elevated);
      border: 1px solid var(--ha-ui-glass-border);
      backdrop-filter: var(--ha-ui-glass-blur);
      -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    }
    .ha-chat-input {
      flex: 1 1 auto;
      min-height: 40px;
      max-height: 150px;
      resize: vertical;
      border: none;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 0.88rem;
      padding: 6px 8px;
    }
    .ha-chat-input:focus-visible {
      outline: 2px solid var(--faserf-focus-ring, Highlight);
      outline-offset: 2px;
      border-radius: 6px;
    }
  `];
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/chat-thread.js
function m_(e, t = "No messages yet", n = "Send a message or prompt to start.", r, i) {
	return i?.loading && !e.length ? F({
		title: "Loading conversation…",
		subtitle: "Fetching message history."
	}) : e.length ? x`
    <div class="ha-chat-feed" role="log" aria-live="polite">
      ${i?.hasMore && i?.onLoadOlder ? x`
            <div style="display:flex;justify-content:center;padding:4px 0">
              <button type="button" class="ha-ui-btn" style="padding:4px 12px;font-size:0.74rem" @click=${i.onLoadOlder}>
                Load older messages
              </button>
            </div>
          ` : C}
      ${e.map((e) => {
		let t = (e.steps ?? []).filter((e) => e.status === "done").length;
		return x`
          <div class="ha-chat-msg ${e.role}">
            <div class="ha-chat-meta">
              <span>${e.author ?? (e.role === "user" ? "You" : e.role === "assistant" ? "Agent" : "System")}</span>
              <span style="display:inline-flex;align-items:center;gap:6px">
                ${e.status && e.status !== "sent" ? P(e.status, e.status === "error" ? "neg" : e.status === "streaming" ? "accent" : "warn") : C}
              </span>
            </div>
            ${e.attachments?.length ? x`
                  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">
                    ${e.attachments.map((e) => P(`📎 ${e.name}`, "neutral"))}
                  </div>
                ` : C}
            ${e.reasoning ? x`
                  <details class="ha-tool-group" style="margin-top:0;margin-bottom:8px">
                    <summary style="cursor:pointer;font-weight:600;color:var(--muted)">Reasoning</summary>
                    <div style="margin-top:6px;white-space:pre-wrap;color:var(--muted)">${e.reasoning}</div>
                  </details>
                ` : C}
            ${e.role === "assistant" ? x`${f_(e.text)}${e.status === "streaming" ? x`<span class="ha-stream-cursor" aria-hidden="true"></span>` : C}` : x`<div style="white-space:pre-wrap;word-break:break-word;font-size:0.88rem;line-height:1.48">${e.text}</div>`}
            ${e.steps?.length ? x`
                  <div class="ha-steps-card">
                    <div style="display:flex;justify-content:space-between;font-weight:600;margin-bottom:4px">
                      <span>Steps</span>
                      <span>${t}/${e.steps.length}</span>
                    </div>
                    ${e.steps.map((e) => x`
                        <div class="ha-step-row">
                          <span>${e.status === "done" ? "✓" : e.status === "in_progress" ? "●" : e.status === "failed" ? "✕" : "○"}</span>
                          <span>${e.title}</span>
                        </div>
                      `)}
                  </div>
                ` : C}
            ${e.toolGroup?.length ? x`
                  <details class="ha-tool-group">
                    <summary style="cursor:pointer;font-weight:600">
                      Operations (${e.toolGroup.length})
                    </summary>
                    <div style="margin-top:6px;display:flex;flex-direction:column;gap:4px">
                      ${e.toolGroup.map((e) => x`
                          <div style="display:flex;justify-content:space-between;gap:8px">
                            <span>${e.name}${e.summary ? ` · ${e.summary}` : ""}</span>
                            ${e.status ? P(e.status, e.status === "error" ? "neg" : e.status === "done" ? "pos" : "accent") : C}
                          </div>
                        `)}
                    </div>
                  </details>
                ` : C}
            ${e.diff ? x`<pre class="ha-diff-block">${e.diff}</pre>` : C}
            ${e.quickReplies?.length && r ? x`
                  <div class="ha-quick-replies">
                    ${e.quickReplies.map((e) => x`<button class="ha-ui-btn" style="padding:5px 10px;font-size:0.78rem" @click=${() => r(e)}>${e}</button>`)}
                  </div>
                ` : C}
            ${e.meta ? x`<div style="font-size:0.74rem;color:var(--muted);margin-top:4px">${e.meta}</div>` : C}
            ${e.timestamp ? x`<div class="ha-chat-time">${e.timestamp}</div>` : C}
          </div>
        `;
	})}
    </div>
  ` : F({
		title: t,
		subtitle: n
	});
}
function h_(e) {
	return x`
    <div class="ha-chat-composer">
      ${e.voiceEnabled && e.onToggleVoice ? x`
            <button
              type="button"
              class="ha-icon-btn ${e.listening ? "active" : ""}"
              title=${e.listening ? "Stop voice dictation" : "Voice dictation"}
              aria-label="Voice dictation"
              @click=${e.onToggleVoice}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/>
              </svg>
            </button>
          ` : C}
      <textarea
        class="ha-chat-input"
        rows="1"
        .value=${e.value}
        ?disabled=${!!e.disabled}
        placeholder=${e.placeholder ?? "Type a message..."}
        @input=${(t) => e.onInput(t.target.value)}
        @keydown=${(t) => {
		t.key === "Enter" && !t.shiftKey && (t.preventDefault(), e.value.trim() && !e.disabled && !e.sending && e.onSend());
	}}
      ></textarea>
      ${e.sending && e.onCancel ? x`
            <button type="button" class="ha-ui-btn" style="color:var(--neg)" ?disabled=${!!e.cancelling} @click=${e.onCancel}>
              ${e.cancelling ? "Stopping…" : "Stop"}
            </button>
          ` : x`
            <button type="button" class="ha-ui-btn primary" ?disabled=${!!(e.disabled || e.sending || !e.value.trim())} @click=${e.onSend}>
              ${e.sending ? "..." : e.sendLabel ?? "Send"}
            </button>
          `}
    </div>
  `;
}
function g_(e) {
	let t = e.trim().split(/\s+/).filter(Boolean);
	return t.length ? t.length === 1 ? t[0].slice(0, 2).toUpperCase() : `${t[0][0] ?? ""}${t[1][0] ?? ""}`.toUpperCase() : "?";
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/chat.js
function __(e, t, n) {
	let r = !e.readOnly && !!(t.onPinSession || t.onRenameSession || t.onDeleteSession);
	return x`
    <div class="ha-chat-session-wrap ${e.id === t.activeSessionId ? "active" : ""}">
      <button
        type="button"
        class="ha-chat-session-item"
        @click=${() => n(e.id)}
      >
        ${t.showAvatar ? x`
              <span class="ha-chat-avatar" aria-hidden="true">
                ${e.avatarText || g_(e.title)}
                ${e.online ? x`<span class="ha-chat-avatar-dot"></span>` : C}
              </span>
            ` : C}
        <span class="ha-chat-session-content">
          <span class="ha-chat-session-row">
            <span class="ha-chat-session-title" title=${e.title}>
              ${e.pinned ? "📌 " : ""}${e.title}
            </span>
            ${e.meta ? x`<span style="font-size:0.68rem;color:var(--muted);flex-shrink:0">${e.meta}</span>` : C}
          </span>
          <span class="ha-chat-session-row">
            <span class="ha-chat-session-sub">${e.subtitle ?? ""}</span>
            <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0">
              ${e.badge ? P(e.badge, "accent") : C}
              ${e.readOnly ? P("RO", "neutral") : C}
              ${e.unread && e.unread > 0 ? P(String(e.unread), "pos") : C}
            </span>
          </span>
        </span>
      </button>
      ${r ? x`
            <div class="ha-chat-session-actions" @click=${(e) => e.stopPropagation()}>
              ${t.onPinSession ? x`
                    <button
                      type="button"
                      class="ha-chat-mini-btn"
                      title=${e.pinned ? "Unpin" : "Pin"}
                      aria-label=${e.pinned ? "Unpin chat" : "Pin chat"}
                      @click=${() => t.onPinSession?.(e.id, !e.pinned)}
                    >📌</button>
                  ` : C}
              ${t.onRenameSession ? x`
                    <button
                      type="button"
                      class="ha-chat-mini-btn"
                      title="Rename"
                      aria-label="Rename chat"
                      @click=${() => t.onRenameSession?.(e.id, e.title)}
                    >✎</button>
                  ` : C}
              ${t.onDeleteSession ? x`
                    <button
                      type="button"
                      class="ha-chat-mini-btn danger"
                      title="Delete"
                      aria-label="Delete chat"
                      @click=${() => t.onDeleteSession?.(e.id)}
                    >🗑</button>
                  ` : C}
            </div>
          ` : C}
    </div>
  `;
}
function e1(e) {
	let t = e.mobileShowDetail ?? !!e.activeSessionId, n = (t) => {
		e.urlParamKey && function(e, t) {
			try {
				let n = new URL(globalThis.window.location.href);
				t ? n.searchParams.set(e, t) : n.searchParams.delete(e), globalThis.window.history.replaceState({}, "", n.toString());
			} catch {}
		}(e.urlParamKey, t), e.onSelectSession(t);
	}, r;
	if (!e.sessions.length) r = F({
		title: e.loading ? "Loading chats..." : "No chats found",
		subtitle: e.loading ? "Fetching conversations..." : "Start a new chat or adjust filters."
	});
	else if (e.groupByProject) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.sessions) {
			let e = n.group || "General", r = t.get(e) ?? [];
			r.push(n), t.set(e, r);
		}
		r = x`
      ${Array.from(t.entries()).map(([t, r]) => {
			let i = function(e, t) {
				return e ? e instanceof Set ? e.has(t) : e.includes(t) : !1;
			}(e.collapsedGroups, t);
			return x`
          <div class="ha-chat-group">
            <button
              type="button"
              class="ha-chat-group-head"
              aria-expanded=${!i}
              @click=${() => e.onToggleGroup?.(t)}
            >
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                ${i ? "▸" : "▾"} ${t}
              </span>
              <span>${r.length}</span>
            </button>
            ${i ? C : x`<div class="ha-chat-group-body">${r.map((t) => __(t, e, n))}</div>`}
          </div>
        `;
		})}
    `;
	} else r = x`${e.sessions.map((t) => __(t, e, n))}`;
	return x`
    <div class="ha-chat-master-detail ${t ? "show-detail" : ""}">
      <aside class="ha-chat-sidebar" aria-label=${e.sidebarTitle ?? "Conversations"}>
        <div class="ha-chat-sidebar-head">
          <strong style="font-size:0.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.sidebarTitle ?? "Chats"}</strong>
          ${e.onNewSession ? x`<button type="button" class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem;flex-shrink:0" @click=${e.onNewSession}>+ New</button>` : C}
        </div>
        ${e.onSearch || e.sidebarFilters ? x`
              <div class="ha-chat-sidebar-search">
                ${e.onSearch ? x`
                      <input
                        type="search"
                        .value=${e.searchValue ?? ""}
                        placeholder=${e.searchPlaceholder ?? "Search chats..."}
                        @input=${(t) => e.onSearch?.(t.target.value)}
                      />
                    ` : C}
                ${e.sidebarFilters || e.searchMeta ? x`
                      <div class="ha-chat-sidebar-filters">
                        <div>${e.sidebarFilters ?? C}</div>
                        ${e.searchMeta ? x`<span>${e.searchMeta}</span>` : C}
                      </div>
                    ` : C}
              </div>
            ` : C}
        <div class="ha-chat-session-list">${r}</div>
      </aside>
      <section class="ha-chat-detail">
        <div class="ha-chat-detail-head">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1 1 180px">
            ${e.onMobileBack ? x`<button type="button" class="ha-ui-btn ha-chat-back-btn" style="padding:4px 8px;font-size:0.78rem" @click=${e.onMobileBack}>←</button>` : C}
            <div style="min-width:0">
              <div style="font-weight:600;font-size:0.92rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.headerTitle ?? "Select a chat"}</div>
              ${e.headerSubtitle ? x`<div style="font-size:0.72rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.headerSubtitle}</div>` : C}
            </div>
          </div>
          ${e.headerActions ? x`<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${e.headerActions}</div>` : C}
        </div>
        ${e.readOnlyBanner ? x`<div class="ha-chat-readonly-bar">${e.readOnlyBanner}</div>` : C}
        <div class="ha-chat-detail-body">
          ${m_(e.messages, e.emptyTitle ?? "No messages yet", e.emptySubtitle ?? "Send a message or prompt to start.", e.onQuickReply, {
		loading: e.loadingHistory,
		hasMore: e.hasMoreHistory,
		onLoadOlder: e.onLoadOlder
	})}
        </div>
        <div class="ha-chat-detail-foot">
          ${e.composer.toolbar ? x`<div class="ha-chat-toolbar">${e.composer.toolbar}</div>` : C}
          ${h_(e.composer)}
        </div>
      </section>
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/styles.js
var t1 = o`
  .ha-cfg-appearance-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 9px 14px;
    margin-bottom: 12px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-glass-border);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
  }
  .ha-cfg-appearance-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .ha-cfg-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
  }
  .ha-cfg-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .ha-cfg-label {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .ha-cfg-req {
    color: var(--neg);
    margin-left: 3px;
    font-weight: 700;
  }
  .ha-cfg-info-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--faserf-tap-min, 44px);
    min-height: var(--faserf-tap-min, 44px);
    border-radius: 50%;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 150ms ease, color 150ms ease, background 150ms ease;
  }
  .ha-cfg-info-btn:hover,
  .ha-cfg-info-btn.active {
    border-color: var(--accent);
    color: var(--accent);
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }
  .ha-cfg-info-btn:focus-visible,
  .ha-cfg-pill-opt:focus-visible,
  .ha-cfg-menu-card:focus-visible,
  .ha-cfg-input:focus-visible,
  .ha-cfg-select:focus-visible,
  .ha-cfg-textarea:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, var(--accent));
    outline-offset: 2px;
  }
  .ha-cfg-info-box {
    padding: 10px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--accent) 8%, var(--surface-2));
    border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--ha-ui-glass-border));
    font-size: 0.78rem;
    line-height: 1.45;
    color: var(--primary-text-color);
  }
  .ha-cfg-info-links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }
  .ha-cfg-input,
  .ha-cfg-select,
  .ha-cfg-textarea {
    width: 100%;
    min-height: var(--faserf-tap-min, 44px);
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.86rem;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .ha-cfg-input:focus,
  .ha-cfg-select:focus,
  .ha-cfg-textarea:focus {
    border-color: var(--accent);
  }
  .ha-cfg-input[aria-invalid="true"],
  .ha-cfg-select[aria-invalid="true"],
  .ha-cfg-textarea[aria-invalid="true"] {
    border-color: var(--neg);
  }
  .ha-cfg-toggle-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 11px 13px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    margin-bottom: 12px;
  }
  .ha-cfg-toggle-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .ha-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-width: var(--faserf-tap-min, 44px);
    min-height: var(--faserf-tap-min, 44px);
    flex-shrink: 0;
    cursor: pointer;
  }
  .ha-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  .ha-switch-track {
    position: relative;
    display: block;
    width: 44px;
    height: 24px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--muted) 35%, transparent);
    border: 1px solid var(--ha-ui-glass-border);
    transition: background 180ms ease, border-color 180ms ease;
  }
  .ha-switch-track::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.25);
    transition: transform 180ms var(--ha-ui-spring);
  }
  .ha-switch input:checked + .ha-switch-track {
    background: var(--accent);
    border-color: transparent;
  }
  .ha-switch input:checked + .ha-switch-track::after {
    transform: translateX(20px);
  }
  .ha-cfg-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ha-cfg-pill-opt {
    min-height: var(--faserf-tap-min, 44px);
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--muted);
    border-radius: 10px;
    padding: 7px 14px;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 150ms ease;
  }
  .ha-cfg-pill-opt.active {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 50%, transparent);
  }
  .ha-cfg-range-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ha-cfg-range-row input[type="range"] {
    flex: 1 1 auto;
    accent-color: var(--accent);
    min-height: var(--faserf-tap-min, 44px);
  }
  .ha-cfg-menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
  }
  .ha-cfg-menu-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    min-height: var(--faserf-tap-min, 44px);
    padding: 14px 16px;
    border-radius: 12px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: border-color 160ms ease, transform var(--ha-ui-spring-fast), background 160ms ease;
  }
  .ha-cfg-menu-card:hover {
    border-color: var(--accent);
    background: color-mix(in srgb, var(--accent) 6%, var(--surface-2));
    transform: translate3d(0, -1px, 0);
  }
  .ha-cfg-err {
    font-size: 0.77rem;
    color: var(--neg);
    margin-top: 2px;
    font-weight: 500;
  }
  .ha-cfg-err-banner {
    padding: 10px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--neg) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--neg) 35%, transparent);
    color: var(--neg);
    font-size: 0.82rem;
    margin-bottom: 12px;
  }
  .ha-cfg-saved-banner {
    padding: 10px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--pos) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--pos) 35%, transparent);
    color: var(--pos);
    font-size: 0.82rem;
    margin-bottom: 12px;
  }
  .ha-cfg-step-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
  }
  .ha-cfg-step-badges {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .ha-cfg-actions {
    display: flex;
    gap: 8px;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--ha-ui-glass-border);
  }
  .ha-cfg-actions-right {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-left: auto;
  }
  @media (prefers-reduced-motion: reduce) {
    .ha-switch-track,
    .ha-switch-track::after,
    .ha-cfg-menu-card,
    .ha-cfg-pill-opt {
      transition: none !important;
    }
  }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/api.js
function n1(e, t) {
	if (!e) return !1;
	let n = /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]);
	for (let r of n) {
		let n = e[r], i = t[r];
		if (n !== i && JSON.stringify(n ?? null) !== JSON.stringify(i ?? null)) return !0;
	}
	return !1;
}
function r1(e) {
	let t = {};
	for (let n of e?.data_schema ?? []) {
		let e = n.description?.suggested_value;
		e === void 0 ? n.default === void 0 ? n.type === "boolean" || n.selector?.boolean !== void 0 ? t[n.name] = !1 : n.selector?.select?.multiple ? t[n.name] = [] : t[n.name] = "" : t[n.name] = n.default : t[n.name] = e;
	}
	return t;
}
function i1(e) {
	return (e?.locale?.language || e?.language || "en").toLowerCase();
}
function a1(e, t) {
	return e === "de" || e === "en" ? e : i1(t).startsWith("de") ? "de" : "en";
}
function o1(e, t, n) {
	if (n) return n[`component.${e}.options.${t}`] || n[`component.${e}.config.${t}`];
}
function s1(e, t, n, r = "en") {
	let i = o1(e, `error.${t}`, n);
	if (i) return i;
	let a = {
		cannot_connect: ["Failed to connect.", "Verbindung fehlgeschlagen."],
		invalid_auth: ["Invalid authentication credentials.", "Ungültige Zugangsdaten."],
		unknown: ["Unexpected error occurred.", "Ein unerwarteter Fehler ist aufgetreten."]
	}[t];
	return a ? r === "de" ? a[1] : a[0] : t.replace(/_/g, " ");
}
function c1(e, t, n, r = "en") {
	return t ? o1(e, `abort.${t}`, n) || (t === "already_configured" ? r === "de" ? "Dieser Dienst ist bereits eingerichtet." : "This service is already configured." : t.replace(/_/g, " ")) : r === "de" ? "Der Konfigurationsdialog wurde beendet." : "The configuration flow ended.";
}
async function l1(e, t) {
	if (!e.callWS) return {};
	let n = i1(e) || "en", r = (r) => e.callWS({
		type: "frontend/get_translations",
		category: r,
		integration: t,
		language: n
	}).then((e) => e?.resources ?? {}).catch(() => ({})), [i, a] = await Promise.all([r("options"), r("config")]);
	return {
		...a,
		...i
	};
}
async function u1(e, t, n, r) {
	let i = r?.entries && r.entries.length > 0 ? r.entries : await e.callApi("GET", `config/config_entries/entry?domain=${encodeURIComponent(t)}`);
	if (!i.length) return {
		entries: [],
		flow: null,
		values: {},
		initialValues: {},
		dirty: !1,
		stepHistory: [],
		loading: !1
	};
	let a = i.find((e) => e.entry_id === n) ?? i[0];
	if (a.supports_options === !1) return {
		entries: i,
		selectedEntryId: a.entry_id,
		flow: null,
		values: {},
		initialValues: {},
		dirty: !1,
		stepHistory: [],
		liveTranslations: r?.liveTranslations ?? {},
		loading: !1
	};
	let o = r?.liveTranslations !== void 0 && Object.keys(r.liveTranslations).length > 0 ? Promise.resolve(r.liveTranslations) : l1(e, t), [s, c] = await Promise.all([e.callApi("POST", "config/config_entries/options/flow", { handler: a.entry_id }), o]), l = r1(s);
	return {
		entries: i,
		selectedEntryId: a.entry_id,
		flow: s,
		stepHistory: s.step_id ? [s.step_id] : [],
		values: { ...l },
		initialValues: l,
		dirty: !1,
		liveTranslations: c,
		loading: !1,
		error: ""
	};
}
async function d1(e, t, n, r) {
	let i = r ? f1(r, n) : n;
	return e.callApi("POST", `config/config_entries/options/flow/${t}`, i);
}
function f1(e, t) {
	let n = {}, r = new Map(e.map((e) => [e.name, e]));
	for (let [e, i] of Object.entries(t)) (!r.get(e)?.optional || i !== "" && i != null) && (n[e] = i);
	return n;
}
async function p1(e, t) {
	await e.callApi("POST", `config/config_entries/entry/${encodeURIComponent(t)}/reload`);
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/field-controls.js
function m1(e, t, n) {
	let { field: r, value: i, labelEl: a, infoBtn: o, infoBox: s, errEl: c, invalid: l, onValueChange: u } = e, d = Array.isArray(t) ? t.map((e) => Array.isArray(e) ? [String(e[0]), String(e[1])] : e && typeof e == "object" && "value" in e ? [String(e.value), String(e.label ?? e.value)] : [String(e), String(e)]) : Object.entries(t).map(([e, t]) => [e, String(t)]);
	if (n) {
		let e = Array.isArray(i) ? i.map(String) : [];
		return x`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${a}${o}</div>
        ${s}
        <div class="ha-cfg-pills">
          ${d.map(([t, n]) => {
			let i = e.includes(t);
			return x`
              <button
                type="button"
                class="ha-cfg-pill-opt ${i ? "active" : ""}"
                aria-pressed=${i ? "true" : "false"}
                @click=${() => {
				let n = i ? e.filter((e) => e !== t) : [...e, t];
				u(r.name, n);
			}}
              >
                ${n}
              </button>
            `;
		})}
        </div>
        ${c}
      </div>
    `;
	}
	if (d.length > 0 && d.length <= 4) {
		let e = String(i ?? "");
		return x`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${a}${o}</div>
        ${s}
        <div class="ha-cfg-pills">
          ${d.map(([t, n]) => x`
              <button
                type="button"
                class="ha-cfg-pill-opt ${e === t ? "active" : ""}"
                aria-pressed=${e === t ? "true" : "false"}
                @click=${() => u(r.name, t)}
              >
                ${n}
              </button>
            `)}
        </div>
        ${c}
      </div>
    `;
	}
	return x`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">${a}${o}</div>
      ${s}
      <select
        class="ha-cfg-select"
        aria-invalid=${l}
        .value=${String(i ?? "")}
        @change=${(e) => u(r.name, e.target.value)}
      >
        ${d.map(([e, t]) => x`<option value=${e} ?selected=${String(i ?? "") === e}>${t}</option>`)}
      </select>
      ${c}
    </div>
  `;
}
function h1(e) {
	let { field: t, value: n, labelEl: r, infoBtn: i, infoBox: a, errEl: o, invalid: s, de: c, onValueChange: l, opts: u } = e, d = t.selector?.entity?.domain, f = Array.isArray(d) ? d.map(String) : d ? [String(d)] : null, p = Object.keys(u?.hass?.states ?? {}).filter((e) => !f || f.some((t) => e.startsWith(`${t}.`))).sort();
	return x`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">${r}${i}</div>
      ${a}
      <select
        class="ha-cfg-select"
        aria-invalid=${s}
        .value=${String(n ?? "")}
        @change=${(e) => l(t.name, e.target.value)}
      >
        <option value="">${c ? "— Entität wählen —" : "— Select Entity —"}</option>
        ${p.map((e) => {
		let t = u?.hass?.states?.[e]?.attributes?.friendly_name;
		return x`<option value=${e} ?selected=${String(n ?? "") === e}>${t ? `${t} (${e})` : e}</option>`;
	})}
      </select>
      ${o}
    </div>
  `;
}
function g1(e, t, n) {
	let { field: r, value: i, infoBtn: a, infoBox: o, errEl: s, invalid: c, onValueChange: l } = e, u = r.selector?.number, d = u?.min ?? r.valueMin, f = u?.max ?? r.valueMax, p = u?.step ?? (r.type === "float" ? .1 : 1), ee = u?.unit_of_measurement, m = d !== void 0 && f !== void 0 && f > d, h = Number(i ?? d ?? 0);
	return x`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row"><span class="ha-cfg-label">${t}${ee ? ` (${ee})` : ""}${n}</span>${a}</div>
      ${o}
      <div class="ha-cfg-range-row">
        ${m ? x`
              <input
                type="range"
                min=${d}
                max=${f}
                step=${p}
                .value=${String(h)}
                @input=${(e) => l(r.name, Number(e.target.value))}
              />
            ` : C}
        <input
          class="ha-cfg-input"
          aria-invalid=${c}
          style=${m ? "max-width:110px" : ""}
          type="number"
          min=${d ?? C}
          max=${f ?? C}
          step=${p}
          .value=${String(i ?? "")}
          @input=${(e) => {
		let t = e.target.value;
		l(r.name, t === "" ? 0 : Number(t));
	}}
        />
      </div>
      ${s}
    </div>
  `;
}
function _1(e) {
	let { field: t, value: n, labelEl: r, infoBtn: i, infoBox: a, errEl: o, invalid: s, de: c, onValueChange: l } = e, u = typeof n == "string" ? n : JSON.stringify(n ?? {}, null, 2), d = !1;
	if (typeof n == "string" && n.trim()) try {
		JSON.parse(n);
	} catch {
		d = !0;
	}
	return x`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">${r}${i}</div>
      ${a}
      <textarea
        class="ha-cfg-textarea"
        aria-invalid=${d || s === "true" ? "true" : "false"}
        rows="4"
        .value=${u}
        @change=${(e) => {
		let n = e.target.value;
		try {
			l(t.name, JSON.parse(n));
		} catch {
			l(t.name, n);
		}
	}}
      ></textarea>
      ${d ? x`<div class="ha-cfg-err" role="alert">${c ? "Ungültiges JSON-Format." : "Invalid JSON syntax."}</div>` : C}
      ${o}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/fields.js
function e0(e) {
	return e.replace(/_/g, " ").replace(/\b\w/g, (e) => e.toUpperCase());
}
function t0(e, t, n, r, i) {
	let a = t ? n?.fieldDocs?.steps?.[t] : void 0, o = r && t ? i?.[`component.${r}.options.step.${t}.data.${e}`] || i?.[`component.${r}.config.step.${t}.data.${e}`] : void 0, s = r && t ? i?.[`component.${r}.options.step.${t}.data_description.${e}`] || i?.[`component.${r}.config.step.${t}.data_description.${e}`] : void 0;
	return {
		label: o || a?.data?.[e] || n?.fieldDocs?.flatLabels?.[e] || e0(e),
		description: s || a?.dataDescriptions?.[e] || n?.fieldDocs?.flatDescriptions?.[e] || void 0
	};
}
function n0(e, t, n, r, i) {
	if (!n) return C;
	let a = r === "de", o = i?.meta, s = [`${a ? "Typ" : "Type"}: ${e.type || "custom"}`];
	e.default !== void 0 && e.default !== "" && s.push(`${a ? "Standard" : "Default"}: ${String(e.default)}`);
	let c = e.selector?.number?.min ?? e.valueMin, l = e.selector?.number?.max ?? e.valueMax;
	return (c !== void 0 || l !== void 0) && s.push(`${a ? "Bereich" : "Range"}: ${c ?? "—"} .. ${l ?? "—"}`), x`
    <div class="ha-cfg-info-box">
      <div>${t || (a ? "Keine detaillierte Beschreibung für diese Einstellung hinterlegt." : "No detailed inline description configured for this setting.")}</div>
      <div style="font-size:0.72rem;color:var(--muted);margin-top:5px">${s.join(" • ")}</div>
      <div class="ha-cfg-info-links">
        ${i?.onOpenReadme && o?.readmeConfigSectionId ? x`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)"
                @click=${() => i.onOpenReadme?.(o.readmeConfigSectionId)}
              >
                ${a ? "README & Konfig öffnen" : "Open README & Config"}
              </button>
            ` : C}
        ${o?.documentation ? x`
              <a
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)"
                href=${o.documentation}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs ↗
              </a>
            ` : C}
      </div>
    </div>
  `;
}
function r0(e, t, n, r) {
	if (!r) return C;
	let i = n === "de" ? "Details & Dokumentation anzeigen" : "Show setting details & documentation";
	return x`
    <button
      type="button"
      class="ha-cfg-info-btn ${t ? "active" : ""}"
      title=${i}
      aria-label=${i}
      aria-expanded=${t ? "true" : "false"}
      @click=${(t) => {
		t.preventDefault(), t.stopPropagation(), r(e);
	}}
    >
      i
    </button>
  `;
}
function i0(e, t, n, r, i, a, o) {
	let s = o?.meta?.domain ?? "", c = a1(o?.locale, o?.hass), l = c === "de", { label: u, description: d } = t0(e.name, r, o?.meta, s, n.liveTranslations), f = e.required === !0 && !e.optional ? x`<span class="ha-cfg-req" aria-hidden="true">*</span>` : x``, p = x`<span class="ha-cfg-label">${u}${f}</span>`, ee = !!n.openInfoKeys?.[e.name], m = r0(e.name, ee, c, o?.onToggleInfo), h = n0(e, d, ee, c, o), g = i ? s1(s, i, n.liveTranslations, c) : void 0, te = g ? x`<div class="ha-cfg-err" role="alert">${g}</div>` : C, _ = g ? "true" : "false", v = {
		field: e,
		value: t,
		state: n,
		labelEl: p,
		infoBtn: m,
		infoBox: h,
		errEl: te,
		invalid: _,
		de: l,
		onValueChange: a,
		opts: o
	};
	if (e.type === "boolean" || e.selector?.boolean !== void 0) return x`
      <div class="ha-cfg-toggle-card">
        <div class="ha-cfg-toggle-top">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">${p}${m}</div>
          <label class="ha-switch">
            <input
              type="checkbox"
              .checked=${!!t}
              aria-label=${u}
              @change=${(t) => a(e.name, t.target.checked)}
            />
            <span class="ha-switch-track"></span>
          </label>
        </div>
        ${h}
        ${te}
      </div>
    `;
	let ne = e.options ?? e.selector?.select?.options;
	if (ne) return m1(v, ne, e.selector?.select?.multiple);
	if (e.selector?.entity !== void 0 && o?.hass?.states) return h1(v);
	if (e.type === "integer" || e.type === "float" || e.selector?.number) return g1(v, u, f);
	if (e.selector?.object !== void 0) return _1(v);
	if (e.selector?.text?.multiline) return x`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${p}${m}</div>
        ${h}
        <textarea class="ha-cfg-textarea" aria-invalid=${_} rows="3" .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}></textarea>
        ${te}
      </div>
    `;
	if (e.selector?.time !== void 0 || e.selector?.date !== void 0) return x`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${p}${m}</div>
        ${h}
        <input class="ha-cfg-input" aria-invalid=${_} type=${e.selector?.time === void 0 ? "date" : "time"} .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)} />
        ${te}
      </div>
    `;
	let re = e.selector?.text?.type, y = re === "password" || /token|password|secret|api_key|passphrase/i.test(e.name), b = !!n.revealedSecrets?.[e.name];
	return x`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">${p}${m}</div>
      ${h}
      <div style="display:flex;gap:6px;align-items:center">
        <input class="ha-cfg-input" aria-invalid=${_} type=${y && !b ? "password" : re === "url" || re === "email" ? re : "text"} autocomplete=${y ? "new-password" : "off"}
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)} />
        ${y && o?.onToggleSecret ? x`
              <button type="button" class="ha-ui-btn" style="min-height:var(--faserf-tap-min,44px);padding:8px 12px;font-size:0.76rem;flex-shrink:0"
                @click=${() => o.onToggleSecret?.(e.name)}>
                ${b ? l ? "Verbergen" : "Hide" : l ? "Anzeigen" : "Show"}
              </button>
            ` : C}
      </div>
      ${te}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/view.js
function a0(e, t, n, r, i, a, o) {
	let s = a === "de", c = t.menu_options ?? [], l = Array.isArray(c) ? c.map((e) => [e, e0(e)]) : Object.entries(c).map(([e, t]) => [e, String(t)]);
	return x`
    <div class="ha-cfg-step-head">
      <div>
        <strong style="font-size:0.96rem">${r}</strong>
        ${i ? x`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${i}</div>` : C}
      </div>
      ${P(s ? "Aktion wählen" : "Choose Action", "accent")}
    </div>
    <div class="ha-cfg-menu-grid">
      ${l.map(([r, i]) => {
		let a = function(e, t, n, r, i) {
			return {
				label: t && o1(e, `step.${t}.menu_options.${n}`, i) || r,
				description: t ? o1(e, `step.${t}.menu_option_descriptions.${n}`, i) : void 0
			};
		}(e, t.step_id, r, i, n.liveTranslations);
		return x`
          <button
            type="button"
            class="ha-cfg-menu-card"
            @click=${() => o?.onSelectMenu?.(r)}
          >
            <strong style="font-size:0.9rem">${a.label}</strong>
            <span style="font-size:0.76rem;color:var(--muted)">
              ${a.description || (s ? `${a.label} öffnen →` : `Open ${a.label} step →`)}
            </span>
          </button>
        `;
	})}
    </div>
    ${(n.stepHistory?.length ?? 0) > 1 && o?.onBackStep ? x`
          <div class="ha-cfg-actions">
            <button type="button" class="ha-ui-btn" @click=${o.onBackStep}>
              ← ${s ? "Zurück" : "Back"}
            </button>
          </div>
        ` : C}
  `;
}
function o0(e, t, n, r, i, a, o) {
	let s = a1(o?.locale, o?.hass), c = s === "de", l = (e) => {
		o?.onNavigateHa ? o.onNavigateHa(e) : fo(e);
	}, u = rr(a), d = a ? x`
        <div class="ha-cfg-appearance-bar">
          <div class="ha-cfg-appearance-meta">
            <span>${c ? "Darstellung (dieses Gerät)" : "Appearance (this device)"}</span>
          </div>
          <faserf-theme-switch
            .theme=${u.theme}
            .oled=${u.oled}
            @change=${(e) => {
		ir(e.detail.theme, e.detail.oled, {
			root: a,
			persist: !0
		}), a.requestUpdate?.();
	}}
          ></faserf-theme-switch>
        </div>
      ` : C;
	if (t.loading) return x`${d}${fs(4, 54)}`;
	let f = t.entries ?? [];
	if (!f.length) return x`${d}${F({
		title: c ? "Keine Konfigurationseinträge gefunden" : "No Config Entries Found",
		subtitle: c ? `Richte ${e} unter Einstellungen → Geräte & Dienste ein.` : `Configure ${e} in Home Assistant Settings → Devices & Services.`,
		actionLabel: c ? "HA-Integrationen öffnen" : "Open HA Integrations",
		onAction: () => l(es(e))
	})}`;
	let p = f.find((e) => e.entry_id === t.selectedEntryId) ?? f[0], ee = es(e, p.entry_id), m = t.flow, h = m?.data_schema ?? [], g = m?.step_id ? o?.meta?.fieldDocs?.steps?.[m.step_id] : void 0, te = function(e, t, n, r) {
		return t ? {
			title: o1(e, `step.${t}.title`, n) || r?.title,
			description: o1(e, `step.${t}.description`, n) || r?.description
		} : r ?? {};
	}(e, m?.step_id, t.liveTranslations, g), _ = te.title || (m?.step_id ? e0(m.step_id) : c ? "Optionen" : "Options"), v = p.state === "loaded" ? c ? "Geladen" : "Loaded" : p.state === "setup_retry" ? c ? "Wiederholen" : "Retrying" : p.state, ne = (t.stepHistory?.length ?? 0) > 1 && !!o?.onBackStep, re = typeof window < "u" ? `${window.location.origin}${window.location.pathname}?tab=settings&config_entry=${encodeURIComponent(p.entry_id)}` : `?tab=settings&config_entry=${encodeURIComponent(p.entry_id)}`;
	return x`
    <div class="ha-tab-enter">
      ${d}
      ${us({
		eyebrow: c ? `Integrationseinstellungen • ${e}` : `Integration Settings • ${e}`,
		value: p.title || e,
		subtitle: `${c ? "Status" : "Entry state"}: ${v}${m?.step_id ? ` • ${c ? "Schritt" : "Step"}: ${_}` : ""}`,
		badge: P(v, p.state === "loaded" ? "pos" : "warn"),
		actions: x`
          ${o?.onReloadEntry ? x`
                <button
                  type="button"
                  class="ha-ui-btn"
                  ?disabled=${t.reloadingEntry}
                  @click=${() => o.onReloadEntry?.(p.entry_id)}
                >
                  ${t.reloadingEntry ? c ? "Lädt neu…" : "Reloading…" : c ? "Neu laden" : "Reload Entry"}
                </button>
              ` : C}
          ${o?.onCopyDeepLink ? x`
                <button
                  type="button"
                  class="ha-ui-btn"
                  title=${c ? "Direktlink zu diesen Einstellungen kopieren" : "Copy direct link to these settings"}
                  @click=${() => o.onCopyDeepLink?.(re)}
                >
                  ${c ? "Link" : "Copy Link"}
                </button>
              ` : C}
          ${o?.standalone ? C : x`
                <a
                  class="ha-ui-btn"
                  href=${ee}
                  target="_top"
                  @click=${(e) => {
			o?.onNavigateHa && (e.preventDefault(), l(ee));
		}}
                >
                  ${c ? "HA-Einstellungen ↗" : "HA Settings ↗"}
                </a>
              `}
        `
	})}

      ${f.length > 1 ? x`
            <div class="ha-glass-card">
              <label class="ha-cfg-label" for="ha-cfg-entry">${c ? "Konfigurationseintrag" : "Config Entry"}</label>
              <select
                id="ha-cfg-entry"
                class="ha-cfg-select"
                style="margin-top:6px"
                .value=${p.entry_id}
                @change=${(e) => i(e.target.value)}
              >
                ${f.map((e) => x`<option value=${e.entry_id}>${e.title}</option>`)}
              </select>
            </div>
          ` : C}

      <div class="ha-glass-card">
        ${m?.type === "create_entry" ? F({
		title: c ? "Einstellungen gespeichert" : "Settings Saved",
		subtitle: c ? "Deine Konfigurationsänderungen wurden übernommen." : "Your configuration changes have been applied.",
		actionLabel: c ? "Optionen erneut öffnen" : "Re-open Options",
		onAction: () => i(p.entry_id)
	}) : m?.type === "show_progress" ? F({
		title: c ? "Vorgang läuft…" : "Operation In Progress",
		subtitle: m.progress_action ? `${c ? "Schritt" : "Step"}: ${e0(m.progress_action)}` : c ? "Home Assistant wendet diese Einstellung gerade an…" : "Home Assistant is applying this configuration step…",
		actionLabel: c ? "Fortschritt prüfen" : "Check Progress",
		onAction: () => i(p.entry_id)
	}) : m?.type === "abort" ? F({
		title: c ? "Dialog abgebrochen" : "Options Flow Aborted",
		subtitle: c1(e, m.reason, t.liveTranslations, s),
		actionLabel: c ? "Neu starten" : "Restart Flow",
		onAction: () => i(p.entry_id)
	}) : m?.type === "menu" && m.menu_options ? a0(e, m, t, _, te.description, s, o) : h.length ? x`
                      <div class="ha-cfg-step-head">
                        <div>
                          <strong style="font-size:0.96rem">${_}</strong>
                          ${te.description ? x`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${te.description}</div>` : C}
                        </div>
                        <div class="ha-cfg-step-badges">
                          ${t.dirty ? P(c ? "Ungespeichert" : "Unsaved", "warn") : C}
                          ${(t.stepHistory?.length ?? 0) > 1 ? P(`${c ? "Schritt" : "Step"} ${t.stepHistory?.length}`, "accent") : C}
                        </div>
                      </div>
                      ${m?.errors?.base ? x`<div class="ha-cfg-err-banner" role="alert">${s1(e, m.errors.base, t.liveTranslations, s)}</div>` : C}
                      ${h.map((e) => i0(e, t.values[e.name], t, m?.step_id, m?.errors?.[e.name], n, o))}
                      ${t.error ? x`<div class="ha-cfg-err-banner" role="alert">${t.error}</div>` : C}
                      ${t.savedMsg ? x`<div class="ha-cfg-saved-banner">${t.savedMsg}</div>` : C}
                      <div class="ha-cfg-actions">
                        ${ne ? x`
                              <button type="button" class="ha-ui-btn" ?disabled=${t.saving} @click=${o.onBackStep}>
                                ← ${c ? "Zurück" : "Back"}
                              </button>
                            ` : C}
                        <div class="ha-cfg-actions-right">
                          <button type="button" class="ha-ui-btn" ?disabled=${t.saving} @click=${() => i(p.entry_id)}>
                            ${c ? "Zurücksetzen" : "Reset"}
                          </button>
                          <button type="button" class="ha-ui-btn primary" ?disabled=${t.saving} @click=${r}>
                            ${t.saving ? c ? "Speichert…" : "Applying…" : c ? "Speichern & weiter" : "Save & Continue"}
                          </button>
                        </div>
                      </div>
                    ` : F({
		title: c ? "Keine Inline-Optionen verfügbar" : "No Inline Options Available",
		subtitle: c ? "Diese Integration nutzt entitätsbasierte oder Zero-Config-Einstellungen." : "This integration uses entity-based or zero-config settings.",
		actionLabel: c ? "In HA-Einstellungen öffnen" : "Open in HA Settings",
		onAction: () => l(ee)
	})}
      </div>
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/controls-styles.js
var s0 = o`
  .ha-filter-bar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 12px;
  }
  .ha-filter-top {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ha-search-wrap {
    position: relative;
    flex: 1 1 220px;
    min-width: 0;
  }
  .ha-search-input {
    width: 100%;
    min-height: var(--faserf-tap-min, 44px);
    padding: 9px 12px 9px 34px;
    border-radius: var(--faserf-radius-sm, 10px);
    border: 1px solid var(--faserf-border, var(--border));
    background: var(--faserf-surface, var(--surface));
    color: var(--faserf-text, var(--primary-text-color));
    font: inherit;
    font-size: 0.86rem;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .ha-search-input:focus-visible {
    border-color: var(--faserf-accent, var(--accent));
    outline: 2px solid var(--faserf-focus-ring, var(--accent));
    outline-offset: 2px;
  }
  .ha-search-icon {
    position: absolute;
    left: 11px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--muted);
    pointer-events: none;
  }
  .ha-chip-row {
    display: flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .ha-chip-row::-webkit-scrollbar {
    display: none;
  }
  .ha-chip {
    border: 1px solid var(--faserf-border, var(--border));
    background: var(--faserf-surface, var(--surface));
    color: var(--faserf-text-muted, var(--muted));
    border-radius: 999px;
    min-height: var(--faserf-tap-min, 44px);
    padding: 6px 14px;
    font: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    transition: all 160ms var(--ha-ui-spring);
  }
  .ha-chip.active {
    background: var(--faserf-accent-soft, color-mix(in oklch, var(--accent) 16%, transparent));
    color: var(--faserf-accent-text, var(--accent));
    border-color: color-mix(in oklch, var(--faserf-accent, var(--accent)) 45%, transparent);
  }
  .ha-seg {
    display: inline-flex;
    padding: 3px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    gap: 2px;
  }
  .ha-seg button {
    border: none;
    border-radius: 9px;
    padding: 6px 12px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 150ms ease, color 150ms ease;
  }
  .ha-seg button.active {
    background: var(--ha-ui-glass-elevated);
    color: var(--primary-text-color);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
  }
  .ha-prog-track {
    height: 8px;
    border-radius: 999px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .ha-prog-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width 320ms var(--ha-ui-spring);
  }
  .ha-prog-fill.pos { background: var(--pos); }
  .ha-prog-fill.warn { background: var(--warn); }
  .ha-prog-fill.neg { background: var(--neg); }

  .ha-table-wrap {
    overflow-x: auto;
    border-radius: 12px;
  }
  .ha-data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }
  .ha-data-table th {
    text-align: left;
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted);
    padding: 9px 10px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
    white-space: nowrap;
  }
  .ha-data-table td {
    padding: 10px;
    border-bottom: 1px solid color-mix(in srgb, var(--ha-ui-glass-border) 65%, transparent);
    vertical-align: middle;
  }
  .ha-data-table tr:last-child td {
    border-bottom: none;
  }
  .ha-data-table tr:hover td {
    background: color-mix(in srgb, var(--surface-2) 60%, transparent);
  }
  .ha-mobile-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .ha-mobile-card {
    padding: 12px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--faserf-surface, var(--surface));
    border: 1px solid var(--faserf-border, var(--border));
  }
  @media (min-width: 640px) {
    .ha-mobile-cards {
      display: none;
    }
  }
  @media (max-width: 639px) {
    .ha-table-wrap {
      display: none;
    }
  }

  .ha-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 65;
    background: rgba(0, 0, 0, 0.52);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
  }
  .ha-drawer {
    width: 100%;
    max-height: 88dvh;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: 20px 20px 0 0;
    background: var(--ha-ui-glass-elevated);
    border-top: 1px solid var(--ha-ui-glass-border);
    box-shadow: var(--ha-ui-shadow-float);
    padding: 18px 18px calc(18px + env(safe-area-inset-bottom, 0px));
    animation: ha-modal-in 220ms var(--ha-ui-spring) both;
  }
  @media (min-width: 640px) {
    .ha-drawer-backdrop {
      align-items: stretch;
    }
    .ha-drawer {
      width: min(440px, 92vw);
      height: 100%;
      max-height: 100%;
      border-radius: 20px 0 0 20px;
      border-top: none;
      border-left: 1px solid var(--ha-ui-glass-border);
      padding: 20px;
    }
  }

  .ha-pulse {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.76rem;
    color: var(--muted);
  }
  .ha-pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--pos);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--pos) 22%, transparent);
  }
  .ha-pulse-dot.off {
    background: var(--neg);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--neg) 22%, transparent);
  }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/controls.js
function c0(e) {
	return x`
    <div class="ha-filter-bar">
      <div class="ha-filter-top">
        <div class="ha-search-wrap">
          <svg class="ha-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            class="ha-search-input"
            type="search"
            data-ha-search
            placeholder=${e.placeholder ?? "Search..."}
            .value=${e.query}
            @input=${(t) => e.onQueryChange(t.target.value)}
          />
        </div>
        ${e.countLabel ? P(e.countLabel, "neutral") : C}
        ${e.rightSlot ?? C}
      </div>
      ${e.chips?.length && e.onChipChange ? x`
            <div class="ha-chip-row" role="tablist">
              ${e.chips.map((t) => x`
                  <button
                    type="button"
                    class="ha-chip ${e.activeChip === t.id ? "active" : ""}"
                    @click=${() => e.onChipChange?.(t.id)}
                  >
                    ${t.label}${t.count === void 0 ? "" : ` (${t.count})`}
                  </button>
                `)}
            </div>
          ` : C}
    </div>
  `;
}
function l0(e, t, n = "accent", r = 64) {
	let i = Math.max(0, Math.min(100, Number.isFinite(e) ? e : 0)), a = 2 * Math.PI * 24, o = a - i / 100 * a;
	return x`
    <div style="display:inline-flex;flex-direction:column;align-items:center;gap:4px">
      <svg width=${r} height=${r} viewBox="0 0 60 60" aria-label="${t}: ${Math.round(i)}%">
        <circle cx="30" cy="30" r=${24} fill="none" stroke="var(--surface-2)" stroke-width="6" />
        <circle
          cx="30"
          cy="30"
          r=${24}
          fill="none"
          stroke=${n === "pos" ? "var(--pos)" : n === "warn" ? "var(--warn)" : n === "neg" ? "var(--neg)" : "var(--accent)"}
          stroke-width="6"
          stroke-linecap="round"
          stroke-dasharray=${a}
          stroke-dashoffset=${o}
          transform="rotate(-90 30 30)"
          style="transition: stroke-dashoffset 320ms var(--ha-ui-spring)"
        />
        <text x="30" y="34" text-anchor="middle" fill="var(--primary-text-color)" font-size="13" font-weight="700">
          ${Math.round(i)}%
        </text>
      </svg>
      <span style="font-size:0.72rem;color:var(--muted);font-weight:600">${t}</span>
    </div>
  `;
}
function u0(e, t = "info", n, r, i) {
	return e ? x`
    <div class="ha-toast ${t === "info" ? "" : t}" role="status" aria-live="polite">
      <span>${e}</span>
      <div style="display:flex;align-items:center;gap:6px">
        ${n && r ? x`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>${n}</button>` : C}
        ${i ? x`<button class="ha-icon-btn" style="min-width:var(--faserf-tap-min,44px);min-height:var(--faserf-tap-min,44px)" aria-label="Dismiss" @click=${i}>✕</button>` : C}
      </div>
    </div>
  ` : C;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/overview-view-sections.js
function d0(e, t) {
	let n = e.toLowerCase();
	return n === "unavailable" || n === "unknown" || n === "error" || n === "problem" ? "neg" : n === "on" || n === "connected" || n === "ok" || n === "home" || n === "active" ? "pos" : n === "off" || n === "idle" || n === "standby" || n === "not_home" ? "neutral" : t === "update" && n === "on" ? "warn" : "accent";
}
function f0(e) {
	if (e == null) return "—";
	if (typeof e == "object") try {
		return JSON.stringify(e, null, 2);
	} catch {
		return String(e);
	}
	return String(e);
}
async function p0(e, t, n, r, i) {
	if (!e.callService) return;
	let [a] = t.split(".");
	i.onStateChange({ busyEntityId: t });
	try {
		await e.callService(a, n, {
			entity_id: t,
			...r
		}), i.onNotify?.(`Updated ${t}`);
	} catch (e) {
		i.onNotify?.(e instanceof Error ? e.message : String(e), !0);
	} finally {
		i.onStateChange({ busyEntityId: void 0 });
	}
}
function m0(e, t) {
	e && e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
async function h0(e, t) {
	try {
		await navigator.clipboard?.writeText(e), t.onNotify?.(`Copied ${e}`);
	} catch {
		t.onNotify?.(e);
	}
}
function g0(e, t, n, r, i, a) {
	if (!t || !e.callService || t.state === "unavailable") return C;
	let [o] = n.split(".");
	if (o === "switch" || o === "light" || o === "input_boolean") {
		let r = t.state === "on";
		return x`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void p0(e, n, r ? "turn_off" : "turn_on", {}, a)}
      >
        ${r ? "Turn Off" : "Turn On"}
      </button>
    `;
	}
	if (o === "button" || o === "input_button") return x`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void p0(e, n, "press", {}, a)}
      >
        Press
      </button>
    `;
	if (o === "select" && Array.isArray(t.attributes?.options)) {
		let r = t.attributes.options;
		return x`
      <select
        class="ha-ov-inline-input"
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void p0(e, n, "select_option", { option: t.target.value }, a)}
      >
        ${r.map((e) => x`<option value=${e} ?selected=${e === t.state}>${e}</option>`)}
      </select>
    `;
	}
	return o === "number" ? x`
      <input
        class="ha-ov-inline-input"
        type="number"
        min=${Number(t.attributes?.min ?? 0)}
        max=${Number(t.attributes?.max ?? 100)}
        step=${Number(t.attributes?.step ?? 1)}
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void p0(e, n, "set_value", { value: Number(t.target.value) }, a)}
      />
    ` : C;
}
function _0(e, t, n, r) {
	return x`
    <div class="ha-ov-kpi-row">
      <div class="ha-ov-kpi">
        <div class="ha-hero-eyebrow">Entities</div>
        <div class="ha-ov-kpi-val">${e.entities.length}</div>
      </div>
      <div class="ha-ov-kpi">
        <div class="ha-hero-eyebrow">Devices</div>
        <div class="ha-ov-kpi-val">${t || 1}</div>
      </div>
      <div class="ha-ov-kpi">
        <div class="ha-hero-eyebrow">Active</div>
        <div class="ha-ov-kpi-val" style="color:var(--pos)">${Math.max(0, e.entities.length - n)}</div>
      </div>
      <div class="ha-ov-kpi" style="cursor:pointer" @click=${() => r.onStateChange({ onlyIssues: !e.onlyIssues })}>
        <div class="ha-hero-eyebrow">${e.onlyIssues ? "Filter: Issues" : "Issues"}</div>
        <div class="ha-ov-kpi-val" style="color:${n ? "var(--warn)" : "var(--muted)"}">${n}</div>
      </div>
    </div>
  `;
}
function ev(e, t, n, r, i) {
	let a = t[n.entity_id], o = n.entity_id.split(".")[0] || "entity", s = String(a?.attributes?.friendly_name || n.name || n.original_name || n.entity_id), c = a ? String(a.state) : "unknown", l = a?.attributes?.unit_of_measurement ? ` ${a.attributes.unit_of_measurement}` : "", u = !!r.expandedEntityIds[n.entity_id], d = Object.entries(a?.attributes ?? {}).filter(([e]) => e !== "friendly_name" && e !== "icon");
	return x`
    <div class="ha-ov-ent-row">
      <div class="ha-ov-ent-main">
        <div class="ha-ov-ent-info" style="cursor:pointer" @click=${(e) => m0(e.currentTarget, n.entity_id)}>
          <div class="ha-ov-ent-name">${s}</div>
          <div class="ha-ov-ent-id">${n.entity_id}</div>
        </div>
        <div class="ha-ov-ent-actions">
          ${e ? g0(e, a, n.entity_id, o, r.busyEntityId === n.entity_id, i) : C}
          ${P(`${c}${l}`, d0(c, o))}
          <button
            class="ha-ov-inline-btn"
            title="Copy Entity ID"
            @click=${() => void h0(n.entity_id, i)}
          >
            Copy ID
          </button>
          <button
            class="ha-ov-inline-btn"
            title="Open HA History & More Info"
            @click=${(e) => m0(e.currentTarget, n.entity_id)}
          >
            Details
          </button>
          <button
            class="ha-ov-inline-btn"
            title="Inspect Attributes"
            aria-expanded=${u ? "true" : "false"}
            @click=${() => i.onStateChange({ expandedEntityIds: {
		...r.expandedEntityIds,
		[n.entity_id]: !u
	} })}
          >
            ${u ? "Hide Attrs" : `Attrs (${d.length})`}
          </button>
        </div>
      </div>
      ${u ? x`
            <div class="ha-ov-attr-box">
              ${d.length ? x`
                    <div class="ha-ov-attr-grid">
                      ${d.map(([e, t]) => x`
                          <div class="ha-ov-attr-item">
                            <span class="ha-ov-attr-k">${e}</span>
                            <span class="ha-ov-attr-v">${f0(t)}</span>
                          </div>
                        `)}
                    </div>
                  ` : x`<div style="font-size:0.78rem;color:var(--muted)">No extra attributes reported.</div>`}
            </div>
          ` : C}
    </div>
  `;
}
function tv(e, t, n, r, i, a, o) {
	let s = i === "__integration__" ? void 0 : n.devices[i];
	return x`
    <div class="ha-glass-card">
      <div class="ha-ov-dev-head">
        <div>
          <strong style="font-size:0.96rem">${s ? s.name_by_user || s.name || s.model || "Device" : `${t.name} Entities`}</strong>
          <div class="ha-ov-dev-meta">${(s ? [
		s.manufacturer,
		s.model,
		s.sw_version ? `FW ${s.sw_version}` : ""
	].filter(Boolean) : [`${a.length} ungrouped entity(s)`]).join(" • ") || "Integration Device"}</div>
        </div>
        ${P(`${a.length} entities`, "neutral")}
      </div>
      <div class="ha-ov-ent-list">
        ${a.map((t) => ev(e, r, t, n, o))}
      </div>
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/overview-view.js
var nv = o`
  .ha-ov-kpi-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 8px;
    margin-bottom: 12px;
  }
  .ha-ov-kpi {
    padding: 12px 14px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--faserf-surface, var(--surface));
    border: 1px solid var(--faserf-border, var(--border));
    box-shadow: var(--faserf-shadow-1);
  }
  .ha-ov-kpi-val {
    font-size: 1.35rem;
    font-weight: 800;
    line-height: 1.15;
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }
  .ha-ov-dev-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    flex-wrap: wrap;
    padding-bottom: 10px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--faserf-border, var(--border));
  }
  .ha-ov-dev-meta {
    font-size: 0.76rem;
    color: var(--faserf-text-muted, var(--muted));
    margin-top: 2px;
  }
  .ha-ov-ent-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ha-ov-ent-row {
    border-radius: var(--faserf-radius-sm, 10px);
    background: var(--faserf-surface-2, var(--surface-2));
    border: 1px solid var(--faserf-border, var(--border));
    padding: 10px 12px;
    transition: border-color 150ms ease;
  }
  .ha-ov-ent-row:hover {
    border-color: color-mix(in oklch, var(--faserf-accent, var(--accent)) 45%, var(--faserf-border, var(--border)));
  }
  .ha-ov-ent-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .ha-ov-ent-info {
    min-width: 0;
    flex: 1 1 200px;
  }
  .ha-ov-ent-name {
    font-size: 0.87rem;
    font-weight: 600;
    color: var(--primary-text-color);
    word-break: break-word;
  }
  .ha-ov-ent-id {
    font-size: 0.73rem;
    color: var(--muted);
    font-family: var(--ha-font-family-code, ui-monospace, monospace);
    word-break: break-all;
  }
  .ha-ov-ent-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ha-ov-attr-box {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed var(--faserf-border, var(--border));
  }
  .ha-ov-attr-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
    gap: 6px 12px;
    font-size: 0.78rem;
  }
  .ha-ov-attr-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 6px 8px;
    border-radius: 8px;
    background: var(--faserf-surface, var(--surface));
    border: 1px solid var(--faserf-border, var(--border));
    min-width: 0;
  }
  .ha-ov-attr-k {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--faserf-text-muted, var(--muted));
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .ha-ov-attr-v {
    font-size: 0.78rem;
    color: var(--faserf-text, var(--primary-text-color));
    word-break: break-word;
    white-space: pre-wrap;
  }
  .ha-ov-inline-btn {
    border: 1px solid var(--faserf-border, var(--border));
    background: var(--faserf-surface, var(--surface));
    color: var(--faserf-text, var(--primary-text-color));
    border-radius: 8px;
    min-height: var(--faserf-tap-min, 44px);
    padding: 6px 12px;
    font: inherit;
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
  }
  .ha-ov-inline-btn:hover {
    border-color: var(--faserf-accent, var(--accent));
    color: var(--faserf-accent-text, var(--accent));
  }
  .ha-ov-inline-input {
    border: 1px solid var(--faserf-border, var(--border));
    background: var(--faserf-surface, var(--surface));
    color: var(--faserf-text, var(--primary-text-color));
    border-radius: 8px;
    min-height: var(--faserf-tap-min, 44px);
    padding: 4px 10px;
    font: inherit;
    font-size: 0.78rem;
    max-width: 150px;
  }
`;
async function rv(e, t) {
	if (!e.callWS) return {
		entities: Object.keys(e.states ?? {}).filter((e) => e.includes(t)).map((e) => ({
			entity_id: e,
			platform: t
		})),
		devices: {},
		loading: !1
	};
	let [n, r] = await Promise.all([e.callWS({ type: "config/entity_registry/list" }), e.callWS({ type: "config/device_registry/list" })]), i = {}, a = /* @__PURE__ */ new Set();
	for (let e of r ?? []) i[e.id] = e, e.identifiers?.some(([e]) => e === t) && a.add(e.id);
	return {
		entities: (n ?? []).filter((e) => !e.disabled_by && (e.platform === t || (e.device_id ? a.has(e.device_id) : !1))),
		devices: i,
		loading: !1,
		error: ""
	};
}
function iv(e, t, n, r, i) {
	if (n.loading && !n.entities.length) return x`<div class="ha-tab-enter">${i?.headerSlot ?? C}${ds(3, 92)}</div>`;
	if (n.error) return F({
		title: "Could not load integration entities",
		subtitle: n.error,
		actionLabel: "Retry",
		onAction: r.onReload
	});
	let a = e?.states ?? {}, o = n.query.trim().toLowerCase(), s = /* @__PURE__ */ new Set(), c = 0;
	for (let e of n.entities) {
		let t = e.entity_id.split(".")[0] || "entity";
		s.add(t);
		let n = a[e.entity_id]?.state ?? "unknown";
		(n === "unavailable" || n === "unknown") && c++;
	}
	let l = n.entities.filter((e) => {
		let t = e.entity_id.split(".")[0] || "entity";
		if (n.platformFilter !== "all" && t !== n.platformFilter) return !1;
		let r = a[e.entity_id], i = r?.state ?? "unknown";
		if (n.onlyIssues && i !== "unavailable" && i !== "unknown") return !1;
		if (!o) return !0;
		let s = String(r?.attributes?.friendly_name || e.name || e.original_name || "").toLowerCase();
		return e.entity_id.toLowerCase().includes(o) || s.includes(o) || i.toLowerCase().includes(o);
	}), u = /* @__PURE__ */ new Map();
	for (let e of l) {
		let t = e.device_id || "__integration__", n = u.get(t) ?? [];
		n.push(e), u.set(t, n);
	}
	let d = [{
		id: "all",
		label: "All",
		count: n.entities.length
	}, ...Array.from(s).sort().map((e) => ({
		id: e,
		label: e.replace(/_/g, " "),
		count: n.entities.filter((t) => t.entity_id.startsWith(`${e}.`)).length
	}))], f = new Set(n.entities.map((e) => e.device_id).filter(Boolean)).size;
	return x`
    <div class="ha-tab-enter">
      ${i?.headerSlot ?? us({
		eyebrow: t.domain,
		value: t.name,
		subtitle: `v${t.version} • ${n.entities.length} entities across ${f || 1} device(s)`,
		badge: P(c === 0 ? "Healthy" : `${c} Attention`, c === 0 ? "pos" : "warn"),
		actions: x`
          <button class="ha-ui-btn" @click=${r.onReload}>Refresh</button>
          ${r.onOpenSettings ? x`<button class="ha-ui-btn primary" @click=${r.onOpenSettings}>Settings</button>` : C}
        `
	})}

      ${_0(n, f, c, r)}

      ${i?.connectorsSlot ?? C}

      ${i?.beforeDevicesSlot ?? C}

      ${c0({
		query: n.query,
		placeholder: "Search entities, states, or IDs...",
		onQueryChange: (e) => r.onStateChange({ query: e }),
		chips: d,
		activeChip: n.platformFilter,
		onChipChange: (e) => r.onStateChange({ platformFilter: e })
	})}

      ${l.length ? Array.from(u.entries()).map(([i, o]) => tv(e, t, n, a, i, o, r)) : F({
		title: n.entities.length ? "No matching entities" : "No entities registered yet",
		subtitle: n.entities.length ? "Try clearing the search query or platform filter." : `Configure ${t.name} in Settings to add devices and entities.`,
		actionLabel: n.entities.length ? "Clear Filters" : r.onOpenSettings ? "Open Settings" : void 0,
		onAction: n.entities.length ? () => r.onStateChange({
			query: "",
			platformFilter: "all",
			onlyIssues: !1
		}) : r.onOpenSettings
	})}

      ${i?.afterDevicesSlot ?? C}
    </div>
  `;
}
// ../../repo-template/frontend-template/pwa-core/dist/offline-queue.js
var av = [
	"/auth/",
	"/health",
	"logs/client",
	"telemetry"
];
function ov() {
	return typeof globalThis.crypto?.randomUUID == "function" ? globalThis.crypto.randomUUID() : `faserf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
function sv(e, t) {
	typeof globalThis.window?.dispatchEvent == "function" && typeof CustomEvent == "function" && globalThis.window.dispatchEvent(new CustomEvent(e, { detail: t }));
}
var cv = class {
	constructor(e = {}) {
		this.isFlushing = !1, this.lastDecision = null, this.lastDecisionTime = 0;
		let t = e.appId || "default";
		this.storageKey = `faserf_offline_queue:${t}`, this.maxItems = e.maxItems ?? 50, this.maxRetentionMs = e.maxRetentionMs ?? 3e5, this.baseBackoffMs = e.baseBackoffMs ?? 5e3, this.maxBackoffMs = e.maxBackoffMs ?? 3e5, this.decisionCooldownMs = e.decisionCooldownMs ?? 12e4, this.excludePatterns = e.excludePatterns ?? av;
	}
	read() {
		try {
			let e = globalThis.localStorage?.getItem(this.storageKey);
			if (!e) return [];
			let t = JSON.parse(e);
			return Array.isArray(t) ? t : [];
		} catch {
			return [];
		}
	}
	write(e) {
		try {
			globalThis.localStorage?.setItem(this.storageKey, JSON.stringify(e));
		} catch {}
	}
	getAll() {
		return this.read();
	}
	count() {
		return this.read().length;
	}
	enqueue(e) {
		let t = e.method.toUpperCase();
		if (t !== "POST" && t !== "PUT" && t !== "PATCH" && t !== "DELETE" || e.silent || e.isRetry || this.excludePatterns.some((t) => typeof t == "string" ? e.url.includes(t) : t.test(e.url))) return null;
		let n = this.read();
		if (n.length >= this.maxItems) return null;
		let r = e.data;
		if (typeof r == "string") try {
			r = JSON.parse(r);
		} catch {}
		let i = {
			id: ov(),
			url: e.url,
			method: t,
			data: r,
			params: e.params,
			headers: e.headers,
			timestamp: Date.now(),
			retries: 0,
			extendedRetention: !1
		};
		return n.push(i), this.write(n), sv("faserf:offline-queue-updated", {
			count: n.length,
			storageKey: this.storageKey
		}), i.id;
	}
	remove(e) {
		let t = this.read().filter((t) => t.id !== e);
		this.write(t), sv("faserf:offline-queue-updated", {
			count: t.length,
			storageKey: this.storageKey
		});
	}
	clear() {
		this.write([]), sv("faserf:offline-queue-updated", {
			count: 0,
			storageKey: this.storageKey
		});
	}
	extendRetention(e) {
		let t = this.read(), n = t.find((t) => t.id === e);
		n && (n.extendedRetention = !0, this.write(t));
	}
	incrementRetry(e, t = Date.now()) {
		let n = this.read(), r = n.find((t) => t.id === e);
		r && (r.retries = (r.retries || 0) + 1, r.lastAttempt = t, this.write(n), sv("faserf:offline-queue-updated", {
			count: n.length,
			storageKey: this.storageKey
		}));
	}
	recordUserDecision(e, t = Date.now()) {
		this.lastDecision = e, this.lastDecisionTime = t;
	}
	getCachedDecision(e = Date.now()) {
		return this.lastDecision && e - this.lastDecisionTime < this.decisionCooldownMs ? this.lastDecision : null;
	}
	checkExpired(e = Date.now()) {
		let t = this.read(), n = [], r = !1, i = t.map((t) => {
			if (t.extendedRetention) return t;
			if (e - t.timestamp >= this.maxRetentionMs && !t.prompted) {
				let i = this.getCachedDecision(e);
				if (i === "keep") return r = !0, {
					...t,
					extendedRetention: !0,
					prompted: !0
				};
				if (i === "discard") return r = !0, null;
				r = !0;
				let a = {
					...t,
					prompted: !0
				};
				return n.push(a), a;
			}
			return t;
		}).filter((e) => e !== null);
		r && (this.write(i), sv("faserf:offline-queue-updated", {
			count: i.length,
			storageKey: this.storageKey
		}));
		for (let e of n) sv("faserf:offline-action-expired", {
			id: e.id,
			url: e.url,
			method: e.method,
			timestamp: e.timestamp
		});
		return n;
	}
	async flush(e, t = Date.now()) {
		let n = {
			total: 0,
			succeeded: 0,
			discarded: 0,
			deferred: 0,
			abortedOffline: !1
		};
		if (this.isFlushing) return n;
		this.isFlushing = !0;
		try {
			let r = this.read();
			if (n.total = r.length, r.length === 0) return n;
			for (let i of r) {
				let r = i.retries || 0, a = i.lastAttempt ?? i.timestamp, o = Math.min(this.baseBackoffMs * 2 ** r, this.maxBackoffMs);
				if (r > 0 && t - a < o) n.deferred += 1;
				else try {
					let t = await e(i), r = typeof t == "object" && t && "status" in t ? t.status : void 0;
					if (typeof r == "number" && r >= 400) throw Object.assign(/* @__PURE__ */ Error(`HTTP ${r}`), { status: r });
					this.remove(i.id), n.succeeded += 1, sv("faserf:data-synchronized", {
						id: i.id,
						url: i.url,
						method: i.method
					});
				} catch (e) {
					this.incrementRetry(i.id, t);
					let r = lv(e);
					if (r === 502 || r === 503 || r === 504 || uv(e)) {
						n.abortedOffline = !0;
						break;
					}
					r !== null && r >= 400 && r < 500 && r !== 401 && r !== 408 && r !== 429 ? (this.remove(i.id), n.discarded += 1) : n.deferred += 1;
				}
			}
			return n;
		} finally {
			this.isFlushing = !1;
		}
	}
};
function lv(e) {
	if (typeof e == "object" && e) {
		let t = e;
		if (typeof t.status == "number") return t.status;
		if (typeof t.response?.status == "number") return t.response.status;
	}
	return null;
}
function uv(e) {
	return e instanceof Error ? e.code === "ERR_NETWORK" || e.name === "TypeError" || /network error|failed to fetch|load failed/i.test(e.message) : !1;
}
// ../../repo-template/frontend-template/pwa-core/dist/network-supervisor.js
var dv = class {
	constructor(e = {}) {
		this.listeners = /* @__PURE__ */ new Set(), this.status = "online", this.isRetrying = !1, this.lastError = null, this.tickTimer = null, this.started = !1, this.handleOnline = () => {
			this.checkNow();
		}, this.handleOffline = () => {
			this.markOffline("Browser reported offline");
		}, this.initialIntervalSec = e.initialIntervalSec ?? 15, this.maxIntervalSec = e.maxIntervalSec ?? 60, this.stepSec = e.stepSec ?? 15, this.healthUrl = e.healthUrl, this.reloadOnReconnect = e.reloadOnReconnect ?? !1, this.customProbe = e.probe, this.retryIntervalSec = this.initialIntervalSec, this.secondsToRetry = this.initialIntervalSec, e.onStatusChange && this.listeners.add(e.onStatusChange), e.onReconnect && (this.onReconnectCb = e.onReconnect), globalThis.navigator !== void 0 && globalThis.navigator.onLine === !1 && (this.status = "offline");
	}
	getSnapshot() {
		return {
			status: this.status,
			isRetrying: this.isRetrying,
			secondsToRetry: this.secondsToRetry,
			retryIntervalSec: this.retryIntervalSec,
			lastError: this.lastError
		};
	}
	subscribe(e) {
		return this.listeners.add(e), e(this.getSnapshot()), () => {
			this.listeners.delete(e);
		};
	}
	emit() {
		let e = this.getSnapshot();
		for (let t of this.listeners) t(e);
	}
	start() {
		this.started || (this.started = !0, globalThis.window?.addEventListener("online", this.handleOnline), globalThis.window?.addEventListener("offline", this.handleOffline), this.status === "offline" && this.ensureTimer());
	}
	stop() {
		this.started && (this.started = !1, globalThis.window?.removeEventListener("online", this.handleOnline), globalThis.window?.removeEventListener("offline", this.handleOffline), this.clearTimer());
	}
	markOffline(e = "Server unreachable") {
		this.status = "offline", this.lastError = e, this.emit(), this.ensureTimer();
	}
	markOnline() {
		let e = this.status !== "online";
		this.status = "online", this.lastError = null, this.isRetrying = !1, this.retryIntervalSec = this.initialIntervalSec, this.secondsToRetry = this.initialIntervalSec, this.clearTimer(), this.emit(), e && (this.onReconnectCb?.(), this.reloadOnReconnect && typeof globalThis.window?.location?.reload == "function" && globalThis.window.location.reload());
	}
	async checkNow() {
		if (this.isRetrying) return this.status === "online";
		this.isRetrying = !0, this.status = "connecting", this.emit();
		try {
			return await this.executeProbe() ? (this.markOnline(), !0) : (this.scheduleNextRetry("Health check returned non-OK"), !1);
		} catch (e) {
			return this.scheduleNextRetry(e instanceof Error ? e.message : "Health probe failed"), !1;
		} finally {
			this.isRetrying = !1, this.emit();
		}
	}
	async executeProbe() {
		return this.customProbe ? this.customProbe() : this.healthUrl ? (await fetch(this.healthUrl, {
			method: "GET",
			cache: "no-store"
		})).ok : globalThis.navigator === void 0 || globalThis.navigator.onLine;
	}
	scheduleNextRetry(e) {
		this.status = "offline", this.lastError = e, this.retryIntervalSec = Math.min(this.retryIntervalSec + this.stepSec, this.maxIntervalSec), this.secondsToRetry = this.retryIntervalSec, this.ensureTimer();
	}
	ensureTimer() {
		this.tickTimer === null && this.started && (this.tickTimer = setInterval(() => {
			this.status === "online" ? this.clearTimer() : this.secondsToRetry <= 1 ? (this.secondsToRetry = this.retryIntervalSec, this.checkNow()) : (--this.secondsToRetry, this.emit());
		}, 1e3));
	}
	clearTimer() {
		this.tickTimer !== null && (clearInterval(this.tickTimer), this.tickTimer = null);
	}
}, fv = class {
	constructor(e = {}) {
		this.startupTimer = null, this.recoveryTimer = null, this.memoryTimer = null, this.longTaskObserver = null, this.battery = null, this.batteryHandler = null, this.started = !1, this.storageKey = e.storageKey ?? "faserf_perf_mode", this.startupGraceMs = e.startupGraceMs ?? 2500, this.cooldownOnMs = e.cooldownOnMs ?? 15e3, this.cooldownOffMs = e.cooldownOffMs ?? 18e4, this.memoryPollMs = e.memoryPollMs ?? 1e4, this.className = e.className ?? "faserf-low-perf", this.onChange = e.onChange, this.preference = e.initialPreference ?? this.loadPreference(), this.lastSwitchAt = Date.now() - this.cooldownOffMs;
	}
	loadPreference() {
		try {
			let e = globalThis.localStorage?.getItem(this.storageKey);
			if (e === "intelligent" || e === "always-on" || e === "always-off") return e;
		} catch {}
		return "intelligent";
	}
	getPreference() {
		return this.preference;
	}
	setPreference(e) {
		this.preference = e;
		try {
			globalThis.localStorage?.setItem(this.storageKey, e);
		} catch {}
		this.started && (this.stop(), this.start());
	}
	reportFrameDelta(e) {
		this.preference === "intelligent" && e > 20 && this.applyMode(!0, `frame delta ${Math.round(e)}ms > 20ms threshold`);
	}
	getRecommendedShaderScale() {
		return this.isActive() ? .2 : .35;
	}
	isActive() {
		return !!globalThis.document?.documentElement?.classList.contains(this.className);
	}
	evaluateStaticResources() {
		let e = globalThis.navigator;
		if (e) {
			if (typeof e.hardwareConcurrency == "number" && e.hardwareConcurrency > 0 && e.hardwareConcurrency <= 4) return "limited CPU cores detected";
			if (typeof e.deviceMemory == "number" && e.deviceMemory > 0 && e.deviceMemory < 4) return "limited device memory detected";
			if (e.connection?.saveData === !0) return "OS data saver active";
		}
		return typeof globalThis.matchMedia == "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ? "system reduced motion preference active" : this.battery && this.battery.level < .2 && !this.battery.charging ? "low battery detected" : null;
	}
	checkMemoryPressure() {
		let e = globalThis.performance?.memory;
		return !e || !e.jsHeapSizeLimit ? !1 : e.usedJSHeapSize / e.jsHeapSizeLimit > .85;
	}
	applyMode(e, t, n = !1, r = Date.now()) {
		let i = globalThis.document?.documentElement;
		if (!i || e === i.classList.contains(this.className)) return !1;
		if (!n) {
			let t = r - this.lastSwitchAt;
			if (e && t < this.cooldownOnMs || !e && t < this.cooldownOffMs) return !1;
		}
		return this.lastSwitchAt = r, i.classList.toggle(this.className, e), i.classList.toggle("low-perf", e), this.onChange?.(e, t), typeof globalThis.window?.dispatchEvent == "function" && typeof CustomEvent == "function" && globalThis.window.dispatchEvent(new CustomEvent("faserf:low-perf-changed", { detail: {
			active: e,
			reason: t
		} })), !0;
	}
	start() {
		if (this.started) return;
		if (this.started = !0, this.preference === "always-on") {
			this.applyMode(!0, "always-on preference active", !0);
			return;
		}
		if (this.preference === "always-off") {
			this.applyMode(!1, "always-off preference active", !0);
			return;
		}
		let e = globalThis.navigator;
		typeof e?.getBattery == "function" && e.getBattery().then((e) => {
			this.started && (this.battery = e, this.batteryHandler = () => {
				let e = this.evaluateStaticResources();
				e ? this.applyMode(!0, e) : this.checkMemoryPressure() || this.applyMode(!1, "battery state restored");
			}, e.addEventListener("levelchange", this.batteryHandler), e.addEventListener("chargingchange", this.batteryHandler), this.batteryHandler());
		}).catch(() => {}), this.startupTimer = setTimeout(() => {
			let e = this.evaluateStaticResources();
			e ? this.applyMode(!0, e) : (this.checkMemoryPressure() && this.applyMode(!0, "application memory pressure"), this.initLongTaskObserver());
		}, this.startupGraceMs), this.memoryTimer = setInterval(() => {
			globalThis.document?.visibilityState === "visible" && this.checkMemoryPressure() && this.applyMode(!0, "application memory pressure");
		}, this.memoryPollMs);
	}
	initLongTaskObserver() {
		if (typeof PerformanceObserver < "u") try {
			let e = 0, t = Date.now();
			this.longTaskObserver = new PerformanceObserver((n) => {
				if (globalThis.document?.visibilityState !== "visible") return;
				let r = Date.now();
				r - t > 1e4 && (e = 0);
				for (let i of n.getEntries()) i.duration > 100 && (e += 1, t = r, e >= 4 && (this.applyMode(!0, "sustained main-thread load"), e = 0, this.recoveryTimer && clearTimeout(this.recoveryTimer), this.recoveryTimer = setTimeout(() => {
					!this.evaluateStaticResources() && !this.checkMemoryPressure() && this.applyMode(!1, "system load stabilized");
				}, this.cooldownOffMs)));
			}), this.longTaskObserver.observe({ entryTypes: ["longtask"] });
		} catch {}
	}
	stop() {
		this.started = !1, this.startupTimer && clearTimeout(this.startupTimer), this.recoveryTimer && clearTimeout(this.recoveryTimer), this.memoryTimer && clearInterval(this.memoryTimer), this.startupTimer = null, this.recoveryTimer = null, this.memoryTimer = null, this.longTaskObserver?.disconnect(), this.longTaskObserver = null, this.battery && this.batteryHandler && (this.battery.removeEventListener("levelchange", this.batteryHandler), this.battery.removeEventListener("chargingchange", this.batteryHandler)), this.battery = null, this.batteryHandler = null;
	}
};
Object.freeze({
	ha: {
		l: .6,
		c: .15,
		h: 240
	},
	jellyfin: {
		l: .55,
		c: .2,
		h: 300
	},
	infra: {
		l: .6,
		c: .11,
		h: 190
	},
	app: {
		l: .58,
		c: .17,
		h: 265
	},
	nexscore: {
		l: .62,
		c: .17,
		h: 150
	},
	switchcraft: {
		l: .6,
		c: .18,
		h: 30
	}
}), Object.freeze({ type: "SKIP_WAITING" });
// ../../repo-template/frontend-template/pwa-core/dist/subapp-catalog.js
var Y = (e, t, n = "default", r = !1, i = !1, a = !0) => ({
	channelId: `vapp_${e}`,
	groupId: t,
	importance: n,
	supportsLiveUpdates: r,
	supportsBubbles: i,
	supportsBadge: a
}), X = (e, t, n) => ({
	id: e,
	label: t,
	deepLinkUri: n
}), pv = [
	{
		id: "settings",
		virtualPackage: "de.faserf.virtual.settings",
		title: "Settings",
		shortTitle: "Settings",
		subtitle: "Unified Pixel & Google TV preferences",
		category: "CORE",
		iconKey: "settings",
		accentColorHex: "#334155",
		backgroundColorHex: "#0A0F1A",
		pwaSubdomainSlug: "settings",
		webRoute: "settings",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("settings", "group_vapp_core", "low"),
		shortcuts: [X("settings_display", "Display & Theme", "faserf-app://settings?section=appearance"), X("settings_servers", "Servers & Sync", "faserf-app://settings?section=servers")],
		shareTargetMimeTypes: []
	},
	{
		id: "tv_remote",
		virtualPackage: "de.faserf.virtual.tvremote",
		title: "Remote",
		shortTitle: "Remote",
		subtitle: "D-Pad, apps, files & debloat",
		category: "CORE",
		iconKey: "tv_remote",
		accentColorHex: "#0891B2",
		backgroundColorHex: "#06151C",
		pwaSubdomainSlug: "remote",
		webRoute: "smarthome",
		webTab: "remote",
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !1,
		supportsOffline: !0,
		notificationChannel: Y("tv_remote", "group_vapp_core", "low", !1, !1, !1),
		shortcuts: [X("remote_dpad", "D-Pad", "faserf-app://tv_remote"), X("remote_apps", "TV Apps", "faserf-app://tv_remote?tab=apps")],
		shareTargetMimeTypes: []
	},
	{
		id: "media",
		virtualPackage: "de.faserf.virtual.media",
		title: "Media",
		shortTitle: "Media",
		subtitle: "Movies, series, YouTube, Live TV & downloads",
		category: "CORE",
		iconKey: "media",
		accentColorHex: "#4F46E5",
		backgroundColorHex: "#0C0A1F",
		pwaSubdomainSlug: "media",
		webRoute: "media",
		webTab: "discover",
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("media", "group_vapp_core", "default", !0, !1, !0),
		shortcuts: [
			X("media_cinema", "Cinema", "faserf-app://media?tab=cinema"),
			X("media_video", "Videos", "faserf-app://media?tab=video"),
			X("media_live", "Live TV", "faserf-app://media?tab=live_offline")
		],
		shareTargetMimeTypes: ["text/plain", "video/*"]
	},
	{
		id: "music",
		virtualPackage: "de.faserf.virtual.music",
		title: "Music",
		shortTitle: "Music",
		subtitle: "Music libraries, radio, queue & synced lyrics",
		category: "CORE",
		iconKey: "music",
		accentColorHex: "#059669",
		backgroundColorHex: "#051912",
		pwaSubdomainSlug: "music",
		webRoute: "media",
		webTab: "library",
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("music", "group_vapp_core", "low", !0, !1, !0),
		shortcuts: [X("music_radio", "Live Radio", "faserf-app://music?tab=radio"), X("music_library", "Library", "faserf-app://music?tab=library")],
		shareTargetMimeTypes: ["text/plain", "audio/*"]
	},
	{
		id: "shorts",
		virtualPackage: "de.faserf.virtual.shorts",
		title: "Shorts",
		shortTitle: "Shorts",
		subtitle: "YouTube Shorts, Reels & TikTok with focus limits",
		category: "CORE",
		iconKey: "shorts",
		accentColorHex: "#E11D48",
		backgroundColorHex: "#1A050B",
		pwaSubdomainSlug: "shorts",
		webRoute: "media",
		webTab: "video",
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !1,
		supportsOffline: !1,
		notificationChannel: Y("shorts", "group_vapp_core", "default"),
		shortcuts: [X("shorts_feed", "Open Feed", "faserf-app://shorts")],
		shareTargetMimeTypes: ["text/plain"]
	},
	{
		id: "hermes",
		virtualPackage: "de.faserf.virtual.hermes",
		title: "Hermes",
		shortTitle: "Hermes",
		subtitle: "AI agent hub & connected domain apps",
		category: "CORE",
		iconKey: "hermes",
		accentColorHex: "#2563EB",
		backgroundColorHex: "#081226",
		pwaSubdomainSlug: "hermes",
		webRoute: "hermes",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("hermes", "group_vapp_core", "high", !1, !0, !0),
		shortcuts: [X("hermes_chat", "New Chat", "faserf-app://chats"), X("hermes_monitor", "Monitor", "faserf-app://monitor")],
		shareTargetMimeTypes: [
			"text/plain",
			"image/*",
			"*/*"
		]
	},
	{
		id: "agents",
		virtualPackage: "de.faserf.virtual.hermes.agy",
		title: "Agents",
		shortTitle: "Agents",
		subtitle: "Antigravity fleet, chat, quota & Android node",
		category: "CORE",
		iconKey: "agents",
		accentColorHex: "#7C3AED",
		backgroundColorHex: "#100B1F",
		pwaSubdomainSlug: "agents",
		webRoute: "antigravity",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("agents", "group_vapp_core", "default"),
		shortcuts: [X("agents_fleet", "Fleet Status", "faserf-app://agents")],
		shareTargetMimeTypes: []
	},
	{
		id: "integrations",
		virtualPackage: "de.faserf.virtual.integrations",
		title: "Plugins",
		shortTitle: "Plugins",
		subtitle: "Connected servers, plugins & extensions",
		category: "CORE",
		iconKey: "integrations",
		accentColorHex: "#0D9488",
		backgroundColorHex: "#051917",
		pwaSubdomainSlug: "plugins",
		webRoute: "plugins",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("integrations", "group_vapp_core", "low"),
		shortcuts: [X("plugins_sync", "Sync Plugins", "faserf-app://integrations")],
		shareTargetMimeTypes: []
	},
	{
		id: "updates",
		virtualPackage: "de.faserf.virtual.updates",
		title: "Updates",
		shortTitle: "Updates",
		subtitle: "App updates, release notes & channel manager",
		category: "CORE",
		iconKey: "updates",
		accentColorHex: "#16A34A",
		backgroundColorHex: "#06190D",
		pwaSubdomainSlug: "updates",
		webRoute: "settings",
		webTab: "updates",
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("updates", "group_vapp_core", "default", !0, !1, !0),
		shortcuts: [X("updates_check", "Check Updates", "faserf-app://updates")],
		shareTargetMimeTypes: []
	},
	{
		id: "store",
		virtualPackage: "de.faserf.virtual.store",
		title: "Store",
		shortTitle: "Store",
		subtitle: "F-Droid, GitHub Releases, Play Market & WinGet apps",
		category: "CORE",
		iconKey: "store",
		accentColorHex: "#1D4ED8",
		backgroundColorHex: "#081024",
		pwaSubdomainSlug: "store",
		webRoute: "apps",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("store", "group_vapp_core", "default"),
		shortcuts: [X("store_apps", "Browse Apps", "faserf-app://store")],
		shareTargetMimeTypes: []
	},
	{
		id: "messaging_hub",
		virtualPackage: "de.faserf.virtual.messaginghub",
		title: "Messages",
		shortTitle: "Messages",
		subtitle: "Unified inbox across WhatsApp, Telegram & Signal",
		category: "CORE",
		iconKey: "messaging_hub",
		accentColorHex: "#0284C7",
		backgroundColorHex: "#051520",
		pwaSubdomainSlug: "messages",
		webRoute: "comms",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("messaging_hub", "group_vapp_core", "high", !1, !0, !0),
		shortcuts: [X("msg_inbox", "Inbox", "faserf-app://messaging-hub")],
		shareTargetMimeTypes: ["text/plain", "image/*"]
	},
	{
		id: "google_home",
		virtualPackage: "de.faserf.virtual.googlehome",
		title: "Google Home",
		shortTitle: "Home",
		subtitle: "Smart home rooms, devices & Gemini assistant",
		category: "CORE",
		iconKey: "google_home",
		accentColorHex: "#0EA5E9",
		backgroundColorHex: "#061621",
		pwaSubdomainSlug: "home",
		webRoute: "smarthome",
		webTab: null,
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("google_home", "group_vapp_core", "default"),
		shortcuts: [X("gh_rooms", "Rooms", "faserf-app://google-home")],
		shareTargetMimeTypes: []
	},
	{
		id: "virtual_android",
		virtualPackage: "de.faserf.virtual.android",
		title: "Cloud Phone",
		shortTitle: "Cloud Phone",
		subtitle: "Remote cloud Android screen, apps & notifications",
		category: "CORE",
		iconKey: "virtual_android",
		accentColorHex: "#3B82F6",
		backgroundColorHex: "#091326",
		pwaSubdomainSlug: "cloudphone",
		webRoute: "apps",
		webTab: "cloud",
		hasSystemAlias: !0,
		supportsPhone: !0,
		supportsTv: !1,
		supportsOffline: !1,
		notificationChannel: Y("virtual_android", "group_vapp_core", "default"),
		shortcuts: [X("va_screen", "Open Screen", "faserf-app://virtual-android")],
		shareTargetMimeTypes: []
	},
	{
		id: "chats",
		virtualPackage: "de.faserf.virtual.hermes.chats",
		title: "Chats",
		shortTitle: "Chats",
		subtitle: "Main & specialist threads synced with Telegram",
		category: "HERMES_ASSISTANT",
		iconKey: "chats",
		accentColorHex: "#2563EB",
		backgroundColorHex: "#081226",
		pwaSubdomainSlug: "chats",
		webRoute: "hermes",
		webTab: "chats",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("chats", "group_vapp_hermes", "high", !1, !0, !0),
		shortcuts: [X("chats_new", "New Thread", "faserf-app://chats")],
		shareTargetMimeTypes: ["text/plain"]
	},
	{
		id: "monitor",
		virtualPackage: "de.faserf.virtual.hermes.monitor",
		title: "Monitor",
		shortTitle: "Monitor",
		subtitle: "Live services, stacks, schedules & health",
		category: "HERMES_FLEET",
		iconKey: "monitor",
		accentColorHex: "#0891B2",
		backgroundColorHex: "#06151C",
		pwaSubdomainSlug: "monitor",
		webRoute: "hermes",
		webTab: "monitor",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("monitor", "group_vapp_hermes", "default", !0, !1, !0),
		shortcuts: [X("monitor_health", "Health", "faserf-app://monitor")],
		shareTargetMimeTypes: []
	},
	{
		id: "automations",
		virtualPackage: "de.faserf.virtual.hermes.automations",
		title: "Routines",
		shortTitle: "Routines",
		subtitle: "Scenes, routines & cross-device schedules",
		category: "HERMES_FLEET",
		iconKey: "automations",
		accentColorHex: "#D97706",
		backgroundColorHex: "#1C1205",
		pwaSubdomainSlug: "routines",
		webRoute: "routines",
		webTab: null,
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("automations", "group_vapp_hermes", "default"),
		shortcuts: [X("routines_studio", "Routine Studio", "faserf-app://routines")],
		shareTargetMimeTypes: []
	},
	{
		id: "news",
		virtualPackage: "de.faserf.virtual.hermes.news",
		title: "News",
		shortTitle: "News",
		subtitle: "Personalized feed, Reader & daily briefing",
		category: "HERMES_KNOWLEDGE",
		iconKey: "news",
		accentColorHex: "#6366F1",
		backgroundColorHex: "#0E0F24",
		pwaSubdomainSlug: "news",
		webRoute: "hermes",
		webTab: "news",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("news", "group_vapp_hermes", "low"),
		shortcuts: [X("news_brief", "Daily Briefing", "faserf-app://news")],
		shareTargetMimeTypes: []
	},
	{
		id: "coding_fleet",
		virtualPackage: "de.faserf.virtual.hermes.coding",
		title: "Coding",
		shortTitle: "Coding",
		subtitle: "Remote coding sessions, PRs & checks",
		category: "HERMES_FLEET",
		iconKey: "coding_fleet",
		accentColorHex: "#9333EA",
		backgroundColorHex: "#150924",
		pwaSubdomainSlug: "coding",
		webRoute: "hermes",
		webTab: "coding",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("coding_fleet", "group_vapp_hermes", "default", !0, !1, !0),
		shortcuts: [X("coding_sessions", "Sessions", "faserf-app://coding_fleet")],
		shareTargetMimeTypes: []
	},
	{
		id: "team_agora",
		virtualPackage: "de.faserf.virtual.hermes.agora",
		title: "Agora",
		shortTitle: "Agora",
		subtitle: "Specialists, Council threads & Kanban tasks",
		category: "HERMES_ASSISTANT",
		iconKey: "team_agora",
		accentColorHex: "#4338CA",
		backgroundColorHex: "#0C0A24",
		pwaSubdomainSlug: "agora",
		webRoute: "hermes",
		webTab: "agora",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("team_agora", "group_vapp_hermes", "default"),
		shortcuts: [X("agora_board", "Council Board", "faserf-app://team_agora")],
		shareTargetMimeTypes: []
	},
	{
		id: "knowledge_memory",
		virtualPackage: "de.faserf.virtual.hermes.memory",
		title: "Memory",
		shortTitle: "Memory",
		subtitle: "Hybrid RAG search, notes & action receipts",
		category: "HERMES_KNOWLEDGE",
		iconKey: "knowledge_memory",
		accentColorHex: "#0F766E",
		backgroundColorHex: "#051917",
		pwaSubdomainSlug: "memory",
		webRoute: "hermes",
		webTab: "memory",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("knowledge_memory", "group_vapp_hermes", "low"),
		shortcuts: [X("memory_search", "Search Memory", "faserf-app://knowledge_memory")],
		shareTargetMimeTypes: []
	},
	{
		id: "finance",
		virtualPackage: "de.faserf.virtual.hermes.finance",
		title: "Finance",
		shortTitle: "Finance",
		subtitle: "Portfolio X-Ray, cashflow & savings analytics",
		category: "HERMES_LIFESTYLE",
		iconKey: "finance",
		accentColorHex: "#15803D",
		backgroundColorHex: "#061A0D",
		pwaSubdomainSlug: "finance",
		webRoute: "hermes",
		webTab: "finance",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("finance", "group_vapp_hermes", "default"),
		shortcuts: [X("finance_overview", "Overview", "faserf-app://finance")],
		shareTargetMimeTypes: []
	},
	{
		id: "gameseerr",
		virtualPackage: "de.faserf.virtual.hermes.gameseerr",
		title: "GameSeerr",
		shortTitle: "GameSeerr",
		subtitle: "Discover PC/Switch games & 1-tap requests",
		category: "HERMES_LIFESTYLE",
		iconKey: "gameseerr",
		accentColorHex: "#DB2777",
		backgroundColorHex: "#1D0712",
		pwaSubdomainSlug: "gameseerr",
		webRoute: "hermes",
		webTab: "gameseerr",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("gameseerr", "group_vapp_hermes", "default"),
		shortcuts: [X("gameseerr_discover", "Discover", "faserf-app://gameseerr")],
		shareTargetMimeTypes: []
	},
	{
		id: "shop_studio",
		virtualPackage: "de.faserf.virtual.hermes.shop",
		title: "Shop Studio",
		shortTitle: "Shop",
		subtitle: "Digital product drafts & publish queue",
		category: "HERMES_LIFESTYLE",
		iconKey: "shop_studio",
		accentColorHex: "#EA580C",
		backgroundColorHex: "#1D0D05",
		pwaSubdomainSlug: "shop",
		webRoute: "hermes",
		webTab: "shop",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !1,
		notificationChannel: Y("shop_studio", "group_vapp_hermes", "default"),
		shortcuts: [X("shop_queue", "Publish Queue", "faserf-app://shop_studio")],
		shareTargetMimeTypes: []
	},
	{
		id: "omnidesk",
		virtualPackage: "de.faserf.virtual.hermes.omnidesk",
		title: "OmniDesk",
		shortTitle: "OmniDesk",
		subtitle: "8000 Hz keyboard, Desk Glow & Ambilight",
		category: "HERMES_FLEET",
		iconKey: "omnidesk",
		accentColorHex: "#06B6D4",
		backgroundColorHex: "#05191F",
		pwaSubdomainSlug: "omnidesk",
		webRoute: "hermes",
		webTab: "omnidesk",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("omnidesk", "group_vapp_hermes", "low", !1, !1, !1),
		shortcuts: [X("omnidesk_glow", "Desk Glow", "faserf-app://omnidesk")],
		shareTargetMimeTypes: []
	},
	{
		id: "pwa_host",
		virtualPackage: "de.faserf.virtual.hermes.pwa",
		title: "Web Apps",
		shortTitle: "Web Apps",
		subtitle: "Self-hosted web panels & pinned shortcuts",
		category: "HERMES_WEB",
		iconKey: "pwa_host",
		accentColorHex: "#475569",
		backgroundColorHex: "#0B1018",
		pwaSubdomainSlug: "webapps",
		webRoute: "apps",
		webTab: "pwa",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("pwa_host", "group_vapp_hermes", "low"),
		shortcuts: [X("pwa_manager", "Manage Web Apps", "faserf-app://pwa_host")],
		shareTargetMimeTypes: []
	}
], mv = [
	{
		id: "nexscore",
		virtualPackage: "de.faserf.virtual.nexscore",
		title: "NexScore",
		shortTitle: "NexScore",
		subtitle: "Live scoreboards, game rooms & digital decks",
		category: "PLUGIN",
		iconKey: "nexscore",
		accentColorHex: "#4F46E5",
		backgroundColorHex: "#0C0A24",
		pwaSubdomainSlug: "nexscore",
		webRoute: "nexscore",
		webTab: null,
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !0,
		supportsOffline: !0,
		notificationChannel: Y("nexscore", "group_vapp_hermes", "default"),
		shortcuts: [X("nexscore_open", "Scoreboard", "faserf-app://nexscore")],
		shareTargetMimeTypes: []
	},
	{
		id: "switchcraft",
		virtualPackage: "de.faserf.virtual.switchcraft",
		title: "SwitchCraft",
		shortTitle: "SwitchCraft",
		subtitle: "Silent installer packaging, WinGet & Intune tools",
		category: "PLUGIN",
		iconKey: "switchcraft",
		accentColorHex: "#0EA5E9",
		backgroundColorHex: "#061621",
		pwaSubdomainSlug: "switchcraft",
		webRoute: "switchcraft",
		webTab: null,
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !1,
		supportsOffline: !1,
		notificationChannel: Y("switchcraft", "group_vapp_hermes", "default"),
		shortcuts: [X("switchcraft_open", "Open SwitchCraft", "faserf-app://switchcraft")],
		shareTargetMimeTypes: []
	},
	{
		id: "morphe",
		virtualPackage: "de.faserf.virtual.morphe",
		title: "Morphe",
		shortTitle: "Morphe",
		subtitle: "Managed APK patching, updates & fleet sync",
		category: "PLUGIN",
		iconKey: "morphe",
		accentColorHex: "#A855F7",
		backgroundColorHex: "#140A24",
		pwaSubdomainSlug: "morphe",
		webRoute: "plugins",
		webTab: "morphe",
		hasSystemAlias: !1,
		supportsPhone: !0,
		supportsTv: !1,
		supportsOffline: !1,
		notificationChannel: Y("morphe", "group_vapp_hermes", "default"),
		shortcuts: [X("morphe_open", "Patch Manager", "faserf-app://integrations")],
		shareTargetMimeTypes: []
	}
];
[...pv, ...mv];
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/resilience.js
var hv = class {
	constructor(e, t) {
		this.queue = new cv({ appId: `ha-${e}` }), this.perfEngine = new fv({ storageKey: `faserf_ha_perf:${e}` }), this.supervisor = new dv({ onStatusChange: (e) => t?.(this.buildState(e)) });
	}
	buildState(e) {
		return {
			status: e.status,
			queuedCount: this.queue.count(),
			secondsToRetry: e.secondsToRetry,
			isRetrying: e.isRetrying,
			lowPerf: this.perfEngine.isActive()
		};
	}
	getState() {
		return this.buildState(this.supervisor.getSnapshot());
	}
	start(e) {
		this.perfEngine.start(), e && (this.unsubscribe = this.supervisor.subscribe((t) => e(this.buildState(t)))), this.supervisor.start();
	}
	stop() {
		this.unsubscribe?.(), this.unsubscribe = void 0, this.supervisor.stop(), this.perfEngine.stop();
	}
}, gv = o`
  .ha-offline-banner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 8px 14px;
    margin-bottom: 12px;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 600;
    color: #fef3c7;
    background: rgba(245, 158, 11, 0.16);
    border: 1px solid rgba(245, 158, 11, 0.35);
  }

  .ha-offline-banner.offline {
    color: #ffe4e6;
    background: rgba(244, 63, 94, 0.16);
    border-color: rgba(244, 63, 94, 0.38);
  }

  .ha-offline-badge {
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 0.72rem;
    background: rgba(255, 255, 255, 0.12);
    font-family: var(--faserf-font-mono, monospace);
  }
`, _v = [
	{
		id: "auto",
		label: "Auto"
	},
	{
		id: "light",
		label: "Light"
	},
	{
		id: "dark",
		label: "Dark"
	},
	{
		id: "oled",
		label: "OLED Dark"
	}
], ey = "faserf-theme", ty = "faserf-oled";
function ny() {
	try {
		let e = globalThis.localStorage?.getItem(ey), t = globalThis.localStorage?.getItem(ty) === "1";
		if (e === "oled") return "oled";
		if (e === "dark" || e === "glass") return t ? "oled" : "dark";
		if (e === "auto") return "auto";
		if (e === "light" || e === "minimal") return "light";
	} catch {}
	return "auto";
}
function ry(e, t) {
	let n = e === "glass" || e === "oled" ? "dark" : e === "minimal" ? "light" : e, r = e === "oled";
	try {
		globalThis.localStorage?.setItem(ey, n), globalThis.localStorage?.setItem(ty, r ? "1" : "0");
	} catch {}
	return t && (t.setAttribute("data-faserf-theme", n), r ? t.setAttribute("data-faserf-oled", "") : t.removeAttribute("data-faserf-oled")), r ? "oled" : n;
}
var iy = o`
  :host {
    color-scheme: light dark;
    --ha-ui-spring: var(--faserf-ease-emphasized, cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-fast: var(--faserf-duration-fast, 160ms) var(--ha-ui-spring);
    --ha-ui-spring-slow: var(--faserf-duration-slow, 360ms) var(--ha-ui-spring);

    --ha-ui-glass-bg: var(--faserf-glass-bg, color-mix(in oklch, var(--ha-card-background, var(--card-background-color, Canvas)) 78%, transparent));
    --ha-ui-glass-elevated: var(--faserf-glass-elevated, color-mix(in oklch, var(--ha-card-background, var(--card-background-color, Canvas)) 90%, transparent));
    --ha-ui-glass-border: var(--faserf-glass-border, var(--ha-card-border-color, color-mix(in oklch, var(--primary-text-color, CanvasText) 12%, transparent)));
    --ha-ui-glass-highlight: inset 0 1px 0 var(--faserf-glass-highlight, color-mix(in oklch, var(--primary-text-color, CanvasText) 8%, transparent));
    --ha-ui-glass-blur: var(--faserf-glass-blur, blur(26px) saturate(170%));
    --ha-ui-shadow-soft: var(--faserf-shadow-2, 0 6px 20px oklch(0 0 0 / 0.14));
    --ha-ui-shadow-float: var(--faserf-shadow-3, 0 14px 36px oklch(0 0 0 / 0.24));
    --ha-ui-spatial-perspective: var(--faserf-spatial-perspective, 1200px);
    --ha-ui-spatial-rim-top: var(--faserf-spatial-rim-top, oklch(1 0 0 / 0.14));
    --ha-ui-shadow-spatial-card: var(--faserf-shadow-spatial-card, 0 2px 6px oklch(0 0 0 / 0.2), 0 14px 34px oklch(0 0 0 / 0.34), inset 0 1px 0 oklch(1 0 0 / 0.14));
    --ha-ui-shadow-spatial-hero: var(--faserf-shadow-spatial-hero, 0 4px 12px oklch(0 0 0 / 0.28), 0 24px 60px oklch(0 0 0 / 0.46), inset 0 1px 0 oklch(1 0 0 / 0.14));
    --ha-ui-focus-ring: 0 0 0 2px var(--faserf-focus-ring, Highlight);
    --ha-list-padding: 8px 0;
    --ha-list-gap: 4px;
    --ha-ui-hairline: var(--faserf-border, color-mix(in oklch, var(--primary-text-color, CanvasText) 10%, transparent));
    --ha-ui-hairline-strong: var(--faserf-border-strong, color-mix(in oklch, var(--primary-text-color, CanvasText) 22%, transparent));
    --ha-ui-sheet-bg: var(--faserf-glass-elevated, var(--ha-card-background, var(--card-background-color, Canvas)));
    --ha-ui-gain: var(--faserf-ok, oklch(0.72 0.16 150));
    --ha-ui-gain-bg: var(--faserf-ok-soft, oklch(0.72 0.16 150 / 0.16));
    --ha-ui-loss: var(--faserf-err, oklch(0.68 0.19 25));
    --ha-ui-loss-bg: var(--faserf-err-soft, oklch(0.68 0.19 25 / 0.16));
  }

  /* Allow HA --primary-color to override accent ONLY when data-faserf-eco is absent */
  :host(:not([data-faserf-eco])) {
    --faserf-accent: var(--primary-color, oklch(0.60 0.15 240));
  }

  .privacy-val,
  .faserf-privacy-val {
    transition: filter var(--faserf-duration-fast, 160ms) ease;
  }

  :host([data-faserf-privacy="hidden"]) .privacy-val,
  :host([data-faserf-privacy="hidden"]) .faserf-privacy-val {
    filter: blur(8px);
    user-select: none;
    pointer-events: none;
  }

  .faserf-num,
  .num {
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1, "lnum" 1;
  }

  :host([data-faserf-theme="light"]),
  :host([data-faserf-theme="minimal"]) {
    color-scheme: light;
    --primary-background-color: var(--faserf-bg, oklch(0.985 0 0));
    --ha-panel-background: var(--faserf-bg, oklch(0.985 0 0));
    --card-background-color: var(--faserf-surface, oklch(1 0 0));
    --ha-card-background: var(--faserf-surface, oklch(1 0 0));
    --primary-text-color: var(--faserf-text, oklch(0.141 0.005 286));
    --secondary-text-color: var(--faserf-text-muted, oklch(0.442 0.015 286));
    --divider-color: var(--faserf-border, oklch(0.141 0.005 286 / 0.08));
  }

  :host([data-faserf-theme="dark"]),
  :host([data-faserf-theme="glass"]) {
    color-scheme: dark;
    --primary-background-color: var(--faserf-bg, oklch(0.141 0.005 286));
    --ha-panel-background: var(--faserf-bg, oklch(0.141 0.005 286));
    --card-background-color: var(--faserf-surface, oklch(0.178 0.006 286));
    --ha-card-background: var(--faserf-surface, oklch(0.178 0.006 286));
    --primary-text-color: var(--faserf-text, oklch(0.985 0 0));
    --secondary-text-color: var(--faserf-text-muted, oklch(0.712 0.012 286));
    --divider-color: var(--faserf-border, oklch(1 0 0 / 0.08));
  }

  :host([data-faserf-theme="dark"][data-faserf-oled]),
  :host([data-faserf-theme="oled"]) {
    color-scheme: dark;
    --primary-background-color: var(--faserf-bg, oklch(0 0 0));
    --ha-panel-background: var(--faserf-bg, oklch(0 0 0));
    --card-background-color: var(--faserf-surface, oklch(0.115 0.008 265));
    --ha-card-background: var(--faserf-surface, oklch(0.115 0.008 265));
    --primary-text-color: var(--faserf-text, oklch(0.975 0.005 250));
    --secondary-text-color: var(--faserf-text-muted, oklch(0.73 0.020 255));
    --divider-color: var(--faserf-border, oklch(1 0 0 / 0.13));
  }

  .gpu-layer {
    transform: translate3d(0, 0, 0);
    backface-visibility: hidden;
    contain: layout style;
  }

  .ha-ui-spring {
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      transform var(--ha-ui-spring-slow),
      opacity var(--faserf-duration-base, 240ms) var(--ha-ui-spring),
      border-color var(--faserf-duration-fast, 160ms) ease,
      background-color var(--faserf-duration-fast, 160ms) ease,
      box-shadow var(--faserf-duration-fast, 160ms) ease;
  }

  :where(a, button, input, select, textarea, [tabindex]):focus-visible {
    outline: 2px solid var(--faserf-focus-ring, Highlight);
    outline-offset: 2px;
  }

  @keyframes ha-tab-enter {
    from { opacity: 0; transform: translate3d(0, 8px, 0); }
    to { opacity: 1; transform: translate3d(0, 0, 0); }
  }

  .ha-tab-enter {
    animation: ha-tab-enter var(--faserf-duration-base, 240ms) var(--ha-ui-spring) both;
  }

  @keyframes ha-modal-in {
    from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.985); }
    to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  }

  @keyframes ha-nl-spin {
    0% { transform: rotate(0deg); }
    50% { transform: rotate(270deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes ha-nl-pulse {
    0%, 100% { opacity: 0.35; transform: scale(0.95); }
    50% { opacity: 1; transform: scale(1.08); }
  }

  .ha-nl-spinner {
    display: inline-block;
    width: 24px;
    height: 24px;
    border-radius: var(--faserf-radius-full, 9999px);
    border: 2.5px solid var(--faserf-accent, currentColor);
    border-top-color: transparent;
    animation: ha-nl-spin 1.4s cubic-bezier(0.8, 0, 0.2, 1) infinite;
    will-change: transform;
  }

  .ha-nl-dots {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .ha-nl-dot {
    width: 7px;
    height: 7px;
    border-radius: var(--faserf-radius-full, 9999px);
    background: var(--faserf-accent, currentColor);
    animation: ha-nl-pulse 1.8s cubic-bezier(0.25, 0.8, 0.25, 1) infinite;
  }

  :host(.faserf-low-perf) *,
  :host(.low-perf) * {
    animation: none !important;
    transition: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .ha-ui-spring,
    .ha-tab-enter,
    .ha-skeleton,
    .ha-ui-skeleton,
    .ha-ui-skeleton::after,
    .ha-nl-spinner,
    .ha-nl-dot {
      animation: none !important;
      transition: none !important;
    }
  }
`;
o`
  .ha-bento-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }

  @media (min-width: 720px) {
    .ha-bento-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
  }

  .ha-bento-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px;
    border-radius: 16px;
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-hairline, var(--ha-ui-glass-border));
    box-shadow: var(--ha-ui-glass-highlight), 0 4px 16px rgba(0, 0, 0, 0.06);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    min-width: 0;
    transition: transform var(--ha-ui-spring-fast), border-color 160ms ease;
  }

  .ha-bento-card.clickable {
    cursor: pointer;
    text-align: left;
    font: inherit;
    color: inherit;
    width: 100%;
  }

  .ha-bento-card.clickable:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--ha-ui-glass-border));
    transform: translate3d(0, -1px, 0);
  }

  .ha-bento-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .ha-bento-label {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.045em;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ha-bento-val {
    font-size: clamp(1.12rem, 2.2vw, 1.38rem);
    font-weight: 800;
    letter-spacing: -0.025em;
    font-variant-numeric: tabular-nums;
    line-height: 1.15;
  }

  .ha-bento-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: auto;
    padding-top: 2px;
  }

  .ha-bento-sub {
    font-size: 0.75rem;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ha-sparkline {
    width: 64px;
    height: 22px;
    flex-shrink: 0;
    overflow: visible;
  }

  .ha-sts-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px;
    border-radius: 16px;
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-hairline, var(--ha-ui-glass-border));
    box-shadow: var(--ha-ui-glass-highlight);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
  }

  .ha-sts-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .ha-sts-val {
    font-size: 1.65rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .ha-sts-track {
    position: relative;
    height: 10px;
    border-radius: 999px;
    background: var(--surface-2);
    overflow: hidden;
  }

  .ha-sts-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ha-ui-gain, var(--pos));
    transition: width 360ms var(--ha-ui-spring);
  }

  .ha-sts-fill.warn {
    background: var(--warn);
  }

  .ha-sts-fill.neg {
    background: var(--ha-ui-loss, var(--neg));
  }

  .ha-sts-meta {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.78rem;
    color: var(--muted);
    flex-wrap: wrap;
  }

  .ha-group-header {
    position: sticky;
    top: 56px;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 7px 10px;
    margin: 8px 0 2px;
    border-radius: 10px;
    font-size: 0.76rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--muted);
    background: color-mix(in srgb, var(--surface) 88%, transparent);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--ha-ui-hairline, transparent);
  }

  .ha-fab {
    position: fixed;
    right: 18px;
    bottom: calc(84px + env(safe-area-inset-bottom, 0px));
    z-index: 36;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    height: 52px;
    min-width: 52px;
    padding: 0 18px;
    border: none;
    border-radius: 999px;
    background: var(--accent);
    color: var(--accent-fg, oklch(0.99 0 0));
    font: inherit;
    font-size: 0.88rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: var(--faserf-fab-shadow, 0 10px 28px color-mix(in oklch, var(--accent) 38%, transparent));
    touch-action: manipulation;
    transition: transform 140ms var(--ha-ui-spring), filter 140ms ease;
  }

  .ha-fab:hover {
    filter: brightness(1.06);
    transform: translate3d(0, -2px, 0);
  }

  .ha-fab:active {
    transform: scale(0.95);
  }

  @media (min-width: 960px) {
    .ha-fab {
      right: 28px;
      bottom: 28px;
    }
  }

  .ha-sync-bar {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid var(--ha-ui-hairline, var(--border));
    background: var(--surface-2);
    font-size: 0.75rem;
    color: var(--muted);
  }

  .ha-sync-bar button {
    border: none;
    background: transparent;
    color: var(--accent);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    padding: 0 2px;
  }

  .ha-seg-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: 11px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-hairline, var(--border));
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .ha-seg-group::-webkit-scrollbar {
    display: none;
  }

  .ha-seg-btn {
    border: none;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.76rem;
    font-weight: 600;
    padding: 5px 10px;
    border-radius: 8px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 150ms ease, color 150ms ease;
  }

  .ha-seg-btn:hover:not(:disabled) {
    color: var(--primary-text-color);
  }

  .ha-seg-btn.active {
    background: var(--surface);
    color: var(--primary-text-color);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.14);
  }

  .ha-seg-btn:disabled {
    opacity: 0.38;
    cursor: not-allowed;
  }

  ${o`
  .ha-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--muted);
    font: inherit;
    font-size: 0.74rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    max-width: 100%;
    transition: border-color 140ms ease, background 140ms ease;
  }

  .ha-status-pill:hover {
    border-color: var(--accent);
  }

  .ha-status-pill .ha-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--muted);
  }

  .ha-status-pill.ok {
    color: var(--pos);
    border-color: color-mix(in srgb, var(--pos) 30%, transparent);
    background: color-mix(in srgb, var(--pos) 10%, transparent);
  }
  .ha-status-pill.ok .ha-status-dot { background: var(--pos); }

  .ha-status-pill.warn {
    color: var(--warn);
    border-color: color-mix(in srgb, var(--warn) 35%, transparent);
    background: color-mix(in srgb, var(--warn) 10%, transparent);
  }
  .ha-status-pill.warn .ha-status-dot { background: var(--warn); }

  .ha-status-pill.err {
    color: var(--neg);
    border-color: color-mix(in srgb, var(--neg) 35%, transparent);
    background: color-mix(in srgb, var(--neg) 10%, transparent);
  }
  .ha-status-pill.err .ha-status-dot { background: var(--neg); }

  .ha-status-pill.info {
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 32%, transparent);
    background: color-mix(in srgb, var(--accent) 10%, transparent);
  }
  .ha-status-pill.info .ha-status-dot { background: var(--accent); }

  .ha-greeting-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
    padding: 2px 2px 0;
  }

  .ha-greeting-title {
    margin: 0;
    font-size: 1.32rem;
    font-weight: 800;
    letter-spacing: -0.025em;
    line-height: 1.2;
  }

  .ha-greeting-sub {
    margin: 3px 0 0;
    font-size: 0.84rem;
    color: var(--muted);
  }

  .ha-briefing-strip {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  @media (min-width: 640px) {
    .ha-briefing-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
  }

  .ha-briefing-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 11px 12px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-hairline, var(--border));
    font-size: 0.82rem;
    line-height: 1.38;
    text-align: left;
    color: inherit;
    font-family: inherit;
    width: 100%;
  }

  .ha-briefing-item.clickable {
    cursor: pointer;
    transition: border-color 140ms ease, transform 120ms ease;
  }

  .ha-briefing-item.clickable:hover {
    border-color: var(--accent);
    transform: translate3d(0, -1px, 0);
  }

  .ha-briefing-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-top: 5px;
    flex-shrink: 0;
    background: var(--accent);
  }
  .ha-briefing-dot.pos { background: var(--pos); }
  .ha-briefing-dot.warn { background: var(--warn); }
  .ha-briefing-dot.neg { background: var(--neg); }

  .ha-brand-badge {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    border: 1px solid rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }

  .ha-disclosure {
    margin-top: 10px;
    border-top: 1px solid var(--border);
    padding-top: 8px;
  }

  .ha-disclosure > summary {
    cursor: pointer;
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 4px;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--muted);
    user-select: none;
  }

  .ha-disclosure > summary::-webkit-details-marker {
    display: none;
  }

  .ha-disclosure > summary::after {
    content: "▾";
    font-size: 0.82rem;
    transition: transform 160ms ease;
  }

  .ha-disclosure[open] > summary::after {
    transform: rotate(180deg);
  }
`}
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/fintech-primitives.js
var ay = class {
	constructor(e) {
		this.busy = !1, this.hasLoaded = !1, this.lastUpdated = "", this._timer = null, this._inFlight = !1, this._opts = e;
	}
	start() {
		this.stop(), this.refresh(!!this.hasLoaded), this._opts.intervalMs > 0 && (this._timer = globalThis.window.setInterval(() => {
			this._opts.pauseWhenHidden !== !1 && globalThis.document?.hidden || this.refresh(!0);
		}, this._opts.intervalMs));
	}
	stop() {
		this._timer !== null && (globalThis.window.clearInterval(this._timer), this._timer = null);
	}
	async refresh(e = !0) {
		if (!this._inFlight) {
			this._inFlight = !0, this.busy = !0, e || this._opts.onStateChange?.();
			try {
				await this._opts.load(e), this.hasLoaded = !0, this.lastUpdated = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit",
					second: "2-digit"
				});
			} finally {
				this._inFlight = !1, this.busy = !1, this._opts.onStateChange?.();
			}
		}
	}
};
o`
  dialog.ha-sheet-dialog {
    position: fixed;
    inset: auto 0 0 0;
    margin: 0 auto;
    width: 100%;
    max-width: 600px;
    max-height: min(88dvh, 820px);
    display: flex;
    flex-direction: column;
    border-radius: 22px 22px 0 0;
    background: var(--ha-ui-sheet-bg, var(--surface));
    color: var(--primary-text-color, var(--faserf-text));
    border: 1px solid var(--ha-ui-glass-border);
    border-bottom: none;
    box-shadow: var(--faserf-sheet-shadow, var(--faserf-shadow-4));
    padding: 8px 18px calc(18px + env(safe-area-inset-bottom, 0px));
    overflow: hidden;
    opacity: 1;
    transform: translate3d(0, 0, 0);
    transition:
      opacity 220ms var(--ha-ui-spring),
      transform 260ms var(--ha-ui-spring),
      overlay 220ms allow-discrete,
      display 220ms allow-discrete;
  }

  dialog.ha-sheet-dialog::backdrop {
    background: var(--faserf-overlay, rgba(0, 0, 0, 0.56));
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    opacity: 1;
    transition:
      opacity 200ms ease,
      overlay 200ms allow-discrete,
      display 200ms allow-discrete;
  }

  @starting-style {
    dialog.ha-sheet-dialog[open] {
      opacity: 0;
      transform: translate3d(0, 28px, 0);
    }
    dialog.ha-sheet-dialog[open]::backdrop {
      opacity: 0;
    }
  }

  @media (min-width: 720px) {
    dialog.ha-sheet-dialog {
      inset: 0;
      margin: auto;
      width: min(620px, calc(100vw - 40px));
      max-height: min(86dvh, 780px);
      border-radius: 20px;
      border-bottom: 1px solid var(--ha-ui-glass-border);
      padding: 18px 22px 22px;
    }

    @starting-style {
      dialog.ha-sheet-dialog[open] {
        opacity: 0;
        transform: translate3d(0, 12px, 0) scale(0.97);
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog.ha-sheet-dialog,
    dialog.ha-sheet-dialog::backdrop {
      transition: none;
      transform: none;
    }
    dialog.ha-sheet-dialog::backdrop {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  .ha-sheet-handle {
    width: 40px;
    height: 4px;
    border-radius: 999px;
    background: var(--ha-ui-hairline-strong, var(--border));
    margin: 2px auto 12px;
    flex-shrink: 0;
  }

  @media (min-width: 720px) {
    .ha-sheet-handle {
      display: none;
    }
  }

  .ha-sheet-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
    flex-shrink: 0;
  }

  .ha-sheet-title {
    margin: 0;
    font-size: 1.08rem;
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .ha-sheet-subtitle {
    margin: 2px 0 0;
    font-size: 0.8rem;
    color: var(--muted);
  }

  .ha-sheet-body {
    flex: 1 1 auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    padding-inline-end: 2px;
  }

  .ha-sheet-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 14px;
    margin-top: 12px;
    border-top: 1px solid var(--ha-ui-hairline, var(--border));
    flex-shrink: 0;
  }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/command-palette.js
var oy = o`
  dialog.ha-cmd-dialog {
    position: fixed;
    inset: min(12dvh, 92px) 16px auto 16px;
    margin: 0 auto;
    padding: 0;
    width: min(580px, calc(100vw - 32px));
    max-height: min(72dvh, 520px);
    display: flex;
    flex-direction: column;
    border-radius: 18px;
    background: var(--ha-ui-sheet-bg, var(--surface));
    color: var(--primary-text-color, var(--faserf-text));
    border: 1px solid var(--ha-ui-glass-border);
    box-shadow: var(--ha-ui-shadow-float, var(--faserf-shadow-4));
    overflow: hidden;
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    transition:
      opacity 180ms var(--ha-ui-spring),
      transform 220ms var(--ha-ui-spring),
      overlay 180ms allow-discrete,
      display 180ms allow-discrete;
  }

  dialog.ha-cmd-dialog::backdrop {
    background: var(--faserf-overlay, rgba(0, 0, 0, 0.56));
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    opacity: 1;
    transition:
      opacity 180ms ease,
      overlay 180ms allow-discrete,
      display 180ms allow-discrete;
  }

  @starting-style {
    dialog.ha-cmd-dialog[open] {
      opacity: 0;
      transform: translate3d(0, 10px, 0) scale(0.97);
    }
    dialog.ha-cmd-dialog[open]::backdrop {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog.ha-cmd-dialog,
    dialog.ha-cmd-dialog::backdrop {
      transition: none;
      transform: none;
    }
    dialog.ha-cmd-dialog::backdrop {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  .ha-cmd-input-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--ha-ui-hairline, var(--border));
  }

  .ha-cmd-input {
    flex: 1;
    border: none;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.96rem;
    padding: 4px 0;
  }

  .ha-cmd-input:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, Highlight);
    outline-offset: 2px;
    border-radius: 6px;
  }

  .ha-cmd-kbd {
    font-size: 0.68rem;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-hairline, var(--border));
    color: var(--muted);
  }

  .ha-cmd-list {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ha-cmd-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    min-height: var(--faserf-tap-min, 44px);
    text-align: start;
    border: none;
    border-radius: 10px;
    padding: 10px 12px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    cursor: pointer;
  }

  .ha-cmd-item:hover,
  .ha-cmd-item.active,
  .ha-cmd-item[aria-selected="true"] {
    background: color-mix(in srgb, var(--accent) 14%, var(--surface-2));
  }

  .ha-cmd-item:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, Highlight);
    outline-offset: -2px;
  }

  .ha-cmd-item-title {
    font-size: 0.88rem;
    font-weight: 600;
  }

  .ha-cmd-item-sub {
    font-size: 0.76rem;
    color: var(--muted);
  }

  .ha-cmd-empty {
    padding: 22px 16px;
    text-align: center;
    font-size: 0.84rem;
    color: var(--muted);
  }
`;
function sy(e, t) {
	let n = t.trim().toLowerCase();
	return n ? e.filter((e) => `${e.title} ${e.subtitle ?? ""} ${e.group ?? ""} ${e.keywords ?? ""}`.toLowerCase().includes(n)).slice(0, 25) : e.slice(0, 20);
}
var cy = /* @__PURE__ */ new WeakMap();
function ly(e, t, n) {
	if (n <= 0) return;
	let r = (t % n + n) % n;
	cy.set(e, r);
	let i = e.querySelectorAll("[role=\"option\"]");
	i.forEach((e, t) => {
		let n = t === r;
		e.classList.toggle("active", n), e.setAttribute("aria-selected", String(n)), n && e.scrollIntoView?.({ block: "nearest" });
	});
	let a = e.querySelector("[role=\"combobox\"]"), o = i[r];
	a && o?.id && a.setAttribute("aria-activedescendant", o.id);
}
function uy(e) {
	if (!e.open) return x`${C}`;
	let t = sy(e.items, e.query), n = Math.min(Math.max(0, e.activeIndex ?? 0), Math.max(0, t.length - 1)), r = "ha-cmd-listbox", i = t[n];
	return x`
    <dialog
      class="ha-cmd-dialog"
      open
      aria-label="Quick search"
      @cancel=${(t) => {
		t.preventDefault(), e.onClose();
	}}
      @click=${(t) => {
		t.target === t.currentTarget && e.onClose();
	}}
    >
      <div class="ha-cmd-input-row">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls=${r}
          aria-autocomplete="list"
          aria-activedescendant=${(i ? `ha-cmd-opt-${i.id}` : "") || C}
          class="ha-cmd-input"
          placeholder=${e.placeholder ?? "Search tabs, accounts, assets, actions..."}
          .value=${e.query}
          autofocus
          @input=${(t) => {
		let n = t.target.closest("dialog");
		n && cy.set(n, 0), e.onActiveIndexChange?.(0), e.onQuery(t.target.value);
	}}
          @keydown=${(r) => {
		let i = r.currentTarget.closest("dialog"), a = i ? cy.get(i) ?? n : n;
		if (r.key === "Escape") r.preventDefault(), e.onClose();
		else if (r.key === "ArrowDown" && t.length > 0) {
			r.preventDefault();
			let n = (a + 1) % t.length;
			i && ly(i, n, t.length), e.onActiveIndexChange?.(n);
		} else if (r.key === "ArrowUp" && t.length > 0) {
			r.preventDefault();
			let n = (a - 1 + t.length) % t.length;
			i && ly(i, n, t.length), e.onActiveIndexChange?.(n);
		} else if (r.key === "Home" && t.length > 0) r.preventDefault(), i && ly(i, 0, t.length), e.onActiveIndexChange?.(0);
		else if (r.key === "End" && t.length > 0) {
			r.preventDefault();
			let n = t.length - 1;
			i && ly(i, n, t.length), e.onActiveIndexChange?.(n);
		} else if (r.key === "Enter" && t.length > 0) {
			r.preventDefault();
			let n = t[a] ?? t[0];
			e.onClose(), n.run();
		}
	}}
        />
        <span class="ha-cmd-kbd">ESC</span>
      </div>
      <div id=${r} class="ha-cmd-list" role="listbox" aria-label="Search results">
        ${t.length === 0 ? x`<div class="ha-cmd-empty" role="status">${e.emptyText ?? "No matching results."}</div>` : t.map((t, r) => x`
                <button
                  id=${`ha-cmd-opt-${t.id}`}
                  type="button"
                  class=${`ha-cmd-item ${r === n ? "active" : ""}`}
                  role="option"
                  aria-selected=${String(r === n)}
                  @click=${() => {
		e.onClose(), t.run();
	}}
                >
                  <div>
                    <div class="ha-cmd-item-title">${t.title}</div>
                    ${t.subtitle || t.group ? x`<div class="ha-cmd-item-sub">${t.group ? `${t.group} · ` : ""}${t.subtitle ?? ""}</div>` : C}
                  </div>
                  ${t.rightText ? x`<span class="ha-cmd-kbd">${t.rightText}</span>` : C}
                </button>
              `)}
      </div>
    </dialog>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-base-helpers.js
function dy() {
	return {
		entities: [],
		devices: {},
		query: "",
		platformFilter: "all",
		expandedEntityIds: {}
	};
}
function fy() {
	return {
		subTab: "overview",
		readmeSectionId: "overview"
	};
}
function py() {
	return {
		status: "online",
		queuedCount: 0,
		secondsToRetry: 15,
		isRetrying: !1,
		lowPerf: !1
	};
}
function my(e) {
	let t = e;
	return (t?.locale?.language ?? t?.language ?? "").toLowerCase().startsWith("de");
}
function hy(e, t, n, r, i, a) {
	let o = t?.path || (typeof window < "u" ? window.location.pathname : ""), s = typeof window < "u" ? window.location.search : "", c = typeof window < "u" ? window.location.hash : "", l = _o(e.panelConfig, s, o, c), u = !!l.entryId || /[?&](tab|view|config_entry|step)=/i.test(s) || /(config_entry=|tab=|settings|about)/i.test(c) || /\/(settings|config|about)\/?$/i.test(o);
	if (!a && !u) return {
		shouldApply: !1,
		tab: "",
		sysTab: "config",
		shouldLoadConfig: !1
	};
	let d = /[?&]tab=([a-z0-9_-]+)/i.exec(s)?.[1]?.toLowerCase(), f = n.map((e) => e.id.toLowerCase()), p = d && f.includes(d) ? d : l.tab, ee = l.aboutSubTab || l.readmeSectionId ? {
		...l.aboutSubTab ? { subTab: l.aboutSubTab } : {},
		...l.readmeSectionId ? { readmeSectionId: l.readmeSectionId } : {}
	} : void 0, m = !(a || !r || p !== "system" || l.sysTab !== "config" || i.loading || i.entries && (!l.entryId || i.selectedEntryId === l.entryId));
	return {
		shouldApply: !0,
		tab: p,
		sysTab: l.sysTab,
		preferredEntryId: l.entryId,
		aboutPatch: ee,
		shouldLoadConfig: m
	};
}
function gy(e, t, n, r, i) {
	return {
		tab: e,
		sysTab: t,
		entryId: e === "system" && t === "config" ? n ?? r : void 0,
		aboutSubTab: i.subTab,
		readmeSectionId: i.readmeSectionId
	};
}
function _y(e, t, n) {
	if (t.type === "form" || t.type === "menu") {
		let n = [...e.stepHistory ?? [], t.step_id || t.type], r = t.type === "form" ? r1(t) : e.initialValues;
		return {
			...e,
			saving: !1,
			flow: t,
			stepHistory: n,
			values: t.type === "form" ? { ...r } : e.values,
			initialValues: r,
			dirty: !1
		};
	}
	return {
		...e,
		saving: !1,
		flow: t,
		dirty: !1,
		savedMsg: n ? "Einstellungen gespeichert." : "Settings saved."
	};
}
function e2(e, t, n, r, i) {
	let a = e.panelConfig, o = a?.overviewMode !== "disabled", s = t.length === 0 && a?.customSubpage?.enabled !== !1, c = [], l = {
		id: "overview",
		label: i ? "Übersicht" : "Overview",
		badge: r || void 0,
		icon: S`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
	}, u = {
		id: "custom",
		label: a?.customSubpage?.label || "Details",
		icon: S`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.2 2.1 6.8L12 16l-6.6 4 2.1-6.8L2 9h7z"/></svg>`
	};
	o && c.push(l);
	for (let e of t) c.push({
		id: e.id,
		label: e.label,
		icon: e.icon,
		badge: e.badge
	});
	return s && c.push(u), {
		tabs: c,
		overviewEnabled: o,
		customEnabled: s,
		defaultTab: o ? "overview" : t[0]?.id ?? "custom",
		activeDomainTab: t.find((e) => e.id === n),
		activePrimary: n === "system" ? "" : n
	};
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-base-views.js
async function t2(e, t, n) {
	try {
		return {
			...n,
			...await rv(e, t)
		};
	} catch (e) {
		return {
			...n,
			loading: !1,
			error: e instanceof Error ? e.message : String(e)
		};
	}
}
async function n2(e, t, n, r) {
	try {
		return {
			...n,
			...await u1(e, t, r, {
				entries: n.entries,
				liveTranslations: n.liveTranslations
			})
		};
	} catch (e) {
		return {
			...n,
			loading: !1,
			error: e instanceof Error ? e.message : String(e)
		};
	}
}
async function r2(e, t, n, r) {
	let i = t.flow?.flow_id;
	if (!i) return t;
	try {
		return _y(t, await d1(e, i, r ?? t.values, r ? void 0 : t.flow?.data_schema), n);
	} catch (e) {
		return {
			...t,
			saving: !1,
			error: e instanceof Error ? e.message : String(e)
		};
	}
}
async function i2(e, t, n) {
	try {
		return {
			...t,
			issues: await gs(e, !1, n),
			issuesLoading: !1
		};
	} catch (e) {
		return {
			...t,
			issuesLoading: !1,
			issuesError: e instanceof Error ? e.message : String(e)
		};
	}
}
function a2(e) {
	let { meta: t, cfg: n, about: r, isGerman: i, sysTab: a } = e;
	return x`
    <div class="ha-subtabs">
      <button
        class="ha-subtab ${a === "config" ? "active" : ""}"
        @click=${() => e.onOpenSystem("config")}
      >
        ${i ? "Einstellungen" : "Settings"}
      </button>
      <button
        class="ha-subtab ${a === "about" ? "active" : ""}"
        @click=${() => e.onOpenSystem("about")}
      >
        ${i ? "Über & README" : "About & README"}
      </button>
    </div>
    ${a === "config" ? o0(t.domain, n, (t, r) => {
		let i = {
			...n.values,
			[t]: r
		};
		e.onCfgChange({
			...n,
			values: i,
			dirty: n1(n.initialValues, i)
		});
	}, () => e.onSaveConfig(), (t) => e.onLoadConfig(t), e.hostEl, {
		meta: t,
		hass: e.hass,
		locale: i ? "de" : "en",
		standalone: e.standalone,
		onToggleInfo: (t) => {
			e.onCfgChange({
				...n,
				openInfoKeys: {
					...n.openInfoKeys,
					[t]: !n.openInfoKeys?.[t]
				}
			});
		},
		onToggleSecret: (t) => {
			e.onCfgChange({
				...n,
				revealedSecrets: {
					...n.revealedSecrets,
					[t]: !n.revealedSecrets?.[t]
				}
			});
		},
		onSelectMenu: (t) => e.onSaveConfig({ next_step_id: t }),
		onBackStep: () => e.onBackConfigStep(),
		onOpenReadme: (t) => {
			e.onAboutPatch({
				subTab: "readme",
				readmeSectionId: t
			}), e.onOpenSystem("about");
		},
		onReloadEntry: (t) => e.onReloadEntry(t),
		onNavigateHa: (e) => fo(e),
		onCopyDeepLink: (t) => e.onCopyText(t)
	}) : _s(t, r, (t) => {
		e.onAboutPatch(t), t.subTab === "issues" && !r.issues && !r.issuesLoading && e.onLoadIssues();
	}, () => e.onLoadIssues(), {
		locale: i ? "de" : "en",
		standalone: e.standalone,
		onNavigateHa: (e) => fo(e),
		onCopyText: (t) => e.onCopyText(t),
		onOpenSettings: () => e.onOpenSystem("config")
	})}
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-base.js
var o2, s2 = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, c2 = class extends E {
	constructor() {
		super(...arguments), this.narrow = !1, this.standalone = !1, this._tab = "overview", this._sysTab = "config", this._toast = "", this._overview = dy(), this._about = fy(), this._cfg = { values: {} }, this._resilienceState = py(), this._onLocationChanged = () => {
			this._applyRouteFromLocation(!1);
		};
	}
	renderHomeSection() {
		return C;
	}
	renderCustomSection() {
		return C;
	}
	getDomainTabs() {
		return [];
	}
	get topBarActions() {
		return C;
	}
	get isGerman() {
		return my(this.hass);
	}
	getOverviewSlots() {}
	get panelIcon() {
		return S`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12h6M12 9v6"/></svg>`;
	}
	_applyRouteFromLocation(e = !1) {
		let t = hy(this.repoMeta, this.route, this.getDomainTabs(), !!this.hass, this._cfg, e);
		t.shouldApply && (this._tab = t.tab, this._sysTab = t.sysTab, this._preferredEntryId = t.preferredEntryId, t.aboutPatch && (this._about = {
			...this._about,
			...t.aboutPatch
		}), t.shouldLoadConfig && this._loadConfig(t.preferredEntryId));
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.repoMeta;
		mo(this), this._about = {
			...this._about,
			readmeSectionId: e.readmeSections[0]?.id ?? "overview"
		}, this._applyRouteFromLocation(!0), typeof window < "u" && (window.addEventListener("location-changed", this._onLocationChanged), window.addEventListener("popstate", this._onLocationChanged));
		let t = (e) => {
			this._resilienceState = e, this.classList.toggle("faserf-low-perf", e.lowPerf);
		};
		this._resilience = new hv(e.domain ?? "panel", t), this._resilience.start(t);
	}
	disconnectedCallback() {
		typeof window < "u" && (window.removeEventListener("location-changed", this._onLocationChanged), window.removeEventListener("popstate", this._onLocationChanged)), this._resilience?.stop(), this._resilience = void 0, this._toastTimer !== void 0 && (window.clearTimeout(this._toastTimer), this._toastTimer = void 0), super.disconnectedCallback();
	}
	willUpdate(e) {
		e.has("route") && e.get("route") !== void 0 && this._applyRouteFromLocation(!1), e.has("hass") && this.hass && (this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), this._overview.entities.length || this._overview.loading || this._overview.error || this._loadOverview());
	}
	showToast(e, t = 2600) {
		this._toast = e, this._toastTimer !== void 0 && window.clearTimeout(this._toastTimer), this._toastTimer = window.setTimeout(() => {
			this._toast = "", this._toastTimer = void 0;
		}, t);
	}
	async copyText(e) {
		try {
			await navigator.clipboard.writeText(e), this.showToast(this.isGerman ? "In Zwischenablage kopiert." : "Copied to clipboard.");
		} catch {
			this.showToast(this.isGerman ? "Kopieren fehlgeschlagen." : "Copy failed.");
		}
	}
	_goBackConfigStep() {
		(this._cfg.stepHistory?.length ?? 0) <= 1 || this._loadConfig(this._cfg.selectedEntryId ?? this._preferredEntryId);
	}
	async _loadOverview() {
		this.hass && (this._overview = {
			...this._overview,
			loading: !0,
			error: ""
		}, this._overview = await t2(this.hass, this.repoMeta.domain, this._overview));
	}
	_syncUrl() {
		ts(gy(this._tab, this._sysTab, this._cfg.selectedEntryId, this._preferredEntryId, this._about));
	}
	_openSystem(e = "config", t) {
		this._tab = "system", this._sysTab = e, t && (this._preferredEntryId = t), this._syncUrl(), e === "config" && this.hass && (!this._cfg.entries || t) && !this._cfg.loading && this._loadConfig(t ?? this._preferredEntryId), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
	}
	async _loadConfig(e) {
		this.hass && (this._cfg = {
			...this._cfg,
			loading: !0,
			error: "",
			savedMsg: ""
		}, this._cfg = await n2(this.hass, this.repoMeta.domain, this._cfg, e), this._tab === "system" && this._sysTab === "config" && this._syncUrl());
	}
	async _saveConfig(e) {
		this.hass && this._cfg.flow?.flow_id && (this._cfg = {
			...this._cfg,
			saving: !0,
			error: "",
			savedMsg: ""
		}, this._cfg = await r2(this.hass, this._cfg, this.isGerman, e));
	}
	async _reloadEntry(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				reloadingEntry: !0,
				error: ""
			};
			try {
				await p1(this.hass, e), this.showToast("Integration entry reloaded."), await this._loadConfig(e), await this._loadOverview();
			} catch (e) {
				this._cfg = {
					...this._cfg,
					error: e instanceof Error ? e.message : String(e)
				};
			} finally {
				this._cfg = {
					...this._cfg,
					reloadingEntry: !1
				};
			}
		}
	}
	async _loadIssues() {
		this._about = {
			...this._about,
			issuesLoading: !0,
			issuesError: ""
		}, this._about = await i2(this.repoMeta.githubRepo, this._about, this.hass);
	}
	getOverviewCallbacks() {
		return {
			onStateChange: (e) => {
				this._overview = {
					...this._overview,
					...e
				};
			},
			onReload: () => void this._loadOverview(),
			onNotify: (e) => this.showToast(e),
			onOpenSettings: () => this._openSystem("config")
		};
	}
	render() {
		let e = this.repoMeta, { tabs: t, overviewEnabled: n, customEnabled: r, defaultTab: i, activeDomainTab: a, activePrimary: o } = e2(e, this.getDomainTabs(), this._tab, this._overview.entities.length, this.isGerman), s = this.topBarActions;
		return x`
      ${ho({
			host: this,
			title: e.name || e.panelConfig?.title || e.domain,
			icon: this.panelIcon,
			standalone: this.standalone,
			actions: s === C ? void 0 : s,
			showBack: !this.standalone && this._tab !== i,
			onBack: () => {
				this._tab = i, this._syncUrl();
			}
		})}
      <div class="ha-content">
        ${this._tab === "overview" && n ? x`${this.renderHomeSection()}${iv(this.hass, e, this._overview, this.getOverviewCallbacks(), this.getOverviewSlots())}` : a ? x`${a.render()}` : this._tab === "custom" && r ? x`${this.renderCustomSection()}` : a2({
			hostEl: this,
			meta: e,
			hass: this.hass,
			isGerman: this.isGerman,
			standalone: this.standalone,
			sysTab: this._sysTab,
			cfg: this._cfg,
			about: this._about,
			onOpenSystem: (e) => this._openSystem(e),
			onCfgChange: (e) => {
				this._cfg = e;
			},
			onSaveConfig: (e) => void this._saveConfig(e),
			onLoadConfig: (e) => void this._loadConfig(e),
			onBackConfigStep: () => this._goBackConfigStep(),
			onReloadEntry: (e) => void this._reloadEntry(e),
			onAboutPatch: (e) => {
				this._about = {
					...this._about,
					...e
				}, this._syncUrl();
			},
			onLoadIssues: () => void this._loadIssues(),
			onCopyText: (e) => void this.copyText(e)
		})}
      </div>
      ${this._toast ? u0(this._toast, "info", void 0, void 0, () => {
			this._toast = "";
		}) : C}
      ${go(t, o, (e) => {
			this._tab = e, this._syncUrl();
		}, "Navigation", {
			active: this._tab === "system",
			label: this.isGerman ? "Einstellungen & Über" : "Settings & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
    `;
	}
};
o2 = c2, o2.baseStyles = [
	iy,
	uo,
	ls,
	s0,
	nv,
	cs,
	t1,
	gv
], s2([D({ attribute: !1 })], c2.prototype, "hass", void 0), s2([D({ attribute: !1 })], c2.prototype, "route", void 0), s2([D({ type: Boolean })], c2.prototype, "narrow", void 0), s2([D({ type: Boolean })], c2.prototype, "standalone", void 0), s2([O()], c2.prototype, "_tab", void 0), s2([O()], c2.prototype, "_sysTab", void 0), s2([O()], c2.prototype, "_preferredEntryId", void 0), s2([O()], c2.prototype, "_toast", void 0), s2([O()], c2.prototype, "_overview", void 0), s2([O()], c2.prototype, "_about", void 0), s2([O()], c2.prototype, "_cfg", void 0), s2([O()], c2.prototype, "_resilienceState", void 0), o`
  .ha-chart-card {
    padding: var(--faserf-space-md, 1rem);
    border-radius: var(--faserf-radius-lg, 18px);
    background: var(--faserf-surface);
    border: 1px solid var(--faserf-border);
    box-shadow: var(--faserf-shadow-1);
  }
  .ha-chart-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  .ha-chart-title {
    margin: 0;
    font-size: var(--faserf-text-base, 1rem);
    font-weight: 700;
    color: var(--faserf-text);
  }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/dashboard-card-base.js
var l2, u2 = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, d2 = class extends E {
	constructor() {
		super(...arguments), this._config = {}, this.eco = "ha";
	}
	setConfig(e) {
		this._config = e ?? {};
	}
	getCardSize() {
		return 3;
	}
	getGridOptions() {
		return {
			columns: 12,
			rows: 3,
			min_columns: 6,
			min_rows: 2
		};
	}
	updated(e) {
		if (super.updated(e), e.has("hass")) {
			let e = rr(this), t = nr(e.theme, this.hass, this);
			ir(e.theme, e.oled, {
				root: this,
				eco: this.eco,
				hass: this.hass
			}), this.setAttribute("data-faserf-resolved-theme", t);
		}
	}
	findStateBySuffix(e) {
		let t = this.hass?.states ?? {}, n = Object.keys(t).find((t) => t.startsWith("sensor.") && e.some((e) => t.endsWith(e)));
		return n ? t[n].state : null;
	}
};
l2 = d2, l2.styles = [iy, o`
      :host {
        display: block;
      }
      ha-card {
        display: block;
        padding: var(--faserf-space-md, 1rem);
        background: var(--ha-card-background, var(--faserf-surface));
        border: 1px solid var(--ha-card-border-color, var(--faserf-border));
        border-radius: var(--ha-card-border-radius, var(--faserf-radius-lg, 18px));
        color: var(--primary-text-color, var(--faserf-text));
      }
      .dc-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
      }
      .dc-title {
        margin: 0;
        font-size: var(--faserf-text-base, 1rem);
        font-weight: 700;
      }
      .dc-link {
        color: var(--faserf-accent-text, var(--primary-color));
        text-decoration: none;
        font-size: var(--faserf-text-xs, 0.78rem);
        font-weight: 600;
        min-height: var(--faserf-tap-min, 44px);
        display: inline-flex;
        align-items: center;
      }
      .dc-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
        gap: 8px;
      }
      .dc-tile {
        background: var(--faserf-surface-2, var(--secondary-background-color));
        border: 1px solid var(--faserf-border, var(--divider-color));
        border-radius: var(--faserf-radius-sm, 10px);
        padding: 10px;
        text-align: center;
      }
      .dc-val {
        font-size: var(--faserf-text-lg, 1.125rem);
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--faserf-text, var(--primary-text-color));
      }
      .dc-lbl {
        font-size: var(--faserf-text-xs, 0.75rem);
        color: var(--faserf-text-muted, var(--secondary-text-color));
      }
    `], u2([D({ attribute: !1 })], d2.prototype, "hass", void 0), u2([O()], d2.prototype, "_config", void 0), o`
  .ha-fe-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 12px 14px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--faserf-surface);
    border: 1px solid var(--faserf-border);
    margin-bottom: 12px;
  }
  .ha-fe-crumbs {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    font-size: var(--faserf-text-sm, 0.875rem);
  }
  .ha-fe-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(192px, 1fr));
    gap: 10px;
  }
  .ha-fe-tile {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 10px;
    padding: 14px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--faserf-surface);
    border: 1px solid var(--faserf-border);
    transition: border-color var(--faserf-duration-fast, 160ms) ease;
  }
  .ha-fe-tile:hover {
    border-color: var(--faserf-accent);
  }
  .ha-fe-btn {
    min-height: var(--faserf-tap-min, 44px);
    padding: 6px 12px;
    border-radius: var(--faserf-radius-sm, 10px);
    border: 1px solid var(--faserf-border);
    background: var(--faserf-surface-2);
    color: var(--faserf-text);
    font: inherit;
    font-size: var(--faserf-text-xs, 0.78rem);
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .ha-fe-btn.primary {
    background: var(--faserf-accent);
    color: var(--faserf-on-accent);
    border-color: transparent;
  }
`, o`
  .ha-ir-card {
    background: var(--faserf-surface);
    border: 1px solid var(--faserf-border);
    border-radius: var(--faserf-radius-lg, 18px);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .ha-ir-field label {
    display: block;
    font-size: var(--faserf-text-sm, 0.875rem);
    font-weight: 600;
    margin-bottom: 4px;
    color: var(--faserf-text);
  }
  .ha-ir-input,
  .ha-ir-textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border-radius: var(--faserf-radius-sm, 10px);
    border: 1px solid var(--faserf-border);
    background: var(--faserf-surface-2);
    color: var(--faserf-text);
    font: inherit;
    min-height: var(--faserf-tap-min, 44px);
  }
  .ha-ir-textarea {
    min-height: 96px;
    resize: vertical;
  }
  .ha-ir-pre {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
    background: var(--faserf-surface-2);
    border: 1px solid var(--faserf-border);
    border-radius: var(--faserf-radius-sm, 10px);
    padding: 12px;
    font-family: var(--faserf-font-mono);
    font-size: var(--faserf-text-xs, 0.78rem);
    max-height: 240px;
    overflow: auto;
  }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/quota-stats.js
var f2 = o`
  .ha-quota-buckets {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 10px;
  }
  .ha-quota-bucket {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .ha-quota-bucket-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 0.76rem;
    color: var(--muted);
  }
  .ha-quota-bucket-head strong {
    color: var(--primary-text-color);
    font-variant-numeric: tabular-nums;
  }
  .ha-quota-bar-track {
    height: 7px;
    border-radius: 999px;
    background: var(--surface-2, rgba(255, 255, 255, 0.08));
    overflow: hidden;
  }
  .ha-quota-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width 300ms var(--ha-ui-spring, ease);
  }
  .ha-quota-bar-fill.warn {
    background: var(--warn, #f59e0b);
  }
  .ha-quota-bar-fill.neg {
    background: var(--neg, #ef4444);
  }
  .ha-breakdown-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .ha-breakdown-row {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .ha-breakdown-head {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.78rem;
  }
  .ha-breakdown-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ha-breakdown-value {
    color: var(--muted);
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
  .ha-spark-bars {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    height: 54px;
    padding-top: 4px;
  }
  .ha-spark-col {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    height: 100%;
    min-width: 0;
  }
  .ha-spark-bar {
    width: 100%;
    min-height: 2px;
    border-radius: 4px 4px 0 0;
    background: color-mix(in srgb, var(--accent) 80%, transparent);
    transition: height 240ms ease;
  }
  .ha-spark-lbl {
    font-size: 0.62rem;
    color: var(--muted);
    margin-top: 2px;
    white-space: nowrap;
  }
`;
function p2(e) {
	let t = e.filter((e) => e.pct !== void 0 || e.exhausted || e.blocked);
	return t.length ? x`
    <div class="ha-quota-buckets">
      ${t.map((e) => {
		let t = e.pct !== null && e.pct !== void 0, n = e.blocked || e.exhausted ? 0 : t ? Math.max(0, Math.min(100, Number(e.pct))) : 0, r = e.blocked || e.exhausted || t && n < 15 ? "neg" : t && n < 40 ? "warn" : "", i = e.blocked || e.exhausted ? "0%" : t ? `${n.toFixed(0)}%` : "—";
		return x`
          <div class="ha-quota-bucket">
            <div class="ha-quota-bucket-head">
              <span>${e.label}</span>
              <span style="display:inline-flex;align-items:center;gap:8px">
                ${e.resetText ? x`<span>${e.resetText}</span>` : C}
                <strong>${i}</strong>
              </span>
            </div>
            <div class="ha-quota-bar-track" aria-label="${e.label} remaining ${i}">
              <div class="ha-quota-bar-fill ${r}" style="width:${t || e.exhausted || e.blocked ? n : 0}%"></div>
            </div>
          </div>
        `;
	})}
    </div>
  ` : x``;
}
function m2(e, t = "No data yet.") {
	if (!e.length) return x`<div style="font-size:0.8rem;color:var(--muted)">${t}</div>`;
	let n = Math.max(1, ...e.map((e) => e.value));
	return x`
    <div class="ha-breakdown-list">
      ${e.map((e) => {
		let t = Math.max(2, Math.round(e.value / n * 100));
		return x`
          <div class="ha-breakdown-row">
            <div class="ha-breakdown-head">
              <span class="ha-breakdown-label" title=${e.label}>${e.label}</span>
              <span class="ha-breakdown-value">${e.valueText ?? e.value.toLocaleString()}</span>
            </div>
            <div class="ha-quota-bar-track" style="height:6px">
              <div class="ha-quota-bar-fill" style="width:${t}%"></div>
            </div>
          </div>
        `;
	})}
    </div>
  `;
}
function h2(e) {
	if (!e.length) return x`<div style="font-size:0.8rem;color:var(--muted)">No recent activity recorded.</div>`;
	let t = Math.max(1, ...e.map((e) => e.value));
	return x`
    <div class="ha-spark-bars" role="img" aria-label="Daily activity chart">
      ${e.map((e) => {
		let n = Math.max(e.value > 0 ? 12 : 3, Math.round(e.value / t * 100));
		return x`
          <div class="ha-spark-col" title="${e.label}: ${e.value}">
            <div class="ha-spark-bar" style="height:${n}%"></div>
            <span class="ha-spark-lbl">${e.label}</span>
          </div>
        `;
	})}
    </div>
  `;
}
o`
  .ha-log-shell {
    background: var(--faserf-surface);
    border: 1px solid var(--faserf-border);
    border-radius: var(--faserf-radius-lg, 18px);
    overflow: hidden;
  }
  .ha-log-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    padding: 10px 12px;
    border-bottom: 1px solid var(--faserf-border);
    background: var(--faserf-surface-2);
  }
  .ha-log-list {
    max-height: 420px;
    overflow: auto;
    font-family: var(--faserf-font-mono);
    font-size: var(--faserf-text-xs, 0.78rem);
  }
  .ha-log-row {
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: 8px;
    padding: 6px 12px;
    border-bottom: 1px solid var(--faserf-border);
    align-items: baseline;
  }
  .ha-log-row:last-child {
    border-bottom: none;
  }
  .ha-log-lvl {
    font-weight: 700;
    text-transform: uppercase;
    font-size: 0.7rem;
  }
  .ha-log-lvl.error { color: var(--faserf-err); }
  .ha-log-lvl.warning { color: var(--faserf-warn); }
  .ha-log-lvl.info { color: var(--faserf-info); }
  .ha-log-lvl.debug { color: var(--faserf-text-muted); }
`, o`
  .ha-std-shell {
    display: flex;
    flex-direction: column;
    gap: var(--faserf-space-md, 1rem);
    container-type: inline-size;
  }
  .ha-std-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 4px;
    border-radius: var(--faserf-radius-md, 14px);
    background: var(--faserf-surface-2, var(--surface-2));
    border: 1px solid var(--faserf-border, var(--border));
  }
  .ha-std-tab {
    appearance: none;
    min-height: var(--faserf-tap-min, 44px);
    padding: 0 14px;
    border-radius: var(--faserf-radius-sm, 10px);
    border: 1px solid transparent;
    background: transparent;
    color: var(--faserf-text-muted, var(--muted));
    font: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
  }
  .ha-std-tab[aria-selected="true"] {
    background: var(--faserf-accent, var(--accent));
    color: var(--faserf-on-accent, #ffffff);
  }
  .ha-std-tab:focus-visible,
  .ha-std-refresh:focus-visible {
    outline: 2px solid var(--faserf-focus-ring, Highlight);
    outline-offset: 2px;
  }
  .ha-std-kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: var(--faserf-space-sm, 0.75rem);
  }
  .ha-std-card {
    padding: var(--faserf-density-pad, 1rem);
    border-radius: var(--faserf-radius-lg, 18px);
    background: var(--faserf-surface, var(--surface));
    border: 1px solid var(--faserf-border, var(--border));
    box-shadow: var(--faserf-shadow-1);
  }
  .ha-std-kpi-label {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--faserf-text-muted, var(--muted));
  }
  .ha-std-kpi-value {
    margin-block-start: 4px;
    font-size: clamp(1.25rem, 1rem + 0.8cqi, 1.65rem);
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }
  .ha-std-kpi-sub {
    margin-block-start: 2px;
    font-size: 0.78rem;
    color: var(--faserf-text-muted, var(--muted));
  }
  .ha-std-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .ha-std-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border-radius: var(--faserf-radius-sm, 10px);
    background: var(--faserf-surface-2, var(--surface-2));
    border: 1px solid var(--faserf-border, var(--border));
    font-variant-numeric: tabular-nums;
  }
  .ha-std-refresh {
    appearance: none;
    min-height: var(--faserf-tap-min, 44px);
    padding: 0 14px;
    border-radius: var(--faserf-radius-sm, 10px);
    border: 1px solid var(--faserf-border, var(--border));
    background: var(--faserf-surface-2, var(--surface-2));
    color: var(--faserf-text, var(--primary-text-color));
    font: inherit;
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
  }
  @container (max-width: 34rem) {
    .ha-std-row {
      flex-direction: column;
      align-items: flex-start;
    }
  }
`;
// \0@oxc-project+runtime@0.163.0/helpers/esm/decorate.js
function Z(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// panel/src/scrum-tab.ts
var g2 = class extends E {
	constructor(...e) {
		super(...e), this._tasks = [], this._repos = [], this._settings = {
			default_model: "hydrogen",
			default_thinking: "medium",
			omnifilter_enabled: !0,
			omnifilter_model: "auto/smart",
			auto_dispatch_enabled: !0
		}, this._dbBackend = "sqlite", this._omniAvailable = !1, this._offline = !1, this._busy = !1, this._err = "", this._title = "", this._repo = "", this._prio = "P2", this._model = "hydrogen", this._thinking = "medium", this._prompt = "", this._subInputs = {};
	}
	connectedCallback() {
		super.connectedCallback(), this._refresh();
	}
	async _refresh() {
		if (this.hass) {
			this._busy = !0, this._err = "";
			try {
				let e = await this.hass.callWS({ type: "agy_headless/scrum_state" });
				this._offline = !!e.offline, this._tasks = e.tasks || [], this._repos = e.repos || [], e.settings && (this._settings = e.settings), this._dbBackend = e.dbBackend?.backend || "sqlite", this._omniAvailable = !!e.omnirouteAvailable;
			} catch (e) {
				this._offline = !0, this._err = String(e);
			} finally {
				this._busy = !1;
			}
		}
	}
	async _action(e, t, n) {
		await this.hass.callWS({
			type: "agy_headless/scrum_action",
			method: e,
			path: t,
			payload: n
		}), await this._refresh();
	}
	async _prefilterPreview() {
		if (!this._prompt.trim()) return;
		let e = await this.hass.callWS({
			type: "agy_headless/scrum_action",
			method: "POST",
			path: "api/scrum/prefilter",
			payload: {
				prompt: this._prompt,
				mode: "new_chat",
				model: String(this._settings.omnifilter_model || "auto/smart"),
				repo_path: this._repo
			}
		});
		e.ok && e.optimized ? this._prompt = e.optimized : this._err = `OmniFilter error: ${e.error || "unavailable"}`;
	}
	async _createTask(e) {
		let t = this._prompt.trim();
		if (!t) return;
		let n = t;
		if (this._settings.omnifilter_enabled && this._omniAvailable) {
			let e = await this.hass.callWS({
				type: "agy_headless/scrum_action",
				method: "POST",
				path: "api/scrum/prefilter",
				payload: {
					prompt: t,
					mode: "new_chat",
					model: String(this._settings.omnifilter_model || "auto/smart"),
					repo_path: this._repo
				}
			});
			e.ok && e.optimized && (n = e.optimized);
		}
		await this._action("POST", "api/scrum/tasks", {
			title: this._title.trim() || t.slice(0, 60),
			repo_path: this._repo,
			priority: this._prio,
			model: this._model || "hydrogen",
			thinking_level: this._thinking || "medium",
			raw_prompt: t,
			prompt: n,
			status: e
		}), this._title = "", this._prompt = "";
	}
	async _addSubtask(e) {
		let t = (this._subInputs[e] || "").trim();
		t && (this._subInputs = {
			...this._subInputs,
			[e]: ""
		}, await this._action("POST", `api/scrum/tasks/${encodeURIComponent(e)}/subtasks`, { prompt: t }));
	}
	render() {
		return x`
      <div class="scrum-wrap">
        <div class="ha-glass-card scrum-bar">
          <div class="ha-row-wrap agy-fs-sm3">
            ${this._offline ? P("Add-on Scrum Offline", "warn") : P(`DB: ${this._dbBackend.toUpperCase()}`, "pos")}
            ${P(`OmniRoute: ${this._omniAvailable ? this._settings.omnifilter_enabled ? "ON" : "OFF" : "Offline"}`, this._omniAvailable && this._settings.omnifilter_enabled ? "pos" : "neutral")}
            ${P(`24/7: ${this._settings.auto_dispatch_enabled ? "ON" : "OFF"}`, this._settings.auto_dispatch_enabled ? "pos" : "neutral")}
          </div>
          <div class="ha-btn-row">
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { omnifilter_enabled: !this._settings.omnifilter_enabled })}>Toggle OmniFilter</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { auto_dispatch_enabled: !this._settings.auto_dispatch_enabled })}>Toggle 24/7</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._err ? x`<div class="ha-glass-card ha-text-neg">${this._err}</div>` : ""}

        <div class="ha-glass-card scrum-form">
          <div class="scrum-row">
            <input class="scrum-input" placeholder="Title (optional)" .value=${this._title} @input=${(e) => this._title = e.target.value} />
            <select class="scrum-select" .value=${this._repo} @change=${(e) => this._repo = e.target.value}>
              <option value="">(Active Workspace)</option>
              ${this._repos.map((e) => x`<option value=${e.path}>${e.name} (${e.branch}${e.dirty ? "*" : ""})</option>`)}
            </select>
            <select class="scrum-select" .value=${this._prio} @change=${(e) => this._prio = e.target.value}>
              <option value="P0">P0 Critical</option>
              <option value="P1">P1 High</option>
              <option value="P2">P2 Medium</option>
              <option value="P3">P3 Low</option>
            </select>
            <input class="scrum-input" placeholder="Model" .value=${this._model} @input=${(e) => this._model = e.target.value} />
            <select class="scrum-select" .value=${this._thinking} @change=${(e) => this._thinking = e.target.value}>
              <option value="low">Thinking: Low</option>
              <option value="medium">Thinking: Medium</option>
              <option value="high">Thinking: High</option>
              <option value="xhigh">Thinking: XHigh</option>
            </select>
          </div>
          <textarea class="scrum-textarea" rows="3" placeholder="Prompt or /command (e.g. /plan /grill-me)..." .value=${this._prompt} @input=${(e) => this._prompt = e.target.value}></textarea>
          <div class="scrum-actions">
            <button class="ha-ui-btn" @click=${() => void this._prefilterPreview()}>Preview OmniFilter</button>
            <button class="ha-ui-btn" @click=${() => void this._createTask("backlog")}>+ Backlog Idea</button>
            <button class="ha-ui-btn primary" @click=${() => void this._createTask("planned")}>+ Plan & Auto-Run</button>
          </div>
        </div>

        <div class="scrum-board">
          ${[
			{
				key: "backlog",
				label: "Backlog",
				statuses: ["backlog"]
			},
			{
				key: "planned",
				label: "Planned",
				statuses: ["planned"]
			},
			{
				key: "active",
				label: "Queued / Running",
				statuses: ["queued", "running"]
			},
			{
				key: "paused",
				label: "Paused (Quota)",
				statuses: ["paused_quota"]
			},
			{
				key: "done",
				label: "Done / Failed",
				statuses: ["done", "failed"]
			}
		].map((e) => {
			let t = this._tasks.filter((t) => e.statuses.includes(t.status));
			return x`
              <div class="scrum-col">
                <div class="agy-scrum-col-title">${e.label} (${t.length})</div>
                ${t.map((e) => x`
                  <div class="scrum-card">
                    <div class="ha-row-between">
                      <strong>${e.priority} · ${e.title}</strong>
                      <span>${e.status}</span>
                    </div>
                    <div class="scrum-meta">
                      <span>${(e.repo_path || "default").split("/").pop()}</span>
                      <span>${e.model}/${e.thinking_level}</span>
                    </div>
                    <div class="agy-scrum-prompt">${e.prompt}</div>
                    ${(e.subtasks || []).map((e) => x`<div class="scrum-meta">↳ ${e.prompt} (${e.status})</div>`)}
                    <div class="sub-row">
                      <input class="scrum-input" placeholder="Add subtask..." .value=${this._subInputs[e.task_id] || ""} @input=${(t) => this._subInputs = {
				...this._subInputs,
				[e.task_id]: t.target.value
			}} />
                      <button class="ha-ui-btn" @click=${() => void this._addSubtask(e.task_id)}>+Sub</button>
                    </div>
                    <div class="scrum-actions">
                      ${e.status === "running" ? "" : x`<button class="ha-ui-btn" @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(e.task_id)}/dispatch`)}>Run</button>`}
                      <button class="ha-ui-btn" @click=${() => void this._action("DELETE", `api/scrum/tasks/${encodeURIComponent(e.task_id)}`)}>Delete</button>
                    </div>
                  </div>
                `)}
              </div>
            `;
		})}
        </div>
      </div>
    `;
	}
}, Q = (g2.styles = [
	iy,
	ls,
	o`
      .scrum-wrap { display: grid; gap: 12px; }
      .scrum-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
      .scrum-form { display: grid; gap: 8px; }
      .scrum-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
      .scrum-input, .scrum-select, .scrum-textarea {
        width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(255,255,255,0.12));
        background: var(--surface-2, rgba(255,255,255,0.05)); color: inherit; font: inherit;
      }
      .scrum-board { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; }
      .scrum-col { background: var(--surface-2, rgba(255,255,255,0.03)); border-radius: 10px; padding: 10px; display: grid; gap: 8px; align-content: start; }
      .scrum-card { background: var(--card-background-color, rgba(0,0,0,0.2)); border: 1px solid var(--divider-color, rgba(255,255,255,0.1)); border-radius: 8px; padding: 8px; display: grid; gap: 6px; font-size: 0.85rem; }
      .scrum-meta { font-size: 0.75rem; opacity: 0.75; display: flex; flex-wrap: wrap; gap: 6px; }
      .scrum-actions { display: flex; flex-wrap: wrap; gap: 6px; }
      .sub-row { display: flex; gap: 4px; }
      .agy-scrum-col-title { font-weight: 600; font-size: 0.8rem; opacity: 0.8; }
      .agy-scrum-prompt { white-space: pre-wrap; max-height: 60px; overflow: hidden; }
    `
], g2);
Z([D({ attribute: !1 })], Q.prototype, "hass", void 0), Z([O()], Q.prototype, "_tasks", void 0), Z([O()], Q.prototype, "_repos", void 0), Z([O()], Q.prototype, "_settings", void 0), Z([O()], Q.prototype, "_dbBackend", void 0), Z([O()], Q.prototype, "_omniAvailable", void 0), Z([O()], Q.prototype, "_offline", void 0), Z([O()], Q.prototype, "_busy", void 0), Z([O()], Q.prototype, "_err", void 0), Z([O()], Q.prototype, "_title", void 0), Z([O()], Q.prototype, "_repo", void 0), Z([O()], Q.prototype, "_prio", void 0), Z([O()], Q.prototype, "_model", void 0), Z([O()], Q.prototype, "_thinking", void 0), Z([O()], Q.prototype, "_prompt", void 0), Z([O()], Q.prototype, "_subInputs", void 0), Q = Z([rn("agy-scrum-tab")], Q);
// \0virtual:ha-repo-meta
var _2 = {
	name: "Antigravity Headless",
	domain: "agy_headless",
	version: "1.6.3",
	githubRepo: "",
	documentation: "https://faserf.github.io/ha-agy-headless/",
	issueTracker: "https://github.com/FaserF/ha-agy-headless/issues",
	codeowners: ["@FaserF"],
	license: "MIT",
	credits: [
		"BarYamin/antigravity-mobile-addon",
		"oranmcclintock/quotanap",
		"IBM Plex Sans & IBM Plex Mono",
		"AGY Resets",
		"GeminiReset"
	],
	readmeSections: [
		{
			id: "overview",
			title: "Overview",
			html: "<p>  &lt;img src=&quot;https://opengraph.githubassets.com/1/FaserF/ha-agy-headless&quot; alt=&quot;Antigravity Headless Banner&quot; width=&quot;100%&quot;&gt;</p>\n<p><a href=\"https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml/badge.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![CI</a>](https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml)</p>\n<p><a href=\"https://img.shields.io/github/downloads/FaserF/ha-agy-headless/latest/agy_headless.zip?label=Downloads%20(Current%20release\" target=\"_blank\" rel=\"noopener noreferrer\">![Downloads (Current release)</a>&amp;style=flat-square)](https://github.com/FaserF/ha-agy-headless/releases)</p>\n<p><a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Release</a>](https://github.com/FaserF/ha-agy-headless/releases)</p>\n<p><a href=\"https://img.shields.io/github/license/FaserF/ha-agy-headless.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![License</a>](LICENSE)</p>\n<p><a href=\"https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![Home Assistant Marketplace (fka HACS)</a>](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-agy-headless&amp;category=integration)</p>\n<p><a href=\"https://my.home-assistant.io/badges/config_flow_start.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![Add to Home Assistant</a>](https://my.home-assistant.io/redirect/config_flow_start/?domain=agy_headless)</p>\n<p><a href=\"https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![Documentation</a>](https://faserf.github.io/ha-agy-headless/)</p>\n<p>Universal Home Assistant integration for Antigravity Headless add-on and remote instances</p>"
		},
		{
			id: "quick-links",
			title: "🧭 Quick Links",
			html: "<p>| | | | |</p>\n<p>| :--- | :--- | :--- | :--- |</p>\n<p>| <a href=\"https://faserf.github.io/ha-agy-headless/\" target=\"_blank\" rel=\"noopener noreferrer\">📖 Docs</a> | [✨ Features](#-features) | [📦 Installation](#-installation) | <a href=\"https://github.com/FaserF/ha-agy-headless/issues\" target=\"_blank\" rel=\"noopener noreferrer\">🐛 Issues</a> |</p>\n<p>| <a href=\"https://fabiseitz.de/ha\" target=\"_blank\" rel=\"noopener noreferrer\">🏠 All HA Projects</a> | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |</p>"
		},
		{
			id: "website-live-demo-documentation",
			title: "📖 Website, Live Demo & Documentation",
			html: "<p>&gt; Explore the website &amp; interactive documentation at <strong><a href=\"https://faserf.github.io/ha-agy-headless/\" target=\"_blank\" rel=\"noopener noreferrer\">https://faserf.github.io/ha-agy-headless/</a></strong> — featuring full-text search, dark/light mode, configuration guides, and FAQ.</p>\n<p><a href=\"https://faserf.github.io/ha-agy-headless/security/\" target=\"_blank\" rel=\"noopener noreferrer\">🛡️ Security</a> · <a href=\"https://faserf.github.io/ha-agy-headless/android17-avf/\" target=\"_blank\" rel=\"noopener noreferrer\">📄 Android17 Avf</a> · <a href=\"https://faserf.github.io/ha-agy-headless/mcp/\" target=\"_blank\" rel=\"noopener noreferrer\">📄 Mcp</a> · <a href=\"https://faserf.github.io/ha-agy-headless/quota-and-autoswitch/\" target=\"_blank\" rel=\"noopener noreferrer\">📄 Quota And Autoswitch</a></p>"
		},
		{
			id: "architecture-overview",
			title: "🏗️ Architecture Overview",
			html: "<p>Universal Home Assistant integration for Antigravity Headless add-on and remote instances (<code>v1.2.3-dev0</code>)</p>\n<ul>\n<li><strong>Type:</strong> <code>ha-integration</code></li>\n<li><strong>Repository:</strong> <code>https://github.com/FaserF/ha-agy-headless</code></li>\n<li><strong>HA Domain:</strong> <code>agy_headless</code> (<code>local_polling</code>)</li>\n</ul>"
		},
		{
			id: "prerequisites",
			title: "📋 Prerequisites",
			html: "<ul>\n<li>Home Assistant <code>2026.12.0+</code></li>\n<li>HACS / Home Assistant Marketplace (recommended) or manual copy</li>\n</ul>"
		},
		{
			id: "quickstart",
			title: "🚀 Quickstart",
			html: "<p>1. Install via <strong>Home Assistant Marketplace (fka HACS)</strong> or copy <code>custom_components/agy_headless</code> into your HA <code>/config/custom_components/</code>.</p>\n<p>2. Restart Home Assistant.</p>\n<p>3. Go to <strong>Settings → Devices &amp; Services → Add Integration</strong> and select <strong>Antigravity Headless</strong>.</p>"
		},
		{
			id: "configuration",
			title: "⚙️ Configuration",
			html: "<p>| Key | Scope | Type | Description |</p>\n<p>| :--- | :--- | :--- | :--- |</p>\n<p>| <code>name</code> | <code>config:user, config:zeroconf_confirm</code> | <code>string/auto</code> | Instance Name |</p>\n<p>| <code>instance_type</code> | <code>config:user</code> | <code>string/auto</code> | Instance Type (addon or remote) |</p>\n<p>| <code>addon_slug</code> | <code>config:user</code> | <code>string/auto</code> | Supervisor Add-on Slug |</p>\n<p>| <code>status_url</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Remote Status URL (optional for add-on) |</p>\n<p>| <code>api_token</code> | <code>config:user, config:reauth_confirm, options:settings</code> | <code>string/auto</code> | Bearer API Token (optional) |</p>\n<p>| <code>enable_quota_probe</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Quota &amp; ToS Monitoring |</p>\n<p>| <code>health_scan_interval</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Local Health Scan Interval (seconds, min 30) |</p>\n<p>| <code>quota_scan_interval</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Local Status &amp; Quota Scan Interval (seconds, min 30) |</p>\n<p>| <code>refresh_cooldown</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Manual Refresh Cooldown (seconds, min 15) |</p>\n<p>| <code>negative_cache_seconds</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Negative Error Backoff Cache (seconds) |</p>\n<p>| <code>jitter_seconds</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Random Polling Jitter (seconds) |</p>\n<p>| <code>fallback_provider</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Fallback Provider Name |</p>\n<p>| <code>allow_free_accounts</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Allow Free-Tier Accounts for Auto-Switch |</p>\n<p>| <code>free_tier_scan_interval</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Free-Tier Re-Check Interval (seconds, default 7d) |</p>\n<p>| <code>mcp_enabled</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Fleet MCP Server (/api/agy_headless/mcp) |</p>\n<p>| <code>mcp_api_token</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | MCP API Token (auto-generated if empty when enabled) |</p>\n<p>| <code>mcp_read_only</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | MCP Read-Only Mode |</p>\n<p>| <code>supervisor_enabled</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Central Fleet Supervisor |</p>\n<p>| <code>supervisor_interval_seconds</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Supervisor Interval (seconds, 30-1800) |</p>\n<p>| <code>auto_reply_enabled</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Idle Question Auto-Reply (via OmniRoute) |</p>\n<p>| <code>idle_auto_reply_minutes</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Idle Threshold Before Auto-Reply (minutes) |</p>\n<p>| <code>omniroute_model</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | OmniRoute Model for Auto-Reply |</p>\n<p>| <code>auto_compact_enabled</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Automatic Session Compaction |</p>\n<p>| <code>compact_threshold_pct</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Context Compaction Threshold (%) |</p>\n<p>| <code>auto_heal_errors</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Transient Error Self-Healing |</p>\n<p>| <code>max_auto_retries</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Max Auto-Retries Per Session/Hour |</p>\n<p>| <code>excluded_accounts</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Excluded Accounts (comma-separated emails) |</p>\n<p>| <code>preferred_domains</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Preferred Domain Tags (comma-separated) |</p>\n<p>| <code>on_demand_enabled</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | On-Demand Add-on Mode |</p>\n<p>| <code>idle_stop_enabled</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Idle Auto-Stop |</p>\n<p>| <code>idle_stop_minutes</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Idle Stop Minutes |</p>\n<p>| <code>startup_grace_minutes</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Startup Grace Minutes |</p>\n<p>| <code>start_timeout_seconds</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Start Ready Timeout (Seconds) |</p>\n<p>| <code>auto_wake_on_dispatch</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Auto-Wake Add-on on Dispatch/Chat |</p>\n<p>| <code>keep_awake</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Keep Add-on Awake |</p>\n<p>| <code>oauth_json</code> | <code>config:reauth_confirm</code> | <code>string/auto</code> | OAuth Token JSON (optional) |</p>\n<p>| <code>privacy_accepted</code> | <code>config:privacy</code> | <code>string/auto</code> | I understand and accept this data processing |</p>\n<p>| <code>sentinel_issues_opt_in</code> | <code>config:privacy</code> | <code>string/auto</code> | Optional: Share redacted error &amp; diagnostic reports via HA Sentinel |</p>\n<p>| <code>sentinel_analytics_opt_in</code> | <code>config:privacy</code> | <code>string/auto</code> | Optional: Share anonymous usage counters via HA Sentinel |</p>\n<p>| <code>cluster_enabled</code> | <code>config:zeroconf_confirm</code> | <code>string/auto</code> | Enable Cluster Participation |</p>"
		},
		{
			id: "services-endpoints",
			title: "🔌 Services & Endpoints",
			html: "<p><strong>Home Assistant Services:</strong> <code>agy_headless.add_scrum_subtask</code>, <code>agy_headless.agy_auth_rotate</code>, <code>agy_headless.analyze_camera</code>, <code>agy_headless.check_quota_reset</code>, <code>agy_headless.checkpoint_context</code>, <code>agy_headless.clean_auth_storage</code>, <code>agy_headless.cleanup_ha_chats</code>, <code>agy_headless.cleanup_sessions</code>, <code>agy_headless.compact_session</code>, <code>agy_headless.create_scrum_task</code>, <code>agy_headless.dispatch_thread</code>, <code>agy_headless.execute_ai_task</code>, <code>agy_headless.export_accounts</code>, <code>agy_headless.generate_home_briefing</code>, <code>agy_headless.generate_image</code>, <code>agy_headless.handoff_to_paseo</code>, <code>agy_headless.new_ha_chat</code>, <code>agy_headless.recovery_action</code>, <code>agy_headless.refresh_quota</code>, <code>agy_headless.restart_instance</code>, <code>agy_headless.resume_task</code>, <code>agy_headless.rotate_account</code>, <code>agy_headless.route_task</code>, <code>agy_headless.run_supervisor_tick</code>, <code>agy_headless.schedule_routine</code>, <code>agy_headless.set_account_alias</code>, <code>agy_headless.stop_node</code>, <code>agy_headless.suggest_automations</code>, <code>agy_headless.wake_node</code></p>"
		},
		{
			id: "automatic-faserf-ecosystem-connectors",
			title: "🔗 Automatic FaserF Ecosystem Connectors",
			html: "<p>| Connector | Protocol | Integration |</p>\n<p>| :--- | :--- | :--- |</p>\n<p>| <strong>Home Assistant Supervisor / Core</strong> | <code>native</code> | Standardized <code>faserf-ha-templates</code> / <code>faserf-addon-sdk</code> lifecycle &amp; repairs |</p>"
		},
		{
			id: "troubleshooting",
			title: "🛠️ Troubleshooting",
			html: "<ul>\n<li><code>cannot_connect</code>: Failed to connect to the Antigravity Headless instance.</li>\n<li><code>invalid_auth</code>: Invalid authentication token.</li>\n<li><code>invalid_oauth_json</code>: Invalid OAuth JSON. Make sure it is valid JSON containing 'id_token_email'.</li>\n<li><code>invalid_url</code>: Invalid URL format.</li>\n<li><code>no_results</code>: No matching results found. Please adjust your search.</li>\n<li><code>privacy_required</code>: Please confirm the data processing notice to continue.</li>\n<li><code>timeout</code>: Connection timed out. Please try again.</li>\n<li><code>unknown</code>: Unexpected error occurred.</li>\n</ul>"
		},
		{
			id: "installation",
			title: "📦 Installation",
			html: "<h4>Home Assistant Marketplace (fka HACS) (Recommended)</h4>\n<p>1. Open <strong>Home Assistant Marketplace</strong> (or <strong>HACS</strong>) in Home Assistant.</p>\n<p>2. Search for <strong>ha-agy-headless</strong> (or add <code>https://github.com/FaserF/ha-agy-headless</code> as a custom repository).</p>\n<p>3. Download the integration and restart Home Assistant.</p>\n<p>4. Add the integration via <strong>Settings → Devices &amp; Services → Add Integration</strong> (<code>agy_headless</code>).</p>\n<p>&gt; 💡 <strong>Browse all FaserF Home Assistant integrations &amp; add-ons:</strong> <a href=\"https://fabiseitz.de/ha\" target=\"_blank\" rel=\"noopener noreferrer\">https://fabiseitz.de/ha</a></p>"
		},
		{
			id: "support-this-project",
			title: "❤️ Support This Project",
			html: "<p>&gt; I maintain this project in my <strong>free time</strong> — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.</p>\n<p>&lt;div align=&quot;center&quot;&gt;</p>\n<p><a href=\"https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&amp;logo=github-sponsors&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Sponsors</a>](https://github.com/sponsors/FaserF)&amp;nbsp;&amp;nbsp;</p>\n<p><a href=\"https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&amp;logo=paypal&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![PayPal</a>](https://paypal.me/FaserF)</p>\n<p>&lt;/div&gt;</p>\n<p>More sponsorship options: <a href=\"https://github.com/sponsors/FaserF\" target=\"_blank\" rel=\"noopener noreferrer\">https://github.com/sponsors/FaserF</a></p>"
		},
		{
			id: "autonomous-agent-commands",
			title: "🤖 Autonomous Agent Commands",
			html: "<p>Interact with <code>faserf-hermes-agent[bot]</code> in issues and pull requests:</p>\n<ul>\n<li><code>@faserf-hermes-agent review</code> — Request an on-demand automated code review.</li>\n<li><code>@faserf-hermes-agent resolve</code> — Request autonomous investigation and bugfix PR generation.</li>\n<li><code>@faserf-hermes-agent help</code> — Display supported commands and capabilities.</li>\n</ul>"
		},
		{
			id: "contributing",
			title: "🤝 Contributing",
			html: "<p>Contributions, issues, and feature requests are welcome via the <a href=\"https://github.com/FaserF/ha-agy-headless/issues\" target=\"_blank\" rel=\"noopener noreferrer\">issues page</a>.</p>"
		},
		{
			id: "license",
			title: "📄 License",
			html: "<p>Distributed under the [MIT License](LICENSE).</p>"
		}
	],
	readmeConfigSectionId: "configuration",
	panelConfig: {
		showInSidebar: !1,
		startTab: "overview",
		overviewMode: "default",
		customSubpage: {
			enabled: !0,
			id: "custom",
			label: "Details"
		},
		title: "Antigravity Headless",
		icon: "mdi:puzzle"
	},
	fieldDocs: {
		steps: {
			user: {
				data: {
					name: "Instance Name",
					instance_type: "Instance Type (addon or remote)",
					addon_slug: "Supervisor Add-on Slug",
					status_url: "Remote Status URL (optional for add-on)",
					api_token: "Bearer API Token (optional)",
					enable_quota_probe: "Enable Quota & ToS Monitoring",
					health_scan_interval: "Local Health Scan Interval (seconds, min 30)",
					quota_scan_interval: "Local Status & Quota Scan Interval (seconds, min 30)",
					refresh_cooldown: "Manual Refresh Cooldown (seconds, min 15)",
					negative_cache_seconds: "Negative Error Backoff Cache (seconds)",
					jitter_seconds: "Random Polling Jitter (seconds)",
					fallback_provider: "Fallback Provider Name",
					allow_free_accounts: "Allow Free-Tier Accounts for Auto-Switch",
					free_tier_scan_interval: "Free-Tier Re-Check Interval (seconds, default 7d)",
					mcp_enabled: "Enable Fleet MCP Server (/api/agy_headless/mcp)",
					mcp_api_token: "MCP API Token (auto-generated if empty when enabled)",
					mcp_read_only: "MCP Read-Only Mode",
					supervisor_enabled: "Enable Central Fleet Supervisor",
					supervisor_interval_seconds: "Supervisor Interval (seconds, 30-1800)",
					auto_reply_enabled: "Enable Idle Question Auto-Reply (via OmniRoute)",
					hermes_managed_auto_reply: "Delegate Auto-Reply & Approvals to Hermes",
					idle_auto_reply_minutes: "Idle Threshold Before Auto-Reply (minutes)",
					omniroute_model: "OmniRoute Model for Auto-Reply",
					auto_compact_enabled: "Enable Automatic Session Compaction",
					compact_threshold_pct: "Context Compaction Threshold (%)",
					auto_heal_errors: "Enable Transient Error Self-Healing",
					max_auto_retries: "Max Auto-Retries Per Session/Hour",
					excluded_accounts: "Excluded Accounts (comma-separated emails)",
					preferred_domains: "Preferred Domain Tags (comma-separated)",
					on_demand_enabled: "On-Demand Add-on Mode",
					idle_stop_enabled: "Idle Auto-Stop",
					idle_stop_minutes: "Idle Stop Minutes",
					startup_grace_minutes: "Startup Grace Minutes",
					start_timeout_seconds: "Start Ready Timeout (Seconds)",
					auto_wake_on_dispatch: "Auto-Wake Add-on on Dispatch/Chat",
					keep_awake: "Keep Add-on Awake"
				},
				dataDescriptions: {
					name: "Friendly name shown for this instance in Home Assistant.",
					instance_type: "Choose 'addon' for the local Supervisor app or 'remote' for an external Docker/host instance.",
					addon_slug: "Home Assistant Supervisor slug for the Antigravity Headless add-on.",
					status_url: "HTTP endpoint returning /status JSON for remote instances (optional for local add-on).",
					api_token: "Optional Bearer token sent in the Authorization header when contacting the instance.",
					enable_quota_probe: "Periodically read quota, account pool, and ToS status from the instance.",
					health_scan_interval: "How often to poll local health status (in seconds; minimum 30).",
					quota_scan_interval: "How often to refresh cached status and quota metrics (in seconds; minimum 30).",
					refresh_cooldown: "Minimum delay between manual quota refreshes (in seconds; minimum 15).",
					negative_cache_seconds: "How long to cache error or HTTP 429 backoff responses before retrying (in seconds).",
					jitter_seconds: "Maximum random delay added to polling intervals to spread requests (in seconds).",
					fallback_provider: "Fallback provider name reported when primary quota is exhausted (e.g. omniroute or none).",
					allow_free_accounts: "Permit free-tier Google accounts to be selected during automatic account switching.",
					free_tier_scan_interval: "Interval between re-checks of free-tier accounts (in seconds; default 7 days).",
					mcp_enabled: "Expose the Fleet MCP server endpoint at /api/agy_headless/mcp.",
					mcp_api_token: "Bearer token protecting the Fleet MCP endpoint (auto-generated when left empty).",
					mcp_read_only: "Restrict Fleet MCP tools to read-only inspection without mutating actions.",
					supervisor_enabled: "Run the central fleet supervisor loop for health recovery and idle checks.",
					supervisor_interval_seconds: "How often the fleet supervisor evaluates active nodes (30-1800 seconds).",
					auto_reply_enabled: "Automatically answer idle pending questions via OmniRoute when enabled.",
					hermes_managed_auto_reply: "Skip HA OmniRoute auto-reply and delegate waiting questions/approvals to Hermes.",
					idle_auto_reply_minutes: "Minutes a session must wait idle before auto-reply triggers.",
					omniroute_model: "OmniRoute model identifier used for idle question auto-replies.",
					auto_compact_enabled: "Automatically compact long sessions once they cross the context threshold.",
					compact_threshold_pct: "Context window usage percentage that triggers automatic compaction (40-95%).",
					auto_heal_errors: "Automatically retry sessions that fail due to transient network or upstream errors.",
					max_auto_retries: "Maximum automatic retry attempts per session per hour (0-10).",
					excluded_accounts: "Comma-separated account emails skipped by automatic account switching.",
					preferred_domains: "Comma-separated domain tags preferred when routing tasks to this node.",
					on_demand_enabled: "Allow the Supervisor add-on to stop when idle and wake automatically on demand.",
					idle_stop_enabled: "Automatically stop the add-on after the configured idle period.",
					idle_stop_minutes: "Minutes of inactivity before the add-on is stopped automatically.",
					startup_grace_minutes: "Grace period after add-on startup during which idle auto-stop is suppressed.",
					start_timeout_seconds: "Seconds to wait for the add-on HTTP endpoint to become ready after starting.",
					auto_wake_on_dispatch: "Start the sleeping add-on automatically when dispatching tasks or chat messages.",
					keep_awake: "Temporarily prevent idle auto-stop while keeping the add-on running."
				},
				title: "Configure Antigravity Headless",
				description: "{start_banner}\n\nMonitor the Home Assistant Antigravity Headless App or any remote headless instance."
			},
			reauth_confirm: {
				data: {
					api_token: "Bearer API Token (optional)",
					oauth_json: "OAuth Token JSON (optional)"
				},
				dataDescriptions: {
					api_token: "Updated Bearer token for authenticating against the instance (optional).",
					oauth_json: "Paste valid antigravity-oauth-token JSON to re-authenticate the Google account (optional)."
				},
				title: "Re-authenticate Google Account",
				description: "{terminal_hint}\n\nAlternatively, paste a valid `antigravity-oauth-token` JSON or update your API token."
			},
			privacy: {
				data: {
					privacy_accepted: "I understand and accept this data processing",
					sentinel_issues_opt_in: "Optional: Share redacted error & diagnostic reports via HA Sentinel",
					sentinel_analytics_opt_in: "Optional: Share anonymous usage counters via HA Sentinel"
				},
				dataDescriptions: {
					privacy_accepted: "Confirm you understand how local and optional external data is processed.",
					sentinel_issues_opt_in: "Opt in to sharing redacted diagnostic reports via HA Sentinel (off by default).",
					sentinel_analytics_opt_in: "Opt in to sharing anonymous usage counters via HA Sentinel (off by default)."
				},
				title: "Data Processing & Privacy",
				description: "**{integration_name}** — Transparency Summary:\n\n- **Data processed:** {data_scope}\n- **External APIs / Data sources:** {external_apis}\n- **Destination:** {destination}\n- **Update frequency:** {frequency}\n- **Local storage:** {storage}\n\n{sentinel_status_hint}"
			},
			zeroconf_confirm: {
				data: {
					name: "Node Name",
					cluster_enabled: "Enable Cluster Participation"
				},
				dataDescriptions: {
					name: "Friendly display name for the discovered Antigravity node.",
					cluster_enabled: "Allow this discovered node to join cluster token sync and balancing."
				},
				title: "Discovered Antigravity Node: {name}",
				description: "Connect to **{name}** at `{url}`. Cluster sync is disabled by default for auto-discovered devices and can be enabled anytime in the Admin tab."
			},
			reconfigure: {
				data: {
					instance_type: "Instance Type (addon or remote)",
					addon_slug: "Supervisor Add-on Slug",
					status_url: "Remote Status URL (optional for add-on)",
					api_token: "Bearer API Token (optional)"
				},
				dataDescriptions: {
					instance_type: "Choose 'addon' for the local Supervisor app or 'remote' for an external Docker/host instance.",
					addon_slug: "Home Assistant Supervisor slug for the Antigravity Headless add-on.",
					status_url: "HTTP endpoint returning /status JSON for remote instances (optional for local add-on).",
					api_token: "Optional Bearer token sent in the Authorization header when contacting the instance."
				},
				title: "Reconfigure Antigravity Headless",
				description: "Update connection details for this instance without removing existing entities."
			},
			init: {
				data: {},
				dataDescriptions: {},
				title: "Antigravity Headless Options"
			},
			settings: {
				data: {
					status_url: "Remote Status URL",
					api_token: "Bearer API Token",
					enable_quota_probe: "Enable Quota & ToS Monitoring",
					health_scan_interval: "Local Health Scan Interval (seconds, min 30)",
					quota_scan_interval: "Local Status & Quota Scan Interval (seconds, min 30)",
					refresh_cooldown: "Manual Refresh Cooldown (seconds, min 15)",
					negative_cache_seconds: "Negative Error Backoff Cache (seconds)",
					jitter_seconds: "Random Polling Jitter (seconds)",
					fallback_provider: "Fallback Provider Name",
					allow_free_accounts: "Allow Free-Tier Accounts for Auto-Switch",
					free_tier_scan_interval: "Free-Tier Re-Check Interval (seconds, default 7d)",
					mcp_enabled: "Enable Fleet MCP Server (/api/agy_headless/mcp)",
					mcp_api_token: "MCP API Token (auto-generated if empty when enabled)",
					mcp_read_only: "MCP Read-Only Mode",
					supervisor_enabled: "Enable Central Fleet Supervisor",
					supervisor_interval_seconds: "Supervisor Interval (seconds, 30-1800)",
					auto_reply_enabled: "Enable Idle Question Auto-Reply (via OmniRoute)",
					hermes_managed_auto_reply: "Delegate Auto-Reply & Approvals to Hermes",
					idle_auto_reply_minutes: "Idle Threshold Before Auto-Reply (minutes)",
					omniroute_model: "OmniRoute Model for Auto-Reply",
					auto_compact_enabled: "Enable Automatic Session Compaction",
					compact_threshold_pct: "Context Compaction Threshold (%)",
					auto_heal_errors: "Enable Transient Error Self-Healing",
					max_auto_retries: "Max Auto-Retries Per Session/Hour",
					excluded_accounts: "Excluded Accounts (comma-separated emails)",
					preferred_domains: "Preferred Domain Tags (comma-separated)",
					on_demand_enabled: "On-Demand Add-on Mode",
					idle_stop_enabled: "Idle Auto-Stop",
					idle_stop_minutes: "Idle Stop Minutes",
					startup_grace_minutes: "Startup Grace Minutes",
					start_timeout_seconds: "Start Ready Timeout (Seconds)",
					auto_wake_on_dispatch: "Auto-Wake Add-on on Dispatch/Chat",
					keep_awake: "Keep Add-on Awake",
					quota_reset_watcher_enabled: "Enable Quota Reset Watcher",
					quota_reset_interval_hours: "Quota Reset Check Interval (hours)",
					quota_reset_include_free: "Include Free-Tier Accounts in Reset Watcher",
					quota_reset_provider: "Quota Reset Watcher Provider"
				},
				dataDescriptions: {
					status_url: "HTTP endpoint returning /status JSON for remote instances (optional for local add-on).",
					api_token: "Optional Bearer token sent in the Authorization header when contacting the instance.",
					enable_quota_probe: "Periodically read quota, account pool, and ToS status from the instance.",
					health_scan_interval: "How often to poll local health status (in seconds; minimum 30).",
					quota_scan_interval: "How often to refresh cached status and quota metrics (in seconds; minimum 30).",
					refresh_cooldown: "Minimum delay between manual quota refreshes (in seconds; minimum 15).",
					negative_cache_seconds: "How long to cache error or HTTP 429 backoff responses before retrying (in seconds).",
					jitter_seconds: "Maximum random delay added to polling intervals to spread requests (in seconds).",
					fallback_provider: "Fallback provider name reported when primary quota is exhausted (e.g. omniroute or none).",
					allow_free_accounts: "Permit free-tier Google accounts to be selected during automatic account switching.",
					free_tier_scan_interval: "Interval between re-checks of free-tier accounts (in seconds; default 7 days).",
					mcp_enabled: "Expose the Fleet MCP server endpoint at /api/agy_headless/mcp.",
					mcp_api_token: "Bearer token protecting the Fleet MCP endpoint (auto-generated when left empty).",
					mcp_read_only: "Restrict Fleet MCP tools to read-only inspection without mutating actions.",
					supervisor_enabled: "Run the central fleet supervisor loop for health recovery and idle checks.",
					supervisor_interval_seconds: "How often the fleet supervisor evaluates active nodes (30-1800 seconds).",
					auto_reply_enabled: "Automatically answer idle pending questions via OmniRoute when enabled.",
					hermes_managed_auto_reply: "Skip HA OmniRoute auto-reply and delegate waiting questions/approvals to Hermes.",
					idle_auto_reply_minutes: "Minutes a session must wait idle before auto-reply triggers.",
					omniroute_model: "OmniRoute model identifier used for idle question auto-replies.",
					auto_compact_enabled: "Automatically compact long sessions once they cross the context threshold.",
					compact_threshold_pct: "Context window usage percentage that triggers automatic compaction (40-95%).",
					auto_heal_errors: "Automatically retry sessions that fail due to transient network or upstream errors.",
					max_auto_retries: "Maximum automatic retry attempts per session per hour (0-10).",
					excluded_accounts: "Comma-separated account emails skipped by automatic account switching.",
					preferred_domains: "Comma-separated domain tags preferred when routing tasks to this node.",
					on_demand_enabled: "Allow the Supervisor add-on to stop when idle and wake automatically on demand.",
					idle_stop_enabled: "Automatically stop the add-on after the configured idle period.",
					idle_stop_minutes: "Minutes of inactivity before the add-on is stopped automatically.",
					startup_grace_minutes: "Grace period after add-on startup during which idle auto-stop is suppressed.",
					start_timeout_seconds: "Seconds to wait for the add-on HTTP endpoint to become ready after starting.",
					auto_wake_on_dispatch: "Start the sleeping add-on automatically when dispatching tasks or chat messages.",
					keep_awake: "Temporarily prevent idle auto-stop while keeping the add-on running.",
					quota_reset_watcher_enabled: "Monitor external quota reset announcements and refresh eligible accounts.",
					quota_reset_interval_hours: "Hours between quota reset watcher checks (1-48).",
					quota_reset_include_free: "Include free-tier accounts when evaluating quota reset checks.",
					quota_reset_provider: "Source provider used to check quota reset status (auto, agyresets, or geminireset)."
				},
				title: "Polling & Endpoint Settings"
			},
			integrations: {
				data: {
					auto_sync_integrations: "Auto-Sync Companion Configs on Startup",
					mcphub_enabled: "Enable ha-mcphub Sync",
					mcphub_url: "MCPHub API URL",
					REDACTED_SECRET_19787: "MCPHub API Key",
					paseo_enabled: "Enable Paseo Add-on Sync",
					paseo_url: "Paseo API URL",
					paseo_api_key: "Paseo API Key"
				},
				dataDescriptions: {
					auto_sync_integrations: "Automatically synchronize MCPHub and Paseo companion settings on startup.",
					mcphub_enabled: "Enable syncing MCP server configuration with ha-mcphub.",
					mcphub_url: "Base API URL of your MCPHub instance.",
					REDACTED_SECRET_19787: "API key used to authenticate against MCPHub.",
					paseo_enabled: "Enable syncing companion configuration with the Paseo add-on.",
					paseo_url: "Base API URL of your Paseo instance.",
					paseo_api_key: "API key used to authenticate against Paseo."
				},
				title: "MCPHub & Paseo Companion Sync",
				description: "Detected MCPHub: `{mcphub_detected}` | Detected Paseo: `{paseo_detected}`"
			},
			accounts: {
				data: {
					login_oauth_json: "Sign In via OAuth Token JSON (optional)",
					logout_account: "Log Out Google Account"
				},
				dataDescriptions: {
					login_oauth_json: "Paste an antigravity-oauth-token JSON payload to sign in a Google account.",
					logout_account: "Select an existing Google account to sign out from this node."
				},
				title: "Google Account Management",
				description: "**Active Account:** `{active_account}`\n\n{terminal_hint}\n\nTo add an account via JSON or log out an existing account, use the fields below:"
			},
			ai_chat: {
				data: {
					ha_chat_project_name: "HA Chat Project Name",
					ha_chat_max_keep: "Max Retained Chat Sessions",
					ha_chat_rotate_after_messages: "Rotate Session After Messages",
					ha_chat_auto_cleanup: "Auto-Clean Old Chat Sessions",
					chat_model: "Default Chat Model",
					system_prompt: "System Prompt"
				},
				dataDescriptions: {
					ha_chat_project_name: "Workspace/project name used to group Home Assistant chat sessions.",
					ha_chat_max_keep: "Maximum number of completed HA chat sessions to retain (1-20).",
					ha_chat_rotate_after_messages: "Start a fresh session automatically after this many messages (2-500).",
					ha_chat_auto_cleanup: "Automatically remove old rotated Home Assistant chat sessions.",
					chat_model: "Optional default model identifier used for Home Assistant chat requests.",
					system_prompt: "Base instruction prepended to Home Assistant conversation requests."
				},
				title: "AI Chat & Conversation Lifecycle",
				description: "Configure the native Home Assistant AI chat model, system prompt, and automatic session rotation."
			}
		},
		flatLabels: {
			name: "Node Name",
			instance_type: "Instance Type (addon or remote)",
			addon_slug: "Supervisor Add-on Slug",
			status_url: "Remote Status URL",
			api_token: "Bearer API Token",
			enable_quota_probe: "Enable Quota & ToS Monitoring",
			health_scan_interval: "Local Health Scan Interval (seconds, min 30)",
			quota_scan_interval: "Local Status & Quota Scan Interval (seconds, min 30)",
			refresh_cooldown: "Manual Refresh Cooldown (seconds, min 15)",
			negative_cache_seconds: "Negative Error Backoff Cache (seconds)",
			jitter_seconds: "Random Polling Jitter (seconds)",
			fallback_provider: "Fallback Provider Name",
			allow_free_accounts: "Allow Free-Tier Accounts for Auto-Switch",
			free_tier_scan_interval: "Free-Tier Re-Check Interval (seconds, default 7d)",
			mcp_enabled: "Enable Fleet MCP Server (/api/agy_headless/mcp)",
			mcp_api_token: "MCP API Token (auto-generated if empty when enabled)",
			mcp_read_only: "MCP Read-Only Mode",
			supervisor_enabled: "Enable Central Fleet Supervisor",
			supervisor_interval_seconds: "Supervisor Interval (seconds, 30-1800)",
			auto_reply_enabled: "Enable Idle Question Auto-Reply (via OmniRoute)",
			hermes_managed_auto_reply: "Delegate Auto-Reply & Approvals to Hermes",
			idle_auto_reply_minutes: "Idle Threshold Before Auto-Reply (minutes)",
			omniroute_model: "OmniRoute Model for Auto-Reply",
			auto_compact_enabled: "Enable Automatic Session Compaction",
			compact_threshold_pct: "Context Compaction Threshold (%)",
			auto_heal_errors: "Enable Transient Error Self-Healing",
			max_auto_retries: "Max Auto-Retries Per Session/Hour",
			excluded_accounts: "Excluded Accounts (comma-separated emails)",
			preferred_domains: "Preferred Domain Tags (comma-separated)",
			on_demand_enabled: "On-Demand Add-on Mode",
			idle_stop_enabled: "Idle Auto-Stop",
			idle_stop_minutes: "Idle Stop Minutes",
			startup_grace_minutes: "Startup Grace Minutes",
			start_timeout_seconds: "Start Ready Timeout (Seconds)",
			auto_wake_on_dispatch: "Auto-Wake Add-on on Dispatch/Chat",
			keep_awake: "Keep Add-on Awake",
			oauth_json: "OAuth Token JSON (optional)",
			privacy_accepted: "I understand and accept this data processing",
			sentinel_issues_opt_in: "Optional: Share redacted error & diagnostic reports via HA Sentinel",
			sentinel_analytics_opt_in: "Optional: Share anonymous usage counters via HA Sentinel",
			cluster_enabled: "Enable Cluster Participation",
			quota_reset_watcher_enabled: "Enable Quota Reset Watcher",
			quota_reset_interval_hours: "Quota Reset Check Interval (hours)",
			quota_reset_include_free: "Include Free-Tier Accounts in Reset Watcher",
			quota_reset_provider: "Quota Reset Watcher Provider",
			auto_sync_integrations: "Auto-Sync Companion Configs on Startup",
			mcphub_enabled: "Enable ha-mcphub Sync",
			mcphub_url: "MCPHub API URL",
			REDACTED_SECRET_19787: "MCPHub API Key",
			paseo_enabled: "Enable Paseo Add-on Sync",
			paseo_url: "Paseo API URL",
			paseo_api_key: "Paseo API Key",
			login_oauth_json: "Sign In via OAuth Token JSON (optional)",
			logout_account: "Log Out Google Account",
			ha_chat_project_name: "HA Chat Project Name",
			ha_chat_max_keep: "Max Retained Chat Sessions",
			ha_chat_rotate_after_messages: "Rotate Session After Messages",
			ha_chat_auto_cleanup: "Auto-Clean Old Chat Sessions",
			chat_model: "Default Chat Model",
			system_prompt: "System Prompt"
		},
		flatDescriptions: {
			name: "Friendly display name for the discovered Antigravity node.",
			instance_type: "Choose 'addon' for the local Supervisor app or 'remote' for an external Docker/host instance.",
			addon_slug: "Home Assistant Supervisor slug for the Antigravity Headless add-on.",
			status_url: "HTTP endpoint returning /status JSON for remote instances (optional for local add-on).",
			api_token: "Optional Bearer token sent in the Authorization header when contacting the instance.",
			enable_quota_probe: "Periodically read quota, account pool, and ToS status from the instance.",
			health_scan_interval: "How often to poll local health status (in seconds; minimum 30).",
			quota_scan_interval: "How often to refresh cached status and quota metrics (in seconds; minimum 30).",
			refresh_cooldown: "Minimum delay between manual quota refreshes (in seconds; minimum 15).",
			negative_cache_seconds: "How long to cache error or HTTP 429 backoff responses before retrying (in seconds).",
			jitter_seconds: "Maximum random delay added to polling intervals to spread requests (in seconds).",
			fallback_provider: "Fallback provider name reported when primary quota is exhausted (e.g. omniroute or none).",
			allow_free_accounts: "Permit free-tier Google accounts to be selected during automatic account switching.",
			free_tier_scan_interval: "Interval between re-checks of free-tier accounts (in seconds; default 7 days).",
			mcp_enabled: "Expose the Fleet MCP server endpoint at /api/agy_headless/mcp.",
			mcp_api_token: "Bearer token protecting the Fleet MCP endpoint (auto-generated when left empty).",
			mcp_read_only: "Restrict Fleet MCP tools to read-only inspection without mutating actions.",
			supervisor_enabled: "Run the central fleet supervisor loop for health recovery and idle checks.",
			supervisor_interval_seconds: "How often the fleet supervisor evaluates active nodes (30-1800 seconds).",
			auto_reply_enabled: "Automatically answer idle pending questions via OmniRoute when enabled.",
			hermes_managed_auto_reply: "Skip HA OmniRoute auto-reply and delegate waiting questions/approvals to Hermes.",
			idle_auto_reply_minutes: "Minutes a session must wait idle before auto-reply triggers.",
			omniroute_model: "OmniRoute model identifier used for idle question auto-replies.",
			auto_compact_enabled: "Automatically compact long sessions once they cross the context threshold.",
			compact_threshold_pct: "Context window usage percentage that triggers automatic compaction (40-95%).",
			auto_heal_errors: "Automatically retry sessions that fail due to transient network or upstream errors.",
			max_auto_retries: "Maximum automatic retry attempts per session per hour (0-10).",
			excluded_accounts: "Comma-separated account emails skipped by automatic account switching.",
			preferred_domains: "Comma-separated domain tags preferred when routing tasks to this node.",
			on_demand_enabled: "Allow the Supervisor add-on to stop when idle and wake automatically on demand.",
			idle_stop_enabled: "Automatically stop the add-on after the configured idle period.",
			idle_stop_minutes: "Minutes of inactivity before the add-on is stopped automatically.",
			startup_grace_minutes: "Grace period after add-on startup during which idle auto-stop is suppressed.",
			start_timeout_seconds: "Seconds to wait for the add-on HTTP endpoint to become ready after starting.",
			auto_wake_on_dispatch: "Start the sleeping add-on automatically when dispatching tasks or chat messages.",
			keep_awake: "Temporarily prevent idle auto-stop while keeping the add-on running.",
			oauth_json: "Paste valid antigravity-oauth-token JSON to re-authenticate the Google account (optional).",
			privacy_accepted: "Confirm you understand how local and optional external data is processed.",
			sentinel_issues_opt_in: "Opt in to sharing redacted diagnostic reports via HA Sentinel (off by default).",
			sentinel_analytics_opt_in: "Opt in to sharing anonymous usage counters via HA Sentinel (off by default).",
			cluster_enabled: "Allow this discovered node to join cluster token sync and balancing.",
			quota_reset_watcher_enabled: "Monitor external quota reset announcements and refresh eligible accounts.",
			quota_reset_interval_hours: "Hours between quota reset watcher checks (1-48).",
			quota_reset_include_free: "Include free-tier accounts when evaluating quota reset checks.",
			quota_reset_provider: "Source provider used to check quota reset status (auto, agyresets, or geminireset).",
			auto_sync_integrations: "Automatically synchronize MCPHub and Paseo companion settings on startup.",
			mcphub_enabled: "Enable syncing MCP server configuration with ha-mcphub.",
			mcphub_url: "Base API URL of your MCPHub instance.",
			REDACTED_SECRET_19787: "API key used to authenticate against MCPHub.",
			paseo_enabled: "Enable syncing companion configuration with the Paseo add-on.",
			paseo_url: "Base API URL of your Paseo instance.",
			paseo_api_key: "API key used to authenticate against Paseo.",
			login_oauth_json: "Paste an antigravity-oauth-token JSON payload to sign in a Google account.",
			logout_account: "Select an existing Google account to sign out from this node.",
			ha_chat_project_name: "Workspace/project name used to group Home Assistant chat sessions.",
			ha_chat_max_keep: "Maximum number of completed HA chat sessions to retain (1-20).",
			ha_chat_rotate_after_messages: "Start a fresh session automatically after this many messages (2-500).",
			ha_chat_auto_cleanup: "Automatically remove old rotated Home Assistant chat sessions.",
			chat_model: "Optional default model identifier used for Home Assistant chat requests.",
			system_prompt: "Base instruction prepended to Home Assistant conversation requests."
		}
	}
};
// panel/src/admin-actions.ts
function e4(e) {
	let t = e.settings && typeof e.settings == "object" ? e.settings : e, n = t.agy ?? t.agy_settings ?? {}, r = t.addon ?? t.addon_options ?? {}, i = Array.isArray(t.mcp) ? t.mcp : Array.isArray(t.mcp_servers) ? t.mcp_servers : [], a = Array.isArray(t.plugins) ? t.plugins : [], o = t.harness && typeof t.harness == "object" ? t.harness : {}, s = Array.isArray(o.skills) ? o.skills : Array.isArray(t.skills) ? t.skills : [];
	return {
		ok: !!(e.ok ?? !0),
		entry_id: String(e.entry_id || ""),
		title: String(e.title || ""),
		remote_name: String(e.remote_name || e.title || ""),
		cluster_enabled: !!(e.cluster_enabled ?? r.cluster_enabled ?? !0),
		is_primary_node: !!(e.is_primary_node ?? !1),
		version: String(t.version || ""),
		active_account: String(t.active_account || ""),
		agy: n,
		addon: r,
		mcp: i,
		plugins: a,
		skills: s,
		remote: t.remote && typeof t.remote == "object" ? t.remote : {},
		errors: t.errors && typeof t.errors == "object" ? t.errors : {}
	};
}
async function t4(e, t) {
	let n = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && n) {
		e._selectedEntryId = n, e._adminLoading = !0, e._adminError = "";
		try {
			let t = e4(await e.hass.callWS({
				type: "agy_headless/node_settings_get",
				entry_id: n
			}) ?? {});
			e._adminSettings = t, e._adminRenameDraft = t.remote_name || e._activeInst?.name || "", e._adminCliJson = JSON.stringify(t.agy, null, 2), l4(e, n, !1);
		} catch (t) {
			e._adminError = t instanceof Error ? t.message : String(t);
		} finally {
			e._adminLoading = !1;
		}
	}
}
async function n4(e, t, n) {
	let r = t || e._selectedEntryId || e._activeInst?.entry_id, i = (n ?? e._adminRenameDraft ?? "").trim();
	if (e.hass && r && i) {
		e._adminSaving = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/node_rename",
				entry_id: r,
				remote_name: i
			}), e._msg = `Renamed node to "${i}".`, await e._load(!0), await t4(e, r);
		} catch (t) {
			e._err = `Rename failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._adminSaving = !1;
		}
	}
}
async function r4(e, t, n) {
	let r = n || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && r) {
		e._adminSaving = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/node_settings_set",
				entry_id: r,
				patch: t
			}), e._msg = "Node settings updated.", "cluster_enabled" in t && await e._load(!0), await t4(e, r);
		} catch (t) {
			e._err = `Update failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._adminSaving = !1;
		}
	}
}
async function i4(e, t, n = {}, r) {
	let i = r || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && i) {
		e._adminSaving = !0, e._err = "";
		try {
			let r = (await e.hass.callWS({
				type: "agy_headless/node_settings_set",
				entry_id: i,
				patch: {
					action: t,
					args: n
				}
			}))?.result?.settings?.action_output;
			e._msg = r ? String(r) : `Action ${t} completed.`, await t4(e, i);
		} catch (t) {
			e._err = `Action failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._adminSaving = !1;
		}
	}
}
async function a4(e, t) {
	let n = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && n) {
		e._busy = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/node_force_quota",
				entry_id: n
			}), e._msg = "Live quota check completed.", await e._load(!0);
		} catch (t) {
			e._err = `Quota check failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function o4(e, t) {
	let n = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && n) {
		e._busy = !0, e._err = "";
		try {
			let t = await e.hass.callWS({
				type: "agy_headless/os_updates_check",
				entry_id: n
			}), r = Number(t?.os_updates?.pending_count ?? 0);
			e._msg = r > 0 ? `OS update check complete: ${r} pending.` : "OS & packages are up to date.", await e._load(!0);
		} catch (t) {
			e._err = `OS update check failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function s4(e, t) {
	let n = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && n) {
		e._busy = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/os_updates_install",
				entry_id: n
			}), e._msg = "OS & package upgrades completed.", await e._load(!0);
		} catch (t) {
			e._err = `OS update install failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function c4(e, t, n = !1) {
	let r = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && r) {
		e._busy = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/os_updates_skip",
				entry_id: r,
				clear: n
			}), e._msg = n ? "Cleared skipped OS updates." : "Current OS update set skipped.", await e._load(!0);
		} catch (t) {
			e._err = `OS update skip failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function l4(e, t, n = !1) {
	let r = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && r) try {
		let t = await e.hass.callWS({
			type: "agy_headless/providers_status",
			entry_id: r,
			refresh: n
		});
		e._providersStatus = t && typeof t == "object" ? t : null;
	} catch {
		e._providersStatus = null;
	}
}
async function u4(e, t, n = !1) {
	let r = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && r) {
		e._busy = !0, e._err = "";
		try {
			let t = await e.hass.callWS({
				type: "agy_headless/sync_providers",
				entry_id: r,
				force: n,
				restart_acp: !0
			});
			e._msg = t?.ok ? `Providers synced (${Number(t.count ?? 0)} models).` : `Provider sync skipped: ${String(t?.reason || t?.error || "unknown")}`, await l4(e, r, !0);
		} catch (t) {
			e._err = `Provider sync failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
// panel/src/panel-actions.ts
async function d4(e, t) {
	if (e.hass) {
		e._cfg = {
			...e._cfg,
			loading: !0,
			error: "",
			savedMsg: ""
		};
		try {
			let n = await u1(e.hass, _2.domain, t);
			e._cfg = {
				...e._cfg,
				...n
			};
		} catch (t) {
			e._cfg = {
				...e._cfg,
				loading: !1,
				error: t instanceof Error ? t.message : String(t)
			};
		}
	}
}
async function f4(e, t) {
	let n = e._cfg.flow?.flow_id;
	if (e.hass && n) {
		e._cfg = {
			...e._cfg,
			saving: !0,
			error: "",
			savedMsg: ""
		};
		try {
			let r = await d1(e.hass, n, t ?? e._cfg.values);
			if (r.type === "form" || r.type === "menu") {
				let t = [...e._cfg.stepHistory ?? [], r.step_id || r.type];
				e._cfg = {
					...e._cfg,
					saving: !1,
					flow: r,
					stepHistory: t,
					values: r.type === "form" ? r1(r) : e._cfg.values
				};
			} else e._cfg = {
				...e._cfg,
				saving: !1,
				flow: r,
				savedMsg: "Options saved."
			};
		} catch (t) {
			e._cfg = {
				...e._cfg,
				saving: !1,
				error: t instanceof Error ? t.message : String(t)
			};
		}
	}
}
async function p4(e, t) {
	if (e.hass && e._selectedEntryId) {
		e._cleanupBusy = !0, e._cleanupResult = t ? "Previewing…" : "Cleaning…";
		try {
			let n = await e.hass.callWS({
				type: "agy_headless/cleanup_sessions",
				entry_id: e._selectedEntryId,
				dry_run: t,
				older_than_days: 7,
				delete_spam: !0,
				delete_archived_repos: !0,
				include_desktop_store: !0,
				ingest_to_pgvector: e._cleanupIngestPgvector,
				require_ingest_success: !0
			}), r = Number(n?.matched ?? 0), i = Number(n?.deleted ?? 0), a = Number(n?.ingested ?? 0), o = n?.by_reason ?? {};
			e._cleanupResult = t ? `Preview: ${r} matched (spam=${o.spam ?? 0}, >7d=${o.expired ?? 0}, archived=${o.archived_repo ?? 0})` : `Deleted ${i} (ingested=${a}, spam=${o.spam ?? 0}, >7d=${o.expired ?? 0}, archived=${o.archived_repo ?? 0})`, t || e._loadSessions();
		} catch (t) {
			e._cleanupResult = `Error: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._cleanupBusy = !1;
		}
	}
}
async function m4(e, t) {
	if (e.hass) {
		e._cfg = {
			...e._cfg,
			reloadingEntry: !0,
			error: ""
		};
		try {
			await p1(e.hass, t), await e._loadConfig(t);
		} catch (t) {
			e._cfg = {
				...e._cfg,
				error: t instanceof Error ? t.message : String(t)
			};
		} finally {
			e._cfg = {
				...e._cfg,
				reloadingEntry: !1
			};
		}
	}
}
async function h4(e) {
	e._about = {
		...e._about,
		issuesLoading: !0,
		issuesError: ""
	};
	try {
		let t = await gs(_2.githubRepo);
		e._about = {
			...e._about,
			issues: t,
			issuesLoading: !1
		};
	} catch (t) {
		e._about = {
			...e._about,
			issuesLoading: !1,
			issuesError: t instanceof Error ? t.message : String(t)
		};
	}
}
async function g4(e, t = !1) {
	if (e.hass) {
		t || (e._busy = !0), e._err = "";
		try {
			e._snap = await e.hass.callWS({ type: "agy_headless/snapshot" }), !e._selectedEntryId && e._snap.instances.length && (e._selectedEntryId = e._snap.instances[0].entry_id), e._tab === "quotapool" && (e._loadQuotaNap("status"), e._loadUsage()), e._tab === "chat" && e._chatSubTab === "builtin" && !e._sessions.length && e._loadSessions();
		} catch (n) {
			t || (e._err = `Failed to load snapshot: ${n instanceof Error ? n.message : String(n)}`);
		} finally {
			t || (e._busy = !1);
		}
	}
}
async function _4(e) {
	if (e.hass) {
		e._busy = !0, e._err = "";
		try {
			let t = await e.hass.callWS({ type: "agy_headless/cluster_sync_tokens" }), n = t?.imported?.length ?? 0, r = Object.keys(t?.errors ?? {}).length;
			r > 0 && !t?.ok ? e._err = `Token sync failed on ${r} node(s).` : e._msg = `Cluster sync complete (${n} token update(s)${r ? `, ${r} warning(s)` : ""}).`, await e._load(!0);
		} catch (t) {
			e._err = `Cluster sync failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function e3(e) {
	if (e.hass) {
		e._busy = !0, e._err = "";
		try {
			let t = await e.hass.callWS({ type: "agy_headless/cluster_rebalance" }), n = t?.switched?.length ?? 0, r = Object.keys(t?.errors ?? {}).length;
			r > 0 ? e._err = `Rebalance finished with ${r} error(s) (${n} switched).` : e._msg = n > 0 ? `Rebalanced ${n} node(s).` : "Cluster already optimally balanced.", await e._load(!0);
		} catch (t) {
			e._err = `Rebalance failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function t3(e, t) {
	if (e.hass) {
		e._busy = !0, e._err = "";
		try {
			await e.hass.callService("agy_headless", "switch_account", { entry_id: t }), e._msg = "Account switch requested.", await e._load(!0);
		} catch (t) {
			e._err = `Switch failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
// panel/src/os-updates-card.ts
var n3 = {
	apt: "APT",
	pip: "pip",
	npm: "npm",
	tool: "CLI"
};
function r3(e) {
	if (!e || e <= 0) return "never checked";
	let t = Math.max(0, Math.round((Date.now() / 1e3 - e) / 60));
	if (t < 1) return "just now";
	if (t < 60) return `${t}m ago`;
	let n = Math.round(t / 60);
	return n < 48 ? `${n}h ago` : `${Math.round(n / 24)}d ago`;
}
function i3(e) {
	if (!e || !e.checked_at) return P("OS Unknown", "neutral");
	if (e.in_progress) return P("OS Updating…", "accent");
	let t = Number(e.pending_count ?? 0);
	return t <= 0 ? P("OS Up to date", "pos") : e.skipped ? P(`${t} OS Skipped`, "neutral") : P(t === 1 ? "1 OS Update" : `${t} OS Updates`, "warn");
}
function a3(e) {
	let { instance: t, busy: n } = e, r = t.os_updates, i = Number(r?.pending_count ?? 0), a = !!r?.skipped, o = !!r?.in_progress, s = r?.updates ?? [], c = r?.warnings ?? [], l = r?.last_install, u = n || o || !t.healthy;
	return x`
    <div class="ha-glass-card">
      <div class="ha-row-between" style="gap:10px;flex-wrap:wrap">
        <div style="min-width:180px;flex:1">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="ha-hero-eyebrow">System & Packages</div>
            ${o ? P("Updating…", "accent") : i <= 0 ? P("Up to date", "pos") : a ? P(`${i} skipped`, "neutral") : P(`${i} pending`, "warn")}
          </div>
          <div class="ha-hero-sub" style="margin-top:4px">
            ${r?.os_name || "OS packages"} · Checked ${r3(r?.checked_at)}${r?.fingerprint ? ` · #${r.fingerprint}` : ""}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button
            class="ha-ui-btn"
            ?disabled=${u}
            @click=${() => e.onCheck(t.entry_id)}
          >
            Check Now
          </button>
          ${i > 0 && r?.entity_id ? x`
                <button
                  class="ha-ui-btn"
                  ?disabled=${u}
                  @click=${() => e.onSkip(t.entry_id, a)}
                >
                  ${a ? "Clear Skip" : "Skip"}
                </button>
              ` : C}
          <button
            class="ha-ui-btn primary"
            ?disabled=${u || i <= 0}
            @click=${() => e.onInstall(t.entry_id)}
          >
            ${o ? "Installing…" : "Install All"}
          </button>
        </div>
      </div>

      ${c.length ? x`
            <div
              style="margin-top:10px;padding:8px 10px;border-radius:8px;font-size:0.78rem;background:color-mix(in srgb,var(--warn,#f59e0b) 12%,transparent)"
            >
              ${c.join(" · ")}
            </div>
          ` : C}

      ${s.length ? x`
            <div style="margin-top:10px;overflow-x:auto">
              <table style="width:100%;border-collapse:collapse;font-size:0.8rem">
                <thead>
                  <tr style="text-align:left;opacity:0.85;border-bottom:1px solid var(--ha-ui-glass-border)">
                    <th style="padding:5px 8px">Source</th>
                    <th style="padding:5px 8px">Package</th>
                    <th style="padding:5px 8px">Version</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.slice(0, 60).map((e) => x`
                      <tr style="border-bottom:1px solid color-mix(in srgb,var(--ha-ui-glass-border) 50%,transparent)">
                        <td style="padding:5px 8px">
                          ${P(n3[e.source] || e.source, "neutral")}
                        </td>
                        <td style="padding:5px 8px;font-family:monospace">${e.name}</td>
                        <td style="padding:5px 8px;font-family:monospace;white-space:nowrap">
                          ${e.current} → <strong>${e.latest}</strong>
                        </td>
                      </tr>
                    `)}
                </tbody>
              </table>
              ${s.length > 60 ? x`<div class="ha-hero-sub" style="margin-top:6px;font-size:0.76rem">
                    … and ${s.length - 60} more pending packages (see HA Update entity changelog for full list).
                  </div>` : C}
            </div>
          ` : x`<div class="ha-hero-sub" style="margin-top:8px;font-size:0.82rem">
            ${r?.checked_at ? "All monitored APT, Python venv, global npm, and CLI tool packages are up to date." : "No OS update check has completed yet. Click Check Now to scan packages."}
          </div>`}

      ${l?.at ? x`
            <div class="ha-hero-sub" style="margin-top:8px;font-size:0.74rem;opacity:0.85">
              Last install ${r3(l.at)}:
              ${l.ok ? "succeeded" : `error (${l.error || "unknown"})`}
              ${l.upgraded?.length ? ` · ${l.upgraded.length} upgraded` : ""}
              ${l.services_restarted?.length ? ` · restarted ${l.services_restarted.join(", ")}` : ""}
            </div>
          ` : C}
    </div>
  `;
}
// panel/src/admin-tab.ts
function o3(e) {
	if (!e.loaded) return ds(3, 100);
	if (!e.instances.length) return F({
		title: "No Nodes Available",
		subtitle: "Configure at least one Antigravity Headless instance to manage fleet settings."
	});
	let t = e.selected ?? e.instances[0], n = e.settings, r = n?.agy ?? {}, i = t.accounts ?? [], a = n?.active_account || t.active_account || "", o = e.saving || e.busy;
	return x`
    <div class="ha-tab-enter ha-stack">
      ${us({
		eyebrow: "Fleet Admin Control Center",
		value: t.name,
		subtitle: `${t.healthy ? "Online" : "Offline"} · ${a || "no active account"}${n?.version ? ` · CLI ${n.version}` : ""}`,
		badge: P(n?.cluster_enabled === !1 ? "Cluster Off" : t.healthy ? "Managed" : "Unreachable", t.healthy ? n?.cluster_enabled === !1 ? "warn" : "pos" : "neg"),
		actions: x`
          <button class="ha-ui-btn" ?disabled=${e.loading || o} @click=${e.onReload}>Reload</button>
          ${e.onSyncProviders ? x`<button class="ha-ui-btn" ?disabled=${o || !t.healthy} @click=${() => e.onSyncProviders?.(t.entry_id)}>Sync Providers</button>` : C}
          <button class="ha-ui-btn primary" ?disabled=${o || !t.healthy} @click=${() => e.onForceQuota(t.entry_id)}>Force Quota</button>
        `
	})}

      <div class="instance-bar" role="tablist" aria-label="Select Node">
        ${e.instances.map((n) => x`
            <button
              class="ha-chip ${n.entry_id === t.entry_id ? "active" : ""}"
              @click=${() => e.onSelectNode(n.entry_id)}
            >
              ${n.healthy ? "●" : "○"} ${n.name}
              ${n.active_account ? x`<span class="agy-badge-dim">${n.active_account.split("@")[0]}</span>` : C}
            </button>
          `)}
      </div>

      ${e.error ? x`<div class="ha-glass-card ha-card-danger">
            <strong class="ha-text-neg agy-fs-sm">Settings error:</strong>
            <span class="agy-fs-sm agy-ml-6">${e.error}</span>
          </div>` : C}

      ${e.providersStatus?.providers ? x`<div class="ha-glass-card ha-row-wrap">
            <span class="agy-fs-xs agy-fw-600">Providers:</span>
            ${Object.entries(e.providersStatus.providers).map(([e, t]) => {
		let n = String(t?.status || "unknown"), r = n === "online" ? "pos" : n === "sleeping_on_demand" ? "warn" : "neg";
		return P(`${e}: ${n}`, r);
	})}
            ${e.providersStatus.proxyUp === void 0 ? C : P(`proxy: ${e.providersStatus.proxyUp ? "up" : "down"}`, e.providersStatus.proxyUp ? "pos" : "neg")}
          </div>` : C}

      <div class="pool-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Identity & Rename</div>
          <div class="ha-hero-sub agy-my-reset">Syncs remote name across AGY Remote Control and Home Assistant.</div>
          <div class="ha-row-wrap">
            <input
              type="text"
              class="ha-input agy-flex-180"
              placeholder="e.g. Dell Worker"
              .value=${e.renameDraft}
              @input=${(t) => e.onRenameDraft(t.target.value)}
            />
            <button class="ha-ui-btn primary" ?disabled=${o || !e.renameDraft.trim()} @click=${e.onRenameSave}>Rename</button>
          </div>
          <div class="ha-row-between agy-divider-lg">
            <div>
              <div class="agy-fs-sm agy-fw-600">Cluster Participation</div>
              <div class="ha-hero-sub agy-fs-xs">Include node in cluster token sync & smart rebalance</div>
            </div>
            <button
              class="ha-ui-btn ${n?.cluster_enabled === !1 ? "" : "primary"}"
              ?disabled=${o}
              @click=${() => e.onToggleCluster(n?.cluster_enabled === !1)}
            >
              ${n?.cluster_enabled === !1 ? "Disabled" : "Enabled"}
            </button>
          </div>
          ${e.onTogglePrimary ? x`
                <div class="ha-row-between ha-divider-top">
                  <div>
                    <div class="agy-fs-sm agy-fw-600">Primary Cluster Server</div>
                    <div class="ha-hero-sub agy-fs-xs">Highest priority for sole ready account & top tier (Ultra &gt; Pro &gt; Trial &gt; Plus &gt; Free)</div>
                  </div>
                  <button
                    class="ha-ui-btn ${n?.is_primary_node ? "primary" : ""}"
                    ?disabled=${o}
                    @click=${() => e.onTogglePrimary(!n?.is_primary_node)}
                  >
                    ${n?.is_primary_node ? "★ Primary" : "Set Primary"}
                  </button>
                </div>
              ` : C}
        </div>

        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Accounts & Cluster Actions</div>
          <div class="ha-hero-sub agy-my-reset">Switch active account, probe live quotas, or rebalance fleet.</div>
          ${i.length ? x`
                <select
                  class="ha-input full agy-mb-10"
                  ?disabled=${o || !t.healthy}
                  .value=${a}
                  @change=${(t) => {
		let n = t.target.value;
		n && n !== a && e.onSwitchAccount(n);
	}}
                >
                  ${i.map((e) => x`<option value=${e.email} ?selected=${e.email === a}>${e.email}${e.status ? ` (${e.status})` : ""}</option>`)}
                </select>
              ` : x`<div class="ha-hero-sub agy-mb-10">No pooled accounts reported for this node.</div>`}
          <div class="ha-row-wrap">
            <button class="ha-ui-btn primary" ?disabled=${o || !t.healthy} @click=${() => e.onForceQuota(t.entry_id)}>Force Quota Check</button>
            <button class="ha-ui-btn" ?disabled=${o} @click=${e.onSyncCluster}>Cluster Sync</button>
            <button class="ha-ui-btn" ?disabled=${o} @click=${e.onRebalanceCluster}>Rebalance</button>
          </div>
        </div>
      </div>

      ${e.onOsCheck && e.onOsInstall && e.onOsSkip ? a3({
		instance: t,
		busy: o,
		onCheck: e.onOsCheck,
		onInstall: e.onOsInstall,
		onSkip: e.onOsSkip
	}) : C}

      ${e.loading && !n ? ds(2, 110) : x`
            <div class="ha-glass-card">
              <div class="ha-row-between agy-mb-10">
                <div>
                  <div class="ha-hero-eyebrow">AGY CLI Settings</div>
                  <div class="ha-hero-sub agy-fs-xs2">~/.gemini/antigravity-cli/settings.json</div>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${o || !t.healthy} @click=${e.onSaveCliJson}>Save JSON</button>
              </div>
              <div class="ha-kpi-grid agy-mb-10">
                <label class="ha-stack-xs agy-fs-xs2">
                  Model
                  <input class="ha-input" .value=${String(r.model || "")} @change=${(t) => e.onSaveCliField({ model: t.target.value })} />
                </label>
                <label class="ha-stack-xs agy-fs-xs2">
                  Mode
                  <select class="ha-ui-btn" .value=${String(r.mode || "")} @change=${(t) => e.onSaveCliField({ mode: t.target.value })}>
                    <option value="">default</option>
                    <option value="auto">auto</option>
                    <option value="plan">plan</option>
                    <option value="accept-edits">accept-edits</option>
                  </select>
                </label>
                <label class="ha-stack-xs agy-fs-xs2">
                  Effort
                  <select class="ha-ui-btn" .value=${String(r.effort || "")} @change=${(t) => e.onSaveCliField({ effort: t.target.value })}>
                    <option value="">default</option>
                    <option value="low">low</option>
                    <option value="medium">medium</option>
                    <option value="high">high</option>
                  </select>
                </label>
                <label class="ha-row agy-fs-sm2 agy-mt-16">
                  <input type="checkbox" ?checked=${!!r.disableTelemetry} @change=${(t) => e.onSaveCliField({ disableTelemetry: t.target.checked })} />
                  Disable Telemetry
                </label>
              </div>
              <textarea class="ha-ui-input-code"
                rows="6"
                .value=${e.cliJson}
                @input=${(t) => e.onCliJsonChange(t.target.value)}
              ></textarea>
            </div>

            ${e.providersStatus?.providers ? x`<div class="ha-glass-card ha-row-wrap">
            <span class="agy-fs-xs agy-fw-600">Providers:</span>
            ${Object.entries(e.providersStatus.providers).map(([e, t]) => {
		let n = String(t?.status || "unknown"), r = n === "online" ? "pos" : n === "sleeping_on_demand" ? "warn" : "neg";
		return P(`${e}: ${n}`, r);
	})}
            ${e.providersStatus.proxyUp === void 0 ? C : P(`proxy: ${e.providersStatus.proxyUp ? "up" : "down"}`, e.providersStatus.proxyUp ? "pos" : "neg")}
          </div>` : C}

      <div class="pool-grid">
              <div class="ha-glass-card">
                <div class="ha-row-between agy-mb-8">
                  <div class="ha-hero-eyebrow">Plugins (${n?.plugins.length ?? 0}) & Skills (${n?.skills.length ?? 0})</div>
                  <button class="ha-ui-btn sm" ?disabled=${o} @click=${e.onReload}>Refresh</button>
                </div>
                ${(n?.plugins ?? []).length ? n.plugins.map((t) => x`
                        <div class="ha-row-between agy-list-row">
                          <div class="ha-flex-1">
                            <div class="agy-fs-sm2 agy-fw-600">${t.name} ${t.version ? x`<span class="agy-dim">v${t.version}</span>` : C}</div>
                            <div class="ha-hero-sub agy-fs-xs">${t.description || t.source || ""}</div>
                          </div>
                          <div class="agy-gap-5">
                            <button class="ha-ui-btn sm" ?disabled=${o} @click=${() => e.onAction(t.enabled ? "plugin_disable" : "plugin_enable", { name: t.name })}>
                              ${t.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn sm danger" ?disabled=${o} @click=${() => e.onAction("plugin_uninstall", { name: t.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `) : x`<div class="ha-hero-sub agy-fs-sm3">No plugins reported.</div>`}
                ${(n?.skills ?? []).length ? x`
                      <div class="ha-divider-top ha-btn-row">
                        ${n.skills.map((e) => P(typeof e == "string" ? e : String(e.name || e.id || "skill"), "neutral"))}
                      </div>
                    ` : C}
              </div>

              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow agy-mb-8">MCP Servers (${n?.mcp.length ?? 0})</div>
                ${(n?.mcp ?? []).length ? n.mcp.map((t) => x`
                        <div class="ha-row-between agy-list-row">
                          <div class="ha-flex-1">
                            <div class="agy-fs-sm2 agy-fw-600">${t.name} ${P(t.type || "mcp", "accent")}</div>
                            <div class="ha-hero-sub ha-truncate agy-fs-xs">${t.target || ""}</div>
                          </div>
                          <div class="agy-gap-5">
                            <button class="ha-ui-btn sm" ?disabled=${o} @click=${() => e.onAction(t.enabled ? "mcp_disable" : "mcp_enable", { name: t.name })}>
                              ${t.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn sm danger" ?disabled=${o} @click=${() => e.onAction("mcp_remove", { name: t.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `) : x`<div class="ha-hero-sub agy-fs-sm3">No MCP servers configured.</div>`}
                <div class="ha-divider-top ha-btn-row">
                  <input class="ha-input agy-flex-90" placeholder="name" .value=${e.mcpName} @input=${(t) => e.onMcpField("name", t.target.value)} />
                  <select class="ha-ui-btn" .value=${e.mcpType} @change=${(t) => e.onMcpField("type", t.target.value)}>
                    <option value="http">http</option>
                    <option value="stdio">stdio</option>
                  </select>
                  <input class="ha-input agy-flex-140" placeholder="URL or command" .value=${e.mcpTarget} @input=${(t) => e.onMcpField("target", t.target.value)} />
                  <button class="ha-ui-btn primary" ?disabled=${o || !e.mcpName.trim() || !e.mcpTarget.trim()} @click=${e.onAddMcp}>Add</button>
                </div>
              </div>
            </div>
          `}
    </div>
  `;
}
// panel/src/session-card.ts
var s3 = {
	needs_input: "Input",
	waiting_approval: "Approval",
	blocked_quota: "Quota",
	error: "Error",
	running: "Running",
	done: "Done",
	idle: "Idle",
	archived: "Archived"
}, c3 = {
	agy: "AGY",
	swarm: "SWARM",
	paseo: "PASEO",
	hermes: "HERMES"
};
function l3(e) {
	return e === "needs_input" || e === "waiting_approval" || e === "blocked_quota" || e === "error";
}
function u3(e, t, n = !1) {
	let r = e.session_id, i = e.steps ?? [], a = i.filter((e) => e.status === "done" || e.status === "skipped").length, o = i.find((e) => e.status === "in_progress") ?? i.find((e) => e.status === "pending"), s = i.length > 0 ? Math.round(a / i.length * 100) : 0, c = e.pending_question, l = e.child_session_ids ?? [], u = l.length > 0 || (t.children?.length ?? 0) > 0, d = c3[e.source] ?? e.source.toUpperCase(), f = `cc-state-${e.triage_state}`, p = c?.kind === "plan_approval" || c?.kind === "permission";
	return x`
    <article
      class="cc-card ${f} ${t.selected ? "is-selected" : ""} ${n ? "is-child" : ""}"
      data-session-id=${r}
      data-triage-state=${e.triage_state}
    >
      <div class="cc-card-head">
        <button
          type="button"
          class="cc-card-main"
          @click=${() => t.onSelect(e)}
          aria-pressed=${t.selected ? "true" : "false"}
        >
          <div class="cc-title-row">
            <span class="cc-title">${e.pinned ? "★ " : ""}${e.title || r.slice(0, 8)}</span>
            <span class="cc-badge cc-badge-state">${s3[e.triage_state] ?? e.triage_state}</span>
          </div>
          <div class="cc-meta-row">
            <span class="cc-badge cc-badge-source">${d}</span>
            ${e.node_name ? x`<span class="cc-badge">${e.node_name}</span>` : C}
            ${e.project ? x`<span class="cc-badge cc-badge-dim">${e.project}</span>` : C}
            <span class="cc-badge cc-badge-dim">${e.summary_source === "omniroute_cached" ? "AI" : "Local"}</span>
            ${typeof e.context_pct == "number" ? x`<span class="cc-badge cc-num">${Math.round(e.context_pct)}% ctx</span>` : C}
            ${e.muted ? x`<span class="cc-badge cc-badge-dim">Muted</span>` : C}
          </div>
          ${e.summary_1l ? x`<div class="cc-summary">${e.summary_1l}</div>` : C}
        </button>

        ${u && t.onToggleExpand ? x`
              <button
                type="button"
                class="cc-icon-btn"
                aria-expanded=${t.expanded ? "true" : "false"}
                aria-label="Toggle subagents"
                @click=${() => t.onToggleExpand?.(r)}
              >
                ${t.expanded ? "▾" : "▸"} <span class="cc-num">${t.children?.length || l.length}</span>
              </button>
            ` : C}
      </div>

      ${i.length > 0 ? x`
            <div class="cc-steps" aria-label="Task progress">
              <div class="cc-progress-track">
                <div class="cc-progress-fill" style="width:${s}%"></div>
              </div>
              <span class="cc-steps-label cc-num">${a}/${i.length}</span>
              ${o ? x`<span class="cc-steps-active">${o.title}</span>` : C}
            </div>
          ` : C}

      ${c ? x`
            <div class="cc-question-box" role="group" aria-label="Pending question">
              <div class="cc-question-prompt">${c.prompt}</div>
              <div class="cc-question-actions">
                ${(c.options ?? []).slice(0, 4).map((n) => x`
                    <button
                      type="button"
                      class="cc-opt-btn ${n.recommended ? "is-recommended" : ""}"
                      @click=${() => t.onAnswerOption(e, n.index, n.label)}
                    >
                      ${n.label}${n.recommended ? " ★" : ""}
                    </button>
                  `)}
                ${p ? x`
                      <button
                        type="button"
                        class="cc-opt-btn is-recommended"
                        @click=${() => t.onApprove(e, !0)}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        class="cc-opt-btn is-danger"
                        @click=${() => t.onApprove(e, !1)}
                      >
                        Reject
                      </button>
                    ` : C}
              </div>
            </div>
          ` : C}

      <div class="cc-actions-row">
        <button
          type="button"
          class="cc-mini-btn"
          title=${e.pinned ? "Unpin" : "Pin"}
          @click=${() => t.onLifecycle(e, e.pinned ? "unpin" : "pin")}
        >
          ${e.pinned ? "Unpin" : "Pin"}
        </button>
        <button
          type="button"
          class="cc-mini-btn"
          title=${e.archived ? "Unarchive" : "Archive"}
          @click=${() => t.onLifecycle(e, e.archived ? "unarchive" : "archive")}
        >
          ${e.archived ? "Restore" : "Archive"}
        </button>
        <button
          type="button"
          class="cc-mini-btn"
          title=${e.muted ? "Unmute" : "Mute"}
          @click=${() => t.onLifecycle(e, e.muted ? "unmute" : "mute")}
        >
          ${e.muted ? "Unmute" : "Mute"}
        </button>
        ${e.triage_state === "running" ? x`
              <button
                type="button"
                class="cc-mini-btn is-danger"
                @click=${() => t.onLifecycle(e, "cancel")}
              >
                Stop
              </button>
            ` : x`
              <button
                type="button"
                class="cc-mini-btn"
                @click=${() => t.onLifecycle(e, "compact")}
              >
                Compact
              </button>
            `}
        <button
          type="button"
          class="cc-mini-btn"
          @click=${() => t.onLifecycle(e, "handoff")}
        >
          Handoff
        </button>
      </div>

      ${t.expanded && t.children && t.children.length > 0 ? x`
            <div class="cc-children">
              ${t.children.map((e) => u3(e, {
		...t,
		children: void 0,
		expanded: !1,
		selected: !1
	}, !0))}
            </div>
          ` : C}
    </article>
  `;
}
// panel/src/command-center-tab.ts
function d3(e, t, n, r, i) {
	let a = i.trim().toLowerCase(), o = r.trim().toLowerCase();
	return e.filter((e) => {
		if (t === "archived") {
			if (!e.archived && e.triage_state !== "archived") return !1;
		} else if (e.archived || e.triage_state === "archived") return !1;
		return !(t === "needs_attention" && !l3(e.triage_state) || t === "running" && e.triage_state !== "running" || t === "swarms" && e.source !== "swarm" && !e.swarm_role && (e.child_session_ids?.length ?? 0) === 0 || t === "done" && e.triage_state !== "done" || n !== "all" && e.source !== n || o && e.node_name.toLowerCase() !== o && e.project.toLowerCase() !== o || a && !`${e.title} ${e.summary_1l} ${e.project} ${e.node_name} ${e.source}`.toLowerCase().includes(a));
	});
}
function f3(e) {
	let t = e.counts, n = t.needs_input + t.waiting_approval + t.blocked_quota + t.error, r = e.sessions.filter((e) => e.source === "swarm" || !!e.swarm_role || (e.child_session_ids?.length ?? 0) > 0).length, i = Array.from(new Set(e.sessions.map((e) => e.node_name).filter(Boolean))).sort(), a = d3(e.sessions, e.triageFilter, e.sourceFilter, e.nodeFilter, e.search), o = new Map(e.sessions.map((e) => [e.session_id, e])), s = a.filter((e) => !e.parent_session_id || !o.has(e.parent_session_id)), c = e.sessions.find((t) => t.session_id === e.activeSessionId), l = globalThis.window !== void 0 && ("SpeechRecognition" in globalThis.window || "webkitSpeechRecognition" in globalThis.window);
	return x`
    <section class="cc-root ha-tab-enter" aria-label="Fleet Command Center">
      <div class="cc-hero-strip" role="tablist" aria-label="Session triage filters">
        ${[
		{
			id: "all",
			label: "All",
			count: t.total
		},
		{
			id: "needs_attention",
			label: "Attention",
			count: n,
			tone: n > 0 ? "warn" : void 0
		},
		{
			id: "running",
			label: "Running",
			count: t.running,
			tone: t.running > 0 ? "accent" : void 0
		},
		{
			id: "swarms",
			label: "Swarms",
			count: r
		},
		{
			id: "done",
			label: "Done",
			count: t.done
		},
		{
			id: "archived",
			label: "Archived",
			count: t.archived
		}
	].map((t) => x`
            <button
              type="button"
              role="tab"
              aria-selected=${e.triageFilter === t.id ? "true" : "false"}
              class="cc-triage-chip ${e.triageFilter === t.id ? "is-active" : ""} ${t.tone ? `tone-${t.tone}` : ""}"
              @click=${() => e.onTriageFilter(t.id)}
            >
              <span>${t.label}</span>
              <span class="cc-triage-count cc-num">${t.count}</span>
            </button>
          `)}
      </div>

      <div class="cc-filter-row">
        <div class="cc-source-pills" role="group" aria-label="Source filter">
          ${[
		{
			id: "all",
			label: "All Sources"
		},
		{
			id: "agy",
			label: "AGY"
		},
		{
			id: "swarm",
			label: "Swarm"
		},
		{
			id: "paseo",
			label: "Paseo"
		},
		{
			id: "hermes",
			label: "Hermes"
		}
	].map((t) => x`
              <button
                type="button"
                class="cc-pill-btn ${e.sourceFilter === t.id ? "is-active" : ""}"
                @click=${() => e.onSourceFilter(t.id)}
              >
                ${t.label}
              </button>
            `)}
        </div>
        ${i.length > 0 ? x`
              <select
                class="cc-select"
                aria-label="Filter by node"
                .value=${e.nodeFilter}
                @change=${(t) => e.onNodeFilter(t.target.value)}
              >
                <option value="">All nodes</option>
                ${i.map((e) => x`<option value=${e}>${e}</option>`)}
              </select>
            ` : C}
        <input
          type="search"
          class="cc-search"
          aria-label="Search sessions"
          placeholder="Search chats, summaries, nodes…"
          .value=${e.search}
          @input=${(t) => e.onSearch(t.target.value)}
        />
        ${e.onNewSession ? x`<button type="button" class="ha-ui-btn" @click=${e.onNewSession}>New Chat</button>` : C}
        ${e.onRefresh ? x`<button type="button" class="ha-ui-btn" ?disabled=${!!e.loading} @click=${e.onRefresh}>Refresh</button>` : C}
      </div>

      <div class="cc-split">
        <div class="cc-list" aria-label="Fleet sessions list">
          ${s.length === 0 ? F({
		title: e.loading ? "Loading Fleet Sessions…" : "No Matching Sessions",
		subtitle: "Adjust triage filters or start a new agent conversation."
	}) : s.map((t) => {
		let n = (t.child_session_ids ?? []).map((e) => o.get(e)).filter((e) => !!e);
		return u3(t, {
			selected: t.session_id === e.activeSessionId,
			expanded: e.expandedSwarms.has(t.session_id),
			children: n,
			onSelect: e.onSelectSession,
			onToggleExpand: e.onToggleSwarm,
			onAnswerOption: e.onAnswerOption,
			onApprove: e.onApprove,
			onLifecycle: e.onLifecycle
		});
	})}
        </div>

        <div class="cc-detail" aria-label="Active session conversation">
          <div class="cc-detail-head">
            <div>
              <div class="cc-detail-title">${c?.title ?? "New Fleet Chat"}</div>
              <div class="cc-detail-sub">
                ${c ? `${c.node_name || "node"} · ${c.source.toUpperCase()}${c.model ? ` · ${c.model}` : ""}${c.mode ? ` · ${c.mode}` : ""}` : "Dispatch a prompt directly across your Antigravity fleet"}
              </div>
            </div>
            <div class="cc-meta-row">
              ${c ? P(c.triage_state.replace("_", " "), l3(c.triage_state) ? "warn" : c.triage_state === "running" ? "accent" : "neutral") : C}
            </div>
          </div>

          <div class="cc-messages">
            ${e.loadingHistory ? x`<div class="cc-detail-sub">Loading transcript…</div>` : e.messages.length === 0 ? x`<div class="cc-detail-sub">Select a session on the left to inspect its transcript or send a message below.</div>` : e.messages.map((e) => x`
                      <div class="cc-msg cc-msg-${e.role}">
                        <div class="cc-msg-author">${e.author || e.role}</div>
                        <div class="cc-msg-text">${e.text}</div>
                      </div>
                    `)}
          </div>

          ${c?.pending_question ? x`
                <div class="cc-question-bar" role="group" aria-label="Answer pending question">
                  <span class="cc-question-prompt">${c.pending_question.prompt}</span>
                  <div class="cc-question-actions">
                    ${(c.pending_question.options ?? []).map((t) => x`
                        <button
                          type="button"
                          class="cc-opt-btn ${t.recommended ? "is-recommended" : ""}"
                          @click=${() => e.onAnswerOption(c, t.index, t.label)}
                        >
                          ${t.label}
                        </button>
                      `)}
                    ${c.pending_question.kind === "plan_approval" || c.pending_question.kind === "permission" ? x`
                          <button type="button" class="cc-opt-btn is-recommended" @click=${() => e.onApprove(c, !0)}>Approve</button>
                          <button type="button" class="cc-opt-btn is-danger" @click=${() => e.onApprove(c, !1)}>Reject</button>
                        ` : C}
                  </div>
                </div>
              ` : C}

          <div class="cc-composer">
            ${l && e.onVoiceDictate ? x`
                  <button
                    type="button"
                    class="cc-icon-btn ${e.dictating ? "is-recording" : ""}"
                    aria-label="Voice dictation"
                    @click=${e.onVoiceDictate}
                  >
                    Mic
                  </button>
                ` : C}
            <textarea
              class="cc-input"
              rows="2"
              aria-label="Message or reply"
              placeholder=${c?.pending_question ? "Type a custom reply…" : "Send prompt or steer this agent…"}
              .value=${e.draft}
              @input=${(t) => e.onDraftChange(t.target.value)}
              @keydown=${(t) => {
		(t.metaKey || t.ctrlKey) && t.key === "Enter" && (t.preventDefault(), e.onSend());
	}}
            ></textarea>
            <button
              type="button"
              class="ha-ui-btn"
              ?disabled=${e.sending || !e.draft.trim()}
              @click=${e.onSend}
            >
              ${e.sending ? "Sending…" : "Send"}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}
// panel/src/remote-chat-tab.ts
var p3 = "https://antigravity.google.com/", m3 = "https://antigravity.google/download", h3 = "https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity", g3 = "https://antigravity.google/";
function _3(e) {
	let t = e.instance;
	if (!t) return F({
		title: "No Active Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings first."
	});
	let n = String(t.active_account || "").trim(), r = function(e) {
		let t = String(e || "").trim();
		return t ? "https://accounts.google.com/AccountChooser?continue=https%3A%2F%2Fantigravity.google.com&Email=" + encodeURIComponent(t) : p3;
	}(n), i = e.cliVersion || t.version;
	return x`
    <div class="ha-tab-enter ha-stack">
      ${us({
		eyebrow: `Antigravity Remote · ${t.name}`,
		value: "Remote Chat",
		subtitle: n ? `Opens directly with account ${n} pre-selected.` : "Open the official Antigravity Remote web workspace to chat and steer active sessions.",
		badge: P(t.healthy ? "Instance Online" : "Instance Offline", t.healthy ? "pos" : "neg"),
		actions: x`
          <a
            class="ha-ui-btn primary"
            href=${r}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Antigravity Remote ↗
          </a>
          <button
            class="ha-ui-btn"
            @click=${() => e.onCopyUrl?.(r)}
          >
            Copy Link
          </button>
        `
	})}

      <div class="ha-glass-card ha-stack-sm">
        <div class="ha-row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account & Runtime</div>
            <div class="agy-fs-md agy-fw-700 agy-mt-2">
              ${n || "No active Google account reported"}
            </div>
          </div>
          <div class="ha-btn-row">
            ${i ? P(`v${i}`, "accent") : C}
            ${P(t.instance_type, "neutral")}
          </div>
        </div>
        <div class="ha-muted agy-fs-sm3 agy-lh">
          The built-in Home Assistant chat view is currently paused. Use Antigravity Remote in your browser
          or the native mobile apps for the full real-time experience (diffs, approvals, and live agent steering).
        </div>
      </div>

      <div class="pool-grid">
        <div class="ha-glass-card ha-stack-sm agy-card-eq">
          <div>
            <div class="ha-hero-eyebrow">Desktop, CLI & Downloads</div>
            <strong class="agy-card-title">Antigravity Download Hub</strong>
            <div class="ha-muted agy-fs-sm3 agy-mt-4 agy-lh">
              Installers for Windows, macOS, Linux, and mobile app links.
            </div>
          </div>
          <div>
            <a class="ha-ui-btn" href=${m3} target="_blank" rel="noopener noreferrer">
              Download Page ↗
            </a>
          </div>
        </div>

        <div class="ha-glass-card ha-stack-sm agy-card-eq">
          <div>
            <div class="ha-hero-eyebrow">Mobile Apps</div>
            <strong class="agy-card-title">iOS & Android</strong>
            <div class="ha-muted agy-fs-sm3 agy-mt-4 agy-lh">
              Pair via QR code in <em>Settings → Environments → Enable Remote Control</em>.
            </div>
          </div>
          <div class="ha-row-wrap">
            <a class="ha-ui-btn" href=${h3} target="_blank" rel="noopener noreferrer">
              Android (Play Store) ↗
            </a>
            <a class="ha-ui-btn" href=${g3} target="_blank" rel="noopener noreferrer">
              iOS / iPadOS ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}
// panel/src/chat-tab.ts
function e6(e) {
	let t = e.instance;
	if (!t) return F({
		title: "No Active Instance",
		subtitle: "Configure Antigravity in Home Assistant Settings first."
	});
	let n = e.sessionSearch.trim().toLowerCase(), r = n ? e.sessions.filter((e) => e.title.toLowerCase().includes(n) || (e.subtitle || "").toLowerCase().includes(n) || (e.group || "").toLowerCase().includes(n)) : e.sessions, i = e.sessions.find((t) => t.id === e.activeSessionId), a = e.totalSessions === void 0 ? `${r.length}` : `${r.length} / ${e.totalSessions}`, o = e.onToggleEmpty ? x`
        <label class="ha-check-label">
          <input
            type="checkbox"
            .checked=${!!e.showEmpty}
            @change=${(t) => e.onToggleEmpty?.(t.target.checked)}
          />
          <span>Show empty${e.emptyCount ? ` (${e.emptyCount})` : ""}</span>
        </label>
      ` : void 0;
	return x`
    <div class="ha-tab-enter ha-stack-sm">
      <div class="ha-row-between">
        <div class="ha-row-wrap">
          ${P(t.name, t.healthy ? "pos" : "neg")}
          ${e.cliVersion || t.version ? P(`v${e.cliVersion || t.version}`, "accent") : C}
          ${t.active_account ? P(t.active_account, "neutral") : C}
        </div>
        ${e.onToggleCleanup ? x`<button class="ha-btn" @click=${e.onToggleCleanup}>
              ${e.cleanupOpen ? "Hide Cleanup" : "Cleanup & Archive"}
            </button>` : C}
      </div>

      ${e.cleanupOpen ? x`
            <div class="ha-card ha-row-wrap agy-card-compact">
              <label class="ha-check-label">
                <input
                  type="checkbox"
                  .checked=${!!e.cleanupIngestPgvector}
                  @change=${(t) => e.onToggleCleanupIngest?.(t.target.checked)}
                />
                <span>Index non-spam chats into PG Vector DB before deleting (opt-in)</span>
              </label>
              <button class="ha-btn" ?disabled=${e.cleanupBusy} @click=${() => e.onRunCleanup?.(!0)}>
                Preview (Dry Run)
              </button>
              <button class="ha-btn" ?disabled=${e.cleanupBusy} @click=${() => e.onRunCleanup?.(!1)}>
                Run Cleanup
              </button>
              ${e.cleanupResult ? x`<span class="ha-caption">${e.cleanupResult}</span>` : C}
            </div>
          ` : C}

      ${e1({
		sidebarTitle: `${t.name} · Projects & Chats`,
		sessions: r,
		activeSessionId: e.activeSessionId,
		searchValue: e.sessionSearch,
		searchPlaceholder: "Search titles, projects, messages…",
		searchMeta: a,
		sidebarFilters: o,
		groupByProject: !0,
		collapsedGroups: e.collapsedGroups,
		onToggleGroup: e.onToggleGroup,
		loading: e.loadingSessions,
		loadingHistory: e.loadingHistory,
		onSearch: e.onSearchChange,
		onSelectSession: e.onSelectSession,
		onNewSession: e.onNewSession,
		onMobileBack: e.onMobileBack,
		onPinSession: e.onPinSession,
		onRenameSession: e.onRenameSession,
		onDeleteSession: e.onDeleteSession,
		urlParamKey: "chat",
		headerTitle: i?.title ?? `New Chat · ${t.name}`,
		headerSubtitle: i?.group ? `${i.group}${i.stepCount ? ` · ${i.stepCount} steps` : ""}` : "Direct native Antigravity workspace dispatch",
		headerActions: x`
          <div class="ha-btn-row">
            ${e.activeSessionId && e.onCompactSession ? x`<button class="ha-ui-btn sm" @click=${() => e.onCompactSession?.(e.activeSessionId)}>
                  Compact Context
                </button>` : C}
            ${P(t.healthy ? "Connected" : "Offline", t.healthy ? "pos" : "neg")}
          </div>
        `,
		readOnlyBanner: e.readOnlyActive ? "Archived CLI conversation (read-only). Start a new chat or send a prompt to continue in a new session." : void 0,
		messages: e.messages,
		emptyTitle: `Chat with ${t.name}`,
		emptySubtitle: "Select an existing project chat on the left or send a prompt to start.",
		composer: {
			value: e.draft,
			placeholder: `Ask ${t.name} to code, inspect HA, or run a task…`,
			sending: e.sending,
			sendLabel: "Send",
			onInput: e.onDraftChange,
			onSend: e.onSend
		}
	})}
    </div>
  `;
}
function t6(e) {
	return x`
    <div class="ha-stack">
      <div class="ha-subtabs" role="tablist" aria-label="Chat Workspace Mode">
        <button
          class="ha-subtab ${e.subTab === "fleet" ? "active" : ""}"
          role="tab"
          aria-selected=${e.subTab === "fleet" ? "true" : "false"}
          @click=${() => e.onSubTabChange("fleet")}
        >
          Command Center
        </button>
        <button
          class="ha-subtab ${e.subTab === "remote" ? "active" : ""}"
          role="tab"
          aria-selected=${e.subTab === "remote" ? "true" : "false"}
          @click=${() => e.onSubTabChange("remote")}
        >
          Remote Workspace
        </button>
        <button
          class="ha-subtab ${e.subTab === "builtin" ? "active" : ""}"
          role="tab"
          aria-selected=${e.subTab === "builtin" ? "true" : "false"}
          @click=${() => e.onSubTabChange("builtin")}
        >
          Built-in Chat
        </button>
      </div>
      ${e.subTab === "fleet" && e.commandCenter ? f3(e.commandCenter) : e.subTab === "remote" ? _3({
		instance: e.instance,
		cliVersion: e.cliVersion,
		onCopyUrl: e.onCopyUrl
	}) : e6(e)}
    </div>
  `;
}
// panel/src/quota-utils.ts
var n6 = {
	ultra: 0,
	pro: 1,
	plus: 2,
	pro_trial: 3,
	free: 4,
	unknown: 5
}, r6 = {
	ultra: "Ultra",
	pro: "Pro",
	plus: "Plus",
	pro_trial: "Pro Trial",
	free: "Free"
};
function i6(e) {
	return (e.status === "unknown" || e.quota_pct === null || e.quota_pct === void 0) && e.tos_healthy !== !1 && !e.rate_limited;
}
function a6(e) {
	return e.tos_healthy !== !1 && (!!e.rate_limited || e.status === "quota_exhausted" || e.quota_pct !== null && e.quota_pct !== void 0 && Number(e.quota_pct) <= .01);
}
function o6(e) {
	return e.tos_healthy !== !1 && !a6(e) && !i6(e);
}
function s6(e) {
	return r6[e.plan_tier ?? ""] || (e.tier && e.tier !== "Unknown" ? e.tier : "Unknown");
}
function c6(e, t, n = Date.now()) {
	if (!t) return "";
	let r = Date.parse(t);
	if (Number.isNaN(r) || r <= n) return "";
	let i = Math.round((r - n) / 6e4);
	if (i <= 0) return "";
	if (i < 60) return `${e} ${i}m`;
	let a = Math.floor(i / 60);
	return a < 24 ? `${e} ${a}h ${i % 60}m` : `${e} ${Math.floor(a / 24)}d ${a % 24}h`;
}
// panel/src/cluster-tab.ts
function l6(e) {
	if (!e || !e.state || e.state === "idle") return {
		text: "Auto-switch ready",
		tone: "neutral"
	};
	switch (e.state) {
		case "healthy": return {
			text: "Active account healthy",
			tone: "pos"
		};
		case "switched": return {
			text: `Switched -> ${e.target || "next"}`,
			tone: "pos"
		};
		case "shared_last_survivor": return {
			text: `Shared survivor: ${e.target || "active"}`,
			tone: "warn"
		};
		case "cooldown": return {
			text: `Cooldown (${e.cooldown_remaining_sec ?? 0}s)`,
			tone: "warn"
		};
		case "auth_error": return {
			text: `Auth error: ${e.error || "OIDC/token"}`,
			tone: "neg"
		};
		case "error": return {
			text: `Switch error: ${e.error || e.reason || "failed"}`,
			tone: "neg"
		};
		case "no_candidate": return {
			text: "No healthy candidate",
			tone: "warn"
		};
		case "disabled": return {
			text: "Auto-switch disabled",
			tone: "neutral"
		};
		default: return {
			text: String(e.reason || e.state),
			tone: "neutral"
		};
	}
}
function u6(e) {
	if (!e.loaded) return ds(3, 110);
	if (!e.instances.length) return F({
		title: "No Cluster Nodes Configured",
		subtitle: "Add Antigravity Headless instances in Home Assistant to manage cluster sync & failover."
	});
	let t = e.fleet, n = t?.nodes_online ?? e.instances.filter((e) => e.healthy).length, r = t?.nodes_total ?? e.instances.length, i = t?.healthy_accounts ?? 0, a = t?.total_accounts ?? 0, o = Object.entries(t?.shared_accounts ?? {}), s = t?.auth_error_nodes ?? [], c = c6("Next reset in", t?.next_reset_at), l = s.length > 0 || n === 0 ? "neg" : n < r || o.length > 0 ? "warn" : "pos";
	return x`
    <div class="ha-tab-enter ha-stack">
      ${us({
		eyebrow: "Cluster Fleet Overview",
		value: `${n}/${r} online`,
		subtitle: `${i}/${a} healthy accounts${t?.expired_tokens ? ` · ${t.expired_tokens} expired token(s)` : ""}${c ? ` · ${c}` : ""}`,
		badge: P(s.length > 0 ? "Auth Error" : o.length > 0 ? "Sharing Survivor" : n === r ? "Synced" : "Degraded", l),
		actions: x`
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onSyncTokens}>Sync Tokens</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onRebalance}>Rebalance Cluster</button>
        `
	})}

      ${s.length > 0 ? x`
            <div class="ha-glass-card ha-card-danger agy-m-0">
              <div class="ha-row-between">
                <strong class="ha-text-neg agy-fs-md2">Authentication blocked on: ${s.join(", ")}</strong>
                ${P("Action Required", "neg")}
              </div>
              <div class="ha-hero-sub agy-mt-4">
                Check HA Repairs, Bearer token, or OIDC middleware exemptions on the affected node(s).
              </div>
            </div>
          ` : C}

      ${o.length > 0 ? x`
            <div class="ha-glass-card ha-card-warn agy-m-0">
              <div class="ha-row-between">
                <strong class="agy-fs-sm">Shared Account(s)</strong>
                ${P("Last-Survivor Sharing", "warn")}
              </div>
              <div class="ha-hero-sub agy-mt-4">
                ${o.map(([e, t]) => x`<div><strong>${e}</strong> -> ${t.join(", ")}</div>`)}
              </div>
            </div>
          ` : C}

      <div class="pool-grid">
        ${e.instances.map((t) => {
		let n = t.active_account_quota ?? t.accounts?.find((e) => e.active), r = l6(t.auto_switch_diagnostics), i = t.cluster_summary?.peer_count ?? 0, a = t.cluster_summary?.last_sync_ts ? Math.max(0, Math.round(Date.now() / 1e3 - Number(t.cluster_summary.last_sync_ts))) : null;
		return x`
            <div class="ha-glass-card interactive pool-card ${t.healthy ? "is-active" : "is-banned"}">
              <div class="pool-card-head">
                <div class="ha-row-between">
                  <strong class="pool-email">${t.name}</strong>
                  <div class="pool-pills">
                    ${t.is_primary_node ? P("★ Primary", "accent") : C}
                    ${P(t.healthy ? "Online" : "Offline", t.healthy ? "pos" : "neg")}
                    ${P(t.busy ? "Busy" : "Idle", t.busy ? "warn" : "neutral")}
                    ${t.version ? P(`v${t.version}`, "accent") : C}
                  </div>
                </div>
                <div class="ha-hero-sub ha-truncate agy-fs-xs2">
                  ${t.active_account || "No active account"} · ${i} peer(s)${a === null ? "" : ` · sync ${Math.round(a / 60)}m ago`}
                </div>
              </div>
              ${p2([{
			label: "Gemini 5h",
			pct: n?.gemini_5h_pct ?? n?.quota_pct ?? null,
			blocked: n?.tos_healthy === !1,
			exhausted: !!t.quota_exhausted,
			resetText: c6("in", n?.cooldown_until)
		}, {
			label: "Gemini 7d",
			pct: n?.gemini_weekly_pct ?? null,
			blocked: n?.tos_healthy === !1,
			exhausted: n?.gemini_weekly_pct === 0,
			resetText: c6("in", n?.gemini_weekly_reset)
		}])}
              <div class="ha-row-between agy-mt-8">
                ${P(r.text, r.tone)}
                <div class="ha-btn-row end">
                  ${e.onRenameNode ? x`<button class="ha-ui-btn sm" ?disabled=${e.busy} @click=${() => e.onRenameNode(t.entry_id)}>Rename</button>` : C}
                  <button class="ha-ui-btn sm" @click=${() => e.onSelectNode(t.entry_id)}>Pool</button>
                  <button class="ha-ui-btn sm" ?disabled=${e.busy || !t.healthy} @click=${() => e.onSwitchNode(t.entry_id)}>Switch</button>
                  <button class="ha-ui-btn primary sm" ?disabled=${e.busy} @click=${() => e.onForceQuota ? e.onForceQuota(t.entry_id) : e.onRefreshNode(t.entry_id)}>Force Quota</button>
                </div>
              </div>
            </div>
          `;
	})}
      </div>
    </div>
  `;
}
// panel/src/overview-tab.ts
function d6(e, t, n) {
	let r = t?.email || e.active_account;
	if (!r) return x`
      <div class="ha-glass-card">
        <div class="ha-row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account Quota</div>
            <div class="ha-hero-sub agy-mt-4">No active Google account reported.</div>
          </div>
          <button class="ha-ui-btn" @click=${n}>Manage Pool</button>
        </div>
      </div>
    `;
	let i = t?.tos_healthy === !1 || e.tos_status === "tos_violation", a = t ? a6(t) : !!e.quota_exhausted, o = !t || i6(t), s = t?.gemini_5h_pct ?? t?.quota_pct ?? null, c = t?.gemini_weekly_pct ?? null, l = t?.claude_5h_pct ?? t?.claude_pct ?? null, u = i ? P("ToS Banned", "neg") : a ? P("Exhausted", "warn") : o ? P("Unknown", "neutral") : P("Ready", "pos"), d = t ? s6(t) : "", f = t?.last_checked && t.last_checked > 0 ? Math.max(0, Math.round((Date.now() / 1e3 - Number(t.last_checked)) / 60)) : null;
	return x`
    <div class="ha-glass-card">
      <div class="ha-row-between agy-gap-10">
        <div class="ha-flex-1 agy-basis-180">
          <div class="ha-hero-eyebrow">
            Active Account Quota${f === null ? "" : ` · checked ${f}m ago`}
          </div>
          <div class="ha-truncate agy-fs-md agy-fw-700 agy-mt-4"
            title=${r}
          >
            ${r}
          </div>
        </div>
        <div class="ha-btn-row">
          ${d && d !== "Unknown" ? P(d, "accent") : C}
          ${u}
          <button class="ha-ui-btn sm" @click=${n}>
            Quota & Pool
          </button>
        </div>
      </div>
      ${p2([
		{
			label: "Gemini 5h",
			pct: s,
			blocked: i,
			exhausted: !i && s !== null && s <= .01,
			resetText: c6("resets in", t?.cooldown_until)
		},
		{
			label: "Gemini 7d Weekly",
			pct: c,
			blocked: i,
			exhausted: !i && c !== null && c <= .01,
			resetText: c6("resets in", t?.gemini_weekly_reset)
		},
		{
			label: "Claude 5h",
			pct: l,
			blocked: i,
			exhausted: !i && l !== null && l <= .01
		}
	])}
    </div>
  `;
}
function f6(e) {
	let t = e.instance;
	if (!e.loaded) return ds(3, 96);
	if (!t) return F({
		title: "No Antigravity Headless Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas."
	});
	let n = t.active_account_quota ?? t.accounts?.find((e) => e.active || t.active_account && e.email === t.active_account), r = n?.tos_healthy === !1 || t.tos_status === "tos_violation", i = n ? a6(n) : !!t.quota_exhausted, a = t.healthy ? r ? "ToS Issue" : i ? "Exhausted" : "Healthy" : "Unreachable", o = !t.healthy || r ? "neg" : i ? "warn" : "pos", s = t.healthy_accounts ?? t.accounts?.filter((e) => e.status === "ok").length ?? 0, c = t.total_accounts ?? t.accounts?.length ?? 0;
	return x`
    <div class="ha-tab-enter">
      ${us({
		eyebrow: t.name || "Antigravity Headless",
		value: t.healthy ? "Online" : "Offline",
		subtitle: t.active_account ? `Active account: ${t.active_account}` : "No active account reported",
		badge: P(a, o),
		actions: x`
          ${(e.nodeCount ?? 0) > 1 && e.onOpenCluster ? x`<button class="ha-ui-btn" @click=${e.onOpenCluster}>Cluster (${e.nodeCount})</button>` : C}
          ${e.onOpenAdmin ? x`<button class="ha-ui-btn" @click=${() => e.onOpenAdmin(t.entry_id)}>Admin</button>` : C}
          ${e.onRenameNode ? x`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onRenameNode(t.entry_id)}>Rename</button>` : C}
          <button class="ha-ui-btn" @click=${e.onOpenChat}>Open Remote</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onForceQuota ? e.onForceQuota(t.entry_id) : e.onRefreshQuota(t.entry_id)}>
            Force Quota
          </button>
        `
	})}

      ${d6(t, n, e.onOpenPool)}

      <div class="ha-kpi-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Runtime</div>
          <div class="ha-kpi-value sm">${t.instance_type}</div>
          <div class="ha-hero-sub">${t.version ? `v${t.version}` : "Version unknown"}</div>
        </div>
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Account Pool</div>
          <div class="ha-kpi-value sm">
            ${s} / ${c} Healthy
          </div>
          <div class="ha-hero-sub">
            ${t.plan_tier === "pro_trial" ? "Pro Trial ($35/wk · $5/5h)" : t.plan_tier === "pro" ? "Pro ($100/wk · $15/5h)" : t.plan_tier === "plus" ? "Plus ($50/wk · $8/5h)" : t.plan_tier === "ultra" ? "Ultra ($250/wk · $25/5h)" : t.subscription || "Auto-failover pool"}
          </div>
        </div>
      </div>

      <div class="ha-glass-card">
        <div class="ha-row-between agy-mb-10">
          <div>
            <div class="ha-hero-eyebrow">Runtime & Model Controls</div>
            <div class="ha-hero-sub">Model, execution mode, CLI update & quick actions (Ctrl+K)</div>
          </div>
          <div class="ha-row-wrap">
            <button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onSyncModels}>Sync Models</button>
            <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onForceUpdate}>Force Update agy</button>
          </div>
        </div>
        <div class="ha-kpi-grid agy-mb-0">
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">Current Model</div>
            <div class="agy-fs-md2 agy-fw-600">${String(e.modelsInfo.currentModel || "agy default")}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">Mode</div>
            <select
              class="ha-input full"
              .value=${String(e.modelsInfo.currentMode || "auto")}
              @change=${(t) => e.onModeChange(t.target.value)}
            >
              <option value="auto">auto</option>
              <option value="plan">plan</option>
              <option value="accept-edits">accept-edits</option>
              <option value="default">default</option>
            </select>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">Context Window</div>
            <div class="agy-fs-md2 agy-fw-600">${e.modelsInfo.contextWindow ? String(e.modelsInfo.contextWindow) : "—"}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">CLI Version</div>
            <div class="agy-fs-md2 agy-fw-600">${t.version ? `v${t.version}` : "—"}</div>
          </div>
        </div>
      </div>

      ${t.os_updates ? x`
            <div class="ha-glass-card">
              <div class="ha-row-between agy-gap-10 agy-wrap">
                <div class="ha-row-wrap">
                  <div class="ha-hero-eyebrow">System & Packages</div>
                  ${i3(t.os_updates)}
                </div>
                <div class="ha-btn-row">
                  ${e.onOsInstall && Number(t.os_updates.pending_count ?? 0) > 0 && !t.os_updates.skipped && !t.os_updates.in_progress ? x`<button
                        class="ha-ui-btn primary sm"
                        ?disabled=${e.busy || !t.healthy}
                        @click=${() => e.onOsInstall(t.entry_id)}
                      >
                        Install Updates
                      </button>` : C}
                  ${e.onOpenAdmin ? x`<button
                        class="ha-ui-btn sm"
                        @click=${() => e.onOpenAdmin(t.entry_id)}
                      >
                        Details
                      </button>` : C}
                </div>
              </div>
            </div>
          ` : C}

      ${t.last_task_summary ? x`
            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Latest Task Summary</div>
              <p class="agy-body-text">${t.last_task_summary}</p>
            </div>
          ` : C}
    </div>
  `;
}
// panel/src/accounts-tab.ts
function p6(e) {
	return typeof e.rank_tier == "number" ? e.rank_tier : e.tos_healthy === !1 ? 4 : i6(e) ? 3 : a6(e) ? 2 : !e.gemini_weekly_reset && !e.weekly_started ? 0 : 1;
}
function m6(e) {
	if (!e.loaded) return ds(4, 96);
	let t = e.instance?.accounts ?? [];
	if (!t.length) return F({
		title: "No Accounts in Pool",
		subtitle: "Add Google accounts to your Antigravity instance to monitor quotas."
	});
	let n = t.filter((e) => e.tos_healthy === !1).length, r = (e) => [
		"expired_refreshable",
		"expired_no_refresh",
		"corrupt"
	].includes(String(e.token_status || "")), i = t.filter(r).length, a = t.filter(i6).length, o = t.filter(a6).length, s = t.filter((e) => o6(e) && !e.gemini_weekly_reset && !e.weekly_started).length, c = t.filter(o6).length, l = e.query.trim().toLowerCase(), u = e.sort ?? "priority", d = t.filter((t) => l && !t.email.toLowerCase().includes(l) && !(t.family_group || "").toLowerCase().includes(l) && !(t.tier || "").toLowerCase().includes(l) ? !1 : e.filter === "healthy" ? o6(t) : e.filter === "unstarted7d" ? o6(t) && !t.gemini_weekly_reset && !t.weekly_started : e.filter === "tos" ? t.tos_healthy === !1 : e.filter === "expired" ? r(t) : e.filter === "unknown" ? i6(t) : e.filter !== "limited" || a6(t)).slice().sort((e, t) => {
		if (u === "email") return e.email.localeCompare(t.email);
		if (u === "quota_desc") return Number(t.quota_pct ?? -1) - Number(e.quota_pct ?? -1);
		if (u === "tier") return (n6[e.plan_tier ?? "unknown"] ?? 5) - (n6[t.plan_tier ?? "unknown"] ?? 5);
		if (u === "reset_asc") return (Date.parse(e.available_at || e.gemini_weekly_reset || e.cooldown_until || "") || 2 ** 53 - 1) - (Date.parse(t.available_at || t.gemini_weekly_reset || t.cooldown_until || "") || 2 ** 53 - 1);
		let n = p6(e), r = p6(t);
		if (n !== r) return n - r;
		let i = Date.parse(e.gemini_weekly_reset || e.available_at || "") || 2 ** 53 - 1, a = Date.parse(t.gemini_weekly_reset || t.available_at || "") || 2 ** 53 - 1;
		return i === a ? e.email.localeCompare(t.email) : i - a;
	});
	return x`
    <div class="ha-tab-enter">
      ${e.embedded ? e.onSortChange ? x`
              <div class="ha-row-between agy-mb-8">
                <span class="ha-muted agy-fs-sm3">Showing ${d.length} of ${t.length} accounts</span>
                <select
                  aria-label="Sort accounts"
                  class="ha-ui-btn sm"
                  .value=${u}
                  @change=${(t) => e.onSortChange?.(t.target.value)}
                >
                  <option value="priority">Sort: Smart 7d Priority</option>
                  <option value="quota_desc">Sort: Quota (High → Low)</option>
                  <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                  <option value="tier">Sort: Subscription Tier</option>
                  <option value="email">Sort: Email (A → Z)</option>
                </select>
              </div>
            ` : C : x`
            <div class="ha-glass-card ha-ha-row-between agy-mb-12">
              <strong class="ha-heading-sm">Account Pool (${c}/${t.length} ready)</strong>
              <div class="ha-row-wrap">
                ${e.onSortChange ? x`
                      <select
                        aria-label="Sort accounts"
                        class="ha-ui-btn sm"
                        .value=${u}
                        @change=${(t) => e.onSortChange?.(t.target.value)}
                      >
                        <option value="priority">Sort: Smart 7d Priority</option>
                        <option value="quota_desc">Sort: Quota (High → Low)</option>
                        <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                        <option value="tier">Sort: Subscription Tier</option>
                        <option value="email">Sort: Email (A → Z)</option>
                      </select>
                    ` : C}
                ${e.onAddAccount ? x`<button class="ha-ui-btn sm" @click=${e.onAddAccount}>+ Add</button>` : C}
                <button class="ha-ui-btn primary sm" ?disabled=${e.busy} @click=${e.onRefresh}>
                  Refresh
                </button>
              </div>
            </div>
          `}

      ${c0({
		query: e.query,
		placeholder: "Search email, tier, or family group...",
		onQueryChange: e.onQueryChange,
		activeChip: e.filter,
		onChipChange: (t) => e.onFilterChange(t),
		chips: [
			{
				id: "all",
				label: "All",
				count: t.length
			},
			{
				id: "healthy",
				label: "Available",
				count: c
			},
			{
				id: "unstarted7d",
				label: "7d Unstarted",
				count: s
			},
			{
				id: "limited",
				label: "Exhausted",
				count: o
			},
			{
				id: "expired",
				label: "Expired Tok",
				count: i
			},
			{
				id: "unknown",
				label: "Unknown",
				count: a
			},
			{
				id: "tos",
				label: "ToS Issue",
				count: n
			}
		]
	})}

      <div class="pool-grid">
        ${d.map((t) => {
		let n = t.tos_healthy === !1, r = a6(t), i = i6(t), a = t.gemini_5h_pct ?? t.quota_pct ?? null, o = t.gemini_weekly_pct ?? null, s = t.claude_5h_pct ?? t.claude_pct ?? null, c = s6(t), l = n ? P(t.tos_status === "family_tos_ban" ? "Family ToS Ban" : "ToS Banned", "neg") : r ? P("Exhausted", "warn") : i ? P("Unknown", "neutral") : !t.gemini_weekly_reset && !t.weekly_started ? P("Ready · 7d Unstarted", "pos") : P("Ready", "pos");
		return x`
            <div class=${`ha-glass-card interactive pool-card${t.active ? " is-active" : ""}${n ? " is-banned" : ""}`}>
              <div class="pool-card-head">
                <strong class="pool-email" title=${t.email}>${t.email}</strong>
                <div class="pool-pills">
                  ${t.active ? P("Active", "accent") : C}
                  ${c === "Unknown" ? C : P(c, "accent")}
                  ${t.family_group ? P(t.family_group, "neutral") : C}
                  ${t.token_status === "expiring_soon" ? P("Token Expiring", "warn") : t.token_status === "expired_refreshable" ? P("Token Expired (Refreshable)", "warn") : t.token_status === "expired_no_refresh" || t.token_status === "corrupt" ? P("Token Invalid", "neg") : t.token_status === "valid" ? P("Token OK", "pos") : C}
                  ${t.stale ? P("Stale", "neutral") : C}
                  ${t.used_by_nodes && t.used_by_nodes.length > 0 ? P(`On: ${t.used_by_nodes.join(", ")}`, t.used_by_nodes.length > 1 ? "warn" : "neutral") : C}
                  ${l}
                </div>
              </div>
              ${p2([
			{
				label: "Gemini 5h",
				pct: a,
				blocked: n,
				exhausted: !n && a !== null && a <= .01,
				resetText: c6("in", t.cooldown_until)
			},
			{
				label: "Gemini 7d",
				pct: o,
				blocked: n,
				exhausted: !n && o !== null && o <= .01,
				resetText: c6("in", t.gemini_weekly_reset)
			},
			{
				label: "Claude 5h",
				pct: s,
				blocked: n,
				exhausted: !n && s !== null && s <= .01
			}
		])}
              ${e.onSwitchAccount || e.onLogoutAccount ? x`
                    <div class="pool-card-actions">
                      ${e.onSwitchAccount ? x`
                            <button
                              class="ha-ui-btn sm ${t.active ? "" : "primary"}"
                              ?disabled=${!!(t.active || n || e.switchingEmail === t.email)}
                              @click=${() => e.onSwitchAccount?.(t.email)}
                            >
                              ${e.switchingEmail === t.email ? "Switching…" : t.active ? "Active" : "Switch"}
                            </button>
                          ` : C}
                      ${e.onLogoutAccount ? x`
                            <button
                              class="ha-ui-btn sm danger"
                              ?disabled=${e.switchingEmail === t.email}
                              @click=${() => e.onLogoutAccount?.(t.email)}
                            >
                              Remove
                            </button>
                          ` : C}
                    </div>
                  ` : C}
            </div>
          `;
	})}
      </div>
    </div>
  `;
}
// panel/src/quotanap-tab.ts
function h6(e) {
	if (!e.instance) return F({
		title: "No Active Instance",
		subtitle: "Select an Antigravity instance first."
	});
	if (e.loading && !e.status) return ds(4, 96);
	let t = e.status, n = e.usage, r = t?.traffic_light || "green", i = r === "green" ? "pos" : r === "yellow" ? "warn" : r === "red" ? "neg" : "neutral", a = t?.remaining_5h_pct, o = t?.remaining_weekly_pct, s = (n?.top_models ?? []).map((e) => ({
		label: String(e.name || e.model || "unknown"),
		value: Number(e.totalTokens || e.output_tokens || e.turns || 0),
		valueText: e.totalTokens ? `${Number(e.totalTokens).toLocaleString()} tok` : e.turns ? `${Number(e.turns)} turns` : String(e.output_tokens ?? 0)
	})), c = (n?.top_projects ?? []).map((e) => ({
		label: String(e.name || e.project || "CLI Project"),
		value: Number(e.count || e.totalTokens || 0),
		valueText: e.count ? `${Number(e.count)} chats` : `${Number(e.totalTokens || 0).toLocaleString()} tok`
	}));
	return x`
    <div class="ha-tab-enter">
      ${e.embedded ? x`
            <div class="ha-row-between agy-mb-10">
              <div class="ha-row-wrap">
                ${P(t?.is_carbon_model ? "Carbon Model Cap" : "Standard Model", t?.is_carbon_model ? "warn" : "accent")}
                <span class="ha-muted agy-fs-sm3">
                  ${t?.breaker_reason || "Circuit breakers nominal"}
                </span>
              </div>
              <div class="ha-row-wrap">
                <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("checkpoint")}>Checkpoint Now</button>
              </div>
            </div>
          ` : x`
            ${us({
		eyebrow: `QuotaNap Guardrails · ${e.instance.name}`,
		value: r.toUpperCase(),
		subtitle: t?.breaker_reason || "All circuit breakers nominal (local-first polling active)",
		badge: P(t?.is_carbon_model ? "Carbon Model Cap" : "Standard Model", t?.is_carbon_model ? "warn" : "accent"),
		actions: x`
                <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("checkpoint")}>Checkpoint Now</button>
              `
	})}
            <div class="ha-glass-card ha-row-around">
              ${l0(a ?? 0, a == null ? "5h (—)" : "5h Bucket", i, 76)}
              ${l0(o ?? 0, o == null ? "7d (—)" : "Weekly Pool", (t?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Burn Velocity</div>
                <div class="ha-kpi-value lg">${t?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="ha-kpi-label">Dynamic Red Floor: ${t?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Session Weekly Burn</div>
                <div class="ha-kpi-value lg">${t?.session_weekly_burned_pct ?? 0}%</div>
                <div class="ha-kpi-label">Grace turns: ${t?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          `}

      <div class="ha-glass-card">
        <div class="ha-row-between agy-mb-12">
          <div>
            <div class="ha-hero-eyebrow">Usage & CLI Statistics</div>
            <div class="ha-row-wrap agy-mt-2">
              <strong class="agy-fs-md">Local-first telemetry</strong>
              ${n?.data_source ? P(n.data_source, "accent") : C}
            </div>
          </div>
          <div class="ha-row-wrap">
            ${e.onRefreshUsage ? x`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onRefreshUsage}>Refresh</button>` : C}
            ${e.onExportUsage ? x`<button class="ha-ui-btn" @click=${e.onExportUsage}>Export JSON</button>` : C}
          </div>
        </div>
        <div class="ha-kpi-grid agy-mb-10">
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Conversations</div>
            <div class="ha-kpi-value">${n?.total_sessions == null ? "—" : n.total_sessions.toLocaleString()}</div>
            <div class="ha-kpi-label">${n?.total_conversations == null ? "Local DB" : `${n.total_conversations} total in DB`}</div>
          </div>
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Total Steps</div>
            <div class="ha-kpi-value">${n?.total_steps == null ? "—" : n.total_steps.toLocaleString()}</div>
            <div class="ha-kpi-label">${n?.total_projects == null ? "" : `${n.total_projects} projects`}</div>
          </div>
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Active Days</div>
            <div class="ha-kpi-value">${n?.days_active == null ? "—" : n.days_active}</div>
            <div class="ha-kpi-label">${n?.longest_streak_days == null ? "" : `Best streak: ${n.longest_streak_days}d`}</div>
          </div>
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div class="ha-kpi-value">${n?.cache_hit_rate_pct == null ? "—" : `${Number(n.cache_hit_rate_pct).toFixed(1)}%`}</div>
            <div class="ha-kpi-label">${n?.tps == null ? "Speed n/a" : `${Number(n.tps).toFixed(1)} tok/s`}</div>
          </div>
        </div>
        ${n?.daily_activity?.length ? x`
              <div class="agy-mt-12">
                <div class="ha-hero-eyebrow agy-mb-6">Activity (Last 14 Days)</div>
                ${h2(n.daily_activity)}
              </div>
            ` : C}
      </div>

      <div class="ha-kpi-grid">
        <div class="ha-glass-card agy-m-0">
          <div class="ha-hero-eyebrow agy-mb-8">Top Projects</div>
          ${m2(c, "No project activity recorded yet.")}
        </div>
        <div class="ha-glass-card agy-m-0">
          <div class="ha-hero-eyebrow agy-mb-8">Top Models</div>
          ${m2(s, "No model token stats recorded yet.")}
        </div>
      </div>

      ${t?.handoff ? x`
            <div class="ha-glass-card">
              <div class="ha-row-between agy-mb-8">
                <div>
                  <div class="ha-hero-eyebrow">Active Handoff (.quotanap/handoff.json)</div>
                  <strong class="agy-fs-md">${String(t.handoff.goal || "Saved Checkpoint")}</strong>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("resume")}>
                  Resume Handoff
                </button>
              </div>
              <pre class="ha-code-block">${JSON.stringify(t.handoff, null, 2)}</pre>
            </div>
          ` : C}
    </div>
  `;
}
// panel/src/quota-pool-tab.ts
function g6(e) {
	let t = e.instance;
	if (!e.loaded) return ds(4, 96);
	if (!t) return F({
		title: "No Active Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings first."
	});
	let n = t.accounts ?? [], r = n.filter(o6).length, i = e.status, a = i?.traffic_light || (r > 0 ? "green" : "yellow"), o = a === "green" ? "pos" : a === "yellow" ? "warn" : a === "red" ? "neg" : "neutral", s = i?.remaining_5h_pct, c = i?.remaining_weekly_pct, l = t.auto_switch_diagnostics, u = l?.state === "auth_error" || l?.state === "error" ? "neg" : l?.state === "cooldown" || l?.state === "shared_last_survivor" || l?.state === "no_candidate" ? "warn" : l?.state === "switched" || l?.state === "healthy" ? "pos" : "neutral", d = r <= 1 ? c6("Next reset in", e.fleet?.next_reset_at) : "";
	return x`
    <div class="ha-tab-enter ha-stack">
      ${us({
		eyebrow: `Quota & Pool · ${t.name}`,
		value: `${r}/${n.length} ready`,
		subtitle: i?.breaker_reason || (t.active_account ? `Active: ${t.active_account}` : "Auto-failover pool & QuotaNap guardrails"),
		badge: P(`Quota ${a.toUpperCase()}`, o),
		actions: x`
          ${e.onAddAccount ? x`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onAddAccount}>+ Add Account</button>` : C}
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onQuotaAction("poll")}>Poll</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onRefreshQuota}>Refresh</button>
        `
	})}

      ${l && l.state && l.state !== "idle" && l.state !== "healthy" ? x`
            <div class="ha-glass-card agy-card-compact">
              <div class="ha-row-between">
                <span class="agy-fs-sm2">
                  <strong>Auto-switch:</strong> ${l.error || l.reason || l.state}${l.target ? ` (${l.target})` : ""}${l.cooldown_remaining_sec ? ` · ${l.cooldown_remaining_sec}s cooldown` : ""}
                </span>
                ${P(l.state.replace(/_/g, " "), u)}
              </div>
            </div>
          ` : C}

      ${d ? x`
            <div class="ha-glass-card ha-card-warn agy-card-compact">
              <div class="ha-row-between">
                <span class="agy-fs-sm2">
                  <strong>Low Pool Reserve:</strong> ${d}${e.fleet?.next_reset_email ? ` (${e.fleet.next_reset_email})` : ""}
                </span>
                ${P("Monitor", "warn")}
              </div>
            </div>
          ` : C}

      ${s != null || c != null ? x`
            <div class="ha-glass-card ha-row-around agy-card-stats">
              ${l0(s ?? 0, s == null ? "5h (—)" : "5h Bucket", o, 68)}
              ${l0(c ?? 0, c == null ? "7d (—)" : "Weekly Pool", (i?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 68)}
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Burn Rate</div>
                <div class="ha-kpi-value sm agy-mt-2">${i?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="ha-kpi-label">Floor ${i?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Weekly Burn</div>
                <div class="ha-kpi-value sm agy-mt-2">${i?.session_weekly_burned_pct ?? 0}%</div>
                <div class="ha-kpi-label">Grace ${i?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          ` : C}

      <div class="ha-subtabs" role="tablist" aria-label="Quota and Pool sections">
        <button
          class="ha-subtab ${e.subTab === "pool" ? "active" : ""}"
          role="tab"
          aria-selected=${e.subTab === "pool" ? "true" : "false"}
          @click=${() => e.onSubTabChange("pool")}
        >
          Pool & Accounts (${r}/${n.length})
        </button>
        <button
          class="ha-subtab ${e.subTab === "usage" ? "active" : ""}"
          role="tab"
          aria-selected=${e.subTab === "usage" ? "true" : "false"}
          @click=${() => e.onSubTabChange("usage")}
        >
          Guardrails & Usage
        </button>
      </div>

      ${e.subTab === "pool" ? m6({
		instance: t,
		loaded: e.loaded,
		embedded: !0,
		filter: e.filter,
		sort: e.sort,
		query: e.query,
		busy: e.busy,
		switchingEmail: e.switchingEmail,
		onFilterChange: e.onFilterChange,
		onSortChange: e.onSortChange,
		onQueryChange: e.onQueryChange,
		onRefresh: e.onRefreshQuota,
		onAddAccount: e.onAddAccount,
		onSwitchAccount: e.onSwitchAccount,
		onLogoutAccount: e.onLogoutAccount
	}) : h6({
		instance: t,
		embedded: !0,
		status: e.status,
		usage: e.usage,
		loading: e.quotanapLoading,
		busy: e.busy || e.quotanapLoading,
		onAction: e.onQuotaAction,
		onRefreshUsage: e.onRefreshUsage,
		onExportUsage: e.onExportUsage
	})}
    </div>
  `;
}
function _6(e) {
	return f6({
		loaded: !!e._snap,
		instance: e._activeInst,
		busy: e._busy,
		modelsInfo: e._modelsInfo,
		nodeCount: e._snap?.instances.length ?? 0,
		onOpenChat: () => e._tab = "chat",
		onOpenPool: () => {
			e._tab = "quotapool", e._quotaSubTab = "pool", e._loadQuotaNap("status");
		},
		onOpenCluster: () => e._tab = "cluster",
		onOpenAdmin: (t) => {
			t && (e._selectedEntryId = t), e._tab = "admin", e._loadAdminSettings(t);
		},
		onRenameNode: (t) => {
			let n = e._snap?.instances.find((e) => e.entry_id === t)?.name || "", r = globalThis.prompt?.("Rename node", n)?.trim();
			r && r !== n && e._renameNode(t, r);
		},
		onForceQuota: (t) => void e._forceQuotaProbe(t),
		onRefreshQuota: (t) => void e._refreshQuota(t),
		onSyncModels: () => void e._loadSessions(),
		onForceUpdate: () => void e._forceUpdateAgy(),
		onModeChange: (t) => void e._updateRuntimeSetting({ mode: t }),
		onOsInstall: (t) => void e._installOsUpdates(t)
	});
}
function eb(e) {
	let t = e._activeInst;
	return e._snap ? t ? x`
    <div class="ha-tab-enter">
      <div class="ha-glass-card">
        <div class="ha-row-between">
          <div>
            <h3 class="ha-heading-sm">Instance Controls</h3>
            <div class="ha-hero-sub">Trigger manual diagnostics or restart the headless runtime.</div>
          </div>
          <button class="ha-ui-btn" ?disabled=${e._busy} @click=${() => e._restartInstance(t.entry_id)}>
            Restart Instance
          </button>
        </div>
      </div>
      ${t.last_diagnosis ? x`
            <div class="ha-glass-card">
              <div class="ha-row-between">
                <h3 class="ha-heading-sm">Latest Failure Diagnosis</h3>
                ${P(t.last_diagnosis.diag_id || "Diagnosed", "warn")}
              </div>
              <p class="agy-fs-sm agy-mt-8">${t.last_diagnosis.summary || t.last_diagnosis.root_cause || "No details."}</p>
            </div>
          ` : F({
		title: "No Recent Failure Diagnoses",
		subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies."
	})}
    </div>
  ` : C : ds(2, 96);
}
function tb(e) {
	let t = e._activeInst, n = e._snap?.fleet, r = (n?.auth_error_nodes?.length ?? 0) + Math.max(0, (n?.nodes_total ?? 0) - (n?.nodes_online ?? 0)), i = e._fleetCounts, a = (i?.needs_input ?? 0) + (i?.waiting_approval ?? 0) + (i?.blocked_quota ?? 0) + (i?.error ?? 0), o = [
		{
			id: "overview",
			label: "Overview",
			shortLabel: "Home",
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`
		},
		{
			id: "cluster",
			label: "Cluster",
			shortLabel: "Fleet",
			badge: r > 0 ? r : void 0,
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3h2v-3h2v3h2v2h-2v2h-2v-2h-2v-2z"/></svg>`
		},
		{
			id: "chat",
			label: "Hub",
			shortLabel: "Hub",
			badge: a > 0 ? a : void 0,
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`
		},
		{
			id: "quotapool",
			label: "Quota & Pool",
			shortLabel: "Quota",
			badge: t?.healthy_accounts ?? void 0,
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`
		},
		{
			id: "scrum",
			label: "Scrum",
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>`
		},
		{
			id: "admin",
			label: "Admin",
			shortLabel: "Admin",
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94a7.49 7.49 0 0 0 .05-.94 7.49 7.49 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.59-.22l-2.39.96a7.14 7.14 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.5.5 0 0 0-.59.22L2.74 8.87a.5.5 0 0 0 .12.61l2.03 1.58c-.03.31-.05.63-.05.94s.02.63.05.94l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.5.5 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>`
		},
		{
			id: "diagnostics",
			label: "Logs",
			icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>`
		}
	];
	return x`
    ${ho({
		host: e,
		title: "Antigravity",
		icon: S`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`,
		actions: x`
    ${t ? x`<span class="pulse-wrap">${function(e, t) {
			return x`
    <span class="ha-pulse">
      <span class="ha-pulse-dot ${e ? "" : "off"}" aria-hidden="true"></span>
      <span>${t ?? (e ? "Connected" : "Offline")}</span>
    </span>
  `;
		}(t.healthy, t.healthy ? "Online" : "Offline")}</span>` : C}
    <button class="ha-icon-btn" title="Quick Search (Ctrl+K)" aria-label="Command Palette" @click=${() => {
			e._cmdOpen = !0, e._cmdQuery = "";
		}}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    </button>
    <span class="desktop-theme-wrap">${function(e, t) {
			let n = rr(e);
			return x`
    <faserf-theme-switch
      .theme=${n.theme}
      .oled=${n.oled}
      @change=${(t) => {
				ir(t.detail.theme, t.detail.oled, {
					root: e,
					persist: !0
				}), e.requestUpdate?.();
			}}
    ></faserf-theme-switch>
  `;
		}(e)}</span>
    <button class="ha-icon-btn mobile-theme-btn" title="Switch Theme" aria-label="Switch Theme" @click=${() => e._cycleTheme()}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    </button>
    <button class="ha-icon-btn" ?disabled=${e._busy} title="Refresh" aria-label="Refresh" @click=${() => e._load()}>
      <svg class=${e._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
      </svg>
    </button>
  `,
		showBack: e._tab !== "overview",
		onBack: () => e._tab = "overview"
	})}
    <div class="ha-content">
      ${function(e) {
		let t = e._snap?.instances ?? [];
		return t.length <= 1 ? C : x`
    <div class="instance-bar" role="tablist" aria-label="Fleet Instances">
      ${t.map((t) => x`
          <button
            class="ha-chip ${e._activeInst?.entry_id === t.entry_id ? "active" : ""}"
            @click=${() => {
			e._selectedEntryId = t.entry_id, e._tab === "quotapool" && e._loadQuotaNap("status");
		}}
          >
            ${t.healthy ? "●" : "○"} ${t.name}
          </button>
        `)}
    </div>
  `;
	}(e)}
      ${e._tab === "overview" ? _6(e) : e._tab === "cluster" ? u6({
		loaded: !!e._snap,
		instances: e._snap?.instances ?? [],
		fleet: e._snap?.fleet,
		busy: e._busy,
		onSyncTokens: () => void e._clusterSyncTokens(),
		onRebalance: () => void e._clusterRebalance(),
		onRefreshNode: (t) => void e._refreshQuota(t),
		onForceQuota: (t) => void e._forceQuotaProbe(t),
		onRenameNode: (t) => {
			let n = e._snap?.instances.find((e) => e.entry_id === t)?.name || "", r = globalThis.prompt?.("Rename node", n)?.trim();
			r && r !== n && e._renameNode(t, r);
		},
		onSwitchNode: (t) => void e._clusterSwitchNode(t),
		onSelectNode: (t) => {
			e._selectedEntryId = t, e._tab = "quotapool", e._quotaSubTab = "pool", e._loadQuotaNap("status");
		}
	}) : e._tab === "chat" ? t6({
		subTab: e._chatSubTab,
		onSubTabChange: (t) => {
			e._chatSubTab = t, t === "builtin" && !e._sessions.length && e._loadSessions(), t === "fleet" && e._loadFleetSessions();
		},
		commandCenter: {
			sessions: e._fleetSessions,
			counts: e._fleetCounts,
			triageFilter: e._fleetTriageFilter,
			sourceFilter: e._fleetSourceFilter,
			nodeFilter: e._fleetNodeFilter,
			search: e._sessionSearch,
			activeSessionId: e._activeSessionId,
			expandedSwarms: e._expandedSwarms,
			messages: e._messages,
			draft: e._chatDraft,
			sending: e._chatSending,
			loading: e._fleetLoading,
			loadingHistory: e._historyLoading,
			dictating: e._dictating,
			onTriageFilter: (t) => e._fleetTriageFilter = t,
			onSourceFilter: (t) => e._fleetSourceFilter = t,
			onNodeFilter: (t) => e._fleetNodeFilter = t,
			onSearch: (t) => e._sessionSearch = t,
			onSelectSession: (t) => {
				t.node_entry_id && (e._selectedEntryId = t.node_entry_id), e._selectSession(t.session_id);
			},
			onToggleSwarm: (t) => e._toggleSwarm(t),
			onAnswerOption: (t, n, r) => void e._answerFleet(t, {
				option_indices: [n],
				text: r
			}),
			onApprove: (t, n) => void e._answerFleet(t, { approve: n }),
			onLifecycle: (t, n) => void e._fleetLifecycle(t, n),
			onDraftChange: (t) => e._chatDraft = t,
			onSend: () => void e._sendPrompt(),
			onVoiceDictate: () => e._voiceDictate(),
			onNewSession: () => {
				e._activeSessionId = "", e._messages = [];
			},
			onRefresh: () => void e._loadFleetSessions()
		},
		onCopyUrl: (t) => {
			navigator.clipboard?.writeText(t), e._msg = "Remote link copied.";
		},
		instance: t,
		sessions: e._sessions,
		activeSessionId: e._activeSessionId,
		sessionSearch: e._sessionSearch,
		totalSessions: e._sessionsTotal,
		emptyCount: e._sessionsEmptyCount,
		showEmpty: e._showEmptySessions,
		collapsedGroups: e._collapsedGroups,
		loadingSessions: e._sessionsLoading,
		loadingHistory: e._historyLoading,
		readOnlyActive: e._readOnlyActive,
		onToggleEmpty: (t) => {
			e._showEmptySessions = t, e._loadSessions();
		},
		onToggleGroup: (t) => e._toggleGroup(t),
		onSearchChange: (t) => e._onSessionSearchChange(t),
		onSelectSession: (t) => void e._selectSession(t),
		onNewSession: () => {
			e._activeSessionId = "", e._readOnlyActive = !1, e._messages = [];
		},
		onMobileBack: () => e._activeSessionId = "",
		onPinSession: (t, n) => void e._sessionAction("pin", t, { pinned: n }),
		onRenameSession: (t, n) => {
			let r = globalThis.prompt?.("Rename conversation", n)?.trim();
			r && r !== n && e._sessionAction("rename", t, { title: r });
		},
		onDeleteSession: (t) => void e._sessionAction("delete", t),
		onCompactSession: (t) => void e._compactSession(t),
		messages: e._messages,
		draft: e._chatDraft,
		sending: e._chatSending,
		onDraftChange: (t) => e._chatDraft = t,
		onSend: () => void e._sendPrompt(),
		cleanupOpen: e._cleanupOpen,
		cleanupBusy: e._cleanupBusy,
		cleanupIngestPgvector: e._cleanupIngestPgvector,
		cleanupResult: e._cleanupResult,
		onToggleCleanup: () => e._cleanupOpen = !e._cleanupOpen,
		onToggleCleanupIngest: (t) => e._cleanupIngestPgvector = t,
		onRunCleanup: (t) => void e._runCleanup(t),
		cliVersion: t?.version
	}) : e._tab === "quotapool" ? g6({
		instance: t,
		fleet: e._snap?.fleet,
		loaded: !!e._snap,
		subTab: e._quotaSubTab,
		onSubTabChange: (t) => {
			e._quotaSubTab = t, t === "usage" && (e._loadQuotaNap("status"), e._loadUsage());
		},
		status: e._quotanap,
		usage: e._usage,
		quotanapLoading: e._quotanapLoading,
		busy: e._busy,
		filter: e._poolFilter,
		sort: e._poolSort,
		query: e._poolQuery,
		switchingEmail: e._switchingEmail,
		onFilterChange: (t) => e._poolFilter = t,
		onSortChange: (t) => e._poolSort = t,
		onQueryChange: (t) => e._poolQuery = t,
		onRefreshQuota: () => void e._refreshQuota(t?.entry_id),
		onAddAccount: () => void e._openOAuthModal(),
		onSwitchAccount: (t) => void e._switchAccount(t),
		onLogoutAccount: (t) => void e._logoutAccount(t),
		onQuotaAction: (t) => void e._loadQuotaNap(t),
		onRefreshUsage: () => void e._loadUsage(),
		onExportUsage: () => e._exportUsage()
	}) : e._tab === "scrum" ? x`<agy-scrum-tab .hass=${e.hass}></agy-scrum-tab>` : e._tab === "admin" ? o3({
		loaded: !!e._snap,
		instances: e._snap?.instances ?? [],
		selected: t,
		settings: e._adminSettings,
		loading: e._adminLoading,
		saving: e._adminSaving,
		busy: e._busy,
		error: e._adminError,
		renameDraft: e._adminRenameDraft,
		cliJson: e._adminCliJson,
		mcpName: e._adminMcpName,
		mcpType: e._adminMcpType,
		mcpTarget: e._adminMcpTarget,
		onSelectNode: (t) => void e._loadAdminSettings(t),
		onReload: () => void e._loadAdminSettings(t?.entry_id),
		onRenameDraft: (t) => e._adminRenameDraft = t,
		onRenameSave: () => void e._renameNode(t?.entry_id),
		onToggleCluster: (n) => void e._saveAdminSettings({ cluster_enabled: n }, t?.entry_id),
		onTogglePrimary: (n) => void e._saveAdminSettings({ is_primary_node: n }, t?.entry_id),
		onForceQuota: (t) => void e._forceQuotaProbe(t),
		onSwitchAccount: (t) => void e._switchAccount(t),
		onSyncCluster: () => void e._clusterSyncTokens(),
		onRebalanceCluster: () => void e._clusterRebalance(),
		onCliJsonChange: (t) => e._adminCliJson = t,
		onSaveCliField: (n) => void e._saveAdminSettings({ agy_settings: n }, t?.entry_id),
		onSaveCliJson: () => {
			try {
				let n = JSON.parse(e._adminCliJson || "{}");
				e._saveAdminSettings({ agy_settings: n }, t?.entry_id);
			} catch {
				e._err = "Invalid CLI settings JSON.";
			}
		},
		onAction: (n, r) => void e._runAdminAction(n, r, t?.entry_id),
		onMcpField: (t, n) => {
			t === "name" ? e._adminMcpName = n : t === "type" ? e._adminMcpType = n === "stdio" ? "stdio" : "http" : e._adminMcpTarget = n;
		},
		onAddMcp: () => {
			let n = e._adminMcpTarget.trim();
			e._runAdminAction("mcp_add", {
				name: e._adminMcpName.trim(),
				target: n
			}, t?.entry_id), e._adminMcpName = "", e._adminMcpTarget = "";
		},
		onOsCheck: (t) => void e._checkOsUpdates(t),
		onOsInstall: (t) => void e._installOsUpdates(t),
		onOsSkip: (t, n) => void e._skipOsUpdates(t, n),
		providersStatus: e._providersStatus,
		onSyncProviders: (t) => void e._syncProviders(t)
	}) : e._tab === "diagnostics" ? eb(e) : x`
                      <div class="ha-subtabs">
                        <button class="ha-subtab ${e._sysTab === "config" ? "active" : ""}" @click=${() => e._openSystem("config")}>
                          Integration Config
                        </button>
                        <button class="ha-subtab ${e._sysTab === "about" ? "active" : ""}" @click=${() => e._openSystem("about")}>
                          About & Credits
                        </button>
                      </div>
                      ${e._sysTab === "config" ? o0(_2.domain, e._cfg, (t, n) => {
		let r = {
			...e._cfg.values,
			[t]: n
		};
		e._cfg = {
			...e._cfg,
			values: r,
			dirty: n1(e._cfg.initialValues, r)
		};
	}, () => void e._saveConfig(), (t) => void e._loadConfig(t), e, {
		meta: _2,
		hass: e.hass,
		locale: e.hass?.locale?.language?.toLowerCase().startsWith("de") || e.hass?.language?.toLowerCase().startsWith("de") ? "de" : "en",
		onToggleInfo: (t) => e._cfg = {
			...e._cfg,
			openInfoKeys: {
				...e._cfg.openInfoKeys,
				[t]: !e._cfg.openInfoKeys?.[t]
			}
		},
		onToggleSecret: (t) => e._cfg = {
			...e._cfg,
			revealedSecrets: {
				...e._cfg.revealedSecrets,
				[t]: !e._cfg.revealedSecrets?.[t]
			}
		},
		onSelectMenu: (t) => void e._saveConfig({ next_step_id: t }),
		onBackStep: () => void e._loadConfig(e._cfg.selectedEntryId),
		onOpenReadme: (t) => {
			e._about = {
				...e._about,
				subTab: "readme",
				readmeSectionId: t
			}, e._openSystem("about");
		},
		onReloadEntry: (t) => void e._reloadEntry(t),
		onNavigateHa: (e) => fo(e),
		onCopyDeepLink: (e) => {
			navigator.clipboard?.writeText(e);
		}
	}) : _s(_2, e._about, (t) => {
		e._about = {
			...e._about,
			...t
		}, ts({
			tab: "system",
			sysTab: "about",
			aboutSubTab: e._about.subTab,
			readmeSectionId: e._about.readmeSectionId
		}), t.subTab === "issues" && !e._about.issues && !e._about.issuesLoading && e._loadIssues();
	}, () => void e._loadIssues(), {
		locale: e.hass?.locale?.language?.toLowerCase().startsWith("de") || e.hass?.language?.toLowerCase().startsWith("de") ? "de" : "en",
		onNavigateHa: (e) => fo(e),
		onCopyText: (e) => {
			navigator.clipboard?.writeText(e);
		},
		onOpenSettings: () => e._openSystem("config")
	})}
                    `}
    </div>
    ${go(o, e._tab === "system" ? "overview" : e._tab, (t) => {
		e._tab = t, e._scrollChrome?.reveal(), t === "quotapool" && (e._loadQuotaNap("status"), e._loadUsage()), t === "admin" && e._loadAdminSettings(), t === "chat" && e._chatSubTab === "builtin" && e._loadSessions();
	}, "Antigravity sections", {
		active: e._tab === "system",
		label: "Config & About",
		onClick: () => {
			e._scrollChrome?.reveal(), e._openSystem(e._sysTab);
		}
	})}
    ${e._oauthOpen ? ps({
		open: !0,
		title: "Sign in with Google",
		onClose: () => e._oauthOpen = !1,
		body: x`
            <div class="ha-stack">
              ${e._oauthStatus ? x`<div class="ha-muted">${e._oauthStatus}</div>` : C}
              ${e._oauthError ? x`
                    <div class="ha-text-neg agy-fs-sm">${e._oauthError}</div>
                    <div>
                      <button class="ha-ui-btn" ?disabled=${e._oauthBusy} @click=${() => void e._openOAuthModal()}>
                        Retry
                      </button>
                    </div>
                  ` : C}
              ${e._oauthUrl ? x`<a class="ha-ui-btn primary" href=${e._oauthUrl} target="_blank" rel="noopener noreferrer">Open Google Sign-In ↗</a>` : C}
              <input
                type="text"
                class="ha-input full"
                placeholder="Paste authorization code or callback URL…"
                .value=${e._oauthCode}
                @input=${(t) => e._oauthCode = t.target.value}
              />
              <div class="ha-btn-row end">
                <button class="ha-ui-btn" @click=${() => e._oauthOpen = !1}>Cancel</button>
                <button class="ha-ui-btn primary" ?disabled=${e._oauthBusy || !e._oauthCode.trim()} @click=${() => void e._submitOAuthCode()}>Verify & Link</button>
              </div>
            </div>
          `
	}) : C}
    ${uy({
		open: e._cmdOpen,
		query: e._cmdQuery,
		onQuery: (t) => e._cmdQuery = t,
		onClose: () => e._cmdOpen = !1,
		items: [
			{
				id: "tab-overview",
				title: "Overview",
				group: "Navigate",
				run: () => e._tab = "overview"
			},
			{
				id: "tab-cluster",
				title: "Cluster Fleet Overview",
				group: "Navigate",
				run: () => e._tab = "cluster"
			},
			{
				id: "tab-chat",
				title: "Remote Workspace",
				group: "Navigate",
				run: () => {
					e._tab = "chat", e._chatSubTab = "remote";
				}
			},
			{
				id: "tab-chat-builtin",
				title: "Built-in Chat & Sessions",
				group: "Navigate",
				run: () => {
					e._tab = "chat", e._chatSubTab = "builtin", e._loadSessions();
				}
			},
			{
				id: "tab-accounts",
				title: "Quota & Pool — Accounts",
				group: "Navigate",
				run: () => {
					e._tab = "quotapool", e._quotaSubTab = "pool", e._loadQuotaNap("status");
				}
			},
			{
				id: "tab-quotanap",
				title: "Quota & Pool — Guardrails & Usage",
				group: "Navigate",
				run: () => {
					e._tab = "quotapool", e._quotaSubTab = "usage", e._loadQuotaNap("status"), e._loadUsage();
				}
			},
			{
				id: "tab-scrum",
				title: "Scrum Board",
				group: "Navigate",
				run: () => e._tab = "scrum"
			},
			{
				id: "tab-admin",
				title: "Admin Control Center",
				group: "Navigate",
				run: () => {
					e._tab = "admin", e._loadAdminSettings();
				}
			},
			{
				id: "act-sync-tokens",
				title: "Sync Cluster Tokens",
				group: "Action",
				run: () => void e._clusterSyncTokens()
			},
			{
				id: "act-rebalance",
				title: "Rebalance Cluster Accounts",
				group: "Action",
				run: () => void e._clusterRebalance()
			},
			{
				id: "act-refresh",
				title: "Refresh Account Pool",
				group: "Action",
				run: () => void e._refreshQuota(t?.entry_id)
			},
			{
				id: "act-oauth",
				title: "Add Google Account (OAuth)",
				group: "Action",
				run: () => void e._openOAuthModal()
			},
			{
				id: "act-poll",
				title: "Poll QuotaNap Now",
				group: "Action",
				run: () => void e._loadQuotaNap("poll")
			},
			{
				id: "act-update",
				title: "Force Update agy CLI",
				group: "Action",
				run: () => void e._forceUpdateAgy()
			}
		]
	})}
    ${u0(e._err || e._msg, e._err ? "err" : "ok", void 0, void 0, () => {
		e._err = "", e._msg = "";
	})}
  `;
}
// panel/src/panel-session-actions.ts
async function nb(e, t) {
	let n = e._activeInst;
	if (e.hass && n) {
		e._sessionsLoading = !0;
		try {
			let r = (t ?? e._sessionSearch).trim(), i = await e.hass.callWS({
				type: "agy_headless/sessions",
				entry_id: n.entry_id,
				include_empty: e._showEmptySessions,
				limit: 200,
				...r ? { q: r } : {}
			}), a = Array.isArray(i?.sessions) ? i.sessions : [];
			e._sessionsTotal = Number(i?.total ?? a.length), e._sessionsEmptyCount = Number(i?.empty_count ?? 0), e._sessions = a.map((e, t) => ({
				id: String(e.id || e.session_id || e.sessionId || `s-${t}`),
				title: String(e.title || e.name || `Chat ${t + 1}`),
				subtitle: String(e.subtitle || e.summary || e.cwd || e.project || ""),
				group: String(e.group || e.project || "CLI Project"),
				stepCount: typeof e.step_count == "number" ? e.step_count : void 0,
				readOnly: !!e.read_only,
				source: e.source ? String(e.source) : void 0,
				meta: e.updated_at ? String(e.updated_at).slice(5, 16).replace("T", " ") : void 0,
				pinned: !!e.pinned
			})), i?.models && (e._modelsInfo = i.models), i?.settings && (e._settingsInfo = i.settings);
		} catch {
			e._sessions = [];
		} finally {
			e._sessionsLoading = !1;
		}
	}
}
function rb() {
	return {
		needs_input: 0,
		waiting_approval: 0,
		blocked_quota: 0,
		error: 0,
		running: 0,
		done: 0,
		idle: 0,
		archived: 0,
		total: 0
	};
}
function ib(e) {
	let t = rb();
	for (let n of e) n.archived || n.triage_state === "archived" ? t.archived += 1 : t.total += 1, n.triage_state in t && n.triage_state !== "archived" && (t[n.triage_state] += 1);
	return t;
}
async function ab(e) {
	if (e.hass) {
		e._fleetLoading = !0;
		try {
			let t = await e.hass.callWS({
				type: "agy_headless/fleet_sessions",
				include_archived: !0,
				limit: 200
			}), n = Array.isArray(t?.sessions) ? t.sessions : [];
			e._fleetSessions = n, e._fleetCounts = t?.counts ?? ib(n);
		} catch {
			await nb(e);
			let t = (e._sessions || []).map((t) => ({
				session_id: t.id,
				id: t.id,
				source: "agy",
				node_entry_id: e._activeInst?.entry_id ?? "",
				node_name: e._activeInst?.name ?? "",
				project: t.group ?? "",
				title: t.title,
				triage_state: "idle",
				summary_1l: t.subtitle ?? "",
				summary_source: "local_heuristic",
				pinned: t.pinned,
				child_session_ids: []
			}));
			e._fleetSessions = t, e._fleetCounts = ib(t);
		} finally {
			e._fleetLoading = !1;
		}
	}
}
async function ob(e) {
	let t = e.hass?.connection?.subscribeMessage;
	if (t && !e._fleetUnsub) try {
		e._fleetUnsub = await t((t) => {
			if (t?.type === "fleet_sessions_delta" && t?.session?.session_id) {
				let n = t.session, r = e._fleetSessions ?? [], i = r.findIndex((e) => e.session_id === n.session_id), a = i >= 0 ? [
					...r.slice(0, i),
					n,
					...r.slice(i + 1)
				] : [n, ...r];
				e._fleetSessions = a, e._fleetCounts = t.counts ?? ib(a);
			}
		}, { type: "agy_headless/subscribe_fleet" });
	} catch {
		e._fleetUnsub = void 0;
	}
}
async function sb(e, t, n) {
	if (e.hass) try {
		let r = await e.hass.callWS({
			type: "agy_headless/answer_session",
			session_id: t.session_id,
			entry_id: t.node_entry_id || e._activeInst?.entry_id,
			source: t.source,
			...n
		});
		r?.ok === !1 ? e._err = r.error || "Answer failed." : await ab(e);
	} catch (t) {
		e._err = t instanceof Error ? t.message : String(t);
	}
}
async function cb(e, t, n, r) {
	if (e.hass) try {
		let i = await e.hass.callWS({
			type: "agy_headless/session_lifecycle",
			session_id: t.session_id,
			action: n,
			entry_id: t.node_entry_id || e._activeInst?.entry_id,
			source: t.source,
			...r
		});
		i?.ok === !1 ? e._err = i.error || `Action ${n} failed.` : await ab(e);
	} catch (t) {
		e._err = t instanceof Error ? t.message : String(t);
	}
}
async function lb(e, t) {
	e._activeSessionId = t;
	let n = e._activeInst;
	if (!e.hass || !n || !t) {
		e._messages = [], e._readOnlyActive = !1;
		return;
	}
	let r = e._sessions.find((e) => e.id === t);
	e._readOnlyActive = !!r?.readOnly, e._historyLoading = !0, e._messages = [];
	try {
		let i = await e.hass.callWS({
			type: "agy_headless/session_history",
			entry_id: n.entry_id,
			session_id: t,
			limit: 200
		});
		e._readOnlyActive = !!(i?.read_only ?? r?.readOnly), e._messages = Array.isArray(i?.messages) ? i.messages : [];
	} catch (t) {
		e._err = `Failed to load chat history: ${t instanceof Error ? t.message : String(t)}`;
	} finally {
		e._historyLoading = !1;
	}
}
async function ub(e, t, n, r) {
	let i = e._activeInst;
	if (e.hass && i && (t !== "delete" || globalThis.confirm?.("Delete this conversation?"))) try {
		let a = await e.hass.callWS({
			type: "agy_headless/session_action",
			entry_id: i.entry_id,
			action: t,
			session_id: n,
			...r
		});
		a?.ok ? (t === "delete" && e._activeSessionId === n && (e._activeSessionId = "", e._messages = []), await e._loadSessions()) : e._err = a?.error || `Session ${t} failed.`;
	} catch (t) {
		e._err = t instanceof Error ? t.message : String(t);
	}
}
async function db(e, t) {
	let n = e._activeInst;
	if (e.hass && n && t && !e._switchingEmail) {
		e._switchingEmail = t, e._err = "";
		try {
			let r = await e.hass.callWS({
				type: "agy_headless/switch_account",
				entry_id: n.entry_id,
				account: t
			});
			r?.ok ? (e._msg = `Switched active account to ${t}`, await e._load(!0)) : e._err = `Switch failed: ${r?.error || "unknown error"}`;
		} catch (t) {
			e._err = `Switch failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._switchingEmail = "";
		}
	}
}
async function fb(e, t) {
	let n = e._activeInst;
	if (e.hass && n && t && globalThis.confirm?.(`Remove Google account ${t} from ${n.name}?`)) {
		e._switchingEmail = t, e._err = "";
		try {
			let r = await e.hass.callWS({
				type: "agy_headless/logout_account",
				entry_id: n.entry_id,
				account: t
			});
			r?.ok ? (e._msg = `Removed account ${t}`, await e._load(!0)) : e._err = `Remove failed: ${r?.error || "unknown error"}`;
		} catch (t) {
			e._err = `Remove failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._switchingEmail = "";
		}
	}
}
async function pb(e) {
	let t = e._activeInst;
	if (e.hass && t) {
		e._busy = !0;
		try {
			let n = await e.hass.callWS({
				type: "agy_headless/update_settings",
				entry_id: t.entry_id,
				action: "force_update"
			});
			n?.ok ? e._msg = "Antigravity CLI update triggered." : e._err = n?.error || "CLI update failed.";
		} catch (t) {
			e._err = t instanceof Error ? t.message : String(t);
		} finally {
			e._busy = !1;
		}
	}
}
async function mb(e, t) {
	let n = e._activeInst;
	if (e.hass && n) try {
		let r = await e.hass.callWS({
			type: "agy_headless/update_settings",
			entry_id: n.entry_id,
			updates: t
		});
		r?.ok ? e._msg = "Runtime setting saved." : e._err = r?.error || "Failed to update setting.";
	} catch (t) {
		e._err = t instanceof Error ? t.message : String(t);
	}
}
async function hb(e) {
	let t = e._activeInst;
	if (e.hass && t) try {
		let n = await e.hass.callWS({
			type: "agy_headless/usage",
			entry_id: t.entry_id
		});
		n?.summary && (e._usage = n.summary);
	} catch {}
}
function gb(e) {
	let t = new Blob([JSON.stringify(e._usage ?? {}, null, 2)], { type: "application/json" }), n = URL.createObjectURL(t), r = document.createElement("a");
	r.href = n, r.download = `antigravity-usage-${e._activeInst?.name || "node"}.json`, r.click(), URL.revokeObjectURL(n);
}
async function _b(e) {
	let t = e._activeInst;
	if (e.hass && t) {
		e._oauthOpen = !0, e._oauthError = "", e._oauthUrl = "", e._oauthCode = "", e._oauthStatus = "Generating Google OAuth sign-in link…", e._oauthBusy = !0;
		try {
			let n = await e.hass.callWS({
				type: "agy_headless/oauth_login",
				action: "start",
				entry_id: t.entry_id
			});
			n?.url ? (e._oauthUrl = n.url, e._oauthStatus = "Open the link below, sign in, and paste the code or callback URL.") : (e._oauthError = n?.error || "Could not generate Google OAuth URL.", e._oauthStatus = "");
		} catch (t) {
			e._oauthError = t instanceof Error ? t.message : String(t), e._oauthStatus = "";
		} finally {
			e._oauthBusy = !1;
		}
	}
}
async function e8(e) {
	let t = e._activeInst, n = e._oauthCode.trim();
	if (e.hass && t && n) {
		e._oauthBusy = !0, e._oauthError = "";
		try {
			let r = await e.hass.callWS({
				type: "agy_headless/oauth_login",
				action: "code",
				code: n,
				entry_id: t.entry_id
			});
			r?.ok ? (e._oauthOpen = !1, e._msg = "Google account linked successfully.", await e._load(!0)) : e._oauthError = r?.error || "Verification failed.";
		} catch (t) {
			e._oauthError = t instanceof Error ? t.message : String(t);
		} finally {
			e._oauthBusy = !1;
		}
	}
}
async function t8(e, t) {
	let n = e._activeInst;
	if (e.hass && n) {
		e._quotanapLoading = !0;
		try {
			let r = await e.hass.callWS({
				type: "agy_headless/quotanap_action",
				action: t,
				entry_id: n.entry_id
			});
			e._quotanap = r.status ? {
				...r.status,
				offline: r.offline,
				error: r.error
			} : r, t === "checkpoint" && (e._msg = "QuotaNap checkpoint saved."), t === "poll" && (e._msg = "QuotaNap poll completed.");
		} catch (t) {
			e._err = t instanceof Error ? t.message : String(t);
		} finally {
			e._quotanapLoading = !1;
		}
	}
}
async function n8(e, t) {
	if (e.hass) {
		e._busy = !0, e._err = "";
		try {
			await e.hass.callService("agy_headless", "refresh_quota", t ? {
				entry_id: t,
				force: !0
			} : { force: !0 }), e._msg = "Quota refresh triggered.", await e._load();
		} catch (t) {
			e._err = `Refresh failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function r8(e, t) {
	if (e.hass) {
		e._busy = !0, e._err = "";
		try {
			await e.hass.callService("agy_headless", "restart_instance", { entry_id: t }), e._msg = "Instance restart requested.";
		} catch (t) {
			e._err = `Restart failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function i8(e, t) {
	let n = e._activeInst;
	if (e.hass && n && t) {
		e._busy = !0, e._err = "";
		try {
			let r = await e.hass.callWS({
				type: "agy_headless/compact_session",
				entry_id: n.entry_id,
				session_id: t
			});
			r?.ok === !1 ? e._err = `Compact failed: ${r.error || "unknown error"}` : (e._msg = "Session context compacted.", await e._selectSession(t));
		} catch (t) {
			e._err = `Compact failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._busy = !1;
		}
	}
}
async function a8(e) {
	let t = e._activeInst, n = e._chatDraft.trim();
	if (!e.hass || !t || !n || e._chatSending) return;
	let r = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	}), i = `u-${Date.now()}`;
	e._messages = [...e._messages, {
		id: i,
		role: "user",
		author: "You",
		text: n,
		timestamp: r,
		status: "sending"
	}], e._chatDraft = "", e._chatSending = !0;
	try {
		await e.hass.callService("agy_headless", "dispatch_thread", {
			entry_id: t.entry_id,
			title: "Panel Dispatch",
			prompt: n
		}), e._messages = e._messages.map((e) => e.id === i ? {
			...e,
			status: "sent"
		} : e), await e._load();
		let a = e._activeInst?.last_task_summary;
		a && (e._messages = [...e._messages, {
			id: `a-${Date.now()}`,
			role: "assistant",
			author: "Antigravity",
			text: a,
			timestamp: r
		}]);
	} catch (t) {
		e._messages = e._messages.map((e) => e.id === i ? {
			...e,
			status: "error"
		} : e), e._err = `Dispatch failed: ${t instanceof Error ? t.message : String(t)}`;
	} finally {
		e._chatSending = !1;
	}
}
// panel/src/panel-styles.ts
var o8 = [
	iy,
	uo,
	ls,
	s0,
	oy,
	cs,
	t1,
	f2,
	...p_,
	o`
    .agy-badge-dim { opacity: 0.7; margin-left: 4px; }
    .agy-dim { opacity: 0.8; }
    .agy-center { text-align: center; }
    .agy-m-0 { margin: 0; }
    .agy-mb-0 { margin-bottom: 0; }
    .agy-mb-4 { margin-bottom: 4px; }
    .agy-mb-6 { margin-bottom: 6px; }
    .agy-mb-8 { margin-bottom: 8px; }
    .agy-mb-10 { margin-bottom: 10px; }
    .agy-mb-12 { margin-bottom: 12px; }
    .agy-mt-2 { margin-top: 2px; }
    .agy-mt-4 { margin-top: 4px; }
    .agy-mt-8 { margin-top: 8px; }
    .agy-mt-12 { margin-top: 12px; }
    .agy-mt-16 { margin-top: 16px; }
    .agy-ml-6 { margin-left: 6px; }
    .agy-my-reset { margin: 4px 0 10px; }
    .agy-fs-xs { font-size: 0.74rem; }
    .agy-fs-xs2 { font-size: 0.78rem; }
    .agy-fs-sm { font-size: 0.86rem; }
    .agy-fs-sm2 { font-size: 0.84rem; }
    .agy-fs-sm3 { font-size: 0.8rem; }
    .agy-fs-md { font-size: 0.95rem; }
    .agy-fs-md2 { font-size: 0.88rem; }
    .agy-fw-600 { font-weight: 600; }
    .agy-fw-700 { font-weight: 700; }
    .agy-lh { line-height: 1.45; }
    .agy-gap-5 { display: flex; gap: 5px; }
    .agy-gap-10 { gap: 10px; }
    .agy-wrap { flex-wrap: wrap; }
    .agy-flex-90 { flex: 1 1 90px; }
    .agy-flex-140 { flex: 2 1 140px; }
    .agy-flex-180 { flex: 1 1 180px; }
    .agy-basis-180 { flex: 1 1 180px; }
    .agy-divider-lg { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--ha-ui-glass-border); }
    .agy-list-row { padding: 6px 0; border-top: 1px solid var(--ha-ui-glass-border); }
    .agy-body-text { margin: 8px 0 0; font-size: 0.88rem; line-height: 1.45; }
    .agy-card-eq { justify-content: space-between; margin: 0; }
    .agy-card-compact { padding: 10px 14px; margin: 0; }
    .agy-card-stats { padding: 12px 16px; margin: 0; }
    .agy-card-title { display: block; font-size: 0.98rem; margin-top: 4px; }
    .pool-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
    @media (min-width: 680px) {
      .pool-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .quota-track {
      height: 8px;
      border-radius: 999px;
      background: var(--surface-2);
      overflow: hidden;
      margin-top: 10px;
    }
    .quota-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--accent);
      transition: width 320ms var(--ha-ui-spring);
    }
    .quota-fill.warn {
      background: var(--warn);
    }
    :is(button, a, input, select, textarea, [tabindex]):focus-visible {
      outline: 2px solid var(--accent, #3b82f6);
      outline-offset: 2px;
    }
    .quota-fill.neg {
      background: var(--neg);
    }
    .ha-row-between {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .instance-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 10px;
      margin-bottom: 8px;
    }
    .pool-card.is-active {
      border-color: color-mix(in srgb, var(--accent) 45%, var(--ha-ui-glass-border));
    }
    .pool-card.is-banned {
      opacity: 0.78;
    }
    .pool-card-head {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .pool-email {
      font-size: 0.9rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .pool-pills {
      display: flex;
      gap: 5px;
      align-items: center;
      flex-wrap: wrap;
    }
    .pool-card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--ha-ui-glass-border);
    }
    .ha-topbar-right {
      flex-shrink: 0;
      flex-wrap: nowrap;
      gap: 2px;
    }
    .ha-theme-pills {
      flex-wrap: nowrap;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .desktop-theme-wrap {
      display: none;
    }
    .mobile-theme-btn {
      display: inline-flex;
    }
    @media (min-width: 720px) {
      .desktop-theme-wrap {
        display: inline-flex;
      }
      .mobile-theme-btn {
        display: none;
      }
    }
    @media (max-width: 519px) {
      .pulse-wrap {
        display: inline-flex;
        align-items: center;
        font-size: 0;
      }
      .ha-dock .ha-nav-strip {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        justify-content: flex-start;
        scrollbar-width: none;
        background: var(--faserf-surface, var(--surface));
        gap: 2px;
        padding-inline: 6px;
      }
      .ha-dock .ha-nav-strip button,
      .ha-dock .ha-nav-strip .ha-nav-btn {
        flex: 0 0 auto;
        min-width: max-content;
        white-space: nowrap;
        padding-inline: 10px;
      }
      .ha-dock .ha-nav-strip span {
        overflow: visible;
        text-overflow: clip;
        white-space: nowrap;
      }
      .ha-dock-action {
        background: var(--faserf-surface, var(--surface));
      }
      .ha-main,
      .ha-content {
        padding-bottom: 96px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
    }
    .cc-root { display: flex; flex-direction: column; gap: 12px; }
    .cc-num { font-variant-numeric: tabular-nums; }
    .cc-hero-strip { display: flex; flex-wrap: wrap; gap: 8px; }
    .cc-triage-chip, .cc-pill-btn, .cc-opt-btn, .cc-mini-btn, .cc-icon-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      min-height: var(--faserf-tap-min, 44px); padding: 0 12px; border-radius: 10px;
      border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.28)));
      background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e));
      color: var(--faserf-text, var(--primary-text-color)); font: inherit; font-size: 0.85rem;
      font-weight: 500; cursor: pointer;
      transition: background var(--faserf-spring-snappy-duration, 150ms) ease, border-color 150ms ease;
    }
    .cc-mini-btn, .cc-pill-btn { min-height: 36px; padding: 0 10px; font-size: 0.78rem; }
    .cc-triage-chip:focus-visible, .cc-pill-btn:focus-visible, .cc-opt-btn:focus-visible,
    .cc-mini-btn:focus-visible, .cc-icon-btn:focus-visible, .cc-card-main:focus-visible,
    .cc-search:focus-visible, .cc-select:focus-visible, .cc-input:focus-visible {
      outline: 2px solid var(--faserf-accent, var(--primary-color)); outline-offset: 2px;
    }
    .cc-triage-chip.is-active, .cc-pill-btn.is-active, .cc-opt-btn.is-recommended {
      background: var(--faserf-accent, var(--primary-color));
      color: var(--faserf-on-accent, #fff);
      border-color: var(--faserf-accent, var(--primary-color));
    }
    .cc-triage-chip.tone-warn { border-color: var(--warning-color, #f59e0b); }
    .cc-triage-count { opacity: 0.88; font-weight: 700; }
    .cc-opt-btn.is-danger, .cc-mini-btn.is-danger { border-color: var(--error-color, #ef4444); color: var(--error-color, #ef4444); }
    .cc-filter-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .cc-source-pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .cc-search, .cc-select, .cc-input {
      min-height: var(--faserf-tap-min, 44px); padding: 8px 12px; border-radius: 10px;
      border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.28)));
      background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e));
      color: var(--faserf-text, var(--primary-text-color)); font: inherit; font-size: 0.88rem;
    }
    .cc-search { flex: 1 1 200px; min-width: 160px; }
    .cc-split { display: grid; grid-template-columns: minmax(290px, 420px) 1fr; gap: 14px; align-items: start; }
    @media (max-width: 900px) { .cc-split { grid-template-columns: 1fr; } }
    .cc-list { display: flex; flex-direction: column; gap: 10px; max-height: 70dvh; overflow-y: auto; padding-right: 2px; }
    .cc-card {
      background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e));
      border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.24)));
      border-left: 4px solid var(--faserf-border, rgba(128,128,128,0.4));
      border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px;
    }
    .cc-card.is-selected { border-color: var(--faserf-accent, var(--primary-color)); border-left-color: var(--faserf-accent, var(--primary-color)); }
    .cc-card.is-child { margin-left: 14px; padding: 8px 10px; }
    .cc-state-needs_input, .cc-state-waiting_approval { border-left-color: var(--warning-color, #f59e0b); }
    .cc-state-error, .cc-state-blocked_quota { border-left-color: var(--error-color, #ef4444); }
    .cc-state-running { border-left-color: var(--faserf-accent, var(--primary-color)); }
    .cc-state-done { border-left-color: var(--success-color, #10b981); }
    .cc-card-head { display: flex; gap: 6px; align-items: flex-start; }
    .cc-card-main { flex: 1; min-width: 0; background: transparent; border: none; padding: 0; text-align: left; color: inherit; font: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 4px; }
    .cc-title-row { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
    .cc-title { font-weight: 600; font-size: 0.92rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cc-meta-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
    .cc-badge { font-size: 0.7rem; font-weight: 600; padding: 2px 6px; border-radius: 6px; background: var(--faserf-surface-2, rgba(128,128,128,0.14)); color: inherit; }
    .cc-badge-dim { opacity: 0.78; }
    .cc-badge-source { letter-spacing: 0.03em; }
    .cc-summary { font-size: 0.82rem; opacity: 0.88; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .cc-steps { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; opacity: 0.85; }
    .cc-progress-track { flex: 0 0 64px; height: 5px; border-radius: 999px; background: rgba(128,128,128,0.24); overflow: hidden; }
    .cc-progress-fill { height: 100%; background: var(--faserf-accent, var(--primary-color)); border-radius: 999px; }
    .cc-steps-active { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
    .cc-question-box, .cc-question-bar { border-radius: 10px; padding: 8px 10px; background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.35); display: flex; flex-direction: column; gap: 6px; }
    .cc-question-prompt { font-size: 0.82rem; font-weight: 500; }
    .cc-question-actions, .cc-actions-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .cc-children { display: flex; flex-direction: column; gap: 6px; border-top: 1px solid var(--faserf-border, rgba(128,128,128,0.2)); padding-top: 8px; }
    .cc-detail { background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e)); border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.24))); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; min-height: 420px; max-height: 70dvh; }
    .cc-detail-head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; border-bottom: 1px solid var(--faserf-border, rgba(128,128,128,0.2)); padding-bottom: 10px; }
    .cc-detail-title { font-weight: 600; font-size: 1rem; }
    .cc-detail-sub { font-size: 0.8rem; opacity: 0.78; }
    .cc-messages { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
    .cc-msg { padding: 8px 10px; border-radius: 10px; font-size: 0.86rem; line-height: 1.4; white-space: pre-wrap; word-break: break-word; background: rgba(128,128,128,0.1); }
    .cc-msg-user { align-self: flex-end; max-width: 85%; border: 1px solid var(--faserf-accent, var(--primary-color)); }
    .cc-msg-author { font-size: 0.7rem; font-weight: 700; opacity: 0.7; margin-bottom: 2px; text-transform: uppercase; }
    .cc-composer { display: flex; gap: 8px; align-items: flex-end; }
    .cc-input { flex: 1; resize: vertical; }
    .cc-icon-btn.is-recording { border-color: var(--error-color, #ef4444); color: var(--error-color, #ef4444); }
  `
], s8 = class extends E {
	constructor(...e) {
		super(...e), this._tab = "overview", this._chatSubTab = "fleet", this._fleetSessions = [], this._fleetCounts = rb(), this._fleetLoading = !1, this._fleetTriageFilter = "all", this._fleetSourceFilter = "all", this._fleetNodeFilter = "", this._expandedSwarms = /* @__PURE__ */ new Set(), this._dictating = !1, this._quotaSubTab = "pool", this._sysTab = "config", this._selectedEntryId = "", this._sessions = [], this._activeSessionId = "", this._sessionSearch = "", this._sessionsLoading = !1, this._sessionsTotal = 0, this._sessionsEmptyCount = 0, this._showEmptySessions = !1, this._collapsedGroups = /* @__PURE__ */ new Set(), this._historyLoading = !1, this._readOnlyActive = !1, this._cleanupOpen = !1, this._cleanupBusy = !1, this._cleanupIngestPgvector = !1, this._cleanupResult = "", this._usage = null, this._switchingEmail = "", this._modelsInfo = {}, this._settingsInfo = {}, this._cmdOpen = !1, this._cmdQuery = "", this._oauthOpen = !1, this._oauthStatus = "", this._oauthUrl = "", this._oauthCode = "", this._oauthError = "", this._oauthBusy = !1, this._onKeyDown = (e) => {
			(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && (e.preventDefault(), this._cmdOpen = !this._cmdOpen, this._cmdQuery = "");
		}, this._about = {
			subTab: "overview",
			readmeSectionId: _2.readmeSections[0]?.id ?? "overview"
		}, this._cfg = { values: {} }, this._quotanapLoading = !1, this._chatDraft = "", this._chatSending = !1, this._messages = [], this._busy = !1, this._msg = "", this._err = "", this._poolFilter = "all", this._poolSort = "priority", this._poolQuery = "", this._adminSettings = null, this._providersStatus = null, this._adminLoading = !1, this._adminSaving = !1, this._adminError = "", this._adminRenameDraft = "", this._adminCliJson = "{}", this._adminMcpName = "", this._adminMcpType = "http", this._adminMcpTarget = "";
	}
	get _activeInst() {
		let e = this._snap?.instances ?? [];
		if (e.length) return e.find((e) => e.entry_id === this._selectedEntryId) ?? e[0];
	}
	_openSystem(e = "config") {
		this._tab = "system", this._sysTab = e, e === "config" && this.hass && !this._cfg.entries && !this._cfg.loading && this._loadConfig(), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
	}
	_loadConfig(e) {
		return d4(this, e);
	}
	_saveConfig(e) {
		return f4(this, e);
	}
	_runCleanup(e) {
		return p4(this, e);
	}
	_reloadEntry(e) {
		return m4(this, e);
	}
	_loadIssues() {
		return h4(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("data-faserf-eco", "ha"), globalThis.window?.addEventListener("keydown", this._onKeyDown);
		let e = _o(_2.panelConfig);
		e.tab === "system" && (this._tab = "system", this._sysTab = e.sysTab, this._preferredEntryId = e.entryId), this._scrollChrome = new ns(this), this._scrollChrome.attach(), this._silentRefresh = new ay({
			intervalMs: 6e4,
			load: async (e) => {
				this.hass && await this._load(e);
			},
			onStateChange: () => this.requestUpdate()
		}), this._silentRefresh.start();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), globalThis.window?.removeEventListener("keydown", this._onKeyDown), this._searchTimer &&= (globalThis.clearTimeout(this._searchTimer), void 0), this._scrollChrome?.detach(), this._silentRefresh?.stop(), this._fleetUnsub?.(), this._fleetUnsub = void 0;
	}
	willUpdate(e) {
		e.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), e.has("hass") && this.hass && !this._snap && !this._busy && (this._load(!1), this._loadFleetSessions(), ob(this));
	}
	_load(e = !1) {
		return g4(this, e);
	}
	_loadFleetSessions() {
		return ab(this);
	}
	_answerFleet(e, t) {
		return sb(this, e, t);
	}
	_fleetLifecycle(e, t) {
		return cb(this, e, t);
	}
	_toggleSwarm(e) {
		let t = new Set(this._expandedSwarms);
		t.has(e) ? t.delete(e) : t.add(e), this._expandedSwarms = t;
	}
	_voiceDictate() {
		let e = globalThis.window?.SpeechRecognition || globalThis.window?.webkitSpeechRecognition;
		if (!e) return;
		let t = new e();
		t.lang = navigator.language || "en-US", this._dictating = !0, t.onresult = (e) => {
			let t = e?.results?.[0]?.[0]?.transcript || "";
			t && (this._chatDraft = this._chatDraft ? `${this._chatDraft} ${t}` : t);
		}, t.onend = () => this._dictating = !1, t.onerror = () => this._dictating = !1, t.start();
	}
	_loadSessions(e) {
		return nb(this, e);
	}
	_selectSession(e) {
		return lb(this, e);
	}
	_onSessionSearchChange(e) {
		this._sessionSearch = e, this._searchTimer && globalThis.clearTimeout(this._searchTimer), this._searchTimer = globalThis.setTimeout(() => void this._loadSessions(e), 250);
	}
	_toggleGroup(e) {
		let t = new Set(this._collapsedGroups);
		t.has(e) ? t.delete(e) : t.add(e), this._collapsedGroups = t;
	}
	_sessionAction(e, t, n) {
		return ub(this, e, t, n);
	}
	_switchAccount(e) {
		return db(this, e);
	}
	_logoutAccount(e) {
		return fb(this, e);
	}
	_forceUpdateAgy() {
		return pb(this);
	}
	_updateRuntimeSetting(e) {
		return mb(this, e);
	}
	_loadUsage() {
		return hb(this);
	}
	_exportUsage() {
		gb(this);
	}
	_openOAuthModal() {
		return _b(this);
	}
	_submitOAuthCode() {
		return e8(this);
	}
	_loadQuotaNap(e) {
		return t8(this, e);
	}
	_refreshQuota(e) {
		return n8(this, e);
	}
	_restartInstance(e) {
		return r8(this, e);
	}
	_compactSession(e) {
		return i8(this, e);
	}
	_sendPrompt() {
		return a8(this);
	}
	_cycleTheme() {
		let e = ny(), t = _v[(_v.findIndex((t) => t.id === e) + 1) % _v.length];
		t && (ry(t.id, this), this.requestUpdate());
	}
	_clusterSyncTokens() {
		return _4(this);
	}
	_clusterRebalance() {
		return e3(this);
	}
	_clusterSwitchNode(e) {
		return t3(this, e);
	}
	_loadAdminSettings(e) {
		return t4(this, e);
	}
	_renameNode(e, t) {
		return n4(this, e, t);
	}
	_saveAdminSettings(e, t) {
		return r4(this, e, t);
	}
	_runAdminAction(e, t = {}, n) {
		return i4(this, e, t, n);
	}
	_forceQuotaProbe(e) {
		return a4(this, e);
	}
	_checkOsUpdates(e) {
		return o4(this, e);
	}
	_installOsUpdates(e) {
		return s4(this, e);
	}
	_skipOsUpdates(e, t = !1) {
		return c4(this, e, t);
	}
	_loadProvidersStatus(e, t = !1) {
		return l4(this, e, t);
	}
	_syncProviders(e, t = !1) {
		return u4(this, e, t);
	}
	render() {
		return tb(this);
	}
}, $ = (s8.styles = o8, s8);
Z([D({ attribute: !1 })], $.prototype, "hass", void 0), Z([O()], $.prototype, "_tab", void 0), Z([O()], $.prototype, "_chatSubTab", void 0), Z([O()], $.prototype, "_fleetSessions", void 0), Z([O()], $.prototype, "_fleetCounts", void 0), Z([O()], $.prototype, "_fleetLoading", void 0), Z([O()], $.prototype, "_fleetTriageFilter", void 0), Z([O()], $.prototype, "_fleetSourceFilter", void 0), Z([O()], $.prototype, "_fleetNodeFilter", void 0), Z([O()], $.prototype, "_expandedSwarms", void 0), Z([O()], $.prototype, "_dictating", void 0), Z([O()], $.prototype, "_quotaSubTab", void 0), Z([O()], $.prototype, "_sysTab", void 0), Z([O()], $.prototype, "_selectedEntryId", void 0), Z([O()], $.prototype, "_sessions", void 0), Z([O()], $.prototype, "_activeSessionId", void 0), Z([O()], $.prototype, "_sessionSearch", void 0), Z([O()], $.prototype, "_sessionsLoading", void 0), Z([O()], $.prototype, "_sessionsTotal", void 0), Z([O()], $.prototype, "_sessionsEmptyCount", void 0), Z([O()], $.prototype, "_showEmptySessions", void 0), Z([O()], $.prototype, "_collapsedGroups", void 0), Z([O()], $.prototype, "_historyLoading", void 0), Z([O()], $.prototype, "_readOnlyActive", void 0), Z([O()], $.prototype, "_cleanupOpen", void 0), Z([O()], $.prototype, "_cleanupBusy", void 0), Z([O()], $.prototype, "_cleanupIngestPgvector", void 0), Z([O()], $.prototype, "_cleanupResult", void 0), Z([O()], $.prototype, "_usage", void 0), Z([O()], $.prototype, "_switchingEmail", void 0), Z([O()], $.prototype, "_modelsInfo", void 0), Z([O()], $.prototype, "_settingsInfo", void 0), Z([O()], $.prototype, "_cmdOpen", void 0), Z([O()], $.prototype, "_cmdQuery", void 0), Z([O()], $.prototype, "_oauthOpen", void 0), Z([O()], $.prototype, "_oauthStatus", void 0), Z([O()], $.prototype, "_oauthUrl", void 0), Z([O()], $.prototype, "_oauthCode", void 0), Z([O()], $.prototype, "_oauthError", void 0), Z([O()], $.prototype, "_oauthBusy", void 0), Z([O()], $.prototype, "_about", void 0), Z([O()], $.prototype, "_cfg", void 0), Z([O()], $.prototype, "_preferredEntryId", void 0), Z([O()], $.prototype, "_snap", void 0), Z([O()], $.prototype, "_quotanap", void 0), Z([O()], $.prototype, "_quotanapLoading", void 0), Z([O()], $.prototype, "_chatDraft", void 0), Z([O()], $.prototype, "_chatSending", void 0), Z([O()], $.prototype, "_messages", void 0), Z([O()], $.prototype, "_busy", void 0), Z([O()], $.prototype, "_msg", void 0), Z([O()], $.prototype, "_err", void 0), Z([O()], $.prototype, "_poolFilter", void 0), Z([O()], $.prototype, "_poolSort", void 0), Z([O()], $.prototype, "_poolQuery", void 0), Z([O()], $.prototype, "_adminSettings", void 0), Z([O()], $.prototype, "_providersStatus", void 0), Z([O()], $.prototype, "_adminLoading", void 0), Z([O()], $.prototype, "_adminSaving", void 0), Z([O()], $.prototype, "_adminError", void 0), Z([O()], $.prototype, "_adminRenameDraft", void 0), Z([O()], $.prototype, "_adminCliJson", void 0), Z([O()], $.prototype, "_adminMcpName", void 0), Z([O()], $.prototype, "_adminMcpType", void 0), Z([O()], $.prototype, "_adminMcpTarget", void 0), $ = Z([rn("agy-headless-panel")], $);
export { $ as AgyHeadlessPanel };
