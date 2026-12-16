// node_modules/@lit/reactive-element/css-tag.js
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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, f = globalThis, p = f.trustedTypes, re = p ? p.emptyScript : "", ie = f.reactiveElementPolyfillSupport, m = (e, t) => e, h = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? re : null;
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
}, g = (e, t) => !l(e, t), ae = {
	attribute: !0,
	type: String,
	converter: h,
	reflect: !1,
	useDefault: !1,
	hasChanged: g
};
Symbol.metadata ??= Symbol("metadata"), f.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var _ = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ae) {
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
		return this.elementProperties.get(e) ?? ae;
	}
	static _$Ei() {
		if (this.hasOwnProperty(m("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(m("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(m("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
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
			let i = (n.converter?.toAttribute === void 0 ? h : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? h : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? g)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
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
_.elementStyles = [], _.shadowRootOptions = { mode: "open" }, _[m("elementProperties")] = /* @__PURE__ */ new Map(), _[m("finalized")] = /* @__PURE__ */ new Map(), ie?.({ ReactiveElement: _ }), (f.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var v = globalThis, y = (e) => e, b = v.trustedTypes, oe = b ? b.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, x = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, se = "?" + S, ce = `<${se}>`, C = document, w = () => C.createComment(""), T = (e) => e === null || typeof e != "object" && typeof e != "function", E = Array.isArray, le = (e) => E(e) || typeof e?.[Symbol.iterator] == "function", D = "[ 	\n\f\r]", O = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ue = /-->/g, de = />/g, k = RegExp(`>|${D}(?:([^\\s"'>=/]+)(${D}*=${D}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), fe = /'/g, A = /"/g, j = /^(?:script|style|textarea|title)$/i, M = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), N = M(1), P = M(2), F = Symbol.for("lit-noChange"), I = Symbol.for("lit-nothing"), pe = /* @__PURE__ */ new WeakMap(), L = C.createTreeWalker(C, 129);
function me(e, t) {
	if (!E(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return oe === void 0 ? t : oe.createHTML(t);
}
var he = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = O;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === O ? c[1] === "!--" ? o = ue : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = k) : (j.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = k) : o = de : o === k ? c[0] === ">" ? (o = i ?? O, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? k : c[3] === "\"" ? A : fe) : o === A || o === fe ? o = k : o === ue || o === de ? o = O : (o = k, i = void 0);
		let d = o === k && e[t + 1].startsWith("/>") ? " " : "";
		a += o === O ? n + ce : l >= 0 ? (r.push(s), n.slice(0, l) + x + n.slice(l) + S + d) : n + S + (l === -2 ? t : d);
	}
	return [me(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, R = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = he(t, n);
		if (this.el = e.createElement(l, r), L.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = L.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(x)) {
					let t = u[o++], n = i.getAttribute(e).split(S), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? _e : r[1] === "?" ? ve : r[1] === "@" ? ye : V
					}), i.removeAttribute(e);
				} else e.startsWith(S) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (j.test(i.tagName)) {
					let e = i.textContent.split(S), t = e.length - 1;
					if (t > 0) {
						i.textContent = b ? b.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], w()), L.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], w());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === se) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(S, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += S.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = C.createElement("template");
		return n.innerHTML = e, n;
	}
};
function z(e, t, n = e, r) {
	if (t === F) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = T(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = z(e, i._$AS(e, t.values), i, r)), t;
}
var ge = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? C).importNode(t, !0);
		L.currentNode = r;
		let i = L.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new B(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new be(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = L.nextNode(), a++);
		}
		return L.currentNode = C, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, B = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = I, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = z(this, e, t), T(e) ? e === I || e == null || e === "" ? (this._$AH !== I && this._$AR(), this._$AH = I) : e !== this._$AH && e !== F && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? le(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== I && T(this._$AH) ? this._$AA.nextSibling.data = e : this.T(C.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = R.createElement(me(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new ge(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = pe.get(e.strings);
		return t === void 0 && pe.set(e.strings, t = new R(e)), t;
	}
	k(t) {
		E(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(w()), this.O(w()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = y(e).nextSibling;
			y(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, V = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = I, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = I;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = z(this, e, t, 0), a = !T(e) || e !== this._$AH && e !== F, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = z(this, r[n + o], t, o), s === F && (s = this._$AH[o]), a ||= !T(s) || s !== this._$AH[o], s === I ? e = I : e !== I && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === I ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, _e = class extends V {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === I ? void 0 : e;
	}
}, ve = class extends V {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== I);
	}
}, ye = class extends V {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = z(this, e, t, 0) ?? I) === F) return;
		let n = this._$AH, r = e === I && n !== I || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== I && (n === I || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, be = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		z(this, e);
	}
};
(0, v.litHtmlPolyfillSupport)?.(R, B), (v.litHtmlVersions ??= []).push("3.3.3");
var xe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new B(t.insertBefore(w(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, H = globalThis, U = class extends _ {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = xe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return F;
	}
};
U._$litElement$ = !0, U.finalized = !0, H.litElementHydrateSupport?.({ LitElement: U }), (0, H.litElementPolyfillSupport)?.({ LitElement: U }), (H.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/custom-element.js
var Se = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, Ce = {
	attribute: !0,
	type: String,
	converter: h,
	reflect: !1,
	hasChanged: g
}, we = (e = Ce, t, n) => {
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
function W(e) {
	return (t, n) => typeof n == "object" ? we(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function G(e) {
	return W({
		...e,
		state: !0,
		attribute: !1
	});
}
// \0virtual:ha-repo-meta
var K = {
	name: "Antigravity Headless",
	domain: "agy_headless",
	version: "0.1.0",
	githubRepo: "FaserF/ha-agy-headless",
	documentation: "https://github.com/FaserF/ha-agy-headless",
	issueTracker: "https://github.com/FaserF/ha-agy-headless/issues",
	codeowners: ["@FaserF"],
	license: "MIT",
	credits: [],
	readmeSections: [
		{
			id: "overview",
			title: "Overview",
			html: "<p><a href=\"https://img.shields.io/badge/Home_Assistant-Marketplace-41BDF5.svg?style=for-the-badge&amp;logo=homeassistant&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![Home Assistant Marketplace (fka HACS)</a>](https://www.home-assistant.io)</p>\n<p>[![Downloads (Current release)](&lt;https://img.shields.io/github/downloads/FaserF/ha-agy-headless/latest/agy_headless.zip?label=Downloads%20(Current%20release)&amp;style=flat-square&gt;)](https://github.com/FaserF/ha-agy-headless/releases)</p>\n<p><a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Release</a>](https://github.com/FaserF/ha-agy-headless/releases)</p>\n<p>&gt; Monitor, manage, and automate headless <strong>Google Antigravity CLI (<code>agy</code>)</strong> instances directly inside Home Assistant — supporting the <strong>Home Assistant App (Add-on)</strong>, <strong>Standalone Docker</strong>, and <strong>Remote Nodes</strong>.</p>\n<p>&gt;</p>\n<p>&gt; <strong>Works seamlessly with the <a href=\"https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless\" target=\"_blank\" rel=\"noopener noreferrer\">Antigravity Headless Home Assistant App</a> OR the <a href=\"https://github.com/FaserF/hassio-addons/pkgs/container/antigravity-headless\" target=\"_blank\" rel=\"noopener noreferrer\">Standalone Docker Image (<code>antigravity-headless</code>)</a>.</strong></p>\n<p>---</p>\n<p>| Component                | Version                                                                                                                                                                                                                                                                                                           | Status     |</p>\n<p>| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |</p>\n<p>| <strong>App (Stable)</strong>         | <a href=\"https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2FFaserF%2Fhassio-addons%2Fmaster%2Fantigravity-headless%2Fconfig.yaml&amp;query=%24.version&amp;label=App&amp;style=flat-square&amp;color=blue\" target=\"_blank\" rel=\"noopener noreferrer\">![App Version</a>](https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless) | engine     |</p>\n<p>| <strong>Integration (Stable)</strong> | <a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square&amp;label=Stable\" target=\"_blank\" rel=\"noopener noreferrer\">![Integration Stable</a>](https://github.com/FaserF/ha-agy-headless/releases)                                                                                                                                      | interface  |</p>\n<p>| <strong>Integration (Beta)</strong>   | <a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless?include_prereleases&amp;style=flat-square&amp;label=Beta&amp;color=orange\" target=\"_blank\" rel=\"noopener noreferrer\">![Integration Beta</a>](https://github.com/FaserF/ha-agy-headless/releases)                                                                                                          | testing    |</p>\n<p>| <strong>Activity</strong>             | <a href=\"https://img.shields.io/github/last-commit/FaserF/ha-agy-headless?style=flat-square&amp;label=Last%20Update\" target=\"_blank\" rel=\"noopener noreferrer\">![Last Commit</a>](https://github.com/FaserF/ha-agy-headless/commits/main)                                                                                                                                |            |</p>\n<p>---</p>"
		},
		{
			id: "support-this-project",
			title: "❤️ Support This Project",
			html: "<p>&gt; I maintain this integration in my <strong>free time alongside my regular job</strong> — bug hunting, new features, and testing across Home Assistant OS and Docker nodes.</p>\n<p>&gt;</p>\n<p>&gt; <strong>This project is and will always remain 100% free.</strong> Every feature is available to everyone.</p>\n<p>&lt;div align=&quot;center&quot;&gt;</p>\n<p><a href=\"https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&amp;logo=github-sponsors&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Sponsors</a>](https://github.com/sponsors/FaserF)&amp;nbsp;&amp;nbsp;</p>\n<p><a href=\"https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&amp;logo=paypal&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![PayPal</a>](https://www.paypal.com/paypalme/FaserF)</p>\n<p>&lt;/div&gt;</p>\n<p>---</p>\n<p>&gt; [!CAUTION]</p>\n<p>&gt; <strong>Terms of Service &amp; Rate-Limit Notice</strong></p>\n<p>&gt;</p>\n<p>&gt; This integration is designed with strict ToS-safe defaults: local-only health checks, 100% local SQLite/transcript telemetry via <a href=\"https://github.com/blx10/AGY-Context-Plugin\" target=\"_blank\" rel=\"noopener noreferrer\"><code>blx10/AGY-Context-Plugin</code></a>, 3-hour quota polling (60 min enforced floor), 24-hour GitHub API caching with ETag/rate-limit backoff, and instant local log-based quota exhaustion detection.</p>\n<p>&gt;</p>\n<p>&gt; Avoid aggressive manual polling or automated multi-account rotation that violates Google's <strong><a href=\"https://policies.google.com/terms\" target=\"_blank\" rel=\"noopener noreferrer\">Terms of Service</a></strong>. Use at your own risk.</p>\n<p>---</p>"
		},
		{
			id: "installation",
			title: "📥 Installation",
			html: "<h4>Home Assistant Marketplace (fka HACS) (Recommended)</h4>\n<p><a href=\"https://my.home-assistant.io/badges/marketplace_repository.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![Open your Home Assistant instance and open a repository in the Marketplace.</a>](https://my.home-assistant.io/redirect/marketplace_repository/?owner=FaserF&amp;repository=ha-agy-headless&amp;category=integration)</p>\n<p>1. Click the button above or add <code>https://github.com/FaserF/ha-agy-headless</code> (Category: <strong>Integration</strong>) as a custom repository in HACS.</p>\n<p>2. Install <strong>Antigravity Headless</strong> and restart Home Assistant.</p>\n<p>3. For the Home Assistant App, Supervisor autodiscovery configures <strong>Antigravity Home Assistant App</strong> automatically.</p>\n<h4>Manual Installation</h4>\n<p>1. Download <code>agy_headless.zip</code> from <a href=\"https://github.com/FaserF/ha-agy-headless/releases\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub Releases</a>.</p>\n<p>2. Extract into <code>config/custom_components/agy_headless/</code>.</p>\n<p>3. Restart Home Assistant.</p>\n<p>---</p>"
		},
		{
			id: "features",
			title: "🌟 Features",
			html: "<ul>\n<li><strong>🔍 Zero-Config App Discovery</strong>: Automatically discovers the <strong>Antigravity Home Assistant App</strong> via Supervisor without using deprecated <code>SUPERVISOR_TOKEN</code> calls.</li>\n<li><strong>🐳 Standalone Docker &amp; Remote Nodes</strong>: Monitor and control Docker containers (<code>:8091</code> + <code>:7681</code> Web Terminal) or remote HTTP/JSON endpoints.</li>\n<li><strong>📊 <code>blx10/AGY-Context-Plugin</code> Telemetry</strong>: When installed in the container, exposes <strong>Context Usage (%)</strong>, <strong>Prompt Cache Hit Rate (%)</strong>, <strong>Efficiency Score</strong>, <strong>Quota Burn-Rate ETA</strong>, and <strong>Estimated Cost (Today / 30d USD)</strong> — 100% locally from SQLite and transcripts with zero extra LLM or API calls.</li>\n<li><strong>⚡ Instant Local Quota Exhaustion Detection</strong>: Detects <code>429</code> / <code>RESOURCE_EXHAUSTED</code> from local transcripts and <code>tmux</code> logs immediately without waiting for the 3-hour quota probe or spamming <code>agy</code> CLI/APIs.</li>\n<li><strong>🔐 Hybrid Google Account Management</strong>: Guided Web Terminal sign-in banner (<code>agy</code> wizard), OAuth JSON import, 1-click logout, account selector (<code>select</code>), and fleet-wide <code>AccountPoolCache</code> sharing.</li>\n<li><strong>🔄 Transparent CLI Updates</strong>: Tracks <code>Antigravity CLI</code> updates with official <a href=\"https://antigravity.google/docs/changelog/?tab=cli\" target=\"_blank\" rel=\"noopener noreferrer\">Antigravity CLI Changelog</a> links, 24h-cached GitHub release notes, and clear notice when managed by the Home Assistant App.</li>\n</ul>\n<p>---</p>"
		},
		{
			id: "google-sign-in-account-management",
			title: "🔐 Google Sign-In & Account Management",
			html: "<h4>Home Assistant App (Preferred)</h4>\n<p>1. Open <strong>Settings → Devices &amp; Services → Antigravity Home Assistant App → Configure → Manage Google Accounts</strong>.</p>\n<p>2. Open the <strong>Antigravity</strong> Web Terminal in your Home Assistant sidebar (Ingress). If no account is signed in yet, the terminal automatically shows a sign-in banner — press <strong>Enter</strong> to walk through <code>agy</code>'s interactive Google login.</p>\n<p>3. Alternatively, paste an existing <code>antigravity-oauth-token</code> JSON directly in the integration options or log out accounts with 1 click.</p>\n<h4>Standalone Docker</h4>\n<p>1. Open the container Web Terminal on <code>:7681</code> (or run <code>docker exec -it antigravity-remote agy-attach</code>) to walk through <code>agy</code>'s interactive login.</p>\n<p>2. Add the node in Home Assistant via <strong>Settings → Devices &amp; Services → Add Integration → Antigravity Headless</strong> (<code>instance_type: remote</code>, <code>status_url: http://&lt;host&gt;:8091/status</code>).</p>\n<p>---</p>"
		},
		{
			id: "entities-services-events",
			title: "📊 Entities, Services & Events",
			html: "<h4>Sensors &amp; Binary Sensors</h4>\n<p>| Entity | Unit / Class | Description |</p>\n<p>| :--- | :--- | :--- |</p>\n<p>| <code>Active Account</code> | — | Active Google email (<code>subscription</code>, <code>accounts</code>, <code>accounts_count</code>, <code>shared_cache_hit</code>) |</p>\n<p>| <code>Gemini Quota</code> / <code>Claude Quota</code> | <code>%</code> | Remaining 5h quota pool |</p>\n<p>| <code>Gemini Reset (5h)</code> / <code>Claude Reset (5h)</code> | Timestamp | Next 5h quota reset time |</p>\n<p>| <code>Healthy Accounts</code> | Count | Healthy accounts in shared pool (<code>accounts_summary</code>) |</p>\n<p>| <code>Next Account Ready</code> | Timestamp | Earliest reset among exhausted accounts |</p>\n<p>| <code>Active Agents</code> | Count | Running <code>agy</code> agent processes (<code>running</code>, <code>reachable</code>, <code>remote_control_active</code>) |</p>\n<p>| <code>Backoff State</code> / <code>Last Probe</code> | — / Timestamp | Current backoff state &amp; last quota probe timestamp |</p>\n<p>| <code>Context Usage</code> *(Plugin)* | <code>%</code> | Active context window usage (<code>tokens_used</code>, <code>context_limit</code>, <code>active_conversations</code>) |</p>\n<p>| <code>Prompt Cache Hit Rate</code> *(Plugin)* | <code>%</code> | Session prompt cache efficiency |</p>\n<p>| <code>Efficiency Score</code> *(Plugin)* | <code>0–100</code> | Context efficiency score |</p>\n<p>| <code>Quota Burn-Rate ETA</code> *(Plugin)* | — | Estimated time until quota depletion |</p>\n<p>| <code>Estimated Cost (Today)</code> *(Plugin)* | <code>USD</code> | API-equivalent daily cost (<code>cost_30d_usd</code>, <code>cost_session_quota_pct</code>, <code>accounts_usage</code>) |</p>\n<p>| <code>ToS Healthy</code> / <code>Quota Exhausted</code> | Binary | Instant ToS health &amp; quota exhaustion problem state |</p>\n<p>| <code>Unfinished Tasks</code> | Binary | Interrupted/unfinished conversation detected locally (<code>count</code>, <code>conversation_id</code>, <code>age_minutes</code>, <code>reason</code>) |</p>\n<h4>Controls &amp; Update</h4>\n<p>| Entity | Type | Description |</p>\n<p>| :--- | :--- | :--- |</p>\n<p>| <code>Account</code> | <code>select</code> | Switch active Google account manually |</p>\n<p>| <code>Switch Account</code> | <code>button</code> | Cycle/switch to next healthy Google account |</p>\n<p>| <code>Auto Switch</code> | <code>switch</code> | Toggle automatic failover on exhaustion/ToS alert |</p>\n<p>| <code>Auto Resume</code> | <code>switch</code> | Toggle 24/7 local watchdog &amp; auto-resume on account switch |</p>\n<p>| <code>Resume Interrupted Task</code> | <code>button</code> | Manually resume the latest interrupted conversation |</p>\n<p>| <code>Refresh Status</code> | <code>button</code> | Cooldown-guarded health &amp; quota refresh |</p>\n<p>| <code>Restart Instance</code> | <code>button</code> | Restart the HA App or remote <code>agy --remote-control</code> session |</p>\n<p>| <code>Antigravity CLI</code> | <code>update</code> | CLI version tracking, 24h-cached release notes &amp; manual update |</p>\n<h4>Services</h4>\n<ul>\n<li><code>agy_headless.refresh_quota</code> (<code>entry_id</code>, <code>force</code>)</li>\n<li><code>agy_headless.restart_instance</code> (<code>entry_id</code>)</li>\n<li><code>agy_headless.handoff_to_paseo</code> (<code>entry_id</code>, <code>reason</code>, <code>target_node</code>)</li>\n<li><code>agy_headless.resume_task</code> (<code>entry_id</code>, <code>conversation_id</code>, <code>prompt</code>)</li>\n</ul>\n<p>---</p>"
		},
		{
			id: "home-assistant-telegram-automation-examples",
			title: "🤖 Home Assistant Telegram Automation Examples",
			html: "<p>All events (<code>agy_headless_tos_alert</code>, <code>agy_headless_quota_exhausted</code>, <code>agy_headless_account_switched</code>, <code>agy_headless_account_reactivated</code>, <code>agy_headless_handoff_triggered</code>) include <code>node_name</code>, <code>subscription</code>, <code>gemini_rem</code>, <code>gemini_reset</code>, <code>healthy_accounts</code>, <code>total_accounts</code>, <code>next_available_account</code>, <code>next_account_ready</code>, and <code>remote_control_url</code>.</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;1. ToS / Verification Alert → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: ToS &amp; Verification Alert&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: event\n    event_type: agy_headless_tos_alert\ncondition:\n  - condition: template\n    value_template: &gt;\n      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() &gt; 900 }}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;⚠️ Antigravity ToS / Verification Alert&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}\n        👤 Account: {{ trigger.event.data.email | default(trigger.event.data.active_account, true) | default(&quot;unknown&quot;) }}\n        💳 Plan: {{ trigger.event.data.subscription | default(&quot;unknown&quot;, true) }}\n        ❗ Reason: {{ trigger.event.data.reason | default(&quot;tos_violation&quot;, true) }}\n        {% if trigger.event.data.validation_url %}🔗 Verify: {{ trigger.event.data.validation_url }}{% endif %}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;2. Quota Exhausted &amp; Next Ready / Paseo Handoff → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Quota Exhausted &amp; Paseo Handoff&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: event\n    event_type:\n      - agy_headless_quota_exhausted\n      - agy_headless_handoff_triggered\ncondition:\n  - condition: template\n    value_template: &gt;\n      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() &gt; 900 }}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;🔄 Antigravity Quota / Fallback&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}\n        👤 Account: {{ trigger.event.data.active_account | default(&quot;unknown&quot;, true) }}\n        📊 Pool: {{ trigger.event.data.healthy_accounts | default(&quot;?&quot;) }}/{{ trigger.event.data.total_accounts | default(&quot;?&quot;) }} healthy\n        {% set nr = trigger.event.data.next_account_ready %}\n        {% set nr_ts = (nr | float(0)) if (nr is number) else as_timestamp(nr, 0) %}\n        {% if trigger.event.data.next_available_account %}⏳ Next Ready: {{ trigger.event.data.next_available_account }} ({{ nr_ts | timestamp_custom('%d.%m %H:%M', true) if nr_ts &gt; 0 else 'unknown' }}){% endif %}\n        🤖 Fallback: {{ trigger.event.data.target_node | default(&quot;omniroute&quot;, true) }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;3. Account Switched / Reactivated → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Account Switched or Reactivated&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: event\n    event_type:\n      - agy_headless_account_switched\n      - agy_headless_account_reactivated\ncondition:\n  - condition: template\n    value_template: &gt;\n      {% set frm = (trigger.event.data.from_email | default('', true)) | trim | lower %}\n      {% set to_em = (trigger.event.data.to_email | default(trigger.event.data.email, true) | default('', true)) | trim | lower %}\n      {{ to_em != '' and frm != to_em }}\n  - condition: template\n    value_template: &gt;\n      {% set is_manual = (trigger.event.data.reason | default('', true)) in ['manual_button', 'manual_select'] %}\n      {{ is_manual or (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() &gt; 300 }}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;✅ Antigravity Account Switched&quot;\n      message: |\n        {% set gr = trigger.event.data.gemini_rem | float(-1) %}\n        {% set gp = (gr * 100 if 0 &lt;= gr &lt;= 1 else gr) | round(0) | int if gr &gt;= 0 else '?' %}\n        {% set rst = trigger.event.data.gemini_reset %}\n        {% set rst_ts = (rst | float(0)) if (rst is number) else as_timestamp(rst, 0) %}\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(&quot;pool&quot;) }}\n        🔁 Switch: {{ trigger.event.data.from_email | default(&quot;-&quot;) }} → {{ trigger.event.data.to_email | default(trigger.event.data.email) }}\n        💳 Plan: {{ trigger.event.data.subscription | default(&quot;unknown&quot;, true) }}\n        📊 Gemini: {{ gp }}% | Pool: {{ trigger.event.data.healthy_accounts | default(&quot;?&quot;) }}/{{ trigger.event.data.total_accounts | default(&quot;?&quot;) }}\n        {% if rst_ts &gt; 0 %}⏳ Reset: {{ rst_ts | timestamp_custom('%d.%m %H:%M', true) }}{% endif %}\n        📝 Reason: {{ trigger.event.data.reason | default(&quot;ok&quot;, true) }}\n        {% if trigger.event.data.remote_control_url %}🔗 Open: {{ trigger.event.data.remote_control_url }}{% endif %}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;4. Telegram Bot Commands &amp; Inline Callbacks (/agy_status, /agy_switch, /agy_refresh)&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Telegram Commands&quot;\nmode: queued\ntrigger:\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_switch_node1\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_switch\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_refresh\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_status\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_resume\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_switch_node1\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_refresh\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_status\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_resume\naction:\n  - variables:\n      cmd: &quot;{{ trigger.event.data.command | default(trigger.event.data.data, true) | default('') }}&quot;\n  - if:\n      - condition: template\n        value_template: &quot;{{ trigger.event.event_type == 'telegram_callback' }}&quot;\n    then:\n      - service: telegram_bot.answer_callback_query\n        data:\n          callback_query_id: &quot;{{ trigger.event.data.id }}&quot;\n  - choose:\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd == '/agy_refresh' }}&quot;\n        sequence:\n          - service: agy_headless.refresh_quota\n            data:\n              force: true\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd == '/agy_status' }}&quot;\n        sequence:\n          - service: telegram_bot.send_message\n            data:\n              chat_id: !secret telegram_chat_id\n              parse_mode: html\n              message: |\n                📊 Antigravity Fleet Status\n                • Node 1: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)\n              inline_keyboard:\n                - &quot;Switch Node 1:/agy_switch_node1, Refresh:/agy_refresh&quot;\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd == '/agy_resume' }}&quot;\n        sequence:\n          - service: agy_headless.resume_task\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd in ['/agy_switch_node1', '/agy_switch'] }}&quot;\n        sequence:\n          - variables:\n              hint: &quot;{{ (trigger.event.data.args | default([], true) | first | default('') | lower) }}&quot;\n              matched: &quot;{{ state_attr('select.antigravity_headless_account', 'options') | default([], true) | select('search', hint) | list | first | default('') if hint else '' }}&quot;\n          - if:\n              - condition: template\n                value_template: &quot;{{ matched | length &gt; 0 }}&quot;\n            then:\n              - service: select.select_option\n                target:\n                  entity_id: select.antigravity_headless_account\n                data:\n                  option: &quot;{{ matched }}&quot;\n            else:\n              - service: button.press\n                target:\n                  entity_id: button.antigravity_headless_switch_account\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;5. Unfinished Task Reminder → Telegram (with Resume &amp; Switch Buttons)&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Unfinished Task Reminder&quot;\nmode: queued\ntrigger:\n  - platform: event\n    event_type: agy_headless_unfinished_task\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;⏸️ Unfinished Antigravity Task Detected&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(&quot;node&quot;) }}\n        🆔 Task: {{ trigger.event.data.unfinished_task_id }}\n        ⏱️ Age: {{ trigger.event.data.unfinished_task_age_minutes | default(&quot;?&quot;) }} min\n        📝 Reason: {{ trigger.event.data.unfinished_task_reason | default(&quot;interrupted&quot;) }}\n      inline_keyboard:\n        - &quot;Resume Now:/agy_resume, Switch Account:/agy_switch&quot;\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;6. Auto-Resume Confirmation → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Task Auto-Resumed&quot;\nmode: queued\ntrigger:\n  - platform: event\n    event_type: agy_headless_task_resumed\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;▶️ Antigravity Task Resumed&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.entry_id) }}\n        🆔 Task: {{ trigger.event.data.last_resumed_task_id | default(trigger.event.data.conversation_id) }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;7. Stalled Task Escalation (&gt; 30 min) → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Stalled Task Escalation (&gt; 30m)&quot;\nmode: single\ntrigger:\n  - platform: state\n    entity_id: binary_sensor.antigravity_home_assistant_app_unfinished_tasks\n    to: &quot;on&quot;\n    for:\n      minutes: 30\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;🚨 Antigravity Task Still Unfinished (&gt; 30m)&quot;\n      message: |\n        🆔 Task: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'conversation_id') }}\n        📝 Reason: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'reason') }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;8. Daily Cost, Context &amp; Unfinished Tasks Digest → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Daily Digest&quot;\ntrigger:\n  - platform: time\n    at: &quot;20:00:00&quot;\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;📈 Antigravity Daily Digest&quot;\n      message: |\n        💰 Today Cost: ${{ states('sensor.antigravity_home_assistant_app_estimated_cost_today') }}\n        🧠 Context Usage: {{ states('sensor.antigravity_home_assistant_app_context_usage') }}%\n        ⚡ Efficiency Score: {{ states('sensor.antigravity_home_assistant_app_efficiency_score') }}\n        ⏸️ Unfinished Tasks: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'count') | default(0) }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>---</p>"
		},
		{
			id: "credits-acknowledgments",
			title: "🙏 Credits & Acknowledgments",
			html: "<ul>\n<li><strong><a href=\"https://github.com/blx10/AGY-Context-Plugin\" target=\"_blank\" rel=\"noopener noreferrer\"><code>blx10/AGY-Context-Plugin</code></a></strong> — 100% local SQLite &amp; transcript telemetry engine (context window breakdown, prompt cache hit rate, efficiency score, burn-rate ETA, and API-equivalent cost tracking).</li>\n<li><strong><a href=\"https://github.com/laijsg1/Hachimi\" target=\"_blank\" rel=\"noopener noreferrer\"><code>laijsg1/Hachimi</code></a></strong> — Architecture inspiration for scoped background task threads, event collapsing, zero-token heartbeat pre-checks, failure diagnostics, and session context checkpoints.</li>\n<li><strong><a href=\"https://github.com/ahmetdotsh/agy-context\" target=\"_blank\" rel=\"noopener noreferrer\"><code>ahmetdotsh/agy-context</code></a></strong> — Original Antigravity context inspection plugin.</li>\n<li><strong><a href=\"https://github.com/yottabit42/antigravity_headless\" target=\"_blank\" rel=\"noopener noreferrer\"><code>yottabit42/antigravity_headless</code></a></strong> — Foundational headless Antigravity container concept.</li>\n<li><strong><a href=\"https://github.com/tsl0922/ttyd\" target=\"_blank\" rel=\"noopener noreferrer\"><code>tsl0922/ttyd</code></a></strong> — Web Terminal powering Home Assistant Ingress and Standalone Docker sign-in.</li>\n<li><strong><a href=\"https://github.com/morhimi/ha-antigravity-app\" target=\"_blank\" rel=\"noopener noreferrer\"><code>morhimi/ha-antigravity-app</code></a></strong> — Inspiration and reference for ephemeral <code>/api/generate</code>, <code>github_token</code> validation, orphan summary pruning, and Home Assistant harness optimizations.</li>\n<li><strong>Google Antigravity (<code>agy</code>)</strong> — Official Antigravity CLI.</li>\n</ul>"
		}
	]
}, Te = o`
  :host {
    display: block;
    min-height: 100vh;
    background: var(--primary-background-color, #111827);
    color: var(--primary-text-color, #f3f4f6);
    font-family: var(
      --paper-font-body1_-_font-family,
      Roboto,
      system-ui,
      -apple-system,
      sans-serif
    );
    -webkit-font-smoothing: antialiased;
    --accent: var(--primary-color, #03a9f4);
    --accent-fg: var(--text-primary-color, #ffffff);
    --surface: var(--ha-card-background, var(--card-background-color, #1c1c1c));
    --surface-2: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    --border: var(--divider-color, rgba(127, 127, 127, 0.22));
    --muted: var(--secondary-text-color, #9ca3af);
    --pos: var(--success-color, #10b981);
    --neg: var(--error-color, #ef4444);
    --warn: var(--warning-color, #f59e0b);
    --card-radius: var(--ha-card-border-radius, 12px);
  }

  * {
    box-sizing: border-box;
  }

  .ha-topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    height: 56px;
    padding: 0 8px 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: var(--ha-ui-glass-elevated, var(--app-header-background-color, var(--surface)));
    color: var(--app-header-text-color, var(--primary-text-color));
    border-bottom: 1px solid var(--ha-ui-glass-border, var(--border));
    backdrop-filter: var(--ha-ui-glass-blur, blur(20px) saturate(160%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(20px) saturate(160%));
  }

  .ha-topbar-left,
  .ha-topbar-right {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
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
    top: 46px;
    right: 0;
    z-index: 60;
    min-width: 190px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    border-radius: 12px;
    box-shadow: var(--ha-ui-shadow-float, 0 10px 28px rgba(0, 0, 0, 0.28));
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
    padding: 9px 10px;
    border-radius: 8px;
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
    min-width: 0;
    margin-left: 2px;
  }

  .ha-topbar-icon {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    background: color-mix(in srgb, var(--accent) 16%, transparent);
    color: var(--accent);
  }

  .ha-topbar-title {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ha-icon-btn {
    position: relative;
    width: 40px;
    height: 40px;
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
    transition: background 0.15s ease;
  }

  .ha-icon-btn:hover:not(:disabled) {
    background: var(--surface-2);
  }

  .ha-icon-btn.active {
    color: var(--accent);
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }

  .ha-icon-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .ha-badge-dot {
    position: absolute;
    top: 7px;
    right: 7px;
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

  /* Revera-Style Floating Thumb Dock: glass pill + detached circular menu button */
  .ha-dock {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    z-index: 35;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    pointer-events: none;
  }

  .ha-nav-strip {
    pointer-events: auto;
    flex: 1 1 auto;
    max-width: 440px;
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    gap: 4px;
    padding: 5px;
    border-radius: 999px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, 0 12px 32px rgba(0, 0, 0, 0.28));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
  }

  .ha-dock-action {
    pointer-events: auto;
    width: 54px;
    height: 54px;
    border-radius: 50%;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    background: var(--ha-ui-glass-elevated, var(--surface));
    color: var(--primary-text-color);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, 0 12px 32px rgba(0, 0, 0, 0.28));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    cursor: pointer;
    transition: transform var(--ha-ui-spring-fast, 200ms ease), color 160ms ease, border-color 160ms ease;
  }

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
    flex: 1 1 0;
    min-width: 0;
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

  .ha-nav-strip button .ha-nav-label {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ha-nav-strip button:hover {
    color: var(--primary-text-color);
    background: var(--surface-2);
  }

  .ha-nav-strip button.active {
    background: color-mix(in srgb, var(--accent) 14%, transparent);
    color: var(--accent);
    font-weight: 600;
  }

  .ha-content {
    max-width: 1240px;
    margin: 0 auto;
    padding: 12px 12px calc(82px + env(safe-area-inset-bottom, 0px));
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
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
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
    left: 12px;
    right: 12px;
    bottom: calc(74px + env(safe-area-inset-bottom, 0px));
    z-index: 40;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 10px;
    background: var(--surface);
    color: var(--primary-text-color);
    border: 1px solid var(--border);
    border-left: 4px solid var(--accent);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
    font-size: 0.85rem;
  }

  .ha-toast.ok {
    border-left-color: var(--pos);
  }

  .ha-toast.err {
    border-left-color: var(--neg);
  }

  @media (min-width: 640px) {
    .ha-dock {
      bottom: 18px;
    }
    .ha-nav-strip {
      max-width: 520px;
      padding: 5px 8px;
    }
    .ha-nav-strip button {
      flex-direction: row;
      gap: 6px;
      padding: 9px 14px;
      font-size: 0.82rem;
    }
    .ha-content {
      padding: 18px 20px 104px;
    }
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
    .ha-toast {
      left: auto;
      right: 20px;
      bottom: 20px;
      max-width: 420px;
    }
  }
`;
function Ee(e) {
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
}
function De() {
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
function Oe(e) {
	let t = e.showSidebarToggle ?? !0, n = e.showBack ?? !0;
	return N`
    <header class="ha-topbar">
      <div class="ha-topbar-left">
        ${t ? N`
              <button
                class="ha-icon-btn"
                title="Toggle Home Assistant sidebar"
                aria-label="Toggle Home Assistant sidebar"
                @click=${() => Ee(e.host)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
                </svg>
              </button>
            ` : I}
        ${n ? N`
              <button
                class="ha-icon-btn"
                title="Back to Home Assistant"
                aria-label="Back to Home Assistant"
                @click=${() => e.onBack ? e.onBack() : De()}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </button>
            ` : I}
        <div class="ha-topbar-title-wrap">
          <div class="ha-topbar-icon" aria-hidden="true">${e.icon}</div>
          <h1 class="ha-topbar-title">${e.title}</h1>
        </div>
      </div>
      <div class="ha-topbar-right">${e.actions ?? I}</div>
    </header>
  `;
}
function ke(e, t, n, r = "Panel sections", i) {
	let a = N`
    <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  `;
	return N`
    <div class="ha-dock">
      <nav class="ha-nav-strip" aria-label=${r}>
        ${e.map((e) => N`
            <button
              class=${t === e.id ? "active" : ""}
              aria-current=${t === e.id ? "page" : "false"}
              @click=${() => n(e.id)}
            >
              ${e.icon ?? I}
              <span class="ha-nav-label">${e.shortLabel ?? e.label}</span>
            </button>
          `)}
      </nav>
      ${i ? N`
            <button
              class="ha-dock-action ${i.active ? "active" : ""}"
              title=${i.label ?? "Settings & About"}
              aria-label=${i.label ?? "Settings & About"}
              @click=${i.onClick}
            >
              ${i.icon ?? a}
            </button>
          ` : I}
    </div>
  `;
}
// node_modules/lit-html/directive.js
var Ae = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, je = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Me = class {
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
}, q = class extends Me {
	constructor(e) {
		if (super(e), this.it = I, e.type !== Ae.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === I || e == null) return this._t = void 0, this.it = e;
		if (e === F) return e;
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
q.directiveName = "unsafeHTML", q.resultType = 1;
var Ne = je(q), Pe = o`
  .ha-glass-card {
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

  .ha-glass-card.interactive:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--ha-ui-glass-border));
    transform: translate3d(0, -1px, 0);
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
`;
function J(e, t = "neutral") {
	return N`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function Y(e) {
	return N`
    <section class="ha-hero-card gpu-layer">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div>
          <div class="ha-hero-eyebrow">${e.eyebrow}</div>
          <div class="ha-hero-value">${e.value}</div>
          ${e.subtitle ? N`<div class="ha-hero-sub">${e.subtitle}</div>` : I}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${e.badge ?? I}
          ${e.actions ?? I}
        </div>
      </div>
    </section>
  `;
}
function X(e = 4, t = 88) {
	return N`
    <div class="ha-kpi-grid" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: e }).map(() => N`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function Fe(e = 4, t = 44) {
	return N`
    <div style="display:flex;flex-direction:column;gap:8px" aria-busy="true">
      ${Array.from({ length: e }).map(() => N`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function Z(e) {
	return N`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? N`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : I}
      ${e.actionLabel && e.onAction ? N`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : I}
    </div>
  `;
}
// shared/ha-ui/about-view.ts
var Ie = o`
  .ha-subtabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 14px;
  }
  .ha-subtab {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    border-radius: 999px;
    padding: 6px 14px;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 180ms var(--ha-ui-spring);
  }
  .ha-subtab.active {
    background: var(--accent);
    color: var(--accent-fg, #fff);
    border-color: transparent;
  }
  .ha-link-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }
  .ha-link-tile {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    color: var(--primary-text-color);
    text-decoration: none;
    transition: transform var(--ha-ui-spring-fast), border-color 180ms ease;
  }
  .ha-link-tile:hover {
    border-color: var(--accent);
    transform: translate3d(0, -1px, 0);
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
    padding: 10px 0;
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
`;
async function Le(e) {
	if (!e) return [];
	let t = await fetch(`https://api.github.com/repos/${e}/issues?state=open&per_page=8`, { headers: { Accept: "application/vnd.github+json" } });
	if (!t.ok) throw Error(`GitHub API ${t.status}`);
	return (await t.json()).filter((e) => !e.pull_request);
}
function Re(e, t, n, r) {
	let i = e.issueTracker ? `${e.issueTracker.replace(/\/$/, "")}/new/choose` : "";
	return N`
    <div class="ha-tab-enter">
      ${Y({
		eyebrow: e.domain,
		value: e.name,
		subtitle: `License: ${e.license}${e.codeowners.length ? ` • Maintainers: ${e.codeowners.join(", ")}` : ""}`,
		badge: J(`v${e.version}`, "accent"),
		actions: i ? N`
              <a class="ha-ui-btn primary" href=${i} target="_blank" rel="noopener noreferrer">
                Report Issue
              </a>
            ` : void 0
	})}

      <div class="ha-subtabs" role="tablist" aria-label="About sections">
        <button class="ha-subtab ${t.subTab === "overview" ? "active" : ""}" @click=${() => n({ subTab: "overview" })}>
          Overview & Credits
        </button>
        <button class="ha-subtab ${t.subTab === "readme" ? "active" : ""}" @click=${() => n({ subTab: "readme" })}>
          README (${e.readmeSections.length})
        </button>
        <button class="ha-subtab ${t.subTab === "issues" ? "active" : ""}" @click=${() => n({ subTab: "issues" })}>
          Open Issues ${t.issues ? `(${t.issues.length})` : ""}
        </button>
      </div>

      ${t.subTab === "overview" ? N`
            <div class="ha-link-grid">
              ${e.documentation ? N`
                    <a class="ha-link-tile" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Repository</span>
                      <strong>GitHub & Docs ↗</strong>
                    </a>
                  ` : I}
              ${e.issueTracker ? N`
                    <a class="ha-link-tile" href=${e.issueTracker} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Support</span>
                      <strong>Issue Tracker ↗</strong>
                    </a>
                  ` : I}
              <div class="ha-link-tile">
                <span class="ha-hero-eyebrow">License</span>
                <strong>${e.license}</strong>
              </div>
            </div>

            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Credits & Attribution</div>
              <p style="margin:8px 0 0;font-size:0.86rem;line-height:1.5">
                Built with the <strong>HA-UI Standard</strong>${e.codeowners.length ? ` (${e.codeowners.join(", ")})` : ""}.
              </p>
              ${e.credits.length ? N`
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
                      ${e.credits.map((e) => J(e, "neutral"))}
                    </div>
                  ` : I}
            </div>
          ` : t.subTab === "readme" ? ze(e, t, n) : Be(e, t, i, r)}
    </div>
  `;
}
function ze(e, t, n) {
	if (!e.readmeSections.length) return Z({
		title: "No README found",
		subtitle: "Add a README.md to the repository root."
	});
	let r = e.readmeSections.find((e) => e.id === t.readmeSectionId) ?? e.readmeSections[0];
	return N`
    <div class="ha-subtabs" aria-label="README chapters">
      ${e.readmeSections.map((e) => N`
          <button
            class="ha-subtab ${e.id === r.id ? "active" : ""}"
            @click=${() => n({ readmeSectionId: e.id })}
          >
            ${e.title}
          </button>
        `)}
    </div>
    <div class="ha-glass-card ha-md">
      <h3 style="margin:0 0 8px;font-size:1.05rem">${r.title}</h3>
      ${Ne(r.html)}
    </div>
  `;
}
function Be(e, t, n, r) {
	if (t.issuesLoading) return Fe(4, 52);
	if (t.issuesError) return Z({
		title: "Could not load GitHub issues",
		subtitle: t.issuesError,
		actionLabel: r ? "Retry" : void 0,
		onAction: r
	});
	let i = t.issues ?? [];
	return i.length ? N`
    <div class="ha-glass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span class="ha-hero-eyebrow">Open GitHub Issues (${e.githubRepo})</span>
        ${r ? N`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>Refresh</button>` : I}
      </div>
      ${i.map((e) => N`
          <a class="ha-issue-row" href=${e.html_url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>#${e.number} ${e.title}</strong>
              <div style="font-size:0.76rem;color:var(--muted);margin-top:3px">
                Opened ${e.created_at.slice(0, 10)}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${(e.labels ?? []).slice(0, 2).map((e) => J(e.name, "accent"))}
            </div>
          </a>
        `)}
    </div>
  ` : Z({
		title: "No Open Issues",
		subtitle: e.githubRepo ? `Everything looks clean in ${e.githubRepo}.` : "No GitHub repository linked.",
		actionLabel: n ? "Open New Issue" : void 0,
		onAction: n ? () => window.open(n, "_blank", "noopener,noreferrer") : void 0
	});
}
// shared/ha-ui/chat.ts
var Ve = o`
  .ha-chat-shell {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .ha-chat-feed {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 52vh;
    overflow-y: auto;
    padding: 4px 2px;
  }
  .ha-chat-msg {
    max-width: min(86%, 620px);
    padding: 11px 14px;
    border-radius: 16px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    animation: ha-tab-enter 220ms var(--ha-ui-spring) both;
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
    font-size: 0.8rem;
    color: var(--muted);
  }
  .ha-chat-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.72rem;
    color: var(--muted);
    margin-bottom: 4px;
  }
  .ha-chat-body {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.48;
    white-space: pre-wrap;
    word-break: break-word;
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
    max-height: 140px;
    resize: vertical;
    border: none;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.88rem;
    padding: 6px 8px;
    outline: none;
  }
`;
function He(e, t = "No messages yet", n = "Send a message or prompt to start.") {
	return e.length ? N`
    <div class="ha-chat-feed" role="log" aria-live="polite">
      ${e.map((e) => N`
          <div class="ha-chat-msg ${e.role}">
            <div class="ha-chat-meta">
              <span>${e.author ?? (e.role === "user" ? "You" : e.role === "assistant" ? "Agent" : "System")}</span>
              <span style="display:inline-flex;align-items:center;gap:6px">
                ${e.status && e.status !== "sent" ? J(e.status, e.status === "error" ? "neg" : e.status === "streaming" ? "accent" : "warn") : I}
                ${e.timestamp ? N`<span>${e.timestamp}</span>` : I}
              </span>
            </div>
            <p class="ha-chat-body">${e.text}</p>
            ${e.meta ? N`<div style="font-size:0.74rem;color:var(--muted);margin-top:4px">${e.meta}</div>` : I}
          </div>
        `)}
    </div>
  ` : Z({
		title: t,
		subtitle: n
	});
}
function Ue(e) {
	return N`
    <div class="ha-chat-composer">
      <textarea
        class="ha-chat-input"
        rows="1"
        .value=${e.value}
        ?disabled=${!!(e.disabled || e.sending)}
        placeholder=${e.placeholder ?? "Type a message..."}
        @input=${(t) => e.onInput(t.target.value)}
        @keydown=${(t) => {
		t.key === "Enter" && !t.shiftKey && (t.preventDefault(), e.value.trim() && !e.disabled && !e.sending && e.onSend());
	}}
      ></textarea>
      <button
        class="ha-ui-btn primary"
        ?disabled=${!!(e.disabled || e.sending || !e.value.trim())}
        @click=${e.onSend}
      >
        ${e.sending ? "..." : e.sendLabel ?? "Send"}
      </button>
    </div>
  `;
}
// shared/ha-ui/config-view.ts
var We = o`
  .ha-cfg-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-bottom: 12px;
  }
  .ha-cfg-label {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .ha-cfg-input,
  .ha-cfg-select {
    width: 100%;
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.86rem;
  }
  .ha-cfg-toggle-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    margin-bottom: 10px;
  }
`;
async function Ge(e, t, n) {
	let r = await e.callApi("GET", `config/config_entries/entry?domain=${encodeURIComponent(t)}`);
	if (!r.length) return {
		entries: [],
		flow: null,
		values: {},
		loading: !1
	};
	let i = r.find((e) => e.entry_id === n) ?? r[0];
	if (i.supports_options === !1) return {
		entries: r,
		selectedEntryId: i.entry_id,
		flow: null,
		values: {},
		loading: !1
	};
	let a = await e.callApi("POST", "config/config_entries/options/flow", { handler: i.entry_id }), o = {};
	for (let e of a.data_schema ?? []) {
		let t = e.description?.suggested_value;
		o[e.name] = t === void 0 ? e.default ?? "" : t;
	}
	return {
		entries: r,
		selectedEntryId: i.entry_id,
		flow: a,
		values: o,
		loading: !1,
		error: ""
	};
}
async function Ke(e, t, n) {
	return e.callApi("POST", `config/config_entries/options/flow/${t}`, n);
}
function qe(e) {
	return e.replace(/_/g, " ").replace(/\b\w/g, (e) => e.toUpperCase());
}
function Je(e, t, n, r, i) {
	if (t.loading) return Fe(4, 54);
	let a = t.entries ?? [];
	if (!a.length) return Z({
		title: "No Config Entries Found",
		subtitle: `Configure ${e} in Home Assistant Settings -> Devices & Services.`,
		actionLabel: "Open HA Integrations",
		onAction: () => window.parent?.location?.assign("/config/integrations")
	});
	let o = a.find((e) => e.entry_id === t.selectedEntryId) ?? a[0], s = t.flow?.data_schema ?? [];
	return N`
    <div class="ha-tab-enter">
      ${Y({
		eyebrow: "Integration Config",
		value: o.title || e,
		subtitle: `Entry state: ${o.state}`,
		badge: J(o.state === "loaded" ? "Loaded" : o.state, o.state === "loaded" ? "pos" : "warn"),
		actions: N`
          <a class="ha-ui-btn" href=${`/config/integrations/integration/${e}`} target="_top">
            HA Settings ↗
          </a>
        `
	})}

      ${a.length > 1 ? N`
            <div class="ha-glass-card">
              <label class="ha-cfg-label" for="ha-cfg-entry">Config Entry</label>
              <select
                id="ha-cfg-entry"
                class="ha-cfg-select"
                .value=${o.entry_id}
                @change=${(e) => i(e.target.value)}
              >
                ${a.map((e) => N`<option value=${e.entry_id}>${e.title}</option>`)}
              </select>
            </div>
          ` : I}

      <div class="ha-glass-card">
        ${s.length ? N`
              ${s.map((e) => Ye(e, t.values[e.name], n))}
              ${t.error ? N`<div style="color:var(--neg);font-size:0.84rem;margin-bottom:10px">${t.error}</div>` : I}
              ${t.savedMsg ? N`<div style="color:var(--pos);font-size:0.84rem;margin-bottom:10px">${t.savedMsg}</div>` : I}
              <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">
                <button class="ha-ui-btn" ?disabled=${t.saving} @click=${() => i(o.entry_id)}>Reset</button>
                <button class="ha-ui-btn primary" ?disabled=${t.saving} @click=${r}>
                  ${t.saving ? "Saving..." : "Save Options"}
                </button>
              </div>
            ` : Z({
		title: "No Inline Options Available",
		subtitle: "This integration uses multi-step or entity-based configuration in Home Assistant Settings.",
		actionLabel: "Open in HA Settings",
		onAction: () => window.parent?.location?.assign(`/config/integrations/integration/${e}`)
	})}
      </div>
    </div>
  `;
}
function Ye(e, t, n) {
	let r = qe(e.name);
	if (e.type === "boolean" || e.selector?.boolean !== void 0) return N`
      <label class="ha-cfg-toggle-row">
        <span class="ha-cfg-label">${r}</span>
        <input
          type="checkbox"
          .checked=${!!t}
          @change=${(t) => n(e.name, t.target.checked)}
        />
      </label>
    `;
	let i = e.options ?? e.selector?.select?.options;
	if (i) {
		let a = Array.isArray(i) ? i.map((e) => Array.isArray(e) ? [String(e[0]), String(e[1])] : [String(e), String(e)]) : Object.entries(i).map(([e, t]) => [e, String(t)]);
		return N`
      <div class="ha-cfg-field">
        <label class="ha-cfg-label">${r}</label>
        <select
          class="ha-cfg-select"
          .value=${String(t ?? "")}
          @change=${(t) => n(e.name, t.target.value)}
        >
          ${a.map(([e, t]) => N`<option value=${e}>${t}</option>`)}
        </select>
      </div>
    `;
	}
	let a = e.type === "integer" || e.type === "float" || !!e.selector?.number, o = e.name.includes("token") || e.name.includes("password") || e.name.includes("key");
	return N`
    <div class="ha-cfg-field">
      <label class="ha-cfg-label">${r}</label>
      <input
        class="ha-cfg-input"
        type=${a ? "number" : o ? "password" : "text"}
        .value=${String(t ?? "")}
        @input=${(t) => {
		let r = t.target.value;
		n(e.name, a ? r === "" ? 0 : Number(r) : r);
	}}
      />
    </div>
  `;
}
// shared/ha-ui/tokens.css.ts
var Xe = o`
  :host {
    --ha-ui-spring: var(--faserf-spring, cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-fast: var(--faserf-spring-fast, 180ms cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-slow: var(--faserf-spring-slow, 320ms cubic-bezier(0.19, 1, 0.22, 1));

    --ha-ui-glass-bg: var(--faserf-glass-bg, color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1c1c1c)) 76%, transparent));
    --ha-ui-glass-elevated: var(--faserf-glass-elevated, color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1c1c1c)) 88%, transparent));
    --ha-ui-glass-border: var(--faserf-glass-border, color-mix(in srgb, var(--primary-text-color, #ffffff) 11%, transparent));
    --ha-ui-glass-highlight: var(--faserf-glass-highlight, inset 0 1px 0 color-mix(in srgb, var(--primary-text-color, #ffffff) 8%, transparent));
    --ha-ui-glass-blur: var(--faserf-glass-blur, blur(26px) saturate(170%));
    --ha-ui-shadow-soft: var(--faserf-shadow-soft, 0 8px 28px rgba(0, 0, 0, 0.14));
    --ha-ui-shadow-float: var(--faserf-shadow-float, 0 14px 36px rgba(0, 0, 0, 0.28));
  }

  .gpu-layer {
    transform: translate3d(0, 0, 0);
    backface-visibility: hidden;
    will-change: transform, opacity;
    contain: layout style;
  }

  .ha-ui-spring {
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      transform var(--ha-ui-spring-slow),
      opacity 220ms var(--ha-ui-spring),
      border-color 160ms ease,
      background-color 160ms ease,
      box-shadow 180ms ease;
  }

  @keyframes ha-tab-enter {
    from {
      opacity: 0;
      transform: translate3d(0, 8px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  .ha-tab-enter {
    animation: ha-tab-enter 240ms var(--ha-ui-spring) both;
  }

  @keyframes ha-modal-in {
    from {
      opacity: 0;
      transform: translate3d(0, 12px, 0) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ha-ui-spring,
    .ha-tab-enter,
    .ha-skeleton,
    .ha-ui-skeleton,
    .ha-ui-skeleton::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;
// \0@oxc-project+runtime@0.161.0/helpers/esm/decorate.js
function Q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// panel/src/index.ts
var Ze = class extends U {
	constructor(...e) {
		super(...e), this._tab = "overview", this._sysTab = "config", this._about = {
			subTab: "overview",
			readmeSectionId: K.readmeSections[0]?.id ?? "overview"
		}, this._cfg = { values: {} }, this._chatDraft = "", this._chatSending = !1, this._messages = [], this._busy = !1, this._msg = "", this._err = "", this._poolFilter = "all";
	}
	_openSystem(e = "config") {
		this._tab = "system", this._sysTab = e, e === "config" && this.hass && !this._cfg.entries && !this._cfg.loading && this._loadConfig(), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
	}
	async _loadConfig(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				loading: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let t = await Ge(this.hass, K.domain, e);
				this._cfg = {
					...this._cfg,
					...t
				};
			} catch (e) {
				this._cfg = {
					...this._cfg,
					loading: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	async _saveConfig() {
		let e = this._cfg.flow?.flow_id;
		if (this.hass && e) {
			this._cfg = {
				...this._cfg,
				saving: !0,
				error: "",
				savedMsg: ""
			};
			try {
				await Ke(this.hass, e, this._cfg.values), this._cfg = {
					...this._cfg,
					saving: !1,
					savedMsg: "Options saved."
				};
			} catch (e) {
				this._cfg = {
					...this._cfg,
					saving: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	async _loadIssues() {
		this._about = {
			...this._about,
			issuesLoading: !0,
			issuesError: ""
		};
		try {
			let e = await Le(K.githubRepo);
			this._about = {
				...this._about,
				issues: e,
				issuesLoading: !1
			};
		} catch (e) {
			this._about = {
				...this._about,
				issuesLoading: !1,
				issuesError: e instanceof Error ? e.message : String(e)
			};
		}
	}
	willUpdate(e) {
		e.has("hass") && this.hass && !this._snap && !this._busy && this._load();
	}
	async _load() {
		if (this.hass) {
			this._busy = !0, this._err = "";
			try {
				this._snap = await this.hass.callWS({ type: "agy_headless/snapshot" });
			} catch (e) {
				this._err = `Failed to load snapshot: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._busy = !1;
			}
		}
	}
	async _refreshQuota(e) {
		if (this.hass) {
			this._busy = !0, this._err = "";
			try {
				await this.hass.callService("agy_headless", "refresh_quota", e ? {
					entry_id: e,
					force: !0
				} : { force: !0 }), this._msg = "Quota refresh triggered.", await this._load();
			} catch (e) {
				this._err = `Refresh failed: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._busy = !1;
			}
		}
	}
	async _restartInstance(e) {
		if (this.hass) {
			this._busy = !0, this._err = "";
			try {
				await this.hass.callService("agy_headless", "restart_instance", { entry_id: e }), this._msg = "Instance restart requested.";
			} catch (e) {
				this._err = `Restart failed: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._busy = !1;
			}
		}
	}
	async _sendPrompt() {
		let e = this._snap?.instances?.[0], t = this._chatDraft.trim();
		if (!this.hass || !e || !t || this._chatSending) return;
		let n = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit"
		}), r = `u-${Date.now()}`;
		this._messages = [...this._messages, {
			id: r,
			role: "user",
			author: "You",
			text: t,
			timestamp: n,
			status: "sending"
		}], this._chatDraft = "", this._chatSending = !0;
		try {
			await this.hass.callService("agy_headless", "dispatch_thread", {
				entry_id: e.entry_id,
				title: "Panel Dispatch",
				prompt: t
			}), this._messages = this._messages.map((e) => e.id === r ? {
				...e,
				status: "sent"
			} : e), await this._load();
			let i = this._snap?.instances?.[0]?.last_task_summary;
			i && (this._messages = [...this._messages, {
				id: `a-${Date.now()}`,
				role: "assistant",
				author: "Antigravity",
				text: i,
				timestamp: n
			}]);
		} catch (e) {
			this._messages = this._messages.map((e) => e.id === r ? {
				...e,
				status: "error"
			} : e), this._err = `Dispatch failed: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._chatSending = !1;
		}
	}
	_renderChat() {
		let e = this._snap?.instances?.[0];
		return this._snap ? e ? N`
      <div class="ha-tab-enter ha-chat-shell">
        ${He(this._messages, "Dispatch Prompt to Antigravity", "Send a prompt directly to your headless Antigravity session.")}
        ${Ue({
			value: this._chatDraft,
			placeholder: "Ask Antigravity to analyze, code, or run a task...",
			sending: this._chatSending,
			sendLabel: "Dispatch",
			onInput: (e) => this._chatDraft = e,
			onSend: () => void this._sendPrompt()
		})}
      </div>
    ` : Z({
			title: "No Active Instance",
			subtitle: "Configure Antigravity Headless first."
		}) : X(2, 96);
	}
	_renderOverview() {
		let e = this._snap?.instances?.[0];
		if (!this._snap) return X(3, 96);
		if (!e) return Z({
			title: "No Antigravity Headless Instance",
			subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas."
		});
		let t = e.healthy ? e.tos_status === "rate_limited" ? "warn" : "pos" : "neg";
		return N`
      <div class="ha-tab-enter">
        ${Y({
			eyebrow: e.name || "Antigravity Headless",
			value: e.healthy ? "Online" : "Offline",
			subtitle: e.active_account ? `Active account: ${e.active_account}` : "No active account reported",
			badge: J(e.tos_status || (e.healthy ? "Healthy" : "Unreachable"), t),
			actions: N`
            <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._refreshQuota(e.entry_id)}>
              Refresh Quota
            </button>
          `
		})}

        <div class="ha-kpi-grid">
          <div class="ha-glass-card">
            <div class="ha-hero-eyebrow">Runtime</div>
            <div style="font-size:1.15rem;font-weight:700;margin-top:4px">${e.instance_type}</div>
            <div class="ha-hero-sub">${e.version ? `v${e.version}` : "Version unknown"}</div>
          </div>
          <div class="ha-glass-card">
            <div class="ha-hero-eyebrow">Account Pool</div>
            <div style="font-size:1.15rem;font-weight:700;margin-top:4px">
              ${e.healthy_accounts ?? e.accounts?.length ?? 0} / ${e.total_accounts ?? e.accounts?.length ?? 0} Healthy
            </div>
            <div class="ha-hero-sub">
              ${e.plan_tier === "pro_trial" ? "Pro Trial ($35/wk · $5/5h)" : e.plan_tier === "pro" ? "Pro ($100/wk · $15/5h)" : e.subscription || "Auto-failover pool"}
            </div>
          </div>
        </div>

        ${e.last_task_summary ? N`
              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow">Latest Task Summary</div>
                <p style="margin:8px 0 0;font-size:0.88rem;line-height:1.45">${e.last_task_summary}</p>
              </div>
            ` : I}
      </div>
    `;
	}
	_renderAccounts() {
		let e = this._snap?.instances?.[0];
		if (!this._snap) return X(4, 96);
		let t = e?.accounts ?? [];
		if (!t.length) return Z({
			title: "No Accounts in Pool",
			subtitle: "Add Google accounts to your Antigravity Headless add-on to monitor quotas."
		});
		let n = t.filter((e) => this._poolFilter === "healthy" ? e.tos_healthy !== !1 && !e.rate_limited : this._poolFilter === "tos" ? e.tos_healthy === !1 : this._poolFilter !== "limited" || !!e.rate_limited && e.tos_healthy !== !1), r = t.filter((e) => e.tos_healthy === !1).length, i = t.filter((e) => !!e.rate_limited && e.tos_healthy !== !1).length, a = t.length - r - i;
		return N`
      <div class="ha-tab-enter">
        <div class="row-between" style="margin-bottom:12px">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn ${this._poolFilter === "all" ? "primary" : ""}" @click=${() => this._poolFilter = "all"}>
              All (${t.length})
            </button>
            <button class="ha-ui-btn ${this._poolFilter === "healthy" ? "primary" : ""}" @click=${() => this._poolFilter = "healthy"}>
              Healthy (${a})
            </button>
            <button class="ha-ui-btn ${this._poolFilter === "tos" ? "primary" : ""}" @click=${() => this._poolFilter = "tos"}>
              ToS Banned (${r})
            </button>
            <button class="ha-ui-btn ${this._poolFilter === "limited" ? "primary" : ""}" @click=${() => this._poolFilter = "limited"}>
              Rate Limited (${i})
            </button>
          </div>
          <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._refreshQuota(e?.entry_id)}>
            Refresh Pool
          </button>
        </div>
        <div class="pool-grid">
        ${n.map((e) => {
			let t = e.quota_pct !== null && e.quota_pct !== void 0, n = t ? Math.max(0, Math.min(100, Number(e.quota_pct))) : 0, r = e.tos_healthy === !1, i = r || e.rate_limited || t && n < 15 ? "neg" : t && n < 40 ? "warn" : "", a = e.plan_tier === "pro_trial" ? "Pro Trial" : e.plan_tier === "pro" ? "Pro" : e.plan_tier === "ultra" ? "Ultra" : e.tier || "Ready", o = r ? J(e.tos_status === "family_tos_ban" ? "Family ToS Ban" : e.tos_status || "ToS Banned", "neg") : e.active ? J("Active", "accent") : e.rate_limited ? J("Rate Limited", "neg") : J(a, "pos");
			return N`
            <div class="ha-glass-card interactive">
              <div class="row-between">
                <strong style="font-size:0.92rem;word-break:break-all">${e.email}</strong>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                  ${e.family_group ? J(e.family_group, "accent") : I}
                  ${e.plan_tier === "pro_trial" ? J("Pro Trial", "warn") : I}
                  ${o}
                </div>
              </div>
              <div class="quota-track" aria-label="Remaining quota ${t ? n : 0}%">
                <div class="quota-fill ${i}" style="width:${t ? n : 0}%"></div>
              </div>
              <div class="row-between" style="margin-top:8px;font-size:0.78rem;color:var(--muted)">
                <span>Gemini: ${t ? `${n.toFixed(0)}%` : "—"}${e.claude_pct !== null && e.claude_pct !== void 0 ? ` · Claude: ${Number(e.claude_pct).toFixed(0)}%` : ""}</span>
                ${e.tos_source_account ? N`<span>Via: ${e.tos_source_account}</span>` : e.cooldown_until ? N`<span>Reset: ${e.cooldown_until}</span>` : I}
              </div>
            </div>
          `;
		})}
        </div>
      </div>
    `;
	}
	_renderDiagnostics() {
		let e = this._snap?.instances?.[0];
		return this._snap ? e ? N`
      <div class="ha-tab-enter">
        <div class="ha-glass-card">
          <div class="row-between">
            <div>
              <h3 style="margin:0;font-size:1rem">Instance Controls</h3>
              <div class="ha-hero-sub">Trigger manual diagnostics or restart the headless runtime.</div>
            </div>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._restartInstance(e.entry_id)}>
              Restart Instance
            </button>
          </div>
        </div>

        ${e.last_diagnosis ? N`
              <div class="ha-glass-card">
                <div class="row-between">
                  <h3 style="margin:0;font-size:1rem">Latest Failure Diagnosis</h3>
                  ${J(e.last_diagnosis.diag_id || "Diagnosed", "warn")}
                </div>
                <p style="margin:8px 0 0;font-size:0.86rem">${e.last_diagnosis.summary || e.last_diagnosis.root_cause || "No details."}</p>
              </div>
            ` : Z({
			title: "No Recent Failure Diagnoses",
			subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies."
		})}
      </div>
    ` : I : X(2, 96);
	}
	render() {
		let e = [
			{
				id: "overview",
				label: "Overview",
				icon: P`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`
			},
			{
				id: "chat",
				label: "Dispatch",
				icon: P`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`
			},
			{
				id: "accounts",
				label: "Pool",
				icon: P`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`
			},
			{
				id: "diagnostics",
				label: "Logs",
				icon: P`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>`
			}
		], t = P`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`, n = N`
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
		return N`
      ${Oe({
			host: this,
			title: "Antigravity Headless",
			icon: t,
			actions: n,
			showBack: this._tab !== "overview",
			onBack: () => this._tab = "overview"
		})}
      <div class="ha-content">
        ${this._tab === "overview" ? this._renderOverview() : this._tab === "chat" ? this._renderChat() : this._tab === "accounts" ? this._renderAccounts() : this._tab === "diagnostics" ? this._renderDiagnostics() : N`
                  <div class="ha-subtabs">
                    <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                      Integration Config
                    </button>
                    <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                      About & README
                    </button>
                  </div>
                  ${this._sysTab === "config" ? Je(K.domain, this._cfg, (e, t) => this._cfg = {
			...this._cfg,
			values: {
				...this._cfg.values,
				[e]: t
			}
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e)) : Re(K, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues())}
                `}
      </div>
      ${ke(e, this._tab === "system" ? "overview" : this._tab, (e) => this._tab = e, "Antigravity Headless sections", {
			active: this._tab === "system",
			label: "Config & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
      ${this._err || this._msg ? N`
            <div class="ha-toast ${this._err ? "err" : "ok"}" role="status">
              <span>${this._err || this._msg}</span>
              <button class="ha-ui-btn" style="padding:3px 8px;font-size:0.75rem" @click=${() => {
			this._err = "", this._msg = "";
		}}>✕</button>
            </div>
          ` : I}
    `;
	}
}, $ = (Ze.styles = [
	Xe,
	Te,
	Pe,
	Ie,
	We,
	Ve,
	o`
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
      .quota-fill.neg {
        background: var(--neg);
      }
      .row-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
    `
], Ze);
Q([W({ attribute: !1 })], $.prototype, "hass", void 0), Q([G()], $.prototype, "_tab", void 0), Q([G()], $.prototype, "_sysTab", void 0), Q([G()], $.prototype, "_about", void 0), Q([G()], $.prototype, "_cfg", void 0), Q([G()], $.prototype, "_snap", void 0), Q([G()], $.prototype, "_chatDraft", void 0), Q([G()], $.prototype, "_chatSending", void 0), Q([G()], $.prototype, "_messages", void 0), Q([G()], $.prototype, "_busy", void 0), Q([G()], $.prototype, "_msg", void 0), Q([G()], $.prototype, "_err", void 0), Q([G()], $.prototype, "_poolFilter", void 0), $ = Q([Se("agy-headless-panel")], $);
export { $ as AgyHeadlessPanel };
