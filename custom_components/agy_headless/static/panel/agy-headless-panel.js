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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, ee = g ? g.emptyScript : "", te = h.reactiveElementPolyfillSupport, _ = (e, t) => e, v = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ee : null;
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
}, y = (e, t) => !l(e, t), ne = {
	attribute: !0,
	type: String,
	converter: v,
	reflect: !1,
	useDefault: !1,
	hasChanged: y
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var b = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ne) {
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
		return this.elementProperties.get(e) ?? ne;
	}
	static _$Ei() {
		if (this.hasOwnProperty(_("elementProperties"))) return;
		let e = m(this);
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
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? y)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
b.elementStyles = [], b.shadowRootOptions = { mode: "open" }, b[_("elementProperties")] = /* @__PURE__ */ new Map(), b[_("finalized")] = /* @__PURE__ */ new Map(), te?.({ ReactiveElement: b }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var re = globalThis, ie = (e) => e, x = re.trustedTypes, ae = x ? x.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, oe = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, se = "?" + S, ce = `<${se}>`, C = document, w = () => C.createComment(""), T = (e) => e === null || typeof e != "object" && typeof e != "function", E = Array.isArray, le = (e) => E(e) || typeof e?.[Symbol.iterator] == "function", ue = "[ 	\n\f\r]", D = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, de = /-->/g, fe = />/g, O = RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), pe = /'/g, me = /"/g, he = /^(?:script|style|textarea|title)$/i, ge = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), k = ge(1), A = ge(2), j = Symbol.for("lit-noChange"), M = Symbol.for("lit-nothing"), _e = /* @__PURE__ */ new WeakMap(), N = C.createTreeWalker(C, 129);
function ve(e, t) {
	if (!E(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ae === void 0 ? t : ae.createHTML(t);
}
var ye = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = D;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === D ? c[1] === "!--" ? o = de : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = O) : (he.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = O) : o = fe : o === O ? c[0] === ">" ? (o = i ?? D, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? O : c[3] === "\"" ? me : pe) : o === me || o === pe ? o = O : o === de || o === fe ? o = D : (o = O, i = void 0);
		let d = o === O && e[t + 1].startsWith("/>") ? " " : "";
		a += o === D ? n + ce : l >= 0 ? (r.push(s), n.slice(0, l) + oe + n.slice(l) + S + d) : n + S + (l === -2 ? t : d);
	}
	return [ve(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, P = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ye(t, n);
		if (this.el = e.createElement(l, r), N.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = N.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(oe)) {
					let t = u[o++], n = i.getAttribute(e).split(S), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Se : r[1] === "?" ? Ce : r[1] === "@" ? we : I
					}), i.removeAttribute(e);
				} else e.startsWith(S) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (he.test(i.tagName)) {
					let e = i.textContent.split(S), t = e.length - 1;
					if (t > 0) {
						i.textContent = x ? x.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], w()), N.nextNode(), c.push({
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
function F(e, t, n = e, r) {
	if (t === j) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = T(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = F(e, i._$AS(e, t.values), i, r)), t;
}
var be = class {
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
		N.currentNode = r;
		let i = N.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new xe(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Te(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = N.nextNode(), a++);
		}
		return N.currentNode = C, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, xe = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = M, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = F(this, e, t), T(e) ? e === M || e == null || e === "" ? (this._$AH !== M && this._$AR(), this._$AH = M) : e !== this._$AH && e !== j && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? le(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== M && T(this._$AH) ? this._$AA.nextSibling.data = e : this.T(C.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = P.createElement(ve(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new be(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = _e.get(e.strings);
		return t === void 0 && _e.set(e.strings, t = new P(e)), t;
	}
	k(t) {
		E(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(w()), this.O(w()), this, this.options)) : r = n[i], r._$AI(a), i++;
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
}, I = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = M, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = M;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = F(this, e, t, 0), a = !T(e) || e !== this._$AH && e !== j, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = F(this, r[n + o], t, o), s === j && (s = this._$AH[o]), a ||= !T(s) || s !== this._$AH[o], s === M ? e = M : e !== M && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === M ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Se = class extends I {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === M ? void 0 : e;
	}
}, Ce = class extends I {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== M);
	}
}, we = class extends I {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = F(this, e, t, 0) ?? M) === j) return;
		let n = this._$AH, r = e === M && n !== M || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== M && (n === M || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Te = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		F(this, e);
	}
};
(0, re.litHtmlPolyfillSupport)?.(P, xe), (re.litHtmlVersions ??= []).push("3.3.3");
var Ee = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new xe(t.insertBefore(w(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, L = globalThis, R = class extends b {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ee(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return j;
	}
};
R._$litElement$ = !0, R.finalized = !0, L.litElementHydrateSupport?.({ LitElement: R }), (0, L.litElementPolyfillSupport)?.({ LitElement: R }), (L.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/custom-element.js
var De = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, Oe = {
	attribute: !0,
	type: String,
	converter: v,
	reflect: !1,
	hasChanged: y
}, ke = (e = Oe, t, n) => {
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
function z(e) {
	return (t, n) => typeof n == "object" ? ke(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function B(e) {
	return z({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@faserf/ha-ui/dist/ha-ui/tokens.css.js
var Ae = [
	{
		id: "auto",
		label: "Auto"
	},
	{
		id: "glass",
		label: "FaserF Glass"
	},
	{
		id: "oled",
		label: "OLED Dark"
	},
	{
		id: "minimal",
		label: "Minimal"
	}
], je = "faserf_ui_theme";
function Me() {
	try {
		let e = globalThis.localStorage?.getItem(je);
		if (e === "auto" || e === "oled" || e === "minimal" || e === "glass") return e;
	} catch {}
	return "auto";
}
function Ne(e, t) {
	try {
		globalThis.localStorage?.setItem(je, e);
	} catch {}
	return t && t.setAttribute("data-faserf-theme", e), e;
}
var Pe = o`
  :host {
    --ha-ui-spring: var(--faserf-spring, cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-fast: var(--faserf-spring-fast, 180ms cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-slow: var(--faserf-spring-slow, 320ms cubic-bezier(0.19, 1, 0.22, 1));

    --ha-ui-glass-bg: var(
      --faserf-glass-bg,
      color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1c1c1c)) 76%, transparent)
    );
    --ha-ui-glass-elevated: var(
      --faserf-glass-elevated,
      color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1c1c1c)) 88%, transparent)
    );
    --ha-ui-glass-border: var(
      --faserf-glass-border,
      color-mix(in srgb, var(--primary-text-color, #ffffff) 11%, transparent)
    );
    --ha-ui-glass-highlight: var(
      --faserf-glass-highlight,
      inset 0 1px 0 color-mix(in srgb, var(--primary-text-color, #ffffff) 8%, transparent)
    );
    --ha-ui-glass-blur: var(--faserf-glass-blur, blur(26px) saturate(170%));
    --ha-ui-shadow-soft: var(--faserf-shadow-soft, 0 8px 28px rgba(0, 0, 0, 0.14));
    --ha-ui-shadow-float: var(--faserf-shadow-float, 0 14px 36px rgba(0, 0, 0, 0.28));
    --ha-ui-focus-ring: var(--faserf-focus-ring, 0 0 0 2px color-mix(in srgb, var(--accent, #03a9f4) 45%, transparent));
    --ha-list-padding: 8px 0;
    --ha-list-gap: 4px;
  }

  :host([data-faserf-theme="oled"]) {
    --primary-background-color: #000000;
    --ha-panel-background: #000000;
    --ha-panel-toolbar-background: rgba(10, 10, 14, 0.9);
    --card-background-color: #0a0a0e;
    --ha-card-background: #0a0a0e;
    --secondary-background-color: rgba(255, 255, 255, 0.045);
    --primary-text-color: #f8fafc;
    --secondary-text-color: #94a3b8;
    --divider-color: rgba(255, 255, 255, 0.12);
    --ha-ui-glass-bg: rgba(14, 14, 18, 0.84);
    --ha-ui-glass-elevated: rgba(20, 20, 26, 0.92);
    --ha-ui-glass-border: rgba(255, 255, 255, 0.13);
    --ha-ui-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.1);
  }

  :host([data-faserf-theme="minimal"]) {
    --ha-ui-glass-blur: blur(8px) saturate(110%);
    --ha-ui-glass-bg: var(--ha-card-background, var(--card-background-color, #181a1f));
    --ha-ui-glass-elevated: var(--ha-card-background, var(--card-background-color, #1e2128));
    --ha-ui-glass-highlight: none;
    --ha-ui-shadow-soft: 0 2px 10px rgba(0, 0, 0, 0.1);
    --ha-ui-shadow-float: 0 8px 24px rgba(0, 0, 0, 0.22);
    font-family: "IBM Plex Sans", var(--paper-font-body1_-_font-family, system-ui, -apple-system, sans-serif);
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
`, Fe = o`
  :host {
    display: block;
    min-height: 100vh;
    background: var(--ha-panel-background, var(--primary-background-color, #111827));
    color: var(--primary-text-color, #f3f4f6);
    font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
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
    --card-radius: var(--ha-card-border-radius, 14px);
    --ha-rail-width: 224px;
  }

  * {
    box-sizing: border-box;
  }

  .ha-topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    height: calc(56px + env(safe-area-inset-top, 0px));
    padding: env(safe-area-inset-top, 0px) 10px 0 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: var(--ha-panel-toolbar-background, var(--ha-ui-glass-elevated, var(--surface)));
    color: var(--app-header-text-color, var(--primary-text-color));
    border-bottom: 1px solid var(--ha-ui-glass-border, var(--border));
    backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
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
    min-width: 196px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    border-radius: 14px;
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
    min-width: 0;
    margin-left: 2px;
  }

  .ha-topbar-icon {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    background: color-mix(in srgb, var(--accent) 16%, transparent);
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
    transition: background 0.15s ease, transform 0.14s ease;
  }

  .ha-icon-btn:hover:not(:disabled) {
    background: var(--surface-2);
  }

  .ha-icon-btn:active:not(:disabled) {
    transform: scale(0.94);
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

  /* Mobile (<960px): Revera-Style Floating Thumb Dock */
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
  }

  .ha-nav-strip {
    pointer-events: auto;
    flex: 1 1 auto;
    max-width: 480px;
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
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    background: var(--ha-ui-glass-elevated, var(--surface));
    color: var(--primary-text-color);
    font: inherit;
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, 0 12px 32px rgba(0, 0, 0, 0.28));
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
    background: color-mix(in srgb, var(--accent) 14%, transparent);
    color: var(--accent);
  }

  .ha-content {
    max-width: 1280px;
    margin: 0 auto;
    padding: 14px max(12px, env(safe-area-inset-right, 0px)) calc(84px + env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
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
    box-shadow: var(--ha-ui-shadow-float, 0 6px 20px rgba(0, 0, 0, 0.22));
    font-size: 0.85rem;
  }

  .ha-toast.ok {
    border-left-color: var(--pos);
  }

  .ha-toast.err {
    border-left-color: var(--neg);
  }

  .ha-theme-pills {
    display: inline-flex;
    gap: 4px;
    padding: 3px;
    border-radius: 999px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border, var(--border));
  }
  .ha-theme-pill {
    border: none;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 4px 9px;
    border-radius: 999px;
    cursor: pointer;
  }
  .ha-theme-pill.active {
    background: var(--accent);
    color: var(--accent-fg, #fff);
  }

  @media (min-width: 640px) {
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

  /* Desktop (>=960px): Adaptive Glass Left Navigation Rail */
  @media (min-width: 960px) {
    .ha-topbar {
      padding-left: calc(var(--ha-rail-width) + 16px);
      padding-right: 18px;
    }
    .ha-dock {
      top: 0;
      bottom: 0;
      left: 0;
      right: auto;
      width: var(--ha-rail-width);
      flex-direction: column;
      justify-content: space-between;
      align-items: stretch;
      padding: 14px 10px 16px;
      background: var(--ha-ui-glass-elevated, var(--surface));
      border-right: 1px solid var(--ha-ui-glass-border, var(--border));
      backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
      -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
      pointer-events: auto;
      gap: 12px;
    }
    .ha-nav-strip {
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
function Ie(e) {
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
function Le() {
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
function Re(e) {
	let t = Me();
	return e.setAttribute("data-faserf-theme", t), t;
}
function ze(e) {
	e.host.hasAttribute("data-faserf-theme") || Re(e.host);
	let t = e.showSidebarToggle ?? !0, n = e.showBack ?? !0;
	return k`
    <header class="ha-topbar">
      <div class="ha-topbar-left">
        ${t ? k`
              <button
                class="ha-icon-btn"
                title="Toggle Home Assistant sidebar"
                aria-label="Toggle Home Assistant sidebar"
                @click=${() => Ie(e.host)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
                </svg>
              </button>
            ` : M}
        ${n ? k`
              <button
                class="ha-icon-btn"
                title="Back to Home Assistant"
                aria-label="Back to Home Assistant"
                @click=${() => e.onBack ? e.onBack() : Le()}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </button>
            ` : M}
        <div class="ha-topbar-title-wrap">
          <div class="ha-topbar-icon" aria-hidden="true">${e.icon}</div>
          <h1 class="ha-topbar-title">${e.title}</h1>
        </div>
      </div>
      <div class="ha-topbar-right">${e.actions ?? M}</div>
    </header>
  `;
}
function Be(e, t, n, r = "Panel sections", i) {
	let a = k`
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  `;
	return k`
    <div class="ha-dock">
      <nav class="ha-nav-strip" aria-label=${r}>
        ${e.map((e) => k`
            <button
              class=${t === e.id ? "active" : ""}
              aria-current=${t === e.id ? "page" : "false"}
              @click=${() => n(e.id)}
            >
              ${e.icon ?? M}
              <span class="ha-nav-label">${e.shortLabel ?? e.label}</span>
              ${e.badge === void 0 ? M : k`<span class="ha-nav-badge">${e.badge}</span>`}
            </button>
          `)}
      </nav>
      ${i ? k`
            <button
              class="ha-dock-action ${i.active ? "active" : ""}"
              title=${i.label ?? "Settings & About"}
              aria-label=${i.label ?? "Settings & About"}
              @click=${i.onClick}
            >
              ${i.icon ?? a}
              <span class="ha-dock-action-label">${i.label ?? "System"}</span>
            </button>
          ` : M}
    </div>
  `;
}
function Ve(e, t = typeof window < "u" ? window.location.search : "") {
	let n = new URLSearchParams(t), r = n.get("config_entry") || void 0, i = (n.get("tab") || n.get("view") || "").toLowerCase();
	if (r || i === "settings" || i === "config") return {
		tab: "system",
		sysTab: "config",
		entryId: r
	};
	if (i === "about") return {
		tab: "system",
		sysTab: "about"
	};
	if (i === "custom" && e?.customSubpage?.enabled !== !1) return {
		tab: "custom",
		sysTab: "config"
	};
	if (i === "overview" && e?.overviewMode !== "disabled") return {
		tab: "overview",
		sysTab: "config"
	};
	let a = e?.startTab;
	return a === "settings" ? {
		tab: "system",
		sysTab: "config"
	} : a === "about" ? {
		tab: "system",
		sysTab: "about"
	} : a === "custom" && e?.customSubpage?.enabled !== !1 || e?.overviewMode === "disabled" && e?.customSubpage?.enabled !== !1 ? {
		tab: "custom",
		sysTab: "config"
	} : {
		tab: "overview",
		sysTab: "config"
	};
}
// node_modules/lit-html/directive.js
var He = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Ue = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), We = class {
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
}, Ge = class extends We {
	constructor(e) {
		if (super(e), this.it = M, e.type !== He.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === M || e == null) return this._t = void 0, this.it = e;
		if (e === j) return e;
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
Ge.directiveName = "unsafeHTML", Ge.resultType = 1;
var Ke = Ue(Ge), qe = o`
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
function V(e, t = "neutral") {
	return k`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function H(e) {
	return k`
    <section class="ha-hero-card gpu-layer">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div>
          <div class="ha-hero-eyebrow">${e.eyebrow}</div>
          <div class="ha-hero-value">${e.value}</div>
          ${e.subtitle ? k`<div class="ha-hero-sub">${e.subtitle}</div>` : M}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${e.badge ?? M}
          ${e.actions ?? M}
        </div>
      </div>
    </section>
  `;
}
function U(e = 4, t = 88) {
	return k`
    <div class="ha-kpi-grid" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: e }).map(() => k`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function Je(e = 4, t = 44) {
	return k`
    <div style="display:flex;flex-direction:column;gap:8px" aria-busy="true">
      ${Array.from({ length: e }).map(() => k`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function W(e) {
	return k`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? k`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : M}
      ${e.actionLabel && e.onAction ? k`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : M}
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/about-view.js
var Ye = o`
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
async function Xe(e) {
	if (!e) return [];
	let t = await fetch(`https://api.github.com/repos/${e}/issues?state=open&per_page=8`, { headers: { Accept: "application/vnd.github+json" } });
	if (!t.ok) throw Error(`GitHub API ${t.status}`);
	return (await t.json()).filter((e) => !e.pull_request);
}
function Ze(e, t, n, r) {
	let i = e.issueTracker ? `${e.issueTracker.replace(/\/$/, "")}/new/choose` : "";
	return k`
    <div class="ha-tab-enter">
      ${H({
		eyebrow: e.domain,
		value: e.name,
		subtitle: `License: ${e.license}${e.codeowners.length ? ` • Maintainers: ${e.codeowners.join(", ")}` : ""}`,
		badge: V(`v${e.version}`, "accent"),
		actions: i ? k`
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

      ${t.subTab === "overview" ? k`
            <div class="ha-link-grid">
              ${e.documentation ? k`
                    <a class="ha-link-tile" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Repository</span>
                      <strong>GitHub & Docs ↗</strong>
                    </a>
                  ` : M}
              ${e.issueTracker ? k`
                    <a class="ha-link-tile" href=${e.issueTracker} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Support</span>
                      <strong>Issue Tracker ↗</strong>
                    </a>
                  ` : M}
              <div class="ha-link-tile">
                <span class="ha-hero-eyebrow">License</span>
                <strong>${e.license}</strong>
              </div>
            </div>

            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Credits & Attribution</div>
              <p style="margin:8px 0 0;font-size:0.86rem;line-height:1.55">
                Powered by the
                <a href="https://github.com/FaserF/repo-template" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:600;text-decoration:none">
                  HA-UI Standard (FaserF/repo-template) ↗
                </a>
                — a unified, glassmorphic Home Assistant panel &amp; configuration framework maintained by
                <a href="https://github.com/FaserF" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:600;text-decoration:none">@FaserF</a>${e.codeowners.length ? ` (${e.codeowners.join(", ")})` : ""}.
              </p>
              ${e.credits.length ? k`
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
                      ${e.credits.map((e) => V(e, "neutral"))}
                    </div>
                  ` : M}
            </div>
          ` : t.subTab === "readme" ? Qe(e, t, n) : $e(e, t, i, r)}
    </div>
  `;
}
function Qe(e, t, n) {
	if (!e.readmeSections.length) return W({
		title: "No README found",
		subtitle: "Add a README.md to the repository root."
	});
	let r = e.readmeSections.find((e) => e.id === t.readmeSectionId) ?? e.readmeSections[0];
	return k`
    <div class="ha-subtabs" aria-label="README chapters">
      ${e.readmeSections.map((e) => k`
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
      ${Ke(r.html)}
    </div>
  `;
}
function $e(e, t, n, r) {
	if (t.issuesLoading) return Je(4, 52);
	if (t.issuesError) return W({
		title: "Could not load GitHub issues",
		subtitle: t.issuesError,
		actionLabel: r ? "Retry" : void 0,
		onAction: r
	});
	let i = t.issues ?? [];
	return i.length ? k`
    <div class="ha-glass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span class="ha-hero-eyebrow">Open GitHub Issues (${e.githubRepo})</span>
        ${r ? k`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>Refresh</button>` : M}
      </div>
      ${i.map((e) => k`
          <a class="ha-issue-row" href=${e.html_url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>#${e.number} ${e.title}</strong>
              <div style="font-size:0.76rem;color:var(--muted);margin-top:3px">
                Opened ${e.created_at.slice(0, 10)}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${(e.labels ?? []).slice(0, 2).map((e) => V(e.name, "accent"))}
            </div>
          </a>
        `)}
    </div>
    <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--ha-ui-glass-border);font-size:0.74rem;color:var(--muted);text-align:center;" data-faserf-footer>
      <a href="https://github.com/FaserF" target="_blank" rel="noopener noreferrer" data-faserf-footer-profile style="color:var(--accent);margin:0 8px;">@FaserF ↗</a>
      <a href="https://fabiseitz.de/sponsor.html" target="_blank" rel="noopener noreferrer" data-faserf-footer-sponsor style="color:var(--accent);margin:0 8px;">♥ Support / Donate</a>
      <a href="https://github.com/FaserF/repo-template" target="_blank" rel="noopener noreferrer" data-faserf-footer-attribution style="color:var(--accent);margin:0 8px;">FaserF/repo-template</a>
      <div data-faserf-ai-notice style="margin-top:6px;opacity:0.8;">
        AI Transparency: Artificial intelligence assists in developing and maintaining FaserF open-source repositories under human oversight.
      </div>
    </div>
  ` : W({
		title: "No Open Issues",
		subtitle: e.githubRepo ? `Everything looks clean in ${e.githubRepo}.` : "No GitHub repository linked.",
		actionLabel: n ? "Open New Issue" : void 0,
		onAction: n ? () => window.open(n, "_blank", "noopener,noreferrer") : void 0
	});
}
// node_modules/@faserf/ha-ui/dist/ha-ui/markdown.js
var et = o`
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
`;
function tt(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function G(e) {
	let t = tt(e);
	return t = t.replace(/`([^`]+)`/g, "<code>$1</code>"), t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"), t = t.replace(/\*([^*]+)\*/g, "<em>$1</em>"), t = t.replace(/\[([^\]]+)\]\((file:\/\/[^)]+)\)/g, "<button type=\"button\" class=\"ha-file-badge\" data-copy-path=\"$2\" title=\"Tap to copy path\">📄 $1</button>"), t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "<a href=\"$2\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:var(--accent)\">$1</a>");
}
function nt(e) {
	let t = (e || "").replace(/\r\n/g, "\n").split("\n"), n = [], r = !1, i = null, a = () => {
		i &&= (n.push(`</${i}>`), null);
	};
	for (let e = 0; e < t.length; e++) {
		let o = t[e];
		if (o.trim().startsWith("```")) {
			a(), r ? (n.push("</code></pre>"), r = !1) : (n.push("<pre><code>"), r = !0);
			continue;
		}
		if (r) {
			n.push(`${tt(o)}\n`);
			continue;
		}
		let s = o.trim();
		if (!s) {
			a();
			continue;
		}
		if (s === "---" || s === "***") {
			a(), n.push("<hr style=\"border:none;border-top:1px solid var(--ha-ui-glass-border);margin:8px 0\" />");
			continue;
		}
		let c = s.match(/^(#{1,4})\s+(.+)/);
		if (c) {
			a();
			let e = c[1].length;
			n.push(`<h${e}>${G(c[2])}</h${e}>`);
			continue;
		}
		if (s.startsWith("> ")) {
			a(), n.push(`<blockquote>${G(s.slice(2))}</blockquote>`);
			continue;
		}
		let l = s.match(/^[-*]\s+(.+)/);
		if (l) {
			i !== "ul" && (a(), n.push("<ul>"), i = "ul"), n.push(`<li>${G(l[1])}</li>`);
			continue;
		}
		let u = s.match(/^\d+\.\s+(.+)/);
		u ? (i !== "ol" && (a(), n.push("<ol>"), i = "ol"), n.push(`<li>${G(u[1])}</li>`)) : (a(), n.push(`<p>${G(s)}</p>`));
	}
	return a(), r && n.push("</code></pre>"), n.join("");
}
function rt(e) {
	return k`
    <div
      class="ha-md-rich"
      @click=${(e) => {
		let t = (e.target?.closest("[data-copy-path]"))?.getAttribute("data-copy-path");
		t && navigator.clipboard && navigator.clipboard.writeText(t.replace(/^file:\/\//, ""));
	}}
    >
      ${Ke(nt(e))}
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/chat.js
var it = [et, o`
    .ha-chat-shell {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ha-chat-feed {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 58vh;
      overflow-y: auto;
      padding: 4px 2px;
    }
    .ha-chat-msg {
      max-width: min(88%, 680px);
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
      margin-bottom: 5px;
    }
    .ha-chat-time {
      font-size: 0.68rem;
      color: var(--muted);
      text-align: right;
      margin-top: 5px;
      opacity: 0.78;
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
      outline: none;
    }
  `];
function at(e, t = "No messages yet", n = "Send a message or prompt to start.", r) {
	return e.length ? k`
    <div class="ha-chat-feed" role="log" aria-live="polite">
      ${e.map((e) => {
		let t = (e.steps ?? []).filter((e) => e.status === "done").length;
		return k`
          <div class="ha-chat-msg ${e.role}">
            <div class="ha-chat-meta">
              <span>${e.author ?? (e.role === "user" ? "You" : e.role === "assistant" ? "Agent" : "System")}</span>
              <span style="display:inline-flex;align-items:center;gap:6px">
                ${e.status && e.status !== "sent" ? V(e.status, e.status === "error" ? "neg" : e.status === "streaming" ? "accent" : "warn") : M}
              </span>
            </div>
            ${e.attachments?.length ? k`
                  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">
                    ${e.attachments.map((e) => V(`📎 ${e.name}`, "neutral"))}
                  </div>
                ` : M}
            ${e.reasoning ? k`
                  <details class="ha-tool-group" style="margin-top:0;margin-bottom:8px">
                    <summary style="cursor:pointer;font-weight:600;color:var(--muted)">Reasoning</summary>
                    <div style="margin-top:6px;white-space:pre-wrap;color:var(--muted)">${e.reasoning}</div>
                  </details>
                ` : M}
            ${e.role === "assistant" ? rt(e.text) : k`<div style="white-space:pre-wrap;word-break:break-word;font-size:0.88rem;line-height:1.48">${e.text}</div>`}
            ${e.steps?.length ? k`
                  <div class="ha-steps-card">
                    <div style="display:flex;justify-content:space-between;font-weight:600;margin-bottom:4px">
                      <span>Steps</span>
                      <span>${t}/${e.steps.length}</span>
                    </div>
                    ${e.steps.map((e) => k`
                        <div class="ha-step-row">
                          <span>${e.status === "done" ? "✓" : e.status === "in_progress" ? "●" : e.status === "failed" ? "✕" : "○"}</span>
                          <span>${e.title}</span>
                        </div>
                      `)}
                  </div>
                ` : M}
            ${e.toolGroup?.length ? k`
                  <details class="ha-tool-group">
                    <summary style="cursor:pointer;font-weight:600">
                      Operations (${e.toolGroup.length})
                    </summary>
                    <div style="margin-top:6px;display:flex;flex-direction:column;gap:4px">
                      ${e.toolGroup.map((e) => k`
                          <div style="display:flex;justify-content:space-between;gap:8px">
                            <span>${e.name}${e.summary ? ` · ${e.summary}` : ""}</span>
                            ${e.status ? V(e.status, e.status === "error" ? "neg" : e.status === "done" ? "pos" : "accent") : M}
                          </div>
                        `)}
                    </div>
                  </details>
                ` : M}
            ${e.diff ? k`<pre class="ha-diff-block">${e.diff}</pre>` : M}
            ${e.quickReplies?.length && r ? k`
                  <div class="ha-quick-replies">
                    ${e.quickReplies.map((e) => k`<button class="ha-ui-btn" style="padding:5px 10px;font-size:0.78rem" @click=${() => r(e)}>${e}</button>`)}
                  </div>
                ` : M}
            ${e.meta ? k`<div style="font-size:0.74rem;color:var(--muted);margin-top:4px">${e.meta}</div>` : M}
            ${e.timestamp ? k`<div class="ha-chat-time">${e.timestamp}</div>` : M}
          </div>
        `;
	})}
    </div>
  ` : W({
		title: t,
		subtitle: n
	});
}
function ot(e) {
	return k`
    <div class="ha-chat-composer">
      ${e.voiceEnabled && e.onToggleVoice ? k`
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
          ` : M}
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
// node_modules/@faserf/ha-ui/dist/ha-ui/config-view.js
var st = o`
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
    font-size: 0.81rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .ha-cfg-info-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    font-size: 0.72rem;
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
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.86rem;
    outline: none;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .ha-cfg-input:focus,
  .ha-cfg-select:focus,
  .ha-cfg-textarea:focus {
    border-color: var(--accent);
    box-shadow: var(--ha-ui-focus-ring);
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
    width: 44px;
    height: 24px;
    flex-shrink: 0;
    cursor: pointer;
  }
  .ha-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  .ha-switch-track {
    position: absolute;
    inset: 0;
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
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--muted);
    border-radius: 10px;
    padding: 7px 12px;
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
  }
  .ha-cfg-menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 10px;
  }
  .ha-cfg-menu-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 14px;
    border-radius: 12px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: border-color 160ms ease, transform var(--ha-ui-spring-fast);
  }
  .ha-cfg-menu-card:hover {
    border-color: var(--accent);
    transform: translate3d(0, -1px, 0);
  }
  .ha-cfg-err {
    font-size: 0.77rem;
    color: var(--neg);
    margin-top: 2px;
  }
  .ha-cfg-step-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
  }
`;
function ct(e) {
	let t = {};
	for (let n of e?.data_schema ?? []) {
		let e = n.description?.suggested_value;
		e === void 0 ? n.default === void 0 ? n.type === "boolean" || n.selector?.boolean !== void 0 ? t[n.name] = !1 : n.selector?.select?.multiple ? t[n.name] = [] : t[n.name] = "" : t[n.name] = n.default : t[n.name] = e;
	}
	return t;
}
async function lt(e, t, n) {
	let r = await e.callApi("GET", `config/config_entries/entry?domain=${encodeURIComponent(t)}`);
	if (!r.length) return {
		entries: [],
		flow: null,
		values: {},
		stepHistory: [],
		loading: !1
	};
	let i = r.find((e) => e.entry_id === n) ?? r[0];
	if (i.supports_options === !1) return {
		entries: r,
		selectedEntryId: i.entry_id,
		flow: null,
		values: {},
		stepHistory: [],
		loading: !1
	};
	let a = await e.callApi("POST", "config/config_entries/options/flow", { handler: i.entry_id }), o = {};
	if (e.callWS) try {
		o = (await e.callWS({
			type: "frontend/get_translations",
			category: "options",
			integration: t,
			language: e.language || "en"
		}))?.resources ?? {};
	} catch {
		o = {};
	}
	return {
		entries: r,
		selectedEntryId: i.entry_id,
		flow: a,
		stepHistory: a.step_id ? [a.step_id] : [],
		values: ct(a),
		liveTranslations: o,
		loading: !1,
		error: ""
	};
}
async function ut(e, t, n, r) {
	let i = r ? dt(r, n) : n;
	return e.callApi("POST", `config/config_entries/options/flow/${t}`, i);
}
function dt(e, t) {
	let n = {}, r = new Map(e.map((e) => [e.name, e]));
	for (let [e, i] of Object.entries(t)) (!r.get(e)?.optional || i !== "" && i != null) && (n[e] = i);
	return n;
}
async function ft(e, t) {
	await e.callApi("POST", `config/config_entries/entry/${encodeURIComponent(t)}/reload`);
}
function K(e) {
	return e.replace(/_/g, " ").replace(/\b\w/g, (e) => e.toUpperCase());
}
function pt(e, t, n, r, i) {
	let a = t ? n?.fieldDocs?.steps?.[t] : void 0, o = r && t ? i?.[`component.${r}.options.step.${t}.data.${e}`] : void 0, s = r && t ? i?.[`component.${r}.options.step.${t}.data_description.${e}`] : void 0;
	return {
		label: o || a?.data?.[e] || n?.fieldDocs?.flatLabels?.[e] || K(e),
		description: s || a?.dataDescriptions?.[e] || n?.fieldDocs?.flatDescriptions?.[e] || void 0
	};
}
function mt(e, t, n, r) {
	if (!n) return M;
	let i = r?.meta, a = [`Type: ${e.type || "custom"}`];
	e.default !== void 0 && e.default !== "" && a.push(`Default: ${String(e.default)}`);
	let o = e.selector?.number?.min ?? e.valueMin, s = e.selector?.number?.max ?? e.valueMax;
	return (o !== void 0 || s !== void 0) && a.push(`Range: ${o ?? "—"} .. ${s ?? "—"}`), k`
    <div class="ha-cfg-info-box">
      <div>${t || "No detailed inline description configured for this setting."}</div>
      <div style="font-size:0.72rem;color:var(--muted);margin-top:5px">${a.join(" • ")}</div>
      <div class="ha-cfg-info-links">
        ${r?.onOpenReadme && i?.readmeConfigSectionId ? k`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem"
                @click=${() => r.onOpenReadme?.(i.readmeConfigSectionId)}
              >
                Open README & Config
              </button>
            ` : M}
        ${i?.documentation ? k`
              <a
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem"
                href=${i.documentation}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs ↗
              </a>
            ` : M}
      </div>
    </div>
  `;
}
function ht(e, t, n) {
	return n ? k`
    <button
      type="button"
      class="ha-cfg-info-btn ${t ? "active" : ""}"
      title="Show setting details & documentation"
      aria-expanded=${t ? "true" : "false"}
      @click=${(t) => {
		t.preventDefault(), t.stopPropagation(), n(e);
	}}
    >
      i
    </button>
  ` : M;
}
function gt(e, t, n, r, i, a, o) {
	let s = Me(), c = a ? k`
        <div class="ha-glass-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <div class="ha-hero-eyebrow">Appearance (This Device)</div>
              <div style="font-size:0.82rem;color:var(--muted);margin-top:2px">Choose your preferred theme preset.</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${Ae.map((e) => k`
                  <button
                    class="ha-ui-btn ${s === e.id ? "primary" : ""}"
                    style="padding:6px 12px;font-size:0.78rem"
                    @click=${() => {
		Ne(e.id, a), a.requestUpdate?.();
	}}
                  >
                    ${e.label}
                  </button>
                `)}
            </div>
          </div>
        </div>
      ` : M;
	if (t.loading) return k`${c}${Je(4, 54)}`;
	let l = t.entries ?? [];
	if (!l.length) return k`${c}${W({
		title: "No Config Entries Found",
		subtitle: `Configure ${e} in Home Assistant Settings -> Devices & Services.`,
		actionLabel: "Open HA Integrations",
		onAction: () => window.parent?.location?.assign("/config/integrations")
	})}`;
	let u = l.find((e) => e.entry_id === t.selectedEntryId) ?? l[0], d = t.flow, f = d?.data_schema ?? [], p = d?.step_id ? o?.meta?.fieldDocs?.steps?.[d.step_id] : void 0, m = p?.title || (d?.step_id ? K(d.step_id) : "Options");
	return k`
    <div class="ha-tab-enter">
      ${c}
      ${H({
		eyebrow: "Integration Settings",
		value: u.title || e,
		subtitle: `Entry state: ${u.state}${d?.step_id ? ` • Step: ${m}` : ""}`,
		badge: V(u.state === "loaded" ? "Loaded" : u.state, u.state === "loaded" ? "pos" : "warn"),
		actions: k`
          ${o?.onReloadEntry ? k`
                <button
                  class="ha-ui-btn"
                  ?disabled=${t.reloadingEntry}
                  @click=${() => o.onReloadEntry?.(u.entry_id)}
                >
                  ${t.reloadingEntry ? "Reloading..." : "Reload Entry"}
                </button>
              ` : M}
          <a class="ha-ui-btn" href=${`/config/integrations/integration/${e}`} target="_top">
            HA Settings ↗
          </a>
        `
	})}

      ${l.length > 1 ? k`
            <div class="ha-glass-card">
              <label class="ha-cfg-label" for="ha-cfg-entry">Config Entry</label>
              <select
                id="ha-cfg-entry"
                class="ha-cfg-select"
                style="margin-top:6px"
                .value=${u.entry_id}
                @change=${(e) => i(e.target.value)}
              >
                ${l.map((e) => k`<option value=${e.entry_id}>${e.title}</option>`)}
              </select>
            </div>
          ` : M}

      <div class="ha-glass-card">
        ${d?.type === "create_entry" ? W({
		title: "Settings Saved",
		subtitle: "Your configuration changes have been applied.",
		actionLabel: "Re-open Options",
		onAction: () => i(u.entry_id)
	}) : d?.type === "show_progress" ? W({
		title: "Operation In Progress",
		subtitle: d.progress_action ? `Step: ${K(d.progress_action)}` : "Home Assistant is applying this configuration step...",
		actionLabel: "Check Progress",
		onAction: () => i(u.entry_id)
	}) : d?.type === "abort" ? W({
		title: "Options Flow Aborted",
		subtitle: d.reason ? `Reason: ${d.reason}` : "The configuration flow ended.",
		actionLabel: "Restart Flow",
		onAction: () => i(u.entry_id)
	}) : d?.type === "menu" && d.menu_options ? _t(d, m, p?.description, o) : f.length ? k`
                    <div class="ha-cfg-step-head">
                      <div>
                        <strong style="font-size:0.96rem">${m}</strong>
                        ${p?.description ? k`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${p.description}</div>` : M}
                      </div>
                      ${(t.stepHistory?.length ?? 0) > 1 ? V(`Step ${t.stepHistory?.length}`, "accent") : M}
                    </div>
                    ${d?.errors?.base ? k`<div class="ha-cfg-err" style="margin-bottom:10px">${d.errors.base}</div>` : M}
                    ${f.map((e) => vt(e, t.values[e.name], t, d?.step_id, d?.errors?.[e.name], n, o))}
                    ${t.error ? k`<div class="ha-cfg-err" style="margin-bottom:10px">${t.error}</div>` : M}
                    ${t.savedMsg ? k`<div style="color:var(--pos);font-size:0.84rem;margin-bottom:10px">${t.savedMsg}</div>` : M}
                    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">
                      <button class="ha-ui-btn" ?disabled=${t.saving} @click=${() => i(u.entry_id)}>
                        Reset
                      </button>
                      <button class="ha-ui-btn primary" ?disabled=${t.saving} @click=${r}>
                        ${t.saving ? "Applying..." : "Save & Continue"}
                      </button>
                    </div>
                  ` : W({
		title: "No Inline Options Available",
		subtitle: "This integration uses entity-based or zero-config settings.",
		actionLabel: "Open in HA Settings",
		onAction: () => window.parent?.location?.assign(`/config/integrations/integration/${e}`)
	})}
      </div>
    </div>
  `;
}
function _t(e, t, n, r) {
	let i = e.menu_options ?? [], a = Array.isArray(i) ? i.map((e) => [e, K(e)]) : Object.entries(i).map(([e, t]) => [e, String(t)]);
	return k`
    <div class="ha-cfg-step-head">
      <div>
        <strong style="font-size:0.96rem">${t}</strong>
        ${n ? k`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${n}</div>` : M}
      </div>
      ${V("Choose Action", "accent")}
    </div>
    <div class="ha-cfg-menu-grid">
      ${a.map(([e, t]) => k`
          <button
            type="button"
            class="ha-cfg-menu-card"
            @click=${() => r?.onSelectMenu?.(e)}
          >
            <strong style="font-size:0.9rem">${t}</strong>
            <span style="font-size:0.75rem;color:var(--muted)">Open ${t} step →</span>
          </button>
        `)}
    </div>
  `;
}
function vt(e, t, n, r, i, a, o) {
	let { label: s, description: c } = pt(e.name, r, o?.meta, o?.meta?.domain, n.liveTranslations), l = !!n.openInfoKeys?.[e.name], u = ht(e.name, l, o?.onToggleInfo), d = mt(e, c, l, o), f = i ? k`<div class="ha-cfg-err">${i}</div>` : M;
	if (e.type === "boolean" || e.selector?.boolean !== void 0) return k`
      <div class="ha-cfg-toggle-card">
        <div class="ha-cfg-toggle-top">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">
            <span class="ha-cfg-label">${s}</span>
            ${u}
          </div>
          <label class="ha-switch">
            <input
              type="checkbox"
              .checked=${!!t}
              @change=${(t) => a(e.name, t.target.checked)}
            />
            <span class="ha-switch-track"></span>
          </label>
        </div>
        ${d}
        ${f}
      </div>
    `;
	let p = e.selector?.select, m = e.options ?? p?.options;
	if (m) {
		let n = Array.isArray(m) ? m.map((e) => Array.isArray(e) ? [String(e[0]), String(e[1])] : e && typeof e == "object" && "value" in e ? [String(e.value), String(e.label ?? e.value)] : [String(e), String(e)]) : Object.entries(m).map(([e, t]) => [e, String(t)]);
		if (p?.multiple) {
			let r = Array.isArray(t) ? t.map(String) : [];
			return k`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => {
				let i = r.includes(t);
				return k`
                <button
                  type="button"
                  class="ha-cfg-pill-opt ${i ? "active" : ""}"
                  @click=${() => {
					let n = i ? r.filter((e) => e !== t) : [...r, t];
					a(e.name, n);
				}}
                >
                  ${n}
                </button>
              `;
			})}
          </div>
          ${f}
        </div>
      `;
		}
		if (n.length > 0 && n.length <= 4) {
			let r = String(t ?? "");
			return k`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => k`
                <button
                  type="button"
                  class="ha-cfg-pill-opt ${r === t ? "active" : ""}"
                  @click=${() => a(e.name, t)}
                >
                  ${n}
                </button>
              `)}
          </div>
          ${f}
        </div>
      `;
		}
		return k`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <select
          class="ha-cfg-select"
          .value=${String(t ?? "")}
          @change=${(t) => a(e.name, t.target.value)}
        >
          ${n.map(([e, n]) => k`<option value=${e} ?selected=${String(t ?? "") === e}>${n}</option>`)}
        </select>
        ${f}
      </div>
    `;
	}
	if (e.selector?.entity && o?.hass?.states) {
		let n = e.selector.entity.domain, r = Object.keys(o.hass.states).filter((e) => !n || e.startsWith(`${n}.`)).sort();
		return k`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <select
          class="ha-cfg-select"
          .value=${String(t ?? "")}
          @change=${(t) => a(e.name, t.target.value)}
        >
          <option value="">— Select Entity —</option>
          ${r.map((e) => {
			let n = o.hass?.states?.[e]?.attributes?.friendly_name;
			return k`<option value=${e} ?selected=${String(t ?? "") === e}>${n ? `${n} (${e})` : e}</option>`;
		})}
        </select>
        ${f}
      </div>
    `;
	}
	let h = e.selector?.number;
	if (e.type === "integer" || e.type === "float" || h) {
		let n = h?.min ?? e.valueMin, r = h?.max ?? e.valueMax, i = h?.step ?? (e.type === "float" ? .1 : 1), o = h?.unit_of_measurement, c = n !== void 0 && r !== void 0 && r > n, l = Number(t ?? n ?? 0);
		return k`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}${o ? ` (${o})` : ""}</label>
          ${u}
        </div>
        ${d}
        <div class="ha-cfg-range-row">
          ${c ? k`
                <input
                  type="range"
                  min=${n}
                  max=${r}
                  step=${i}
                  .value=${String(l)}
                  @input=${(t) => a(e.name, Number(t.target.value))}
                />
              ` : M}
          <input
            class="ha-cfg-input"
            style=${c ? "max-width:110px" : ""}
            type="number"
            min=${n ?? M}
            max=${r ?? M}
            step=${i}
            .value=${String(t ?? "")}
            @input=${(t) => {
			let n = t.target.value;
			a(e.name, n === "" ? 0 : Number(n));
		}}
          />
        </div>
        ${f}
      </div>
    `;
	}
	if (e.selector?.object !== void 0) return k`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <textarea
          class="ha-cfg-textarea"
          rows="4"
          .value=${typeof t == "string" ? t : JSON.stringify(t ?? {}, null, 2)}
          @change=${(t) => {
		let n = t.target.value;
		try {
			a(e.name, JSON.parse(n));
		} catch {
			a(e.name, n);
		}
	}}
        ></textarea>
        ${f}
      </div>
    `;
	if (e.selector?.text?.multiline) return k`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <textarea
          class="ha-cfg-textarea"
          rows="3"
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        ></textarea>
        ${f}
      </div>
    `;
	if (e.selector?.entity !== void 0 && o?.hass?.states) {
		let n = e.selector.entity?.domain, r = Array.isArray(n) ? n.map(String) : n ? [String(n)] : null, i = Object.keys(o.hass.states).filter((e) => !r || r.some((t) => e.startsWith(`${t}.`))).sort();
		if (i.length > 0) return k`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <select
            class="ha-cfg-select"
            .value=${String(t ?? "")}
            @change=${(t) => a(e.name, t.target.value)}
          >
            ${e.optional ? k`<option value="">— None —</option>` : M}
            ${i.map((e) => {
			let t = o.hass?.states?.[e]?.attributes?.friendly_name;
			return k`<option value=${e}>${t ? `${t} (${e})` : e}</option>`;
		})}
          </select>
          ${f}
        </div>
      `;
	}
	let g = e.selector?.text?.type === "password" || /token|password|secret|api_key|passphrase/i.test(e.name), ee = !!n.revealedSecrets?.[e.name];
	return k`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">
        <label class="ha-cfg-label">${s}</label>
        ${u}
      </div>
      ${d}
      <div style="display:flex;gap:6px;align-items:center">
        <input
          class="ha-cfg-input"
          type=${g && !ee ? "password" : "text"}
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        />
        ${g && o?.onToggleSecret ? k`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:8px 10px;font-size:0.76rem"
                @click=${() => o.onToggleSecret?.(e.name)}
              >
                ${ee ? "Hide" : "Show"}
              </button>
            ` : M}
      </div>
      ${f}
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/controls.js
var yt = o`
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
    padding: 9px 12px 9px 34px;
    border-radius: 12px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.86rem;
    outline: none;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .ha-search-input:focus {
    border-color: var(--accent);
    box-shadow: var(--ha-ui-focus-ring);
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
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    border-radius: 999px;
    padding: 5px 12px;
    font: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: all 160ms var(--ha-ui-spring);
  }
  .ha-chip.active {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 42%, transparent);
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
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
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
    max-height: 84vh;
    overflow-y: auto;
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
function bt(e) {
	return k`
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
        ${e.countLabel ? V(e.countLabel, "neutral") : M}
        ${e.rightSlot ?? M}
      </div>
      ${e.chips?.length && e.onChipChange ? k`
            <div class="ha-chip-row" role="tablist">
              ${e.chips.map((t) => k`
                  <button
                    class="ha-chip ${e.activeChip === t.id ? "active" : ""}"
                    @click=${() => e.onChipChange?.(t.id)}
                  >
                    ${t.label}${t.count === void 0 ? "" : ` (${t.count})`}
                  </button>
                `)}
            </div>
          ` : M}
    </div>
  `;
}
function xt(e, t, n, r = "View options") {
	return k`
    <div class="ha-seg" role="group" aria-label=${r}>
      ${e.map((e) => k`
          <button
            class=${t === e.id ? "active" : ""}
            aria-pressed=${t === e.id ? "true" : "false"}
            @click=${() => n(e.id)}
          >
            ${e.label}
          </button>
        `)}
    </div>
  `;
}
function St(e, t, n = "accent", r = 64) {
	let i = Math.max(0, Math.min(100, Number.isFinite(e) ? e : 0)), a = 2 * Math.PI * 24, o = a - i / 100 * a;
	return k`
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
function Ct(e, t = "info", n, r, i) {
	return e ? k`
    <div class="ha-toast ${t === "info" ? "" : t}" role="status" aria-live="polite">
      <span>${e}</span>
      <div style="display:flex;align-items:center;gap:6px">
        ${n && r ? k`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>${n}</button>` : M}
        ${i ? k`<button class="ha-icon-btn" style="width:28px;height:28px" aria-label="Dismiss" @click=${i}>✕</button>` : M}
      </div>
    </div>
  ` : M;
}
function wt(e, t) {
	return k`
    <span class="ha-pulse">
      <span class="ha-pulse-dot ${e ? "" : "off"}" aria-hidden="true"></span>
      <span>${t ?? (e ? "Connected" : "Offline")}</span>
    </span>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/overview-view.js
var Tt = o`
  .ha-ov-kpi-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 8px;
    margin-bottom: 12px;
  }
  .ha-ov-kpi {
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-glass-border);
  }
  .ha-ov-kpi-val {
    font-size: 1.35rem;
    font-weight: 800;
    line-height: 1.15;
    margin-top: 4px;
  }
  .ha-ov-dev-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    flex-wrap: wrap;
    padding-bottom: 10px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
  }
  .ha-ov-dev-meta {
    font-size: 0.76rem;
    color: var(--muted);
    margin-top: 2px;
  }
  .ha-ov-ent-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ha-ov-ent-row {
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid color-mix(in srgb, var(--ha-ui-glass-border) 75%, transparent);
    padding: 10px 12px;
    transition: border-color 150ms ease;
  }
  .ha-ov-ent-row:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--ha-ui-glass-border));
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
    border-top: 1px dashed var(--ha-ui-glass-border);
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
    background: var(--ha-ui-glass-bg);
    border: 1px solid color-mix(in srgb, var(--ha-ui-glass-border) 55%, transparent);
    min-width: 0;
  }
  .ha-ov-attr-k {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .ha-ov-attr-v {
    font-size: 0.78rem;
    color: var(--primary-text-color);
    word-break: break-word;
    white-space: pre-wrap;
  }
  .ha-ov-inline-btn {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--primary-text-color);
    border-radius: 8px;
    padding: 4px 10px;
    font: inherit;
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
  }
  .ha-ov-inline-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
  .ha-ov-inline-input {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--primary-text-color);
    border-radius: 8px;
    padding: 4px 8px;
    font: inherit;
    font-size: 0.78rem;
    max-width: 150px;
  }
`;
async function Et(e, t) {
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
function Dt(e, t) {
	let n = e.toLowerCase();
	return n === "unavailable" || n === "unknown" || n === "error" || n === "problem" ? "neg" : n === "on" || n === "connected" || n === "ok" || n === "home" || n === "active" ? "pos" : n === "off" || n === "idle" || n === "standby" || n === "not_home" ? "neutral" : t === "update" && n === "on" ? "warn" : "accent";
}
function Ot(e) {
	if (e == null) return "—";
	if (typeof e == "object") try {
		return JSON.stringify(e, null, 2);
	} catch {
		return String(e);
	}
	return String(e);
}
async function q(e, t, n, r, i) {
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
function kt(e, t) {
	e && e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
async function At(e, t) {
	try {
		await navigator.clipboard?.writeText(e), t.onNotify?.(`Copied ${e}`);
	} catch {
		t.onNotify?.(e);
	}
}
function jt(e, t, n, r, i, a) {
	if (!t || !e.callService || t.state === "unavailable") return M;
	let [o] = n.split(".");
	if (o === "switch" || o === "light" || o === "input_boolean") {
		let r = t.state === "on";
		return k`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void q(e, n, r ? "turn_off" : "turn_on", {}, a)}
      >
        ${r ? "Turn Off" : "Turn On"}
      </button>
    `;
	}
	if (o === "button" || o === "input_button") return k`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void q(e, n, "press", {}, a)}
      >
        Press
      </button>
    `;
	if (o === "select" && Array.isArray(t.attributes?.options)) {
		let r = t.attributes.options;
		return k`
      <select
        class="ha-ov-inline-input"
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void q(e, n, "select_option", { option: t.target.value }, a)}
      >
        ${r.map((e) => k`<option value=${e} ?selected=${e === t.state}>${e}</option>`)}
      </select>
    `;
	}
	return o === "number" ? k`
      <input
        class="ha-ov-inline-input"
        type="number"
        min=${Number(t.attributes?.min ?? 0)}
        max=${Number(t.attributes?.max ?? 100)}
        step=${Number(t.attributes?.step ?? 1)}
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void q(e, n, "set_value", { value: Number(t.target.value) }, a)}
      />
    ` : M;
}
function Mt(e, t, n, r, i) {
	if (n.loading && !n.entities.length) return k`<div class="ha-tab-enter">${i?.headerSlot ?? M}${U(3, 92)}</div>`;
	if (n.error) return W({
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
	return k`
    <div class="ha-tab-enter">
      ${i?.headerSlot ?? H({
		eyebrow: t.domain,
		value: t.name,
		subtitle: `v${t.version} • ${n.entities.length} entities across ${f || 1} device(s)`,
		badge: V(c === 0 ? "Healthy" : `${c} Attention`, c === 0 ? "pos" : "warn"),
		actions: k`
          <button class="ha-ui-btn" @click=${r.onReload}>Refresh</button>
          ${r.onOpenSettings ? k`<button class="ha-ui-btn primary" @click=${r.onOpenSettings}>Settings</button>` : M}
        `
	})}

      <div class="ha-ov-kpi-row">
        <div class="ha-ov-kpi">
          <div class="ha-hero-eyebrow">Entities</div>
          <div class="ha-ov-kpi-val">${n.entities.length}</div>
        </div>
        <div class="ha-ov-kpi">
          <div class="ha-hero-eyebrow">Devices</div>
          <div class="ha-ov-kpi-val">${f || 1}</div>
        </div>
        <div class="ha-ov-kpi">
          <div class="ha-hero-eyebrow">Active</div>
          <div class="ha-ov-kpi-val" style="color:var(--pos)">${Math.max(0, n.entities.length - c)}</div>
        </div>
        <div class="ha-ov-kpi" style="cursor:pointer" @click=${() => r.onStateChange({ onlyIssues: !n.onlyIssues })}>
          <div class="ha-hero-eyebrow">${n.onlyIssues ? "Filter: Issues" : "Issues"}</div>
          <div class="ha-ov-kpi-val" style="color:${c ? "var(--warn)" : "var(--muted)"}">${c}</div>
        </div>
      </div>

      ${i?.beforeDevicesSlot ?? M}

      ${bt({
		query: n.query,
		placeholder: "Search entities, states, or IDs...",
		onQueryChange: (e) => r.onStateChange({ query: e }),
		chips: d,
		activeChip: n.platformFilter,
		onChipChange: (e) => r.onStateChange({ platformFilter: e })
	})}

      ${l.length ? Array.from(u.entries()).map(([i, o]) => {
		let s = i === "__integration__" ? void 0 : n.devices[i];
		return k`
              <div class="ha-glass-card">
                <div class="ha-ov-dev-head">
                  <div>
                    <strong style="font-size:0.96rem">${s ? s.name_by_user || s.name || s.model || "Device" : `${t.name} Entities`}</strong>
                    <div class="ha-ov-dev-meta">${(s ? [
			s.manufacturer,
			s.model,
			s.sw_version ? `FW ${s.sw_version}` : ""
		].filter(Boolean) : [`${o.length} ungrouped entity(s)`]).join(" • ") || "Integration Device"}</div>
                  </div>
                  ${V(`${o.length} entities`, "neutral")}
                </div>
                <div class="ha-ov-ent-list">
                  ${o.map((t) => {
			let i = a[t.entity_id], o = t.entity_id.split(".")[0] || "entity", s = String(i?.attributes?.friendly_name || t.name || t.original_name || t.entity_id), c = i ? String(i.state) : "unknown", l = i?.attributes?.unit_of_measurement ? ` ${i.attributes.unit_of_measurement}` : "", u = !!n.expandedEntityIds[t.entity_id], d = Object.entries(i?.attributes ?? {}).filter(([e]) => e !== "friendly_name" && e !== "icon");
			return k`
                      <div class="ha-ov-ent-row">
                        <div class="ha-ov-ent-main">
                          <div class="ha-ov-ent-info" style="cursor:pointer" @click=${(e) => kt(e.currentTarget, t.entity_id)}>
                            <div class="ha-ov-ent-name">${s}</div>
                            <div class="ha-ov-ent-id">${t.entity_id}</div>
                          </div>
                          <div class="ha-ov-ent-actions">
                            ${e ? jt(e, i, t.entity_id, o, n.busyEntityId === t.entity_id, r) : M}
                            ${V(`${c}${l}`, Dt(c, o))}
                            <button
                              class="ha-ov-inline-btn"
                              title="Copy Entity ID"
                              @click=${() => void At(t.entity_id, r)}
                            >
                              Copy ID
                            </button>
                            <button
                              class="ha-ov-inline-btn"
                              title="Open HA History & More Info"
                              @click=${(e) => kt(e.currentTarget, t.entity_id)}
                            >
                              Details
                            </button>
                            <button
                              class="ha-ov-inline-btn"
                              title="Inspect Attributes"
                              aria-expanded=${u ? "true" : "false"}
                              @click=${() => r.onStateChange({ expandedEntityIds: {
				...n.expandedEntityIds,
				[t.entity_id]: !u
			} })}
                            >
                              ${u ? "Hide Attrs" : `Attrs (${d.length})`}
                            </button>
                          </div>
                        </div>
                        ${u ? k`
                              <div class="ha-ov-attr-box">
                                ${d.length ? k`
                                      <div class="ha-ov-attr-grid">
                                        ${d.map(([e, t]) => k`
                                            <div class="ha-ov-attr-item">
                                              <span class="ha-ov-attr-k">${e}</span>
                                              <span class="ha-ov-attr-v">${Ot(t)}</span>
                                            </div>
                                          `)}
                                      </div>
                                    ` : k`<div style="font-size:0.78rem;color:var(--muted)">No extra attributes reported.</div>`}
                              </div>
                            ` : M}
                      </div>
                    `;
		})}
                </div>
              </div>
            `;
	}) : W({
		title: n.entities.length ? "No matching entities" : "No entities registered yet",
		subtitle: n.entities.length ? "Try clearing the search query or platform filter." : `Configure ${t.name} in Settings to add devices and entities.`,
		actionLabel: n.entities.length ? "Clear Filters" : r.onOpenSettings ? "Open Settings" : void 0,
		onAction: n.entities.length ? () => r.onStateChange({
			query: "",
			platformFilter: "all",
			onlyIssues: !1
		}) : r.onOpenSettings
	})}

      ${i?.afterDevicesSlot ?? M}
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/panel-base.js
var Nt, J = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, Y = class extends R {
	constructor() {
		super(...arguments), this.narrow = !1, this._tab = "overview", this._sysTab = "config", this._toast = "", this._overview = {
			entities: [],
			devices: {},
			query: "",
			platformFilter: "all",
			expandedEntityIds: {}
		}, this._about = {
			subTab: "overview",
			readmeSectionId: "overview"
		}, this._cfg = { values: {} };
	}
	renderHomeSection() {
		return M;
	}
	renderCustomSection() {
		return M;
	}
	getOverviewSlots() {}
	connectedCallback() {
		super.connectedCallback();
		let e = this.repoMeta;
		this._about = {
			...this._about,
			readmeSectionId: e.readmeSections[0]?.id ?? "overview"
		};
		let t = Ve(e.panelConfig);
		this._tab = t.tab, this._sysTab = t.sysTab, this._preferredEntryId = t.entryId;
	}
	disconnectedCallback() {
		this._toastTimer !== void 0 && (window.clearTimeout(this._toastTimer), this._toastTimer = void 0), super.disconnectedCallback();
	}
	willUpdate(e) {
		e.has("hass") && this.hass && (this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), this._overview.entities.length || this._overview.loading || this._overview.error || this._loadOverview());
	}
	showToast(e, t = 2600) {
		this._toast = e, this._toastTimer !== void 0 && window.clearTimeout(this._toastTimer), this._toastTimer = window.setTimeout(() => {
			this._toast = "", this._toastTimer = void 0;
		}, t);
	}
	async _loadOverview() {
		if (this.hass) {
			this._overview = {
				...this._overview,
				loading: !0,
				error: ""
			};
			try {
				let e = await Et(this.hass, this.repoMeta.domain);
				this._overview = {
					...this._overview,
					...e
				};
			} catch (e) {
				this._overview = {
					...this._overview,
					loading: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	_openSystem(e = "config", t) {
		this._tab = "system", this._sysTab = e, e === "config" && this.hass && (!this._cfg.entries || t) && !this._cfg.loading && this._loadConfig(t ?? this._preferredEntryId), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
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
				let t = await lt(this.hass, this.repoMeta.domain, e);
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
	async _saveConfig(e) {
		let t = this._cfg.flow?.flow_id;
		if (this.hass && t) {
			this._cfg = {
				...this._cfg,
				saving: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let n = await ut(this.hass, t, e ?? this._cfg.values, e ? void 0 : this._cfg.flow?.data_schema);
				if (n.type === "form" || n.type === "menu") {
					let e = [...this._cfg.stepHistory ?? [], n.step_id || n.type];
					this._cfg = {
						...this._cfg,
						saving: !1,
						flow: n,
						stepHistory: e,
						values: n.type === "form" ? ct(n) : this._cfg.values
					};
				} else this._cfg = {
					...this._cfg,
					saving: !1,
					flow: n,
					savedMsg: "Settings saved."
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
	async _reloadEntry(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				reloadingEntry: !0,
				error: ""
			};
			try {
				await ft(this.hass, e), this.showToast("Integration entry reloaded."), await this._loadConfig(e), await this._loadOverview();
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
		};
		try {
			let e = await Xe(this.repoMeta.githubRepo);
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
		let e = this.repoMeta, t = e.panelConfig, n = t?.overviewMode !== "disabled", r = t?.customSubpage?.enabled !== !1, i = [], a = {
			id: "overview",
			label: "Overview",
			badge: this._overview.entities.length || void 0,
			icon: A`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
		}, o = {
			id: "custom",
			label: t?.customSubpage?.label || "Details",
			icon: A`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.2 2.1 6.8L12 16l-6.6 4 2.1-6.8L2 9h7z"/></svg>`
		};
		n && i.push(a), r && i.push(o);
		let s = n ? "overview" : "custom", c = this._tab === "system" ? s : this._tab, l = A`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12h6M12 9v6"/></svg>`;
		return k`
      ${ze({
			host: this,
			title: e.name || t?.title || e.domain,
			icon: l,
			showBack: this._tab !== s,
			onBack: () => {
				this._tab = s;
			}
		})}
      <div class="ha-content">
        ${this._tab === "overview" && n ? k`
              ${this.renderHomeSection()}
              ${Mt(this.hass, e, this._overview, this.getOverviewCallbacks(), this.getOverviewSlots())}
            ` : this._tab === "custom" && r ? k`${this.renderCustomSection()}` : k`
                <div class="ha-subtabs">
                  <button
                    class="ha-subtab ${this._sysTab === "config" ? "active" : ""}"
                    @click=${() => this._openSystem("config")}
                  >
                    Settings
                  </button>
                  <button
                    class="ha-subtab ${this._sysTab === "about" ? "active" : ""}"
                    @click=${() => this._openSystem("about")}
                  >
                    About &amp; README
                  </button>
                </div>
                ${this._sysTab === "config" ? gt(e.domain, this._cfg, (e, t) => {
			this._cfg = {
				...this._cfg,
				values: {
					...this._cfg.values,
					[e]: t
				}
			};
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e), this, {
			meta: e,
			hass: this.hass,
			onToggleInfo: (e) => {
				this._cfg = {
					...this._cfg,
					openInfoKeys: {
						...this._cfg.openInfoKeys,
						[e]: !this._cfg.openInfoKeys?.[e]
					}
				};
			},
			onToggleSecret: (e) => {
				this._cfg = {
					...this._cfg,
					revealedSecrets: {
						...this._cfg.revealedSecrets,
						[e]: !this._cfg.revealedSecrets?.[e]
					}
				};
			},
			onSelectMenu: (e) => void this._saveConfig({ next_step_id: e }),
			onOpenReadme: (e) => {
				this._about = {
					...this._about,
					subTab: "readme",
					readmeSectionId: e
				}, this._openSystem("about");
			},
			onReloadEntry: (e) => void this._reloadEntry(e)
		}) : Ze(e, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues())}
              `}
      </div>
      ${this._toast ? Ct(this._toast, "info", void 0, void 0, () => {
			this._toast = "";
		}) : M}
      ${Be(i, c, (e) => {
			this._tab = e;
		}, "Navigation", {
			active: this._tab === "system",
			label: "Settings & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
    `;
	}
};
Nt = Y, Nt.baseStyles = [
	Pe,
	Fe,
	qe,
	yt,
	Tt,
	Ye,
	st
], J([z({ attribute: !1 })], Y.prototype, "hass", void 0), J([z({ type: Boolean })], Y.prototype, "narrow", void 0), J([B()], Y.prototype, "_tab", void 0), J([B()], Y.prototype, "_sysTab", void 0), J([B()], Y.prototype, "_preferredEntryId", void 0), J([B()], Y.prototype, "_toast", void 0), J([B()], Y.prototype, "_overview", void 0), J([B()], Y.prototype, "_about", void 0), J([B()], Y.prototype, "_cfg", void 0);
// \0@oxc-project+runtime@0.161.0/helpers/esm/decorate.js
function X(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// panel/src/scrum-tab.ts
var Pt = class extends R {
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
		return k`
      <div class="scrum-wrap">
        <div class="ha-glass-card scrum-bar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.8rem;align-items:center">
            ${this._offline ? V("Add-on Scrum Offline", "warn") : V(`DB: ${this._dbBackend.toUpperCase()}`, "pos")}
            ${V(`OmniRoute: ${this._omniAvailable ? this._settings.omnifilter_enabled ? "ON" : "OFF" : "Offline"}`, this._omniAvailable && this._settings.omnifilter_enabled ? "pos" : "neutral")}
            ${V(`24/7: ${this._settings.auto_dispatch_enabled ? "ON" : "OFF"}`, this._settings.auto_dispatch_enabled ? "pos" : "neutral")}
          </div>
          <div style="display:flex;gap:6px">
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { omnifilter_enabled: !this._settings.omnifilter_enabled })}>Toggle OmniFilter</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { auto_dispatch_enabled: !this._settings.auto_dispatch_enabled })}>Toggle 24/7</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._err ? k`<div class="ha-glass-card" style="color:var(--error-color,#f87171)">${this._err}</div>` : ""}

        <div class="ha-glass-card scrum-form">
          <div class="scrum-row">
            <input class="scrum-input" placeholder="Title (optional)" .value=${this._title} @input=${(e) => this._title = e.target.value} />
            <select class="scrum-select" .value=${this._repo} @change=${(e) => this._repo = e.target.value}>
              <option value="">(Active Workspace)</option>
              ${this._repos.map((e) => k`<option value=${e.path}>${e.name} (${e.branch}${e.dirty ? "*" : ""})</option>`)}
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
			return k`
              <div class="scrum-col">
                <div style="font-weight:600;font-size:0.8rem;opacity:0.8">${e.label} (${t.length})</div>
                ${t.map((e) => k`
                  <div class="scrum-card">
                    <div style="display:flex;justify-content:space-between">
                      <strong>${e.priority} · ${e.title}</strong>
                      <span>${e.status}</span>
                    </div>
                    <div class="scrum-meta">
                      <span>${(e.repo_path || "default").split("/").pop()}</span>
                      <span>${e.model}/${e.thinking_level}</span>
                    </div>
                    <div style="white-space:pre-wrap;max-height:60px;overflow:hidden">${e.prompt}</div>
                    ${(e.subtasks || []).map((e) => k`<div class="scrum-meta">↳ ${e.prompt} (${e.status})</div>`)}
                    <div class="sub-row">
                      <input class="scrum-input" placeholder="Add subtask..." .value=${this._subInputs[e.task_id] || ""} @input=${(t) => this._subInputs = {
				...this._subInputs,
				[e.task_id]: t.target.value
			}} />
                      <button class="ha-ui-btn" @click=${() => void this._addSubtask(e.task_id)}>+Sub</button>
                    </div>
                    <div class="scrum-actions">
                      ${e.status === "running" ? "" : k`<button class="ha-ui-btn" @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(e.task_id)}/dispatch`)}>Run</button>`}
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
}, Z = (Pt.styles = [
	Pe,
	qe,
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
    `
], Pt);
X([z({ attribute: !1 })], Z.prototype, "hass", void 0), X([B()], Z.prototype, "_tasks", void 0), X([B()], Z.prototype, "_repos", void 0), X([B()], Z.prototype, "_settings", void 0), X([B()], Z.prototype, "_dbBackend", void 0), X([B()], Z.prototype, "_omniAvailable", void 0), X([B()], Z.prototype, "_offline", void 0), X([B()], Z.prototype, "_busy", void 0), X([B()], Z.prototype, "_err", void 0), X([B()], Z.prototype, "_title", void 0), X([B()], Z.prototype, "_repo", void 0), X([B()], Z.prototype, "_prio", void 0), X([B()], Z.prototype, "_model", void 0), X([B()], Z.prototype, "_thinking", void 0), X([B()], Z.prototype, "_prompt", void 0), X([B()], Z.prototype, "_subInputs", void 0), Z = X([De("agy-scrum-tab")], Z);
// \0virtual:ha-repo-meta
var Q = {
	name: "Antigravity Headless",
	domain: "agy_headless",
	version: "0.1.0",
	githubRepo: "",
	documentation: "https://faserf.github.io/ha-agy-headless/",
	issueTracker: "https://github.com/FaserF/ha-agy-headless/issues",
	codeowners: ["@FaserF"],
	license: "MIT",
	credits: [
		"BarYamin/antigravity-mobile-addon",
		"oranmcclintock/quotanap",
		"IBM Plex Sans & IBM Plex Mono"
	],
	readmeSections: [
		{
			id: "overview",
			title: "Overview",
			html: "<p>  &lt;img src=&quot;https://capsule-render.vercel.app/api?type=waving&amp;color=03a9f4&amp;height=200&amp;section=header&amp;text=Antigravity%20Headless&amp;fontSize=44&amp;fontColor=ffffff&amp;fontAlignY=40&amp;desc=Universal%20Home%20Assistant%20integration%20for%20Antigravity%20Headless%20add-on%20and%20remote%20instances&amp;descAlignY=68&amp;descSize=18&quot; alt=&quot;Antigravity Headless Banner&quot; width=&quot;100%&quot;&gt;</p>\n<p><a href=\"https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml/badge.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![CI</a>](https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml)</p>\n<p><a href=\"https://img.shields.io/github/downloads/FaserF/ha-agy-headless/latest/agy_headless.zip?label=Downloads%20(Current%20release\" target=\"_blank\" rel=\"noopener noreferrer\">![Downloads (Current release)</a>&amp;style=flat-square)](https://github.com/FaserF/ha-agy-headless/releases)</p>\n<p><a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Release</a>](https://github.com/FaserF/ha-agy-headless/releases)</p>\n<p><a href=\"https://img.shields.io/github/license/FaserF/ha-agy-headless.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![License</a>](LICENSE)</p>\n<p><a href=\"https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![Home Assistant Marketplace (fka HACS)</a>](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-agy-headless&amp;category=integration)</p>\n<p><a href=\"https://my.home-assistant.io/badges/config_flow_start.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![Add to Home Assistant</a>](https://my.home-assistant.io/redirect/config_flow_start/?domain=agy_headless)</p>\n<p><a href=\"https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![Documentation</a>](https://faserf.github.io/ha-agy-headless/)</p>\n<p>Universal Home Assistant integration for Antigravity Headless add-on and remote instances</p>"
		},
		{
			id: "quick-links",
			title: "🧭 Quick Links",
			html: "<p>| | | | |</p>\n<p>| :--- | :--- | :--- | :--- |</p>\n<p>| <a href=\"https://faserf.github.io/ha-agy-headless/\" target=\"_blank\" rel=\"noopener noreferrer\">📖 Docs</a> | [✨ Features](#-features) | [📦 Installation](#-installation) | <a href=\"https://github.com/FaserF/ha-agy-headless/issues\" target=\"_blank\" rel=\"noopener noreferrer\">🐛 Issues</a> |</p>\n<p>| <a href=\"https://fabiseitz.de/ha\" target=\"_blank\" rel=\"noopener noreferrer\">🏠 All HA Projects</a> | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |</p>"
		},
		{
			id: "documentation-guides",
			title: "📖 Documentation & Guides",
			html: "<p>&gt; Browse the interactive documentation UI at <strong><a href=\"https://faserf.github.io/ha-agy-headless/\" target=\"_blank\" rel=\"noopener noreferrer\">https://faserf.github.io/ha-agy-headless/</a></strong> — featuring full-text search, dark/light mode, configuration guides, and FAQ.</p>\n<p><a href=\"https://faserf.github.io/ha-agy-headless/security/\" target=\"_blank\" rel=\"noopener noreferrer\">🛡️ Security</a></p>\n<p>&gt; Monitor, manage, and automate headless <strong>Google Antigravity CLI (<code>agy</code>)</strong> instances directly inside Home Assistant — supporting the <strong>Home Assistant App (Add-on)</strong>, <strong>Standalone Docker</strong>, and <strong>Remote Nodes</strong>.</p>\n<p>&gt;</p>\n<p>&gt; <strong>Works seamlessly with the <a href=\"https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless\" target=\"_blank\" rel=\"noopener noreferrer\">Antigravity Headless Home Assistant App</a> OR the <a href=\"https://github.com/FaserF/hassio-addons/pkgs/container/antigravity-headless\" target=\"_blank\" rel=\"noopener noreferrer\">Standalone Docker Image (<code>antigravity-headless</code>)</a>.</strong></p>\n<p>---</p>\n<p>| Component                | Version                                                                                                                                                                                                                                                                                                           | Status     |</p>\n<p>| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |</p>\n<p>| <strong>App (Stable)</strong>         | <a href=\"https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2FFaserF%2Fhassio-addons%2Fmaster%2Fantigravity-headless%2Fconfig.yaml&amp;query=%24.version&amp;label=App&amp;style=flat-square&amp;color=blue\" target=\"_blank\" rel=\"noopener noreferrer\">![App Version</a>](https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless) | engine     |</p>\n<p>| <strong>Integration (Stable)</strong> | <a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square&amp;label=Stable\" target=\"_blank\" rel=\"noopener noreferrer\">![Integration Stable</a>](https://github.com/FaserF/ha-agy-headless/releases)                                                                                                                                      | interface  |</p>\n<p>| <strong>Integration (Beta)</strong>   | <a href=\"https://img.shields.io/github/v/release/FaserF/ha-agy-headless?include_prereleases&amp;style=flat-square&amp;label=Beta&amp;color=orange\" target=\"_blank\" rel=\"noopener noreferrer\">![Integration Beta</a>](https://github.com/FaserF/ha-agy-headless/releases)                                                                                                          | testing    |</p>\n<p>| <strong>Activity</strong>             | <a href=\"https://img.shields.io/github/last-commit/FaserF/ha-agy-headless?style=flat-square&amp;label=Last%20Update\" target=\"_blank\" rel=\"noopener noreferrer\">![Last Commit</a>](https://github.com/FaserF/ha-agy-headless/commits/main)                                                                                                                                |            |</p>\n<p>---</p>\n<p>&gt; [!CAUTION]</p>\n<p>&gt; <strong>Terms of Service &amp; Rate-Limit Notice</strong></p>\n<p>&gt;</p>\n<p>&gt; This integration is designed with strict ToS-safe defaults: local-only health checks, 100% local SQLite/transcript telemetry via <a href=\"https://github.com/blx10/AGY-Context-Plugin\" target=\"_blank\" rel=\"noopener noreferrer\"><code>blx10/AGY-Context-Plugin</code></a>, 3-hour quota polling (60 min enforced floor), 24-hour GitHub API caching with ETag/rate-limit backoff, and instant local log-based quota exhaustion detection.</p>\n<p>&gt;</p>\n<p>&gt; Avoid aggressive manual polling or automated multi-account rotation that violates Google's <strong><a href=\"https://policies.google.com/terms\" target=\"_blank\" rel=\"noopener noreferrer\">Terms of Service</a></strong>. Use at your own risk.</p>\n<p>---</p>"
		},
		{
			id: "installation",
			title: "📥 Installation",
			html: "<h4>Home Assistant Marketplace (fka HACS) (Recommended)</h4>\n<p>1. Click the button above or add <code>https://github.com/FaserF/ha-agy-headless</code> (Category: <strong>Integration</strong>) as a custom repository in HACS.</p>\n<p>2. Install <strong>Antigravity Headless</strong> and restart Home Assistant.</p>\n<p>3. For the Home Assistant App, Supervisor autodiscovery configures <strong>Antigravity Home Assistant App</strong> automatically.</p>\n<h4>Manual Installation</h4>\n<p>1. Download <code>agy_headless.zip</code> from <a href=\"https://github.com/FaserF/ha-agy-headless/releases\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub Releases</a>.</p>\n<p>2. Extract into <code>config/custom_components/agy_headless/</code>.</p>\n<p>3. Restart Home Assistant.</p>\n<p>---</p>"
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
			html: "<p>All events (<code>agy_headless_tos_alert</code>, <code>agy_headless_quota_exhausted</code>, <code>agy_headless_account_switched</code>, <code>agy_headless_account_reactivated</code>, <code>agy_headless_handoff_triggered</code>) include <code>node_name</code>, <code>subscription</code>, <code>gemini_rem</code>, <code>gemini_reset</code>, <code>healthy_accounts</code>, <code>total_accounts</code>, <code>next_available_account</code>, <code>next_account_ready</code>, and <code>remote_control_url</code>.</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;1. ToS / Verification Alert → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: ToS &amp; Verification Alert&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: event\n    event_type: agy_headless_tos_alert\ncondition:\n  - condition: template\n    value_template: &gt;\n      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() &gt; 900 }}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;⚠️ Antigravity ToS / Verification Alert&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}\n        👤 Account: {{ trigger.event.data.email | default(trigger.event.data.active_account, true) | default(&quot;unknown&quot;) }}\n        💳 Plan: {{ trigger.event.data.subscription | default(&quot;unknown&quot;, true) }}\n        ❗ Reason: {{ trigger.event.data.reason | default(&quot;tos_violation&quot;, true) }}\n        {% if trigger.event.data.validation_url %}🔗 Verify: {{ trigger.event.data.validation_url }}{% endif %}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;2. Quota Exhausted &amp; Next Ready / Paseo Handoff → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Quota Exhausted &amp; Paseo Handoff&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: event\n    event_type:\n      - agy_headless_quota_exhausted\n      - agy_headless_handoff_triggered\ncondition:\n  - condition: template\n    value_template: &gt;\n      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() &gt; 900 }}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;🔄 Antigravity Quota / Fallback&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}\n        👤 Account: {{ trigger.event.data.active_account | default(&quot;unknown&quot;, true) }}\n        📊 Pool: {{ trigger.event.data.healthy_accounts | default(&quot;?&quot;) }}/{{ trigger.event.data.total_accounts | default(&quot;?&quot;) }} healthy\n        {% set nr = trigger.event.data.next_account_ready %}\n        {% set nr_ts = (nr | float(0)) if (nr is number) else as_timestamp(nr, 0) %}\n        {% if trigger.event.data.next_available_account %}⏳ Next Ready: {{ trigger.event.data.next_available_account }} ({{ nr_ts | timestamp_custom('%d.%m %H:%M', true) if nr_ts &gt; 0 else 'unknown' }}){% endif %}\n        🤖 Fallback: {{ trigger.event.data.target_node | default(&quot;omniroute&quot;, true) }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;3. Account Switched / Reactivated → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Account Switched or Reactivated&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: event\n    event_type:\n      - agy_headless_account_switched\n      - agy_headless_account_reactivated\ncondition:\n  - condition: template\n    value_template: &gt;\n      {% set frm = (trigger.event.data.from_email | default('', true)) | trim | lower %}\n      {% set to_em = (trigger.event.data.to_email | default(trigger.event.data.email, true) | default('', true)) | trim | lower %}\n      {{ to_em != '' and frm != to_em }}\n  - condition: template\n    value_template: &gt;\n      {% set is_manual = (trigger.event.data.reason | default('', true)) in ['manual_button', 'manual_select'] %}\n      {{ is_manual or (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() &gt; 300 }}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;✅ Antigravity Account Switched&quot;\n      message: |\n        {% set gr = trigger.event.data.gemini_rem | float(-1) %}\n        {% set gp = (gr * 100 if 0 &lt;= gr &lt;= 1 else gr) | round(0) | int if gr &gt;= 0 else '?' %}\n        {% set rst = trigger.event.data.gemini_reset %}\n        {% set rst_ts = (rst | float(0)) if (rst is number) else as_timestamp(rst, 0) %}\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(&quot;pool&quot;) }}\n        🔁 Switch: {{ trigger.event.data.from_email | default(&quot;-&quot;) }} → {{ trigger.event.data.to_email | default(trigger.event.data.email) }}\n        💳 Plan: {{ trigger.event.data.subscription | default(&quot;unknown&quot;, true) }}\n        📊 Gemini: {{ gp }}% | Pool: {{ trigger.event.data.healthy_accounts | default(&quot;?&quot;) }}/{{ trigger.event.data.total_accounts | default(&quot;?&quot;) }}\n        {% if rst_ts &gt; 0 %}⏳ Reset: {{ rst_ts | timestamp_custom('%d.%m %H:%M', true) }}{% endif %}\n        📝 Reason: {{ trigger.event.data.reason | default(&quot;ok&quot;, true) }}\n        {% if trigger.event.data.remote_control_url %}🔗 Open: {{ trigger.event.data.remote_control_url }}{% endif %}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;4. Telegram Bot Commands &amp; Inline Callbacks (/agy_status, /agy_switch, /agy_refresh)&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Telegram Commands&quot;\nmode: queued\ntrigger:\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_switch_node1\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_switch\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_refresh\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_status\n  - platform: event\n    event_type: telegram_command\n    event_data:\n      command: /agy_resume\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_switch_node1\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_refresh\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_status\n  - platform: event\n    event_type: telegram_callback\n    event_data:\n      data: /agy_resume\naction:\n  - variables:\n      cmd: &quot;{{ trigger.event.data.command | default(trigger.event.data.data, true) | default('') }}&quot;\n  - if:\n      - condition: template\n        value_template: &quot;{{ trigger.event.event_type == 'telegram_callback' }}&quot;\n    then:\n      - service: telegram_bot.answer_callback_query\n        data:\n          callback_query_id: &quot;{{ trigger.event.data.id }}&quot;\n  - choose:\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd == '/agy_refresh' }}&quot;\n        sequence:\n          - service: agy_headless.refresh_quota\n            data:\n              force: true\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd == '/agy_status' }}&quot;\n        sequence:\n          - service: telegram_bot.send_message\n            data:\n              chat_id: !secret telegram_chat_id\n              parse_mode: html\n              message: |\n                📊 Antigravity Fleet Status\n                • Node 1: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)\n              inline_keyboard:\n                - &quot;Switch Node 1:/agy_switch_node1, Refresh:/agy_refresh&quot;\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd == '/agy_resume' }}&quot;\n        sequence:\n          - service: agy_headless.resume_task\n      - conditions:\n          - condition: template\n            value_template: &quot;{{ cmd in ['/agy_switch_node1', '/agy_switch'] }}&quot;\n        sequence:\n          - variables:\n              hint: &quot;{{ (trigger.event.data.args | default([], true) | first | default('') | lower) }}&quot;\n              matched: &quot;{{ state_attr('select.antigravity_headless_account', 'options') | default([], true) | select('search', hint) | list | first | default('') if hint else '' }}&quot;\n          - if:\n              - condition: template\n                value_template: &quot;{{ matched | length &gt; 0 }}&quot;\n            then:\n              - service: select.select_option\n                target:\n                  entity_id: select.antigravity_headless_account\n                data:\n                  option: &quot;{{ matched }}&quot;\n            else:\n              - service: button.press\n                target:\n                  entity_id: button.antigravity_headless_switch_account\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;5. Unfinished Task Reminder → Telegram (with Resume &amp; Switch Buttons)&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Unfinished Task Reminder&quot;\nmode: queued\ntrigger:\n  - platform: event\n    event_type: agy_headless_unfinished_task\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;⏸️ Unfinished Antigravity Task Detected&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(&quot;node&quot;) }}\n        🆔 Task: {{ trigger.event.data.unfinished_task_id }}\n        ⏱️ Age: {{ trigger.event.data.unfinished_task_age_minutes | default(&quot;?&quot;) }} min\n        📝 Reason: {{ trigger.event.data.unfinished_task_reason | default(&quot;interrupted&quot;) }}\n      inline_keyboard:\n        - &quot;Resume Now:/agy_resume, Switch Account:/agy_switch&quot;\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;6. Auto-Resume Confirmation → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Task Auto-Resumed&quot;\nmode: queued\ntrigger:\n  - platform: event\n    event_type: agy_headless_task_resumed\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;▶️ Antigravity Task Resumed&quot;\n      message: |\n        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.entry_id) }}\n        🆔 Task: {{ trigger.event.data.last_resumed_task_id | default(trigger.event.data.conversation_id) }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;7. Stalled Task Escalation (&gt; 30 min) → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Stalled Task Escalation (&gt; 30m)&quot;\nmode: single\ntrigger:\n  - platform: state\n    entity_id: binary_sensor.antigravity_home_assistant_app_unfinished_tasks\n    to: &quot;on&quot;\n    for:\n      minutes: 30\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;🚨 Antigravity Task Still Unfinished (&gt; 30m)&quot;\n      message: |\n        🆔 Task: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'conversation_id') }}\n        📝 Reason: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'reason') }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;8. Daily Cost, Context &amp; Unfinished Tasks Digest → Telegram&lt;/summary&gt;</p>\n<pre><code>\nalias: &quot;Antigravity: Daily Digest&quot;\ntrigger:\n  - platform: time\n    at: &quot;20:00:00&quot;\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;📈 Antigravity Daily Digest&quot;\n      message: |\n        💰 Today Cost: ${{ states('sensor.antigravity_home_assistant_app_estimated_cost_today') }}\n        🧠 Context Usage: {{ states('sensor.antigravity_home_assistant_app_context_usage') }}%\n        ⚡ Efficiency Score: {{ states('sensor.antigravity_home_assistant_app_efficiency_score') }}\n        ⏸️ Unfinished Tasks: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'count') | default(0) }}\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;9. First Account Quota Recovered After &gt; 6h Outage → Telegram&lt;/summary&gt;</p>\n<p>Notifies you on Telegram as soon as the <strong>first</strong> account has Gemini quota again, <strong>only if</strong> all accounts were at 0% Gemini quota for <strong>more than 6 hours</strong> beforehand.</p>\n<pre><code>\nalias: &quot;Antigravity: First Account Quota Recovered (&gt; 6h Outage)&quot;\ndescription: &quot;Send a Telegram alert when the first Antigravity account regains Gemini quota after &gt; 6 hours with zero healthy accounts.&quot;\nmode: single\nmax_exceeded: silent\ntrigger:\n  - platform: numeric_state\n    entity_id: sensor.antigravity_headless_healthy_accounts\n    above: 0\ncondition:\n  - condition: template\n    value_template: &gt;\n      {% set prev = trigger.from_state %}\n      {% if prev is none %}\n        false\n      {% else %}\n        {% set was_empty = prev.state | int(-1) == 0 %}\n        {% set outage_s = (now() - prev.last_changed).total_seconds() %}\n        {{ was_empty and outage_s &gt;= 21600 }}\n      {% endif %}\naction:\n  - service: telegram_bot.send_message\n    data:\n      chat_id: !secret telegram_chat_id\n      parse_mode: html\n      title: &quot;🟢 Antigravity Quota Back Online&quot;\n      message: |\n        {% set outage_h = ((now() - trigger.from_state.last_changed).total_seconds() / 3600) | round(1) %}\n        ✅ First account has Gemini quota again after &lt;b&gt;{{ outage_h }} h&lt;/b&gt; outage!\n        👤 Active: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)\n        📊 Healthy Pool: {{ states('sensor.antigravity_headless_healthy_accounts') }}\n      inline_keyboard:\n        - &quot;📊 Status:/agy_status, 🔄 Refresh:/agy_refresh&quot;\n</code></pre>\n<p>&lt;/details&gt;</p>\n<p>---</p>"
		},
		{
			id: "credits-acknowledgments",
			title: "🙏 Credits & Acknowledgments",
			html: "<ul>\n<li><strong><a href=\"https://github.com/blx10/AGY-Context-Plugin\" target=\"_blank\" rel=\"noopener noreferrer\"><code>blx10/AGY-Context-Plugin</code></a></strong> — 100% local SQLite &amp; transcript telemetry engine (context window breakdown, prompt cache hit rate, efficiency score, burn-rate ETA, and API-equivalent cost tracking).</li>\n<li><strong><a href=\"https://github.com/laijsg1/Hachimi\" target=\"_blank\" rel=\"noopener noreferrer\"><code>laijsg1/Hachimi</code></a></strong> — Architecture inspiration for scoped background task threads, event collapsing, zero-token heartbeat pre-checks, failure diagnostics, and session context checkpoints.</li>\n<li><strong><a href=\"https://github.com/ahmetdotsh/agy-context\" target=\"_blank\" rel=\"noopener noreferrer\"><code>ahmetdotsh/agy-context</code></a></strong> — Original Antigravity context inspection plugin.</li>\n<li><strong><a href=\"https://github.com/yottabit42/antigravity_headless\" target=\"_blank\" rel=\"noopener noreferrer\"><code>yottabit42/antigravity_headless</code></a></strong> — Foundational headless Antigravity container concept.</li>\n<li><strong><a href=\"https://github.com/tsl0922/ttyd\" target=\"_blank\" rel=\"noopener noreferrer\"><code>tsl0922/ttyd</code></a></strong> — Web Terminal powering Home Assistant Ingress and Standalone Docker sign-in.</li>\n<li><strong><a href=\"https://github.com/morhimi/ha-antigravity-app\" target=\"_blank\" rel=\"noopener noreferrer\"><code>morhimi/ha-antigravity-app</code></a></strong> — Inspiration and reference for ephemeral <code>/api/generate</code>, <code>github_token</code> validation, orphan summary pruning, and Home Assistant harness optimizations.</li>\n<li><strong>Google Antigravity (<code>agy</code>)</strong> — Official Antigravity CLI.</li>\n</ul>"
		},
		{
			id: "installation",
			title: "📦 Installation",
			html: "<h4>Home Assistant Marketplace (fka HACS) (Recommended)</h4>\n<p>1. Open <strong>Home Assistant Marketplace</strong> (or <strong>HACS</strong>) in Home Assistant.</p>\n<p>2. Search for <strong>ha-agy-headless</strong> (or add <code>https://github.com/FaserF/ha-agy-headless</code> as a custom repository).</p>\n<p>3. Download the integration and restart Home Assistant.</p>\n<p>4. Add the integration via <strong>Settings → Devices &amp; Services → Add Integration</strong> (<code>agy_headless</code>).</p>\n<p>&gt; 💡 <strong>Browse all FaserF Home Assistant integrations &amp; add-ons:</strong> <a href=\"https://fabiseitz.de/ha\" target=\"_blank\" rel=\"noopener noreferrer\">https://fabiseitz.de/ha</a></p>"
		},
		{
			id: "support-this-project",
			title: "❤️ Support This Project",
			html: "<p>&gt; I maintain this project in my <strong>free time</strong> — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.</p>\n<p>&lt;div align=&quot;center&quot;&gt;</p>\n<p><a href=\"https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&amp;logo=github-sponsors&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Sponsors</a>](https://github.com/sponsors/FaserF)&amp;nbsp;&amp;nbsp;</p>\n<p><a href=\"https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&amp;logo=paypal&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![PayPal</a>](https://paypal.me/FaserF)</p>\n<p>&lt;/div&gt;</p>\n<p>More sponsorship options: <a href=\"https://fabiseitz.de/sponsor.html\" target=\"_blank\" rel=\"noopener noreferrer\">https://fabiseitz.de/sponsor.html</a></p>"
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
	readmeConfigSectionId: "overview",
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
					free_tier_scan_interval: "Free-Tier Re-Check Interval (seconds, default 7d)"
				},
				dataDescriptions: {},
				title: "Configure Antigravity Headless",
				description: "Monitor the Home Assistant Antigravity Headless App or any remote headless instance."
			},
			reauth_confirm: {
				data: {
					api_token: "Bearer API Token (optional)",
					oauth_json: "OAuth Token JSON (optional)"
				},
				dataDescriptions: {},
				title: "Re-authenticate Google Account",
				description: "{terminal_hint}\n\nAlternatively, paste a valid `antigravity-oauth-token` JSON or update your API token."
			},
			privacy: {
				data: { privacy_accepted: "I understand and accept this data processing" },
				dataDescriptions: {},
				title: "Data Processing & Privacy",
				description: "**{integration_name}** — Transparency Summary:\n\n- **Data processed:** {data_scope}\n- **Destination:** {destination}\n- **Update frequency:** {frequency}\n- **Local storage:** {storage}"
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
					free_tier_scan_interval: "Free-Tier Re-Check Interval (seconds, default 7d)"
				},
				dataDescriptions: {},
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
				dataDescriptions: {},
				title: "MCPHub & Paseo Companion Sync",
				description: "Detected MCPHub: `{mcphub_detected}` | Detected Paseo: `{paseo_detected}`"
			},
			accounts: {
				data: {
					login_oauth_json: "Sign In via OAuth Token JSON (optional)",
					logout_account: "Log Out Google Account"
				},
				dataDescriptions: {},
				title: "Google Account Management",
				description: "**Active Account:** `{active_account}`\n\n{terminal_hint}\n\nTo add an account via JSON or log out an existing account, use the fields below:"
			}
		},
		flatLabels: {
			name: "Instance Name",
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
			oauth_json: "OAuth Token JSON (optional)",
			privacy_accepted: "I understand and accept this data processing",
			auto_sync_integrations: "Auto-Sync Companion Configs on Startup",
			mcphub_enabled: "Enable ha-mcphub Sync",
			mcphub_url: "MCPHub API URL",
			REDACTED_SECRET_19787: "MCPHub API Key",
			paseo_enabled: "Enable Paseo Add-on Sync",
			paseo_url: "Paseo API URL",
			paseo_api_key: "Paseo API Key",
			login_oauth_json: "Sign In via OAuth Token JSON (optional)",
			logout_account: "Log Out Google Account"
		},
		flatDescriptions: {}
	}
};
// panel/src/accounts-tab.ts
function Ft(e) {
	if (!e.loaded) return U(4, 96);
	let t = e.instance?.accounts ?? [];
	if (!t.length) return W({
		title: "No Accounts in Pool",
		subtitle: "Add Google accounts to your Antigravity Headless instance to monitor quotas."
	});
	let n = t.filter((e) => e.tos_healthy === !1).length, r = t.filter((e) => !!e.rate_limited && e.tos_healthy !== !1).length, i = t.length - n - r, a = e.query.trim().toLowerCase(), o = t.filter((t) => a && !t.email.toLowerCase().includes(a) && !(t.family_group || "").toLowerCase().includes(a) ? !1 : e.filter === "healthy" ? t.tos_healthy !== !1 && !t.rate_limited : e.filter === "tos" ? t.tos_healthy === !1 : e.filter !== "limited" || !!t.rate_limited && t.tos_healthy !== !1);
	return k`
    <div class="ha-tab-enter">
      ${bt({
		query: e.query,
		placeholder: "Search account email or family group...",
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
				label: "Healthy",
				count: i
			},
			{
				id: "tos",
				label: "ToS Banned",
				count: n
			},
			{
				id: "limited",
				label: "Rate Limited",
				count: r
			}
		],
		rightSlot: k`
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onRefresh}>Refresh Pool</button>
        `
	})}

      <div class="pool-grid">
        ${o.map((e) => {
		let t = e.quota_pct !== null && e.quota_pct !== void 0, n = t ? Math.max(0, Math.min(100, Number(e.quota_pct))) : 0, r = e.tos_healthy === !1, i = r || e.rate_limited || t && n < 15 ? "neg" : t && n < 40 ? "warn" : "", a = e.plan_tier === "pro_trial" ? "Pro Trial" : e.plan_tier === "pro" ? "Pro" : e.plan_tier === "ultra" ? "Ultra" : e.tier || "Ready", o = r ? V(e.tos_status === "family_tos_ban" ? "Family ToS Ban" : e.tos_status || "ToS Banned", "neg") : e.active ? V("Active", "accent") : e.rate_limited ? V("Rate Limited", "neg") : V(a, "pos");
		return k`
            <div class="ha-glass-card interactive">
              <div class="row-between">
                <strong style="font-size:0.92rem;word-break:break-all">${e.email}</strong>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                  ${e.family_group ? V(e.family_group, "accent") : M}
                  ${o}
                </div>
              </div>
              <div class="quota-track" aria-label="Remaining quota ${t ? n : 0}%">
                <div class="quota-fill ${i}" style="width:${t ? n : 0}%"></div>
              </div>
              <div class="row-between" style="margin-top:8px;font-size:0.78rem;color:var(--muted)">
                <span>Gemini: ${t ? `${n.toFixed(0)}%` : "—"}${e.claude_pct !== null && e.claude_pct !== void 0 ? ` · Claude: ${Number(e.claude_pct).toFixed(0)}%` : ""}</span>
                ${e.tos_source_account ? k`<span>Via: ${e.tos_source_account}</span>` : e.cooldown_until ? k`<span>Reset: ${e.cooldown_until}</span>` : M}
              </div>
            </div>
          `;
	})}
      </div>
    </div>
  `;
}
// panel/src/chat-tab.ts
function It(e) {
	let t = e.instance;
	if (!t) return W({
		title: "No Active Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings first."
	});
	let n = !!t.ingress_url, r = n && e.mode === "embedded", i = Me(), a = n ? `${t.ingress_url}${String(t.ingress_url).includes("?") ? "&" : "?"}theme=${encodeURIComponent(i)}` : "";
	return k`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:8px">
          ${V(t.name, t.healthy ? "pos" : "neg")}
          ${n ? V("Full ACP Chat + /btw + /artifact", "accent") : V("Remote Dispatch", "neutral")}
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          ${n ? xt([{
		id: "embedded",
		label: "Full Chat UI"
	}, {
		id: "native",
		label: "Quick Dispatch"
	}], e.mode, e.onModeChange, "Chat mode") : M}
          ${n ? k`<a class="ha-ui-btn" style="padding:6px 11px;font-size:0.78rem" href=${t.ingress_url} target="_blank" rel="noopener noreferrer">Pop out ↗</a>` : M}
        </div>
      </div>

      ${r ? k`
            <div class="ha-glass-card" style="padding:0;overflow:hidden;height:calc(100vh - 205px);min-height:480px">
              <iframe
                src=${a}
                title="${t.name} Chat"
                style="width:100%;height:100%;border:0;display:block;background:transparent"
                allow="microphone; clipboard-read; clipboard-write"
              ></iframe>
            </div>
          ` : k`
            <div class="ha-chat-shell">
              ${at(e.messages, `Dispatch to ${t.name}`, "Send a prompt directly to this remote Antigravity instance.")}
              ${ot({
		value: e.draft,
		placeholder: `Ask ${t.name} to analyze, code, or run a task...`,
		sending: e.sending,
		sendLabel: "Dispatch",
		onInput: e.onDraftChange,
		onSend: e.onSend
	})}
            </div>
          `}
    </div>
  `;
}
// panel/src/quotanap-tab.ts
function Lt(e) {
	if (!e.instance) return W({
		title: "No Active Instance",
		subtitle: "Select an Antigravity instance first."
	});
	if (e.loading && !e.status) return U(4, 96);
	let t = e.status;
	if (!t || t.offline) return W({
		title: "QuotaNap Telemetry Unavailable",
		subtitle: t?.error || "Upgrade or start the Antigravity Headless add-on to enable live QuotaNap guardrails.",
		actionLabel: "Retry Poll",
		onAction: () => e.onAction("poll")
	});
	let n = t.traffic_light || "green", r = n === "green" ? "pos" : n === "yellow" ? "warn" : n === "red" ? "neg" : "neutral", i = t.remaining_5h_pct ?? 100, a = t.remaining_weekly_pct ?? 100;
	return k`
    <div class="ha-tab-enter">
      ${H({
		eyebrow: `QuotaNap Guardrails · ${e.instance.name}`,
		value: n.toUpperCase(),
		subtitle: t.breaker_reason || "All circuit breakers nominal (0-token /usage polling active)",
		badge: V(t.is_carbon_model ? "Carbon Model Cap" : "Standard Model", t.is_carbon_model ? "warn" : "accent"),
		actions: k`
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onAction("poll")}>Poll Now</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("checkpoint")}>Checkpoint Now</button>
        `
	})}

      <div class="ha-glass-card" style="display:flex;justify-content:space-around;align-items:center;flex-wrap:wrap;gap:16px">
        ${St(i, "5h Bucket", r, 76)}
        ${St(a, "Weekly Pool", (t.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
        <div style="text-align:center">
          <div class="ha-hero-eyebrow">Burn Velocity</div>
          <div style="font-size:1.45rem;font-weight:800;margin-top:4px">${t.burn_rate_pct_per_hr ?? 0}%/hr</div>
          <div style="font-size:0.75rem;color:var(--muted)">Floor: ${t.dynamic_red_floor_pct ?? 10}%</div>
        </div>
        <div style="text-align:center">
          <div class="ha-hero-eyebrow">Session Weekly Burn</div>
          <div style="font-size:1.45rem;font-weight:800;margin-top:4px">${t.session_weekly_burned_pct ?? 0}%</div>
          <div style="font-size:0.75rem;color:var(--muted)">Grace turns: ${t.red_grace_remaining ?? 2}</div>
        </div>
      </div>

      ${t.handoff ? k`
            <div class="ha-glass-card">
              <div class="row-between" style="margin-bottom:8px">
                <div>
                  <div class="ha-hero-eyebrow">Active Handoff (.quotanap/handoff.json)</div>
                  <strong style="font-size:0.95rem">${String(t.handoff.goal || "Saved Checkpoint")}</strong>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("resume")}>
                  Resume Handoff
                </button>
              </div>
              <pre style="margin:0;padding:10px;border-radius:10px;background:var(--surface-2);overflow:auto;font-size:0.76rem">${JSON.stringify(t.handoff, null, 2)}</pre>
            </div>
          ` : M}
    </div>
  `;
}
// panel/src/index.ts
var Rt = class extends R {
	constructor(...e) {
		super(...e), this._tab = "overview", this._sysTab = "config", this._selectedEntryId = "", this._chatMode = "embedded", this._about = {
			subTab: "overview",
			readmeSectionId: Q.readmeSections[0]?.id ?? "overview"
		}, this._cfg = { values: {} }, this._quotanapLoading = !1, this._chatDraft = "", this._chatSending = !1, this._messages = [], this._busy = !1, this._msg = "", this._err = "", this._poolFilter = "all", this._poolQuery = "";
	}
	get _activeInst() {
		let e = this._snap?.instances ?? [];
		if (e.length) return e.find((e) => e.entry_id === this._selectedEntryId) ?? e[0];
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
				let t = await lt(this.hass, Q.domain, e);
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
	async _saveConfig(e) {
		let t = this._cfg.flow?.flow_id;
		if (this.hass && t) {
			this._cfg = {
				...this._cfg,
				saving: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let n = await ut(this.hass, t, e ?? this._cfg.values);
				if (n.type === "form" || n.type === "menu") {
					let e = [...this._cfg.stepHistory ?? [], n.step_id || n.type];
					this._cfg = {
						...this._cfg,
						saving: !1,
						flow: n,
						stepHistory: e,
						values: n.type === "form" ? ct(n) : this._cfg.values
					};
				} else this._cfg = {
					...this._cfg,
					saving: !1,
					flow: n,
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
	async _reloadEntry(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				reloadingEntry: !0,
				error: ""
			};
			try {
				await ft(this.hass, e), await this._loadConfig(e);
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
		};
		try {
			let e = await Xe(Q.githubRepo);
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
	connectedCallback() {
		super.connectedCallback();
		let e = Ve(Q.panelConfig);
		e.tab === "system" && (this._tab = "system", this._sysTab = e.sysTab, this._preferredEntryId = e.entryId);
	}
	willUpdate(e) {
		e.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), e.has("hass") && this.hass && !this._snap && !this._busy && this._load();
	}
	async _load() {
		if (this.hass) {
			this._busy = !0, this._err = "";
			try {
				this._snap = await this.hass.callWS({ type: "agy_headless/snapshot" }), !this._selectedEntryId && this._snap.instances.length && (this._selectedEntryId = this._snap.instances[0].entry_id), this._tab === "quotanap" && this._loadQuotaNap("status");
			} catch (e) {
				this._err = `Failed to load snapshot: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._busy = !1;
			}
		}
	}
	async _loadQuotaNap(e) {
		let t = this._activeInst;
		if (this.hass && t) {
			this._quotanapLoading = !0;
			try {
				let n = await this.hass.callWS({
					type: "agy_headless/quotanap_action",
					action: e,
					entry_id: t.entry_id
				});
				this._quotanap = n.status ? {
					...n.status,
					offline: n.offline,
					error: n.error
				} : n, e === "checkpoint" && (this._msg = "QuotaNap checkpoint saved."), e === "poll" && (this._msg = "QuotaNap poll completed.");
			} catch (e) {
				this._err = e instanceof Error ? e.message : String(e);
			} finally {
				this._quotanapLoading = !1;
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
		let e = this._activeInst, t = this._chatDraft.trim();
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
			let i = this._activeInst?.last_task_summary;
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
	_renderInstanceSwitcher() {
		let e = this._snap?.instances ?? [];
		return e.length <= 1 ? M : k`
      <div class="instance-bar" role="tablist" aria-label="Fleet Instances">
        ${e.map((e) => k`
            <button
              class="ha-chip ${this._activeInst?.entry_id === e.entry_id ? "active" : ""}"
              @click=${() => {
			this._selectedEntryId = e.entry_id, this._tab === "quotanap" && this._loadQuotaNap("status");
		}}
            >
              ${e.healthy ? "●" : "○"} ${e.name}
            </button>
          `)}
      </div>
    `;
	}
	_renderOverview() {
		let e = this._activeInst;
		if (!this._snap) return U(3, 96);
		if (!e) return W({
			title: "No Antigravity Headless Instance",
			subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas."
		});
		let t = e.healthy ? e.tos_status === "rate_limited" ? "warn" : "pos" : "neg";
		return k`
      <div class="ha-tab-enter">
        ${H({
			eyebrow: e.name || "Antigravity Headless",
			value: e.healthy ? "Online" : "Offline",
			subtitle: e.active_account ? `Active account: ${e.active_account}` : "No active account reported",
			badge: V(e.tos_status || (e.healthy ? "Healthy" : "Unreachable"), t),
			actions: k`
            <button class="ha-ui-btn" @click=${() => this._tab = "chat"}>Open Chat</button>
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

        ${e.last_task_summary ? k`
              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow">Latest Task Summary</div>
                <p style="margin:8px 0 0;font-size:0.88rem;line-height:1.45">${e.last_task_summary}</p>
              </div>
            ` : M}
      </div>
    `;
	}
	_renderDiagnostics() {
		let e = this._activeInst;
		return this._snap ? e ? k`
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
        ${e.last_diagnosis ? k`
              <div class="ha-glass-card">
                <div class="row-between">
                  <h3 style="margin:0;font-size:1rem">Latest Failure Diagnosis</h3>
                  ${V(e.last_diagnosis.diag_id || "Diagnosed", "warn")}
                </div>
                <p style="margin:8px 0 0;font-size:0.86rem">${e.last_diagnosis.summary || e.last_diagnosis.root_cause || "No details."}</p>
              </div>
            ` : W({
			title: "No Recent Failure Diagnoses",
			subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies."
		})}
      </div>
    ` : M : U(2, 96);
	}
	render() {
		let e = this._activeInst, t = [
			{
				id: "overview",
				label: "Overview",
				icon: A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`
			},
			{
				id: "chat",
				label: "Chat",
				icon: A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`
			},
			{
				id: "quotanap",
				label: "QuotaNap",
				icon: A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10h-2a8 8 0 1 1-8-8V2zm1 5h-2v6l5 3 1-1.7-4-2.3V7z"/></svg>`
			},
			{
				id: "accounts",
				label: "Pool",
				badge: e?.healthy_accounts ?? void 0,
				icon: A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`
			},
			{
				id: "scrum",
				label: "Scrum",
				icon: A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>`
			},
			{
				id: "diagnostics",
				label: "Logs",
				icon: A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>`
			}
		], n = A`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`, r = k`
      ${e ? wt(e.healthy, e.healthy ? "Online" : "Offline") : M}
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
		return k`
      ${ze({
			host: this,
			title: "Antigravity Headless",
			icon: n,
			actions: r,
			showBack: this._tab !== "overview",
			onBack: () => this._tab = "overview"
		})}
      <div class="ha-content">
        ${this._renderInstanceSwitcher()}
        ${this._tab === "overview" ? this._renderOverview() : this._tab === "chat" ? It({
			instance: e,
			mode: this._chatMode,
			onModeChange: (e) => this._chatMode = e,
			messages: this._messages,
			draft: this._chatDraft,
			sending: this._chatSending,
			onDraftChange: (e) => this._chatDraft = e,
			onSend: () => void this._sendPrompt()
		}) : this._tab === "quotanap" ? Lt({
			instance: e,
			status: this._quotanap,
			loading: this._quotanapLoading,
			busy: this._busy || this._quotanapLoading,
			onAction: (e) => void this._loadQuotaNap(e)
		}) : this._tab === "accounts" ? Ft({
			instance: e,
			loaded: !!this._snap,
			filter: this._poolFilter,
			query: this._poolQuery,
			busy: this._busy,
			onFilterChange: (e) => this._poolFilter = e,
			onQueryChange: (e) => this._poolQuery = e,
			onRefresh: () => void this._refreshQuota(e?.entry_id)
		}) : this._tab === "scrum" ? k`<agy-scrum-tab .hass=${this.hass}></agy-scrum-tab>` : this._tab === "diagnostics" ? this._renderDiagnostics() : k`
                        <div class="ha-subtabs">
                          <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                            Integration Config
                          </button>
                          <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                            About & Credits
                          </button>
                        </div>
                        ${this._sysTab === "config" ? gt(Q.domain, this._cfg, (e, t) => this._cfg = {
			...this._cfg,
			values: {
				...this._cfg.values,
				[e]: t
			}
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e), this, {
			meta: Q,
			hass: this.hass,
			onToggleInfo: (e) => this._cfg = {
				...this._cfg,
				openInfoKeys: {
					...this._cfg.openInfoKeys,
					[e]: !this._cfg.openInfoKeys?.[e]
				}
			},
			onToggleSecret: (e) => this._cfg = {
				...this._cfg,
				revealedSecrets: {
					...this._cfg.revealedSecrets,
					[e]: !this._cfg.revealedSecrets?.[e]
				}
			},
			onSelectMenu: (e) => void this._saveConfig({ next_step_id: e }),
			onOpenReadme: (e) => {
				this._about = {
					...this._about,
					subTab: "readme",
					readmeSectionId: e
				}, this._openSystem("about");
			},
			onReloadEntry: (e) => void this._reloadEntry(e)
		}) : Ze(Q, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues())}
                      `}
      </div>
      ${Be(t, this._tab === "system" ? "overview" : this._tab, (e) => {
			this._tab = e, e === "quotanap" && this._loadQuotaNap("status");
		}, "Antigravity Headless sections", {
			active: this._tab === "system",
			label: "Config & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
      ${Ct(this._err || this._msg, this._err ? "err" : "ok", void 0, void 0, () => {
			this._err = "", this._msg = "";
		})}
    `;
	}
}, $ = (Rt.styles = [
	Pe,
	Fe,
	qe,
	yt,
	Ye,
	st,
	...it,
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
      .instance-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 10px;
        margin-bottom: 8px;
      }
    `
], Rt);
X([z({ attribute: !1 })], $.prototype, "hass", void 0), X([B()], $.prototype, "_tab", void 0), X([B()], $.prototype, "_sysTab", void 0), X([B()], $.prototype, "_selectedEntryId", void 0), X([B()], $.prototype, "_chatMode", void 0), X([B()], $.prototype, "_about", void 0), X([B()], $.prototype, "_cfg", void 0), X([B()], $.prototype, "_snap", void 0), X([B()], $.prototype, "_quotanap", void 0), X([B()], $.prototype, "_quotanapLoading", void 0), X([B()], $.prototype, "_chatDraft", void 0), X([B()], $.prototype, "_chatSending", void 0), X([B()], $.prototype, "_messages", void 0), X([B()], $.prototype, "_busy", void 0), X([B()], $.prototype, "_msg", void 0), X([B()], $.prototype, "_err", void 0), X([B()], $.prototype, "_poolFilter", void 0), X([B()], $.prototype, "_poolQuery", void 0), X([B()], $.prototype, "_preferredEntryId", void 0), $ = X([De("agy-headless-panel")], $);
export { $ as AgyHeadlessPanel };
