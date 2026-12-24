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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, _ = g ? g.emptyScript : "", ee = h.reactiveElementPolyfillSupport, v = (e, t) => e, y = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? _ : null;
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
}, b = (e, t) => !l(e, t), te = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	useDefault: !1,
	hasChanged: b
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var x = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = te) {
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
		return this.elementProperties.get(e) ?? te;
	}
	static _$Ei() {
		if (this.hasOwnProperty(v("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(v("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(v("properties"))) {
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
			let i = (n.converter?.toAttribute === void 0 ? y : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? y : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? b)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
x.elementStyles = [], x.shadowRootOptions = { mode: "open" }, x[v("elementProperties")] = /* @__PURE__ */ new Map(), x[v("finalized")] = /* @__PURE__ */ new Map(), ee?.({ ReactiveElement: x }), (h.reactiveElementVersions ??= []).push("2.1.2");
// ../../repo-template/frontend-template/node_modules/lit-html/lit-html.js
var S = globalThis, ne = (e) => e, re = S.trustedTypes, ie = re ? re.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ae = "$lit$", oe = `lit$${Math.random().toFixed(9).slice(2)}$`, C = "?" + oe, se = `<${C}>`, ce = document, le = () => ce.createComment(""), ue = (e) => e === null || typeof e != "object" && typeof e != "function", de = Array.isArray, fe = (e) => de(e) || typeof e?.[Symbol.iterator] == "function", pe = "[ 	\n\f\r]", me = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, he = /-->/g, ge = />/g, _e = RegExp(`>|${pe}(?:([^\\s"'>=/]+)(${pe}*=${pe}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`, "g"), et = /'/g, tt = /"/g, nt = /^(?:script|style|textarea|title)$/i, rt = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), w = rt(1), T = rt(2), it = Symbol.for("lit-noChange"), E = Symbol.for("lit-nothing"), at = /* @__PURE__ */ new WeakMap(), ot = ce.createTreeWalker(ce, 129);
function st(e, t) {
	if (!de(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ie === void 0 ? t : ie.createHTML(t);
}
var ct = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = me;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === me ? c[1] === "!--" ? o = he : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = _e) : (nt.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = _e) : o = ge : o === _e ? c[0] === ">" ? (o = i ?? me, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? _e : c[3] === "\"" ? tt : et) : o === tt || o === et ? o = _e : o === he || o === ge ? o = me : (o = _e, i = void 0);
		let d = o === _e && e[t + 1].startsWith("/>") ? " " : "";
		a += o === me ? n + se : l >= 0 ? (r.push(s), n.slice(0, l) + ae + n.slice(l) + oe + d) : n + oe + (l === -2 ? t : d);
	}
	return [st(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, lt = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ct(t, n);
		if (this.el = e.createElement(l, r), ot.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = ot.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ae)) {
					let t = u[o++], n = i.getAttribute(e).split(oe), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? O : r[1] === "?" ? pt : r[1] === "@" ? mt : ft
					}), i.removeAttribute(e);
				} else e.startsWith(oe) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (nt.test(i.tagName)) {
					let e = i.textContent.split(oe), t = e.length - 1;
					if (t > 0) {
						i.textContent = re ? re.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], le()), ot.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], le());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === C) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(oe, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += oe.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = ce.createElement("template");
		return n.innerHTML = e, n;
	}
};
function ut(e, t, n = e, r) {
	if (t === it) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = ue(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = ut(e, i._$AS(e, t.values), i, r)), t;
}
var dt = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? ce).importNode(t, !0);
		ot.currentNode = r;
		let i = ot.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new D(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new ht(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = ot.nextNode(), a++);
		}
		return ot.currentNode = ce, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, D = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = E, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = ut(this, e, t), ue(e) ? e === E || e == null || e === "" ? (this._$AH !== E && this._$AR(), this._$AH = E) : e !== this._$AH && e !== it && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? fe(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== E && ue(this._$AH) ? this._$AA.nextSibling.data = e : this.T(ce.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = lt.createElement(st(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new dt(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = at.get(e.strings);
		return t === void 0 && at.set(e.strings, t = new lt(e)), t;
	}
	k(t) {
		de(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(le()), this.O(le()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ne(e).nextSibling;
			ne(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, ft = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = E, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = E;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = ut(this, e, t, 0), (a = !ue(e) || e !== this._$AH && e !== it) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = ut(this, r[n + o], t, o)) === it && (s = this._$AH[o]), a ||= !ue(s) || s !== this._$AH[o], s === E ? e = E : e !== E && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === E ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, O = class extends ft {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === E ? void 0 : e;
	}
}, pt = class extends ft {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== E);
	}
}, mt = class extends ft {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = ut(this, e, t, 0) ?? E) === it) return;
		let n = this._$AH, r = e === E && n !== E || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== E && (n === E || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, ht = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		ut(this, e);
	}
};
(0, S.litHtmlPolyfillSupport)?.(lt, D), (S.litHtmlVersions ??= []).push("3.3.3");
var gt = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new D(t.insertBefore(le(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, _t = globalThis, k = class extends x {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = gt(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return it;
	}
};
k._$litElement$ = !0, k.finalized = !0, _t.litElementHydrateSupport?.({ LitElement: k }), (0, _t.litElementPolyfillSupport)?.({ LitElement: k }), (_t.litElementVersions ??= []).push("4.2.2");
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/custom-element.js
var en = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, tn = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	hasChanged: b
}, nn = (e = tn, t, n) => {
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
function A(e) {
	return (t, n) => typeof n == "object" ? nn(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/state.js
function j(e) {
	return A({
		...e,
		state: !0,
		attribute: !1
	});
}
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/base.js
var rn = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n), an = "faserf-theme", on = "faserf-oled", sn = "data-faserf-eco", cn = "data-faserf-brand", ln = "data-faserf-theme", un = "data-faserf-oled", dn = [
	"faserf_addon_theme",
	"faserf_theme",
	"faserf-theme-pref",
	"theme"
];
function fn(e) {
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
function pn(e) {
	try {
		return globalThis.localStorage?.getItem(e) ?? null;
	} catch {
		return null;
	}
}
function mn(e, t) {
	try {
		globalThis.localStorage?.setItem(e, t);
	} catch {}
}
function hn(e) {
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
function gn(e, t) {
	if (typeof e?.themes?.darkMode == "boolean") return e.themes.darkMode;
	let n = t ?? globalThis.document?.documentElement;
	if (n && typeof globalThis.getComputedStyle == "function") {
		let e = hn(globalThis.getComputedStyle(n).getPropertyValue("--primary-background-color"));
		if (e !== null) return e < .5;
	}
	return null;
}
function _n(e, t, n) {
	if (e === "light") return "light";
	if (e === "dark") return "dark";
	let r = gn(t, n);
	return r === null ? typeof globalThis.matchMedia == "function" && globalThis.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark" : r ? "dark" : "light";
}
function er(e = globalThis.document?.documentElement ?? null) {
	let t = pn(an), n = pn(on), r = fn(t);
	if (r) {
		let e = n === "1" || n !== "0" && !!r.oled;
		return t !== r.theme && mn(an, r.theme), n === null && r.oled !== void 0 && mn(on, e ? "1" : "0"), {
			theme: r.theme,
			oled: e
		};
	}
	for (let e of dn) {
		let t = fn(pn(e));
		if (t) {
			let e = !!t.oled;
			return mn(an, t.theme), mn(on, e ? "1" : "0"), {
				theme: t.theme,
				oled: e
			};
		}
	}
	let i = fn(e?.getAttribute("data-theme"));
	if (i) {
		let e = !!i.oled;
		return mn(an, i.theme), mn(on, e ? "1" : "0"), {
			theme: i.theme,
			oled: e
		};
	}
	return {
		theme: "auto",
		oled: n === "1"
	};
}
function tr(e, t, n) {
	let r = n?.root ?? globalThis.document?.documentElement ?? null, i = _n(e, n?.hass, r), a = i === "dark" && t;
	return n?.persist !== !1 && (mn(an, e), mn(on, t ? "1" : "0")), r && (r.setAttribute(ln, e), r.style.colorScheme = i, a ? r.setAttribute(un, "") : r.removeAttribute(un), n?.eco && r.setAttribute(sn, n.eco), n?.brand && r.setAttribute(cn, n.brand), r.dispatchEvent(new CustomEvent("faserf:theme-change", {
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
function nr(e, t) {
	if (typeof globalThis.matchMedia != "function") return () => void 0;
	let n = globalThis.matchMedia("(prefers-color-scheme: light)"), r = () => {
		let n = er(t?.root);
		n.theme === "auto" && e(tr("auto", n.oled, {
			root: t?.root,
			hass: t?.hass,
			persist: !1
		}));
	};
	return n.addEventListener?.("change", r), () => n.removeEventListener?.("change", r);
}
function rr(e) {
	if (e && typeof e == "string") try {
		return Intl.getCanonicalLocales(e.replace("_", "-"))[0];
	} catch {}
}
function ir(e) {
	if (typeof e == "string") return rr(e) ?? ir();
	let t = e ?? {}, n = t.hass ?? (t.locale && typeof t.locale == "object" ? t : void 0), r = [
		typeof t.locale == "string" ? t.locale : void 0,
		n?.locale && typeof n.locale == "object" ? n.locale.language : void 0,
		n?.language ?? (typeof t.language == "string" ? t.language : void 0),
		typeof document < "u" ? document.documentElement?.lang : void 0,
		typeof navigator < "u" ? navigator.language : void 0
	];
	for (let e of r) {
		let t = rr(e);
		if (t) return t;
	}
	return "en";
}
function ar(e) {
	return e == null ? !0 : typeof e == "string" ? e.trim() === "" : typeof e == "number" ? !Number.isFinite(e) : e instanceof Date && Number.isNaN(e.getTime());
}
function or(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "bigint") return Number(e);
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
function sr(e) {
	if (e == null || e === "") return null;
	let t = e instanceof Date ? e : new Date(e);
	return Number.isNaN(t.getTime()) ? null : t;
}
function cr(e) {
	let { locale: t, hass: n, fallback: r, ...i } = e ?? {};
	return {
		locale: ir({
			locale: t,
			hass: n
		}),
		fallback: r ?? "—",
		intl: i
	};
}
function lr(e, t) {
	let { locale: n, fallback: r, intl: i } = cr(t), a = or(e);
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
function ur(e, t) {
	let { locale: n, fallback: r, intl: i } = cr(t), a = sr(e);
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
function dr(e, t) {
	let n = t?.fallback ?? "—";
	if (ar(e)) return n;
	if (typeof e == "string") {
		let t = e.trim();
		return t === "undefined" || t === "null" || t === "NaN" || t === "Invalid Date" || t === "[object Object]" ? n : e;
	}
	if (typeof e == "number" || typeof e == "bigint") return lr(e, t);
	if (typeof e == "boolean") return e ? "✓" : "✗";
	if (e instanceof Date) return function(e, t) {
		return ur(e, {
			dateStyle: "medium",
			timeStyle: "short",
			...t
		});
	}(e, t);
	if (Array.isArray(e)) {
		let r = e.map((e) => dr(e, {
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
		]) if (e in r && !ar(r[e]) && typeof r[e] != "object") return dr(r[e], t);
		let i = e.toString;
		if (i && i !== Object.prototype.toString) {
			let t = String(e);
			return t && t !== "[object Object]" ? t : n;
		}
		return n;
	}
	return n;
}
function fr(e, t = "Unexpected error") {
	if (ar(e)) return t;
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
				let e = fr(n, "");
				if (e) return e;
			}
		}
		if (typeof t.status == "number") return `HTTP ${t.status}`;
	}
	return dr(e, { fallback: t });
}
// ../../repo-template/frontend-template/ui-core/dist/components/states.js
var pr, mr, hr, gr = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, _r = class extends k {
	constructor() {
		super(...arguments), this.heading = "No data available", this.description = "", this.actionLabel = "";
	}
	render() {
		return w`
      <div class="wrap" role="status" data-faserf-empty>
        <h3>${this.heading}</h3>
        ${this.description ? w`<p>${this.description}</p>` : null}
        <slot></slot>
        ${this.actionLabel ? w`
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
pr = _r, pr.styles = o`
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
  `, gr([A({ type: String })], _r.prototype, "heading", void 0), gr([A({ type: String })], _r.prototype, "description", void 0), gr([A({
	type: String,
	attribute: "action-label"
})], _r.prototype, "actionLabel", void 0);
var ei = class extends k {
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
		return w`
      <div class="wrap" role="alert" data-faserf-error>
        <h3>${this.heading}</h3>
        ${this.message ? w`<p>${this.message}</p>` : null}
        <slot></slot>
        ${this.hideRetry ? null : w`<button type="button" data-retry-btn @click=${this._onRetry}>${this.retryLabel}</button>`}
      </div>
    `;
	}
};
mr = ei, mr.styles = o`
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
  `, gr([A({ type: String })], ei.prototype, "heading", void 0), gr([A({ type: String })], ei.prototype, "message", void 0), gr([A({
	type: String,
	attribute: "retry-label"
})], ei.prototype, "retryLabel", void 0), gr([A({
	type: Boolean,
	attribute: "hide-retry"
})], ei.prototype, "hideRetry", void 0);
var ti = class extends k {
	constructor() {
		super(...arguments), this.count = 3, this.height = "1.25rem", this.label = "Loading…";
	}
	render() {
		let e = Array.from({ length: Math.max(1, this.count) });
		return w`
      <div class="stack" role="status" aria-busy="true" aria-label=${this.label} data-faserf-skeleton>
        ${e.map(() => w`<div class="bar" style=${`--skeleton-height:${this.height}`}></div>`)}
      </div>
    `;
	}
};
hr = ti, hr.styles = o`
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
  `, gr([A({ type: Number })], ti.prototype, "count", void 0), gr([A({ type: String })], ti.prototype, "height", void 0), gr([A({ type: String })], ti.prototype, "label", void 0), customElements.get("faserf-empty-state") || customElements.define("faserf-empty-state", _r), customElements.get("faserf-error-state") || customElements.define("faserf-error-state", ei), customElements.get("faserf-skeleton") || customElements.define("faserf-skeleton", ti);
// ../../repo-template/frontend-template/ui-core/dist/motion.js
function ni(e, t, n = 1) {
	return Number((2 * e * Math.sqrt(t * n)).toFixed(2));
}
ni(.78, 520), ni(.86, 320), ni(.58, 420);
// ../../repo-template/frontend-template/ui-core/dist/components/connector-badge.js
var ri, M = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ii = {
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
}, ai = class extends k {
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
		let e = ii[this.status] ?? ii.unconfigured, t = this.label || this.service || "Service", n = typeof this.latencyMs == "number" && Number.isFinite(this.latencyMs) && this.latencyMs >= 0, r = this.status === "auth_required" ? "Re-auth" : this.status === "unconfigured" ? "Connect" : this.href ? "Open" : "", i = this.actionLabel || r, a = this.status === "auth_required" ? "reauth" : "connect";
		return w`
      <span
        class=${`badge ${e.tone}`}
        role="status"
        data-faserf-connector=${this.service || t}
        data-status=${this.status}
      >
        <span class="dot" aria-hidden="true">${e.icon}</span>
        <span class="label">${t}</span>
        <span class="meta">${e.label}${n ? ` · ${Math.round(this.latencyMs)}ms` : ""}</span>
        ${i && this.href && this.status === "connected" ? w`<a class="link" href=${this.href}>${i}</a>` : i ? w`
                <button type="button" class="action" @click=${() => this._emit(a)}>
                  ${i}
                </button>
              ` : null}
      </span>
    `;
	}
};
ri = ai, ri.styles = o`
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
  `, M([A({ type: String })], ai.prototype, "service", void 0), M([A({ type: String })], ai.prototype, "label", void 0), M([A({ type: String })], ai.prototype, "status", void 0), M([A({
	type: Number,
	attribute: "latency-ms"
})], ai.prototype, "latencyMs", void 0), M([A({ type: String })], ai.prototype, "href", void 0), M([A({
	type: String,
	attribute: "action-label"
})], ai.prototype, "actionLabel", void 0), customElements.get("faserf-connector-badge") || customElements.define("faserf-connector-badge", ai);
// ../../repo-template/frontend-template/ui-core/dist/components/peer-onboarding.js
var oi, si = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ci = class extends k {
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
		return w`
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

        ${this.scanning && !this.peers.length ? w`<faserf-skeleton count="2" height="3.5rem" label="Scanning for peer services"></faserf-skeleton>` : this.peers.length ? w`
                <div class="peer-list">
                  ${this.peers.map((e) => w`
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
                          ${e.capabilities.length ? w`
                                <div class="chips">
                                  ${e.capabilities.map((e) => w`<span class="chip">${e.replace(/_/g, " ")}</span>`)}
                                </div>
                              ` : null}
                        </div>
                      </article>
                    `)}
                </div>
              ` : w`<div class="empty">No peers discovered yet. Start a peer service or add a URL manually below.</div>`}
        ${this.allowManual ? w`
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
                ${this._manualError ? w`<p class="err-msg" role="alert">${this._manualError}</p>` : null}
              </form>
            ` : null}
      </section>
    `;
	}
};
oi = ci, oi.styles = o`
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
  `, si([A({ type: Array })], ci.prototype, "peers", void 0), si([A({ type: Boolean })], ci.prototype, "scanning", void 0), si([A({ type: String })], ci.prototype, "heading", void 0), si([A({ type: String })], ci.prototype, "description", void 0), si([A({
	type: Boolean,
	attribute: "allow-manual"
})], ci.prototype, "allowManual", void 0), si([j()], ci.prototype, "_manualUrl", void 0), si([j()], ci.prototype, "_manualError", void 0), customElements.get("faserf-peer-onboarding") || customElements.define("faserf-peer-onboarding", ci);
// ../../repo-template/frontend-template/ui-core/dist/components/app-shell.js
var li, ui = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, di = class extends k {
	constructor() {
		super(...arguments), this.heading = "", this.subtitle = "", this.hasNav = !1, this.headingLevel = 1;
	}
	_renderHeading() {
		if (!this.heading) return null;
		switch (this.headingLevel) {
			case 2: return w`<h2 class="title">${this.heading}</h2>`;
			case 3: return w`<h3 class="title">${this.heading}</h3>`;
			case 4: return w`<h4 class="title">${this.heading}</h4>`;
			case 5: return w`<h5 class="title">${this.heading}</h5>`;
			case 6: return w`<h6 class="title">${this.heading}</h6>`;
			default: return w`<h1 class="title">${this.heading}</h1>`;
		}
	}
	render() {
		return w`
      <a class="skip-link" href="#main-content">Skip to content</a>
      <header>
        <div class="brand">
          <slot name="brand"></slot>
          ${this.heading || this.subtitle ? w`
                <div class="titles">
                  ${this._renderHeading()}
                  ${this.subtitle ? w`<p class="subtitle">${this.subtitle}</p>` : null}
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
li = di, li.styles = o`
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
  `, ui([A({ type: String })], di.prototype, "heading", void 0), ui([A({ type: String })], di.prototype, "subtitle", void 0), ui([A({
	type: Boolean,
	attribute: "has-nav"
})], di.prototype, "hasNav", void 0), ui([A({
	type: Number,
	attribute: "heading-level"
})], di.prototype, "headingLevel", void 0), customElements.get("faserf-app-shell") || customElements.define("faserf-app-shell", di);
// ../../repo-template/frontend-template/ui-core/dist/components/footer.js
var fi, pi = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, mi = "https://github.com/FaserF", hi = "https://github.com/FaserF/repo-template", gi = "AI Transparency: Artificial intelligence assists in developing, reviewing, and maintaining FaserF open-source repositories under human oversight.", N = class extends k {
	constructor() {
		super(...arguments), this.repoUrl = hi, this.profileUrl = mi, this.sponsorUrl = "", this.attributionUrl = hi, this.attributionLabel = "FaserF/repo-template", this.showAiNotice = !0, this.aiNotice = gi;
	}
	render() {
		return w`
      <footer data-faserf-footer>
        <div class="extra"><slot></slot></div>
        <div class="links">
          <a href=${this.repoUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-repo>
            GitHub Repository ↗
          </a>
          <a href=${this.profileUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-profile>
            @FaserF ↗
          </a>
          ${this.sponsorUrl ? w`<a href=${this.sponsorUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-sponsor class="sponsor">♥ Support / Donate</a>` : null}
          <a href=${this.attributionUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-attribution>
            ${this.attributionLabel}
          </a>
        </div>
        ${this.showAiNotice ? w`<p class="ai" data-faserf-ai-notice>${this.aiNotice}</p>` : null}
      </footer>
    `;
	}
};
fi = N, fi.styles = o`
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
  `, pi([A({
	type: String,
	attribute: "repo-url"
})], N.prototype, "repoUrl", void 0), pi([A({
	type: String,
	attribute: "profile-url"
})], N.prototype, "profileUrl", void 0), pi([A({
	type: String,
	attribute: "sponsor-url"
})], N.prototype, "sponsorUrl", void 0), pi([A({
	type: String,
	attribute: "attribution-url"
})], N.prototype, "attributionUrl", void 0), pi([A({
	type: String,
	attribute: "attribution-label"
})], N.prototype, "attributionLabel", void 0), pi([A({
	type: Boolean,
	attribute: "show-ai-notice"
})], N.prototype, "showAiNotice", void 0), pi([A({
	type: String,
	attribute: "ai-notice"
})], N.prototype, "aiNotice", void 0), customElements.get("faserf-footer") || customElements.define("faserf-footer", N);
// ../../repo-template/frontend-template/ui-core/dist/components/theme-switch.js
var _i, P = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ea = class extends k {
	constructor() {
		super(...arguments), this.theme = "auto", this.oled = !1, this.hideOled = !1, this._onExternalChange = (e) => {
			let t = e.detail;
			t && (this.theme = t.theme, this.oled = t.oled);
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = er();
		this.theme = e.theme, this.oled = e.oled, tr(this.theme, this.oled, { persist: !1 }), this._unwatch = nr((e) => {
			this.theme = e.theme, this.oled = e.oled;
		}), globalThis.document?.documentElement?.addEventListener("faserf:theme-change", this._onExternalChange);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._unwatch?.(), globalThis.document?.documentElement?.removeEventListener("faserf:theme-change", this._onExternalChange);
	}
	_selectTheme(e) {
		this.theme = e;
		let t = tr(e, this.oled, { persist: !0 });
		this.dispatchEvent(new CustomEvent("change", {
			bubbles: !0,
			composed: !0,
			detail: t
		}));
	}
	_toggleOled() {
		this.oled = !this.oled;
		let e = tr(this.theme, this.oled, { persist: !0 });
		this.dispatchEvent(new CustomEvent("change", {
			bubbles: !0,
			composed: !0,
			detail: e
		}));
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
		return w`
      <div class="group" role="radiogroup" aria-label="Color theme">
        ${e.map((e, t) => w`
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
      ${this.hideOled ? null : w`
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
_i = ea, _i.styles = o`
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--faserf-space-xs, 0.5rem);
      flex-wrap: wrap;
    }
    .group {
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border-radius: var(--faserf-radius-full, 999px);
      border: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.25));
      background: var(--faserf-surface-2, rgba(127, 127, 127, 0.1));
      gap: 2px;
    }
    button {
      appearance: none;
      border: 1px solid transparent;
      background: transparent;
      color: var(--faserf-text-muted, #94a3b8);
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
        background-color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease),
        border-color var(--faserf-duration-fast, 140ms) var(--faserf-ease-standard, ease);
    }
    button:hover:not(:disabled) {
      color: var(--faserf-text, #f3f6fb);
    }
    button[aria-pressed="true"],
    button[aria-checked="true"] {
      background: var(--faserf-accent, oklch(0.58 0.17 265));
      color: var(--faserf-on-accent, #ffffff);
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
      button {
        transition: none;
      }
    }
  `, P([A({ type: String })], ea.prototype, "theme", void 0), P([A({ type: Boolean })], ea.prototype, "oled", void 0), P([A({
	type: Boolean,
	attribute: "hide-oled"
})], ea.prototype, "hideOled", void 0), customElements.get("faserf-theme-switch") || customElements.define("faserf-theme-switch", ea);
// ../../repo-template/frontend-template/ui-core/dist/components/about-sheet.js
var ta, na = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ra = class extends k {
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
		return w`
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
              ${e ? w`<a class="action" href=${e} target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>` : null}
              ${t ? w`<a class="action primary" href=${t} target="_blank" rel="noopener noreferrer">Report Issue ↗</a>` : null}
            </div>
            ${this.credits.length > 0 ? w`
                  <div class="credits">
                    ${this.credits.map((e) => w`<span class="chip">${e}</span>`)}
                  </div>
                ` : null}
            <slot></slot>
          </div>
        </div>
      </dialog>
    `;
	}
};
ta = ra, ta.styles = o`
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
  `, na([A({
	type: Boolean,
	reflect: !0
})], ra.prototype, "open", void 0), na([A({ type: String })], ra.prototype, "heading", void 0), na([A({ type: String })], ra.prototype, "version", void 0), na([A({ type: String })], ra.prototype, "license", void 0), na([A({
	type: String,
	attribute: "github-repo"
})], ra.prototype, "githubRepo", void 0), na([A({ type: Array })], ra.prototype, "credits", void 0), na([function(e, t) {
	return (t, n, r) => {
		let i = (t) => t.renderRoot?.querySelector(e) ?? null;
		return rn(t, n, { get() {
			return i(this);
		} });
	};
}("dialog")], ra.prototype, "_dialog", void 0), customElements.get("faserf-about-sheet") || customElements.define("faserf-about-sheet", ra);
// ../../repo-template/frontend-template/ui-core/dist/components/status-banner.js
var ia, aa = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, oa = class extends k {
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
		return w`
      <div class=${`banner ${e}`} role="status" aria-live="polite" data-faserf-status-banner=${this.mode}>
        <span>${t}</span>
        <div class="actions">
          ${this.mode === "update" ? w`<button type="button" class="primary" @click=${this._onReload}>Reload</button>` : null}
          <button type="button" aria-label="Dismiss status message" @click=${this._onDismiss}>Dismiss</button>
        </div>
      </div>
    `;
	}
};
ia = oa, ia.styles = o`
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
  `, aa([A({ type: String })], oa.prototype, "mode", void 0), aa([A({ type: String })], oa.prototype, "message", void 0), aa([A({
	type: Boolean,
	attribute: "auto-listen"
})], oa.prototype, "autoListen", void 0), aa([j()], oa.prototype, "_updateCallback", void 0), customElements.get("faserf-status-banner") || customElements.define("faserf-status-banner", oa);
// ../../repo-template/frontend-template/ui-core/dist/components/toast.js
var sa, ca = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, la = class extends k {
	constructor() {
		super(...arguments), this.open = !1, this.message = "", this.tone = "info", this.actionLabel = "";
	}
	render() {
		return !this.open || !this.message ? null : w`
      <div class=${`toast ${this.tone}`} role="status" aria-live="polite" data-faserf-toast>
        <span>${this.message}</span>
        <div class="actions">
          ${this.actionLabel ? w`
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
sa = la, sa.styles = o`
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
  `, ca([A({
	type: Boolean,
	reflect: !0
})], la.prototype, "open", void 0), ca([A({ type: String })], la.prototype, "message", void 0), ca([A({ type: String })], la.prototype, "tone", void 0), ca([A({
	type: String,
	attribute: "action-label"
})], la.prototype, "actionLabel", void 0), customElements.get("faserf-toast") || customElements.define("faserf-toast", la);
// ../../repo-template/frontend-template/ui-core/dist/components/card.js
var ua, da = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, fa = class extends k {
	constructor() {
		super(...arguments), this.heading = "", this.subtitle = "", this.interactive = !1;
	}
	render() {
		return w`
      <article data-faserf-card>
        ${this.heading || this.subtitle ? w`
              <header>
                <div>
                  ${this.heading ? w`<h3>${this.heading}</h3>` : null}
                  ${this.subtitle ? w`<p class="sub">${this.subtitle}</p>` : null}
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
ua = fa, ua.styles = o`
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
  `, da([A({ type: String })], fa.prototype, "heading", void 0), da([A({ type: String })], fa.prototype, "subtitle", void 0), da([A({
	type: Boolean,
	reflect: !0
})], fa.prototype, "interactive", void 0), customElements.get("faserf-card") || customElements.define("faserf-card", fa);
// ../../repo-template/frontend-template/ui-core/dist/components/stat.js
var pa, F = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, ma = class extends k {
	constructor() {
		super(...arguments), this.label = "", this.value = "", this.delta = "", this.trend = "neutral", this.subtitle = "";
	}
	render() {
		return w`
      <div class="stat" data-faserf-stat>
        <div class="label">${this.label}</div>
        <div class="value">${dr(this.value)}</div>
        ${this.delta || this.subtitle ? w`
              <div class="meta">
                ${this.delta ? w`<span class=${`delta ${this.trend}`}>${this.delta}</span>` : null}
                ${this.subtitle ? w`<span>${this.subtitle}</span>` : null}
              </div>
            ` : null}
      </div>
    `;
	}
};
pa = ma, pa.styles = o`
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
  `, F([A({ type: String })], ma.prototype, "label", void 0), F([A({ type: String })], ma.prototype, "value", void 0), F([A({ type: String })], ma.prototype, "delta", void 0), F([A({ type: String })], ma.prototype, "trend", void 0), F([A({ type: String })], ma.prototype, "subtitle", void 0), customElements.get("faserf-stat") || customElements.define("faserf-stat", ma);
// ../../repo-template/frontend-template/ui-core/dist/components/data-table.js
var ha, ga = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, _a = class extends k {
	constructor() {
		super(...arguments), this.columns = [], this.rows = [], this.loading = !1, this.error = "", this.emptyTitle = "No records found", this.emptyDescription = "", this.caption = "";
	}
	render() {
		return this.loading ? w`<faserf-skeleton count="4" height="2.25rem"></faserf-skeleton>` : this.error ? w`
        <faserf-error-state
          heading="Failed to load data"
          .message=${fr(this.error)}
          @retry=${(e) => {
			e.stopPropagation(), this.dispatchEvent(new CustomEvent("retry", {
				bubbles: !0,
				composed: !0
			}));
		}}
        ></faserf-error-state>
      ` : this.rows.length ? w`
      <div class="table-wrap" data-faserf-data-table>
        <table role="table">
          ${this.caption ? w`<caption>${this.caption}</caption>` : null}
          <thead role="rowgroup">
            <tr role="row">
              ${this.columns.map((e) => w`<th scope="col" role="columnheader" class=${`align-${e.align ?? "left"}`}>${e.label}</th>`)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${this.rows.map((e) => w`
                <tr role="row">
                  ${this.columns.map((t) => w`
                      <td role="cell" data-label=${t.label} class=${`align-${t.align ?? "left"}`}>
                        ${dr(e[t.key])}
                      </td>
                    `)}
                </tr>
              `)}
          </tbody>
        </table>
      </div>
    ` : w`
        <faserf-empty-state
          .heading=${this.emptyTitle}
          .description=${this.emptyDescription}
        ></faserf-empty-state>
      `;
	}
};
ha = _a, ha.styles = o`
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
  `, ga([A({ type: Array })], _a.prototype, "columns", void 0), ga([A({ type: Array })], _a.prototype, "rows", void 0), ga([A({ type: Boolean })], _a.prototype, "loading", void 0), ga([A({ type: String })], _a.prototype, "error", void 0), ga([A({
	type: String,
	attribute: "empty-title"
})], _a.prototype, "emptyTitle", void 0), ga([A({
	type: String,
	attribute: "empty-description"
})], _a.prototype, "emptyDescription", void 0), ga([A({ type: String })], _a.prototype, "caption", void 0), customElements.get("faserf-data-table") || customElements.define("faserf-data-table", _a);
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-shell/styles.js
var eo = o`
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
    max-width: 480px;
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    gap: 4px;
    padding: 5px;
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
function to(e, t = !1) {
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
function no() {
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
function ro(e, t) {
	let n = er(e), r = typeof t == "boolean" ? t : e.hass?.themes?.darkMode, i = n.theme === "auto" && typeof r == "boolean" ? r ? "dark" : "light" : n.theme;
	return tr(i, i === "dark" && n.oled, {
		root: e,
		persist: !1
	}), i;
}
function io(e) {
	e.host.hasAttribute("data-faserf-theme") || ro(e.host);
	let t = e.standalone ? !1 : e.showSidebarToggle ?? !0, n = e.standalone ? !1 : e.showBack ?? !0;
	return w`
    <header class="ha-topbar">
      <div class="ha-topbar-left">
        ${t ? w`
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
            ` : E}
        ${n ? w`
              <button
                class="ha-icon-btn"
                title="Back to Home Assistant"
                aria-label="Back to Home Assistant"
                @click=${() => e.onBack ? e.onBack() : no()}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </button>
            ` : E}
        <div class="ha-topbar-title-wrap">
          <div class="ha-topbar-icon" aria-hidden="true">${e.icon}</div>
          <h1 class="ha-topbar-title">${e.title}</h1>
        </div>
      </div>
      <div class="ha-topbar-right">${e.actions ?? E}</div>
    </header>
  `;
}
function ao(e, t, n, r = "Panel sections", i) {
	let a = w`
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  `;
	return w`
    <div class="ha-dock">
      <nav class="ha-nav-strip" aria-label=${r}>
        ${e.map((e) => w`
            <button
              class=${t === e.id ? "active" : ""}
              aria-current=${t === e.id ? "page" : "false"}
              @click=${() => n(e.id)}
            >
              ${e.icon ?? E}
              <span class="ha-nav-label">${e.shortLabel ?? e.label}</span>
              ${e.badge === void 0 ? E : w`<span class="ha-nav-badge">${e.badge}</span>`}
            </button>
          `)}
      </nav>
      ${i ? w`
            <button
              class="ha-dock-action ${i.active ? "active" : ""}"
              title=${i.label ?? "Settings & About"}
              aria-label=${i.label ?? "Settings & About"}
              @click=${i.onClick}
            >
              ${i.icon ?? a}
              <span class="ha-dock-action-label">${i.label ?? "System"}</span>
            </button>
          ` : E}
    </div>
  `;
}
function oo(e, t = typeof window < "u" ? window.location.search : "", n = typeof window < "u" ? window.location.pathname : "", r = typeof window < "u" ? window.location.hash : "") {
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
function so(e, t) {
	let n = `/config/integrations/integration/${encodeURIComponent(e)}`;
	return t ? `${n}#config_entry=${encodeURIComponent(t)}` : n;
}
function co(e) {
	if (typeof window < "u" && window.history?.replaceState) try {
		let t = new URL(window.location.href), n = t.searchParams;
		n.delete("config_entry"), n.delete("step"), n.delete("sub"), n.delete("section"), e.tab === "system" ? e.sysTab === "about" ? (n.set("tab", "about"), e.aboutSubTab && e.aboutSubTab !== "overview" && (n.set("sub", e.aboutSubTab), e.aboutSubTab === "readme" && e.readmeSectionId && n.set("section", e.readmeSectionId))) : (n.set("tab", "settings"), e.entryId && n.set("config_entry", e.entryId), e.stepId && n.set("step", e.stepId)) : e.tab && e.tab !== "overview" ? n.set("tab", e.tab) : n.delete("tab");
		let r = n.toString(), i = `${t.pathname}${r ? `?${r}` : ""}${t.hash}`;
		i !== `${window.location.pathname}${window.location.search}${window.location.hash}` && window.history.replaceState(window.history.state, "", i);
	} catch {}
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-shell/scroll-chrome.js
var lo = class {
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
var uo = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, fo = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), po = class {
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
}, mo = class extends po {
	constructor(e) {
		if (super(e), this.it = E, e.type !== uo.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === E || e == null) return this._t = void 0, this.it = e;
		if (e === it) return e;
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
mo.directiveName = "unsafeHTML", mo.resultType = 1;
var ho = fo(mo), go = o`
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
`, _o = o`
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
`;
function I(e, t = "neutral") {
	return w`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function es(e) {
	return w`
    <section class="ha-hero-card gpu-layer">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div>
          <div class="ha-hero-eyebrow">${e.eyebrow}</div>
          <div class="ha-hero-value">${e.value}</div>
          ${e.subtitle ? w`<div class="ha-hero-sub">${e.subtitle}</div>` : E}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${e.badge ?? E}
          ${e.actions ?? E}
        </div>
      </div>
    </section>
  `;
}
function ts(e = 4, t = 88) {
	return w`
    <div class="ha-kpi-grid" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: e }).map(() => w`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function ns(e = 4, t = 44) {
	return w`
    <div style="display:flex;flex-direction:column;gap:8px" aria-busy="true">
      ${Array.from({ length: e }).map(() => w`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function L(e) {
	return w`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? w`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : E}
      ${e.actionLabel && e.onAction ? w`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : E}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/about-view.js
var rs = 3e5, is = /* @__PURE__ */ new Map();
async function as(e, t = !1, n) {
	if (!e) return [];
	let r = is.get(e);
	if (!t && r && Date.now() - r.at < rs) return r.items;
	let i = `/repos/${e}/issues?state=open&per_page=8`;
	if (n && typeof n.callWS == "function") try {
		let t = await n.callWS({
			type: "ha_sentinel/github_proxy",
			path: i
		});
		if (t?.status === 200 && Array.isArray(t.data)) {
			let n = t.data.filter((e) => !e.pull_request);
			return is.set(e, {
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
		return is.set(e, {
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
function os(e, t, n, r, i) {
	let a = i?.locale === "de", o = e.issueTracker ? `${e.issueTracker.replace(/\/$/, "")}/new/choose` : "", s = e.githubRepo ? `https://github.com/${e.githubRepo}/releases` : "", c = so(e.domain), l = (e) => {
		i?.onNavigateHa ? i.onNavigateHa(e) : to(e);
	}, u = `${e.domain} v${e.version}`;
	return w`
    <div class="ha-tab-enter">
      ${es({
		eyebrow: e.domain,
		value: e.name,
		subtitle: `${a ? "Lizenz" : "License"}: ${e.license}${e.codeowners.length ? ` • ${a ? "Betreuer" : "Maintainers"}: ${e.codeowners.join(", ")}` : ""}`,
		badge: I(`v${e.version}`, "accent"),
		actions: w`
          ${i?.onOpenSettings ? w`
                <button type="button" class="ha-ui-btn" @click=${i.onOpenSettings}>
                  ${a ? "Einstellungen" : "Settings"}
                </button>
              ` : E}
          ${o ? w`
                <a class="ha-ui-btn primary" href=${o} target="_blank" rel="noopener noreferrer">
                  ${a ? "Problem melden" : "Report Issue"}
                </a>
              ` : E}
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

      ${t.subTab === "overview" ? w`
            <div class="ha-link-grid">
              ${e.documentation ? w`
                    <a class="ha-link-tile" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Repository</span>
                      <strong>GitHub &amp; Docs ↗</strong>
                      <span class="ha-link-tile-sub">${e.githubRepo || (a ? "Dokumentation öffnen" : "Open documentation")}</span>
                    </a>
                  ` : E}
              ${s ? w`
                    <a class="ha-link-tile" href=${s} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">${a ? "Änderungen" : "Changelog"}</span>
                      <strong>${a ? "Releases & Hinweise ↗" : "Releases & Notes ↗"}</strong>
                      <span class="ha-link-tile-sub">v${e.version}</span>
                    </a>
                  ` : E}
              ${e.issueTracker ? w`
                    <a class="ha-link-tile" href=${e.issueTracker} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Support</span>
                      <strong>Issue Tracker ↗</strong>
                      <span class="ha-link-tile-sub">${a ? "Bugs & Ideen melden" : "Report bugs & features"}</span>
                    </a>
                  ` : E}
              ${i?.standalone ? E : w`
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
              ${i?.onCopyText ? w`
                    <button
                      type="button"
                      class="ha-link-tile"
                      @click=${() => i.onCopyText?.(u)}
                    >
                      <span class="ha-hero-eyebrow">${a ? "Diagnose-Info" : "Diagnostic Info"}</span>
                      <strong>${u}</strong>
                      <span class="ha-link-tile-sub">${a ? "Zum Kopieren tippen" : "Tap to copy for bug reports"}</span>
                    </button>
                  ` : w`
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
                <a href="https://github.com/FaserF" target="_blank" rel="noopener noreferrer" class="ha-about-owner">@FaserF</a>${e.codeowners.length ? w` (${function(e) {
		return w`${e.map((e, t) => {
			let n = e.replace(/^@/, "").trim();
			return w`${t > 0 ? ", " : ""}<a class="ha-about-owner" href=${`https://github.com/${encodeURIComponent(n)}`} target="_blank" rel="noopener noreferrer">@${n}</a>`;
		})}`;
	}(e.codeowners)})` : ""}.
              </p>
              ${e.credits.length ? w`
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
                      ${e.credits.map((e) => I(e, "neutral"))}
                    </div>
                  ` : E}
            </div>
          ` : t.subTab === "readme" ? ss(e, t, n, a) : cs(e, t, o, a, r)}

      ${function(e, t) {
		return w`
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
function ss(e, t, n, r) {
	if (!e.readmeSections.length) return L({
		title: r ? "Keine README gefunden" : "No README found",
		subtitle: r ? "Lege eine README.md im Repository-Root an." : "Add a README.md to the repository root."
	});
	let i = e.readmeSections.find((e) => e.id === t.readmeSectionId) ?? e.readmeSections[0];
	return w`
    <div class="ha-subtabs" role="tablist" aria-label=${r ? "README-Kapitel" : "README chapters"}>
      ${e.readmeSections.map((e) => w`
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
        ${e.documentation ? w`
              <a class="ha-ui-btn" style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            ` : E}
      </div>
      ${ho(i.html)}
    </div>
  `;
}
function cs(e, t, n, r, i) {
	if (t.issuesLoading) return ns(4, 52);
	if (t.issuesError) return L({
		title: r ? "GitHub-Issues konnten nicht geladen werden" : "Could not load GitHub issues",
		subtitle: t.issuesError,
		actionLabel: i ? r ? "Erneut versuchen" : "Retry" : void 0,
		onAction: i
	});
	let a = t.issues ?? [];
	return a.length ? w`
    <div class="ha-glass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap">
        <span class="ha-hero-eyebrow">${r ? "Offene GitHub-Issues" : "Open GitHub Issues"} (${e.githubRepo})</span>
        ${i ? w`<button type="button" class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem;min-height:var(--faserf-tap-min,44px)" @click=${i}>${r ? "Aktualisieren" : "Refresh"}</button>` : E}
      </div>
      ${a.map((e) => w`
          <a class="ha-issue-row" href=${e.html_url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>#${e.number} ${e.title}</strong>
              <div style="font-size:0.76rem;color:var(--muted);margin-top:3px">
                ${r ? "Erstellt am" : "Opened"} ${e.created_at.slice(0, 10)}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${(e.labels ?? []).slice(0, 2).map((e) => I(e.name, "accent"))}
            </div>
          </a>
        `)}
    </div>
  ` : L({
		title: r ? "Keine offenen Issues" : "No Open Issues",
		subtitle: e.githubRepo ? r ? `Alles sieht sauber aus in ${e.githubRepo}.` : `Everything looks clean in ${e.githubRepo}.` : r ? "Kein GitHub-Repository verknüpft." : "No GitHub repository linked.",
		actionLabel: n ? r ? "Neues Issue öffnen" : "Open New Issue" : void 0,
		onAction: n ? () => window.open(n, "_blank", "noopener,noreferrer") : void 0
	});
}
// ../../repo-template/frontend-template/node_modules/dompurify/dist/purify.es.mjs
function ls(e, t) {
	this.v = e, this.k = t;
}
function us(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function ds(e, t) {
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
function fs(e, t) {
	return ds(e, t) || ps(e, t) || function() {
		throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}();
}
function ps(e, t) {
	if (e) {
		if (typeof e == "string") return us(e, t);
		var n = {}.toString.call(e).slice(8, -1);
		return n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set" ? Array.from(e) : n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? us(e, t) : void 0;
	}
}
function ms(e) {
	var t, n;
	function r(t, n) {
		try {
			var a = e[t](n), o = a.value, s = o instanceof ls;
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
ms.prototype[typeof Symbol == "function" && Symbol.asyncIterator || "@@asyncIterator"] = function() {
	return this;
}, ms.prototype.next = function(e) {
	return this._invoke("next", e);
}, ms.prototype.throw = function(e) {
	return this._invoke("throw", e);
}, ms.prototype.return = function(e) {
	return this._invoke("return", e);
};
var hs = Object.entries, gs = Object.keys, _s = Object.setPrototypeOf, ec = Object.getPrototypeOf, tc = Object.getOwnPropertyDescriptor, R = Object.freeze, z = Object.seal, nc = Object.create, rc = Reflect.apply, ic = Reflect.construct, B = {
	element: 1,
	text: 3,
	processingInstruction: 7,
	comment: 8,
	document: 9,
	documentFragment: 11
}, V = G(Array.prototype.forEach), ac = G(Array.prototype.lastIndexOf), oc = G(Array.prototype.pop), sc = G(Array.prototype.push), cc = G(Array.prototype.slice), lc = G(Array.prototype.splice), uc = Array.isArray, dc = fl(Set), fc = G(Set.prototype.add), pc = G(Set.prototype.has), mc = G(Set.prototype.delete), hc = fl(Map), gc = G(Map.prototype.get), _c = G(Map.prototype.set), el = G(String.prototype.toLowerCase), tl = G(String.prototype.toString), nl = G(String.prototype.match), rl = G(String.prototype.replace), H = G(String.prototype.indexOf), il = G(String.prototype.trim), al = G(Number.prototype.toString), ol = G(Boolean.prototype.toString), sl = typeof BigInt > "u" ? null : G(BigInt.prototype.toString), cl = typeof Symbol > "u" ? null : G(Symbol.prototype.toString), U = G(Object.prototype.hasOwnProperty), ll = G(Object.prototype.toString), ul = RegExp.prototype.test, W = function(e, t) {
	return e instanceof RegExp && (e.lastIndex = 0), rc(ul, e, [t]);
}, dl = fl(TypeError);
function G(e) {
	return function(t) {
		return rc(e, t, [...arguments].slice(1));
	};
}
function fl(e) {
	return function() {
		return ic(e, [...arguments]);
	};
}
function K(e, t) {
	let n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : el;
	if (_s(e, null), !uc(t)) return e;
	let r = t.length;
	for (; r--;) {
		let i = t[r];
		e[typeof i == "string" ? n(i) : i] = !0;
	}
	return e;
}
function pl(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) t[n] = U(e, n) ? e[n] : null;
	return t;
}
function ml(e) {
	let t = nc(null);
	for (let r of hs(e)) {
		var n = fs(r, 2);
		let e = n[0], i = n[1];
		t[e] = uc(i) ? pl(i) : i && typeof i == "object" && i.constructor === Object ? ml(i) : i;
	}
	return t;
}
function hl(e) {
	let t = nc(null), n = gs(e), r = n.length;
	for (; r--;) t[n[r]] = e[n[r]];
	return t;
}
function gl(e) {
	switch (typeof e) {
		case "string": return e;
		case "number": return al(e);
		case "boolean": return ol(e);
		case "bigint": return sl ? sl(e) : "0";
		case "symbol": return cl ? cl(e) : "Symbol()";
		case "undefined": return ll(e);
		case "function":
		case "object": {
			if (e === null) return ll(e);
			let t = e, n = _l(t, "toString");
			if (typeof n == "function") {
				let e = n(t);
				return typeof e == "string" ? e : ll(e);
			}
			return ll(e);
		}
		default: return ll(e);
	}
}
function _l(e, t) {
	for (; e !== null;) {
		let n = tc(e, t);
		if (n) {
			if (n.get) return G(n.get);
			if (typeof n.value == "function") return G(n.value);
		}
		e = ec(e);
	}
	return function() {
		return null;
	};
}
function eu(e, t) {
	for (; e !== null;) {
		let n = tc(e, t);
		if (n) return n.get ? G(n.get) : null;
		e = ec(e);
	}
	return null;
}
function tu(e) {
	if (!e) return !1;
	try {
		return W(e, ""), !0;
	} catch {
		return !1;
	}
}
var nu = R(/* @__PURE__ */ "a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr".split(".")), ru = R(/* @__PURE__ */ "svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.filter.font.g.glyph.glyphref.hkern.image.line.lineargradient.marker.mask.metadata.mpath.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern".split(".")), iu = R([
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
]), au = R([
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
]), ou = R(/* @__PURE__ */ "math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts".split(".")), su = R([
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
]), cu = R(["#text"]), lu = R(/* @__PURE__ */ "accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns".split(".")), uu = R(/* @__PURE__ */ "accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan".split(".")), du = R(/* @__PURE__ */ "accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns".split(".")), fu = R([
	"xlink:href",
	"xml:id",
	"xlink:title",
	"xml:space",
	"xmlns:xlink"
]), pu = z(/{{[\w\W]*|^[\w\W]*}}/g), mu = z(/<%[\w\W]*|^[\w\W]*%>/g), hu = z(/\${[\w\W]*/g), gu = z(/{{|}}|\${|<%|%>/), _u = z(/[{}%$<]+$/g), ed = z(/[^\t\n\f\r ]/), td = z(/\u0000/g), nd = z(/^data-[\-\w.\u00B7-\uFFFF]+$/), rd = z(/^aria-[\-\w]+$/), id = z(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i), ad = z(/^(?:\w+script|data):/i), od = z(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g), sd = z(/^html$/i), cd = z(/^[a-z][.\w]*(-[.\w]+)+$/i), ld = z(/<[/\w!]/g), ud = z(/<[/\w]/g), dd = z(/<[/\w]|^-?>|--!?>|<!-$/g), fd = z(/<\/no(script|embed|frames)/i), pd = z(/\/>/i), md = z(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i), hd = z(/^[\r\n\t ]+/);
function gd(e) {
	let t = e.getAttributes, n = e.getChildNodes, r = e.getParentNode, i = e.getShadowRoot, a = e.removeChild, o = e.MutationObserver, s = e.readNodeType, c = e.readNodeName, l = e.isDocumentFragment, u = e.stripAttributeNode, d = e.isPatchLinkageAttribute, f = e.transformCase, p = e.isAllowedAttribute, m = e.isSafeForXml, h = e.getRemoved, g = e.createNodeIterator, _ = e.sanitizeNode, ee = e.runShadowNodeHooks, v = null, y = null, b = function() {
		return {
			visitedNodes: v,
			returnCounts: y
		};
	}, te = function() {
		v = dc(), y = hc();
	}, x = function(e) {
		v = e.visitedNodes, y = e.returnCounts;
	}, S = function(e, t) {
		let r = arguments.length > 2 && arguments[2] !== void 0 && arguments[2], a = [e];
		for (; a.length > 0;) {
			let e = a.pop();
			if (t(e) === !1) continue;
			if (r && s(e) === B.element) {
				let t = i(e);
				l(t) && a.push(t);
			}
			let o = n(e);
			if (o) for (let e = o.length - 1; e >= 0; --e) a.push(o[e]);
		}
	}, ne = function(e, n) {
		let r = t(e);
		if (r) for (let t = r.length - 1; t >= 0; --t) {
			let i = r[t], a = i && i.name;
			typeof a == "string" && !(n && p(a)) && u(e, i, a);
		}
	}, re = function(e) {
		S(e, (e) => {
			s(e) === B.element && ne(e, !0);
		});
	}, ie = function(e) {
		re(e);
		let t = n(e);
		t && V(cc(t), (t) => {
			try {
				a(e, t);
			} catch {}
		}), s(e) === B.element && ne(e, !1);
	}, ae = function(e) {
		let t = [];
		return S(e, (e) => {
			t.push(e);
		}, !0), t;
	}, oe = function(e) {
		let t = null;
		return o && V(e, (e) => {
			s(e) === B.element && f(c(e)) === "selectedcontent" && (t ||= new o(() => void 0)).observe(e, { childList: !0 });
		}), t;
	}, C = function(e) {
		V(e.takeRecords(), (e) => {
			V(e.addedNodes, re), V(e.removedNodes, re);
		}), e.disconnect();
	}, se = function(e, t) {
		let n = dc();
		V(ae(e), (e) => {
			s(e) === B.element && fc(n, e);
		}), V(t, (e) => {
			s(e) === B.element && !pc(n, e) && ne(e, !0);
		});
	}, ce = function(e, t) {
		let n = !1;
		return V(h(), (t) => {
			t.element && (n ||= t.element === e, re(t.element));
		}), se(e, t), n;
	}, le = function(e, t) {
		ie(e), ce(e, t);
	}, ue = "the tree kept changing during in-place sanitization; refusing to return it", de = function(e) {
		if (!v) return;
		fc(v, e);
		let t = gc(y, e);
		if (t !== void 0) {
			if (t >= 8) throw dl(ue);
			_c(y, e, t + 1);
		}
	}, fe = function(e) {
		v && (mc(v, e), gc(y, e) === void 0 && _c(y, e, 0));
	}, pe = function(e, t, n, r) {
		let i = g(e), a;
		for (; a = i.nextNode();) pc(r, a) && !pc(v, a) && (t && ee(a), _(a, n));
	};
	return {
		saveTracking: b,
		startTracking: te,
		restoreTracking: x,
		markVisited: de,
		unmarkVisited: fe,
		neutralizeSubtree: re,
		neutralizePatchLinkage: function(e) {
			m() && S(e, (t) => {
				let n = s(t);
				if (n === B.processingInstruction || n === B.comment && W(ud, t.data)) {
					let n = t === e ? null : r(t);
					return n && (sc(h(), { element: t }), a(n, t)), !1;
				}
				if (n === B.element) {
					let e = t, n = f(c(t));
					try {
						e.hasAttribute && e.hasAttribute("patchsrc") && e.removeAttribute("patchsrc"), e.hasAttribute && e.hasAttribute("for") && d("for", n) && e.removeAttribute("for");
					} catch {}
				}
				return !0;
			});
		},
		collectLiveNodes: ae,
		observeMirrorTargets: oe,
		neutralizeMirrorCopies: C,
		sanitizeUnvisitedNodes: function(e, t) {
			let n = v, r = null, i = () => (r || (r = dc(), V(t, (e) => {
				fc(r, e);
			})), r);
			for (let t = 0;; t++) {
				let r = ae(e), a = [e], o = !1;
				if (V(r, (e) => {
					s(e) === B.documentFragment ? sc(a, e) : !o && !pc(n, e) && (o = pc(i(), e));
				}), !o) return;
				if (t >= 8) throw dl(ue);
				V(a, (t, n) => {
					pe(t, n > 0, e, i());
				});
			}
		},
		neutralizeDiscarded: ce,
		failClosed: le
	};
}
var _d = R(K({}, [
	"style",
	"script",
	"xmp",
	"iframe",
	"noembed",
	"noframes",
	"plaintext",
	"noscript"
])), ef = R(K({}, ["textarea", "title"])), tf = R(K({}, [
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
])), nf = function() {
	return typeof window > "u" ? null : window;
}, rf = function(e, t) {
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
}, af = function() {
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
}, of = function(e, t, n, r) {
	return U(e, t) && uc(e[t]) ? K(r.base ? hl(r.base) : {}, e[t], r.transform) : n;
}, sf = function(e, t, n) {
	let r = U(e, t) ? e[t] : void 0;
	return r && typeof r == "object" ? ml(r) : n;
};
function cf() {
	let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : nf(), t = (e) => cf(e);
	if (t.version = "3.5.2", t.removed = [], !e || !e.document || e.document.nodeType !== B.document || !e.Element) return t.isSupported = !1, t;
	let n = e.document, r = n, i = e.HTMLTemplateElement, a = e.Node, o = e.Element, s = e.NodeFilter, c = e.DOMParser, l = e.MutationObserver, u = e.trustedTypes, d = o.prototype, f = _l(d, "removeChild"), p = _l(d, "removeAttributeNode"), m = _l(d, "nextSibling"), h = _l(d, "closest"), g = _l(d, "childNodes"), _ = _l(d, "parentNode"), ee = _l(d, "shadowRoot"), v = _l(d, "attributes"), y = a && a.prototype ? _l(a.prototype, "nodeType") : null, b = a && a.prototype ? _l(a.prototype, "nodeName") : null, te = a && a.prototype ? _l(a.prototype, "ownerDocument") : null, x = function(e) {
		return y ? y(e) : e.nodeType;
	}, S = function(e) {
		return b ? b(e) : e.nodeName;
	}, ne = r.currentScript, re = ne && b && el(b(ne)) === "script" ? ne : null, ie = eu(d, "namespaceURI"), ae = function(e) {
		return ie ? ie(e) : e.namespaceURI;
	}, oe = function(e) {
		return x(e) === B.element ? v(e) : null;
	};
	if (typeof i == "function") {
		let e = n.createElement("template");
		e.content && e.content.ownerDocument && (n = e.content.ownerDocument);
	}
	let C, se = "", ce, le = !1, ue = 0, de = function() {
		if (ue > 0) throw dl("A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the \"DOMPurify and Trusted Types\" section of the README.");
	}, fe = function(e, t) {
		de(), ue++;
		try {
			return C[e](t);
		} finally {
			ue--;
		}
	}, pe = function(e) {
		return fe("createHTML", e);
	}, me = function(e) {
		return fe("createScriptURL", e);
	}, he = function(e) {
		return C && fn ? pe(e) : e;
	}, ge = function() {
		return le ||= (ce = rf(u, re), !0), ce;
	}, _e = n, et = _e.implementation, tt = _e.createNodeIterator, nt = _e.createDocumentFragment, rt = _e.getElementsByTagName, w = r.importNode, T = af();
	t.isSupported = !!et && typeof et.createDocument == "function";
	let it = pu, E = mu, at = hu, ot = nd, st = rd, ct = ad, lt = od, ut = cd, dt = id, D = null, ft = K({}, [
		...nu,
		...ru,
		...iu,
		...ou,
		...cu
	]), O = null, pt = K({}, [
		...lu,
		...uu,
		...du,
		...fu
	]), mt = null, ht = null, gt = null, _t = null, k = null, en = !0, tn = !0, nn = !1, A = !0, j = !1, rn = !0, an = !1, on = !1, sn = null, cn = null, ln = !1, un = !1, dn = !1, fn = !1, pn = !0, mn = !1, hn = "user-content-", gn = !0, _n = !1, er = null, tr = !1, nr = null, rr = K({}, /* @__PURE__ */ "annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp".split(".")), ir = null, ar = K({}, [
		"audio",
		"video",
		"img",
		"source",
		"image",
		"track"
	]), or = null, sr = K({}, [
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
	]), cr = "http://www.w3.org/1998/Math/MathML", lr = "http://www.w3.org/2000/svg", ur = "http://www.w3.org/1999/xhtml", dr = ur, fr = null, pr = K({}, [
		cr,
		lr,
		ur
	], tl), mr = R(K({}, [
		"mi",
		"mo",
		"mn",
		"ms",
		"mtext"
	])), hr = null, gr = R(K({}, ["annotation-xml"])), _r = null, ei = R(nc(null)), ti = K({}, [
		"title",
		"style",
		"font",
		"a",
		"script"
	]), ni = null, ri = ["application/xhtml+xml", "text/html"], M = null, ii = null, ai = null, oi = n.createElement("form"), si = function(e) {
		return e instanceof RegExp || e instanceof Function;
	}, ci = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		e && typeof e == "object" || (e = {}), e = ml(e), ni = ri.indexOf(e.PARSER_MEDIA_TYPE) === -1 ? "text/html" : e.PARSER_MEDIA_TYPE, M = ni === "application/xhtml+xml" ? tl : el, D = of(e, "ALLOWED_TAGS", ft, { transform: M }), O = of(e, "ALLOWED_ATTR", pt, { transform: M }), fr = of(e, "ALLOWED_NAMESPACES", pr, { transform: tl }), or = of(e, "ADD_URI_SAFE_ATTR", sr, {
			transform: M,
			base: sr
		}), ir = of(e, "ADD_DATA_URI_TAGS", ar, {
			transform: M,
			base: ar
		}), nr = of(e, "FORBID_CONTENTS", rr, { transform: M }), ht = of(e, "FORBID_TAGS", nc(null), { transform: M }), gt = of(e, "FORBID_ATTR", nc(null), { transform: M }), tr = U(e, "USE_PROFILES") ? e.USE_PROFILES && typeof e.USE_PROFILES == "object" ? ml(e.USE_PROFILES) : e.USE_PROFILES : !1, en = e.ALLOW_ARIA_ATTR !== !1, tn = e.ALLOW_DATA_ATTR !== !1, nn = e.ALLOW_UNKNOWN_PROTOCOLS || !1, A = e.ALLOW_SELF_CLOSE_IN_ATTR !== !1, j = e.SAFE_FOR_TEMPLATES || !1, rn = e.SAFE_FOR_XML !== !1, an = e.WHOLE_DOCUMENT || !1, un = e.RETURN_DOM || !1, dn = e.RETURN_DOM_FRAGMENT || !1, fn = e.RETURN_TRUSTED_TYPE || !1, ln = e.FORCE_BODY || !1, pn = e.SANITIZE_DOM !== !1, mn = e.SANITIZE_NAMED_PROPS || !1, gn = e.KEEP_CONTENT !== !1, _n = e.IN_PLACE || !1, dt = tu(e.ALLOWED_URI_REGEXP) ? e.ALLOWED_URI_REGEXP : id, dr = typeof e.NAMESPACE == "string" ? e.NAMESPACE : ur, hr = sf(e, "MATHML_TEXT_INTEGRATION_POINTS", mr), _r = sf(e, "HTML_INTEGRATION_POINTS", gr);
		let t = sf(e, "CUSTOM_ELEMENT_HANDLING", ei);
		if (mt = nc(null), U(t, "tagNameCheck") && si(t.tagNameCheck) && (mt.tagNameCheck = t.tagNameCheck), U(t, "attributeNameCheck") && si(t.attributeNameCheck) && (mt.attributeNameCheck = t.attributeNameCheck), U(t, "allowCustomizedBuiltInElements") && typeof t.allowCustomizedBuiltInElements == "boolean" && (mt.allowCustomizedBuiltInElements = t.allowCustomizedBuiltInElements), z(mt), j && (tn = !1), dn && (un = !0), tr && ((U(e, "ALLOWED_TAGS") || U(e, "ALLOWED_ATTR")) && typeof console < "u" && typeof console.warn == "function" && console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."), D = K({}, cu), O = nc(null), tr.html === !0 && (K(D, nu), K(O, lu)), tr.svg === !0 && (K(D, ru), K(O, uu), K(O, fu)), tr.svgFilters === !0 && (K(D, iu), K(O, uu), K(O, fu)), tr.mathMl === !0 && (K(D, ou), K(O, du), K(O, fu))), _t = null, k = null, U(e, "ADD_TAGS") && (typeof e.ADD_TAGS == "function" ? _t = e.ADD_TAGS : uc(e.ADD_TAGS) && (D === ft && (D = hl(D)), K(D, e.ADD_TAGS, M))), U(e, "ADD_ATTR") && (typeof e.ADD_ATTR == "function" ? k = e.ADD_ATTR : uc(e.ADD_ATTR) && (O === pt && (O = hl(O)), K(O, e.ADD_ATTR, M))), U(e, "ADD_FORBID_CONTENTS") && uc(e.ADD_FORBID_CONTENTS) && (nr === rr && (nr = hl(nr)), K(nr, e.ADD_FORBID_CONTENTS, M)), gn && (D["#text"] = !0), an && K(D, [
			"html",
			"head",
			"body"
		]), D.table && (D.tbody = !0, delete ht.tbody), e.TRUSTED_TYPES_POLICY) {
			if (typeof e.TRUSTED_TYPES_POLICY.createHTML != "function") throw dl("TRUSTED_TYPES_POLICY configuration option must provide a \"createHTML\" hook.");
			if (typeof e.TRUSTED_TYPES_POLICY.createScriptURL != "function") throw dl("TRUSTED_TYPES_POLICY configuration option must provide a \"createScriptURL\" hook.");
			let t = C;
			C = e.TRUSTED_TYPES_POLICY;
			try {
				se = pe("");
			} catch (e) {
				throw C = t, e;
			}
		} else e.TRUSTED_TYPES_POLICY === null ? (C = void 0, se = "") : (C === void 0 && (C = ge()), C && typeof se == "string" && (se = pe("")));
		ii = R(e);
	}, li = K({}, [
		...ru,
		...iu,
		...au
	]), ui = K({}, [...ou, ...su]), di = function(e, t, n) {
		return t === ur ? e === "svg" : t === cr ? e === "svg" && (n === "annotation-xml" || hr[n]) : !!li[e];
	}, fi = function(e, t, n) {
		return t === ur ? e === "math" : t === lr ? e === "math" && _r[n] : !!ui[e];
	}, pi = function(e, t, n) {
		return t === lr && !_r[n] || t === cr && !hr[n] ? !1 : !ui[e] && (ti[e] || !li[e]);
	}, mi = function(e) {
		let t = ae(e), n = el(S(e)), r = _(e), i = dr, a = "template";
		return r && x(r) === B.element && (i = ae(r), a = el(S(r))), fr[t] ? t === lr ? di(n, i, a) : t === cr ? fi(n, i, a) : t === ur ? pi(n, i, a) : ni === "application/xhtml+xml" : !1;
	}, hi = function(e) {
		sc(t.removed, { element: e }), P.unmarkVisited(e);
		let n = e ? _(e) : null;
		if (!n) throw dl("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
		f(n, e);
	}, gi = function(e, t, n) {
		try {
			p(e, t);
		} catch {
			try {
				e.removeAttribute(n);
			} catch {}
		}
	}, N = function(e, n, r) {
		if (!r) try {
			r = n.getAttributeNode(e);
		} catch {
			r = null;
		}
		if (sc(t.removed, {
			attribute: r || null,
			from: n
		}), r) gi(n, r, e);
		else try {
			n.removeAttribute(e);
		} catch {}
		if (e === "is") {
			if (un || dn) try {
				hi(n);
			} catch {}
			else try {
				n.setAttribute(e, "");
			} catch {}
		}
	}, _i = function(e, t) {
		return rn ? e === "patchsrc" || e === "for" && t !== "label" && t !== "output" : !1;
	}, P = gd({
		getAttributes: v,
		getChildNodes: g,
		getParentNode: _,
		getShadowRoot: ee,
		removeChild: f,
		MutationObserver: l,
		readNodeType: x,
		readNodeName: S,
		isDocumentFragment: (e) => fa(e),
		stripAttributeNode: gi,
		isPatchLinkageAttribute: _i,
		transformCase: (e) => M(e),
		isAllowedAttribute: (e) => !!O[M(e)],
		isSafeForXml: () => rn,
		getRemoved: () => t.removed,
		createNodeIterator: (e) => na(e),
		sanitizeNode(e, t) {
			uo(e, t);
		},
		runShadowNodeHooks(e) {
			F(T.uponSanitizeShadowNode, e, null);
		}
	}), ea = function(e) {
		let t = g(e)[0];
		t && el(S(t)) === "remove" && hi(t);
	}, ta = function(e) {
		let t = null, r = null;
		if (ln) e = "<remove></remove>" + e;
		else {
			let t = nl(e, hd);
			r = t && t[0];
		}
		ni === "application/xhtml+xml" && dr === ur && (e = "<html xmlns=\"http://www.w3.org/1999/xhtml\"><head></head><body>" + e + "</body></html>");
		let i = C ? pe(e) : e;
		if (dr === ur) try {
			t = new c().parseFromString(i, ni);
		} catch {}
		if (!t || !t.documentElement) {
			t = et.createDocument(dr, "template", null);
			try {
				t.documentElement.innerHTML = i;
			} catch {}
		}
		let a = t.body || t.documentElement;
		return ln && ea(a), e && r && a.insertBefore(n.createTextNode(r), a.childNodes[0] || null), dr === ur ? rt.call(t, an ? "html" : "body")[0] : an ? t.documentElement : a;
	}, na = function(e) {
		let t = arguments.length > 1 && arguments[1] !== void 0 && arguments[1], n = te ? te(e) : e.ownerDocument;
		return tt.call(n || e, e, (t ? 0 : s.SHOW_ELEMENT) | s.SHOW_COMMENT | s.SHOW_TEXT | s.SHOW_PROCESSING_INSTRUCTION | s.SHOW_CDATA_SECTION, null);
	}, ra = function(e) {
		return e = rl(e, it, " "), e = rl(e, E, " "), e = rl(e, at, " ");
	}, ia = function(e) {
		la(e);
		let t = e.querySelectorAll?.call(e, "template");
		t && V(t, (e) => {
			fa(e.content) && ia(e.content);
		});
	}, aa = K({}, [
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
	]), oa = function(e) {
		if (ni === "application/xhtml+xml") return;
		let t = e.querySelectorAll?.call(e, "table,tbody,thead,tfoot,tr,colgroup");
		t && t.length !== 0 && V(t, (t) => {
			V(cc(g(t)), (n) => {
				let r = x(n);
				if (!(r === B.text ? W(ed, n.data) : r === B.element && !aa[el(S(n))])) return;
				let i = t;
				for (; i && el(S(i)) !== "table";) i = i === e ? null : _(i);
				let a = i && i !== e ? _(i) : null;
				if (a) try {
					a.insertBefore(n, i);
				} catch {}
			});
		});
	}, sa = function(e) {
		if (ni === "application/xhtml+xml") return !1;
		let t = e.querySelectorAll?.call(e, "caption caption,caption col,caption colgroup,caption tbody,caption td,caption tfoot,caption th,caption thead,caption tr,td caption,td col,td colgroup,td tbody,td td,td tfoot,td th,td thead,td tr,th caption,th col,th colgroup,th tbody,th td,th tfoot,th th,th thead,th tr");
		if (!t || t.length === 0) return !1;
		let n = !1;
		return V(t, (e) => {
			if (n) return;
			let t = _(e), r = t && x(t) === B.element ? h(t, "table,caption,td,th") : null;
			r && el(S(r)) !== "table" && (n = !0);
		}), n;
	}, ca = function(e, t) {
		return H(e, "{") !== -1 && H(t, "{") !== -1 || H(e, "}") !== -1 && H(t, "}") !== -1 || H(e, "$") !== -1 && H(t, "{") !== -1 || H(e, "<") !== -1 && H(t, "%") !== -1 || H(e, "%") !== -1 && H(t, ">") !== -1;
	}, la = function(e) {
		oa(e), e.normalize();
		let t = na(e, !0), n = null, r = [], i = "", a = "", o = t.nextNode();
		for (; o;) {
			let e = o.data;
			if (W(td, e) && (e = rl(e, td, ""), o.data = e), W(gu, e) && (e = ra(e), o.data = e), e && x(o) === B.text) {
				let t = e[0], s = e.slice(-1);
				if (H("{}%$<", s) !== -1 && (i += s, sc(r, o)), H("{}%>", t) !== -1 && (a += t), n) {
					let t = n.data;
					W(gu, t[t.length - 1] + e[0]) && (n.data = ra(t + e[0]));
				}
				n = o;
			}
			o = t.nextNode();
		}
		ca(i, a) && sa(e) && V(r, (e) => {
			e.data = rl(e.data, _u, "");
		});
	}, ua = function(e) {
		let t = b ? b(e) : null;
		return typeof t != "string" || M(t) !== "form" ? !1 : typeof e.nodeName != "string" || typeof e.textContent != "string" || typeof e.removeChild != "function" || e.attributes !== v(e) || typeof e.removeAttribute != "function" || typeof e.removeAttributeNode != "function" || typeof e.getAttributeNode != "function" || typeof e.setAttribute != "function" || typeof e.namespaceURI != "string" || typeof e.insertBefore != "function" || typeof e.hasChildNodes != "function" || e.nodeType !== y(e) || e.childNodes !== g(e);
	}, da = function(e) {
		if (!y || typeof e != "object" || !e) return null;
		try {
			let t = y(e);
			return typeof t == "number" ? t : null;
		} catch {
			return null;
		}
	}, fa = function(e) {
		return da(e) === B.documentFragment;
	}, pa = function(e) {
		return da(e) !== null;
	};
	function F(e, n, r) {
		e.length !== 0 && V(e, (e) => {
			e.call(t, n, r, ii);
		});
	}
	let ma = function(e, t) {
		let n = !!tf[t], r = !!_d[t];
		return !n && !r && !ef[t] || ae(e) !== ur ? !1 : n ? e.hasChildNodes() : pa(e.firstElementChild) ? !0 : r && typeof e.textContent == "string" && W(ld, e.textContent);
	}, ha = function(e, t, n, r) {
		return !!(rn && n === B.element && (t !== "body" || _(e) !== r) && e.hasChildNodes() && !pa(e.firstElementChild) && W(ld, e.textContent) && W(ld, e.innerHTML) || rn && n === B.element && ma(e, t) || n === B.processingInstruction || rn && n === B.comment && W(dd, e.data));
	}, ga = function(e, t) {
		return e instanceof RegExp ? W(e, t) : e instanceof Function && !!e(t, ...[...arguments].slice(2));
	}, _a = function(e, t, n) {
		if (!ht[t] && ao(t) && ga(mt.tagNameCheck, t)) return !1;
		if (gn && !nr[t] && !nr[el(t)]) {
			let t = _(e), r = g(e);
			if (r && t && e !== n) {
				let n = r.length;
				for (let i = n - 1; i >= 0; --i) t.insertBefore(r[i], m(e));
			}
		}
		return hi(e), !0;
	}, eo = function(e, t, n, r) {
		return e.length === 0 ? t : t === n || t === r ? hl(t) : t;
	}, to = function(e, t) {
		return e === t || _(e) !== null ? !1 : (_n && P.neutralizeSubtree(e), P.unmarkVisited(e), !0);
	}, no = function(e, n) {
		if (P.markVisited(e), F(T.beforeSanitizeElements, e, null), to(e, n)) return !0;
		if (ua(e)) return hi(e), !0;
		let r = M(S(e)), i = x(e);
		if (D = eo(T.uponSanitizeElement, D, ft, sn), F(T.uponSanitizeElement, e, {
			tagName: r,
			allowedTags: D
		}), to(e, n)) return !0;
		if (ha(e, r, i, n)) return hi(e), !0;
		if ((ht[r] || !D[r] && !(_t && _t(r))) && _a(e, r, n)) return !0;
		if (i === B.element && !mi(e) || (r === "noscript" || r === "noembed" || r === "noframes") && W(fd, e.innerHTML)) return hi(e), !0;
		if (j && i === B.text) {
			let n = e.textContent, r = ra(n);
			n !== r && (sc(t.removed, { element: e.cloneNode() }), e.textContent = r);
		}
		return F(T.afterSanitizeElements, e, null), to(e, n);
	}, ro = function(e, t, r) {
		if (gt[t] || _i(t, e) || pn && (t === "id" || t === "name") && (r in n || r in oi)) return !1;
		if (tn && W(ot, t) || en && W(st, t)) return !0;
		if (!(O[t] || k && k(t, e))) return ao(e) && ga(mt.tagNameCheck, e) && ga(mt.attributeNameCheck, t, e) || t === "is" && mt.allowCustomizedBuiltInElements && ga(mt.tagNameCheck, r);
		if (or[t]) return !0;
		let i = rl(r, lt, "");
		return W(dt, i) || (t === "src" || t === "xlink:href" || t === "href") && e !== "script" && H(r, "data:") === 0 && ir[e] || nn && !W(ct, i) ? !0 : !r;
	}, io = K({}, [
		"annotation-xml",
		"color-profile",
		"font-face",
		"font-face-format",
		"font-face-name",
		"font-face-src",
		"font-face-uri",
		"missing-glyph"
	]), ao = function(e) {
		return !io[el(e)] && W(ut, e);
	}, oo = function(e, t, n, r) {
		if (C && typeof u == "object" && typeof u.getAttributeType == "function" && !n) switch (u.getAttributeType(e, t)) {
			case "TrustedHTML": return pe(r);
			case "TrustedScriptURL": return me(r);
		}
		return r;
	}, so = function(e, t, n, r) {
		try {
			return n ? e.setAttributeNS(n, t, r) : e.setAttribute(t, r), !ua(e) || (hi(e), !1);
		} catch {
			return N(t, e), !1;
		}
	}, co = function(e, t) {
		return rn && W(md, t) ? !0 : el(e) === "attributename" && H(t, "href") !== -1;
	}, lo = function(e, n) {
		if (F(T.beforeSanitizeAttributes, e, null), to(e, n)) return;
		let r = oe(e);
		if (!r || ua(e)) return;
		O = eo(T.uponSanitizeAttribute, O, pt, cn);
		let i = {
			attrName: "",
			attrValue: "",
			keepAttr: !0,
			allowedAttributes: O,
			forceKeepAttr: void 0
		}, a = r.length, o = M(S(e));
		for (; a--;) {
			let n = r[a];
			if (!n) continue;
			let s = n.name, c = n.namespaceURI, l = n.value, u = M(s), d = l, f = s === "value" ? d : il(d), p = !1;
			i.attrName = u, i.attrValue = f, i.keepAttr = !0, i.forceKeepAttr = void 0, F(T.uponSanitizeAttribute, e, i), f = i.attrValue, mn && (u === "id" || u === "name") && H(f, hn) !== 0 && (N(s, e, n), f = hn + f, p = !0), co(s, f) ? N(s, e, n) : i.forceKeepAttr || (i.keepAttr ? !A && W(pd, f) ? N(s, e, n) : (j && (f = ra(f)), ro(o, u, f) ? (f = oo(o, u, c, f)) !== d && so(e, s, c, f) && p && oc(t.removed) : N(s, e, n)) : N(s, e, n));
		}
		F(T.afterSanitizeAttributes, e, null), to(e, n);
	}, uo = function(e, t) {
		no(e, t), lo(e, t), fa(e.content) && mo(e.content);
	}, fo = function(e) {
		if (!D.selectedcontent && !_t) return;
		let t = e.querySelectorAll?.call(e, "selectedcontent");
		t && t.length !== 0 && V(cc(t), (e) => {
			let t = na(e), n = t.nextNode();
			for (; n = t.nextNode();) uo(n, e);
		});
	}, po = function(e) {
		return er !== null && pc(er, e);
	}, mo = function(e) {
		er && fc(er, e);
		let t = null, n = na(e);
		for (F(T.beforeSanitizeShadowDOM, e, null); t = n.nextNode();) if (F(T.uponSanitizeShadowNode, t, null), uo(t, e), x(t) === B.element) {
			let e = ee(t);
			fa(e) && !po(e) && (ho(e), mo(e));
		}
		fo(e), j && la(e), F(T.afterSanitizeShadowDOM, e, null);
	}, ho = function(e) {
		let t = [{
			node: e,
			shadow: null
		}];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e.shadow) {
				po(e.shadow) || mo(e.shadow);
				continue;
			}
			let n = e.node, r = x(n) === B.element, i = g(n);
			if (i) for (let e = i.length - 1; e >= 0; --e) t.push({
				node: i[e],
				shadow: null
			});
			if (r) {
				let e = b ? b(n) : null;
				if (typeof e == "string" && M(e) === "template") {
					let e = n.content;
					fa(e) && t.push({
						node: e,
						shadow: null
					});
				}
			}
			if (r) {
				let e = ee(n);
				fa(e) && t.push({
					node: null,
					shadow: e
				}, {
					node: e,
					shadow: null
				});
			}
		}
	}, go = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, i = null, a = null, o = null, s = null;
		if (typeof (e ||= "") != "string" && !pa(e) && typeof (e = gl(e)) != "string") throw dl("dirty is not a string, aborting");
		if (!t.isSupported) return e;
		on ? (D = sn, O = cn) : ci(n), ai = ii, t.removed = [];
		let c = _n && typeof e != "string" && pa(e), l = [], u = P.saveTracking();
		if (er = pa(e) ? dc() : null, c) {
			P.neutralizePatchLinkage(e), l = P.collectLiveNodes(e);
			let t = S(e);
			if (typeof t == "string") {
				let n = M(t);
				if (!D[n] || ht[n]) throw P.failClosed(e, l), dl("root node is forbidden and cannot be sanitized in-place");
			}
			if (ua(e)) throw P.failClosed(e, l), dl("root node is clobbered and cannot be sanitized in-place");
			P.startTracking();
		} else if (pa(e)) {
			i = ta("<!---->");
			let t = i.ownerDocument;
			a = t.importNode(e, !0);
			let n = a.nodeType === B.element && ae(a) === ur;
			n && t.body && a.nodeName === "BODY" ? (t.documentElement.replaceChild(a, t.body), i = a) : n && a.nodeName === "HTML" ? (t.replaceChild(a, t.documentElement), i = a) : i.appendChild(a), ho(i);
		} else {
			if (!un && !j && !an && e.indexOf("<") === -1) return he(e);
			if (!(i = ta(e))) return un ? null : fn ? se : "";
		}
		let d = c ? e : i, f = null;
		try {
			c && (f = P.observeMirrorTargets(l), ho(e));
			let t = na(d);
			for (; o = t.nextNode();) uo(o, d);
			c ? P.sanitizeUnvisitedNodes(e, l) : fo(i);
		} catch (t) {
			throw c && P.failClosed(e, l), t;
		} finally {
			f && P.neutralizeMirrorCopies(f), P.restoreTracking(u);
		}
		if (c) {
			if (P.neutralizeDiscarded(e, l)) throw dl("a node selected for removal could not be safely returned; refusing to sanitize in place");
			return j && ia(e), e;
		}
		if (un) {
			if (j && ia(i), dn) for (s = nt.call(i.ownerDocument); i.firstChild;) s.appendChild(i.firstChild);
			else s = i;
			return (O.shadowroot || O.shadowrootmode) && (s = w.call(r, s, !0)), s;
		}
		j && la(i);
		let p = an ? i.outerHTML : i.innerHTML;
		return an && D["!doctype"] && i.ownerDocument && i.ownerDocument.doctype && i.ownerDocument.doctype.name && W(sd, i.ownerDocument.doctype.name) && (p = "<!DOCTYPE " + i.ownerDocument.doctype.name + ">\n" + p), he(p);
	};
	return t.sanitize = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, r = ai, i = D, a = O, o = t.removed, s = er;
		ai = null;
		try {
			return go(e, n);
		} finally {
			ai = r, er = s, r && (on || ci(r), D = i, O = a, t.removed = o);
		}
	}, t.setConfig = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		ci(e), on = !0, sn = D, cn = O;
	}, t.clearConfig = function() {
		ii = null, on = !1, sn = null, cn = null, C = ce, se = "";
	}, t.isValidAttribute = function(e, t, n) {
		ii || ci({});
		let r = M(e), i = M(t);
		return typeof n == "string" && (co(t, n) || !A && W(pd, n)) ? !1 : ro(r, i, n);
	}, t.addHook = function(e, t) {
		typeof t == "function" && U(T, e) && sc(T[e], t);
	}, t.removeHook = function(e, t) {
		if (U(T, e)) {
			if (t !== void 0) {
				let n = ac(T[e], t);
				return n === -1 ? void 0 : lc(T[e], n, 1)[0];
			}
			return oc(T[e]);
		}
	}, t.removeHooks = function(e) {
		U(T, e) && (T[e] = []);
	}, t.removeAllHooks = function() {
		T = af();
	}, t;
}
cf();
// \0@oxc-project+runtime@0.163.0/helpers/esm/typeof.js
function lf(e) {
	"@babel/helpers - typeof";
	return lf = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, lf(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/toPrimitive.js
function uf(e, t) {
	if (lf(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (lf(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/defineProperty.js
function q(e, t, n) {
	return (t = function(e) {
		var t = uf(e, "string");
		return lf(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// ../../repo-template/frontend-template/node_modules/marked/lib/marked.esm.js
var df;
function ff() {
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
var pf = ff();
function mf(e) {
	pf = e;
}
var hf = { exec: () => null };
function J(e, t = "") {
	let n = typeof e == "string" ? e : e.source, r = {
		replace: (e, t) => {
			let i = typeof t == "string" ? t : t.source;
			return i = i.replace(Y.caret, "$1"), n = n.replace(e, i), r;
		},
		getRegex: () => new RegExp(n, t)
	};
	return r;
}
var Y = {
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
}, gf = /^(?:[ \t]*(?:\n|$))+/, _f = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/, ep = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/, tp = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/, np = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/, rp = /(?:[*+-]|\d{1,9}[.)])/, ip = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/, ap = J(ip).replace(/bull/g, rp).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex(), op = J(ip).replace(/bull/g, rp).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(), sp = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/, cp = /^[^\n]+/, lp = /(?!\s*\])(?:\\.|[^\[\]\\])+/, up = J(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", lp).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(), dp = J(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, rp).getRegex(), fp = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul", pp = /<!--(?:-?>|[\s\S]*?(?:-->|$))/, mp = J("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", pp).replace("tag", fp).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(), hp = J(sp).replace("hr", tp).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", fp).getRegex(), gp = {
	blockquote: J(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", hp).getRegex(),
	code: _f,
	def: up,
	fences: ep,
	heading: np,
	hr: tp,
	html: mp,
	lheading: ap,
	list: dp,
	newline: gf,
	paragraph: hp,
	table: hf,
	text: cp
}, _p = J("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", tp).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", fp).getRegex(), em = {
	...gp,
	lheading: op,
	table: _p,
	paragraph: J(sp).replace("hr", tp).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", _p).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", fp).getRegex()
}, tm = {
	...gp,
	html: J("^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:\"[^\"]*\"|'[^']*'|\\s[^'\"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))").replace("comment", pp).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
	def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
	heading: /^(#{1,6})(.*)(?:\n+|$)/,
	fences: hf,
	lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
	paragraph: J(sp).replace("hr", tp).replace("heading", " *#{1,6} *[^\n]").replace("lheading", ap).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
}, nm = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/, rm = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/, im = /^( {2,}|\\)\n(?!\s*$)/, am = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/, om = /[\p{P}\p{S}]/u, sm = /[\s\p{P}\p{S}]/u, cm = /[^\s\p{P}\p{S}]/u, lm = J(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, sm).getRegex(), um = /(?!~)[\p{P}\p{S}]/u, dm = /(?!~)[\s\p{P}\p{S}]/u, fm = /(?:[^\s\p{P}\p{S}]|~)/u, pm = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g, mm = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/, hm = J(mm, "u").replace(/punct/g, om).getRegex(), gm = J(mm, "u").replace(/punct/g, um).getRegex(), _m = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)", eh = J(_m, "gu").replace(/notPunctSpace/g, cm).replace(/punctSpace/g, sm).replace(/punct/g, om).getRegex(), th = J(_m, "gu").replace(/notPunctSpace/g, fm).replace(/punctSpace/g, dm).replace(/punct/g, um).getRegex(), nh = J("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, cm).replace(/punctSpace/g, sm).replace(/punct/g, om).getRegex(), rh = J(/\\(punct)/, "gu").replace(/punct/g, om).getRegex(), ih = J(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(), ah = J(pp).replace("(?:-->|$)", "-->").getRegex(), oh = J("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", ah).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(), sh = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/, ch = J(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", sh).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(), lh = J(/^!?\[(label)\]\[(ref)\]/).replace("label", sh).replace("ref", lp).getRegex(), uh = J(/^!?\[(ref)\](?:\[\])?/).replace("ref", lp).getRegex(), dh = {
	_backpedal: hf,
	anyPunctuation: rh,
	autolink: ih,
	blockSkip: pm,
	br: im,
	code: rm,
	del: hf,
	emStrongLDelim: hm,
	emStrongRDelimAst: eh,
	emStrongRDelimUnd: nh,
	escape: nm,
	link: ch,
	nolink: uh,
	punctuation: lm,
	reflink: lh,
	reflinkSearch: J("reflink|nolink(?!\\()", "g").replace("reflink", lh).replace("nolink", uh).getRegex(),
	tag: oh,
	text: am,
	url: hf
}, fh = {
	...dh,
	link: J(/^!?\[(label)\]\((.*?)\)/).replace("label", sh).getRegex(),
	reflink: J(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", sh).getRegex()
}, ph = {
	...dh,
	emStrongRDelimAst: th,
	emStrongLDelim: gm,
	url: J(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
	_backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
	del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
	text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
}, mh = {
	...ph,
	br: J(im).replace("{2,}", "*").getRegex(),
	text: J(ph.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
}, hh = {
	normal: gp,
	gfm: em,
	pedantic: tm
}, gh = {
	normal: dh,
	gfm: ph,
	breaks: mh,
	pedantic: fh
}, _h = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
}, eg = (e) => _h[e];
function tg(e, t) {
	if (t) {
		if (Y.escapeTest.test(e)) return e.replace(Y.escapeReplace, eg);
	} else if (Y.escapeTestNoEncode.test(e)) return e.replace(Y.escapeReplaceNoEncode, eg);
	return e;
}
function ng(e) {
	try {
		e = encodeURI(e).replace(Y.percentDecode, "%");
	} catch {
		return null;
	}
	return e;
}
function rg(e, t) {
	let n = e.replace(Y.findPipe, (e, t, n) => {
		let r = !1, i = t;
		for (; --i >= 0 && n[i] === "\\";) r = !r;
		return r ? "|" : " |";
	}).split(Y.splitPipe), r = 0;
	if (n[0].trim() || n.shift(), n.length > 0 && !n.at(-1)?.trim() && n.pop(), t) {
		if (n.length > t) n.splice(t);
		else for (; n.length < t;) n.push("");
	}
	for (; r < n.length; r++) n[r] = n[r].trim().replace(Y.slashPipe, "|");
	return n;
}
function ig(e, t, n) {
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
function ag(e, t) {
	if (e.indexOf(t[1]) === -1) return -1;
	let n = 0;
	for (let r = 0; r < e.length; r++) if (e[r] === "\\") r++;
	else if (e[r] === t[0]) n++;
	else if (e[r] === t[1] && --n < 0) return r;
	return n > 0 ? -2 : -1;
}
function og(e, t, n, r, i) {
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
function sg(e, t, n) {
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
var cg = class {
	constructor(e) {
		q(this, "options", void 0), q(this, "rules", void 0), q(this, "lexer", void 0), this.options = e || pf;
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
				text: this.options.pedantic ? e : ig(e, "\n")
			};
		}
	}
	fences(e) {
		let t = this.rules.block.fences.exec(e);
		if (t) {
			let e = t[0], n = sg(e, t[3] || "", this.rules);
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
				let t = ig(e, "#");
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
			raw: ig(t[0], "\n")
		};
	}
	blockquote(e) {
		let t = this.rules.block.blockquote.exec(e);
		if (t) {
			let e = ig(t[0], "\n").split("\n"), n = "", r = "", i = [];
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
		let n = rg(t[1]), r = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), i = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [], a = {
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
			for (let e of i) a.rows.push(rg(e, a.header.length).map((e, t) => ({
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
				let t = ig(e.slice(0, -1), "\\");
				if ((e.length - t.length) % 2 == 0) return;
			} else {
				let e = ag(t[2], "()");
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
			return n = n.trim(), this.rules.other.startAngleBracket.test(n) && (n = this.options.pedantic && !this.rules.other.endAngleBracket.test(e) ? n.slice(1) : n.slice(1, -1)), og(t, {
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
			return og(n, e, n[0], this.lexer, this.rules);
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
}, lg = class e {
	constructor(e) {
		q(this, "tokens", void 0), q(this, "options", void 0), q(this, "state", void 0), q(this, "tokenizer", void 0), q(this, "inlineQueue", void 0), this.tokens = [], this.tokens.links = /* @__PURE__ */ Object.create(null), this.options = e || pf, this.options.tokenizer = this.options.tokenizer || new cg(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = {
			inLink: !1,
			inRawBlock: !1,
			top: !0
		};
		let t = {
			other: Y,
			block: hh.normal,
			inline: gh.normal
		};
		this.options.pedantic ? (t.block = hh.pedantic, t.inline = gh.pedantic) : this.options.gfm && (t.block = hh.gfm, t.inline = this.options.breaks ? gh.breaks : gh.gfm), this.tokenizer.rules = t;
	}
	static get rules() {
		return {
			block: hh,
			inline: gh
		};
	}
	static lex(t, n) {
		return new e(n).lex(t);
	}
	static lexInline(t, n) {
		return new e(n).inlineTokens(t);
	}
	lex(e) {
		e = e.replace(Y.carriageReturn, "\n"), this.blockTokens(e, this.tokens);
		for (let e = 0; e < this.inlineQueue.length; e++) {
			let t = this.inlineQueue[e];
			this.inlineTokens(t.src, t.tokens);
		}
		return this.inlineQueue = [], this.tokens;
	}
	blockTokens(e, t = [], n = !1) {
		for (this.options.pedantic && (e = e.replace(Y.tabCharGlobal, "    ").replace(Y.spaceLine, "")); e;) {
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
}, ug = class {
	constructor(e) {
		q(this, "options", void 0), q(this, "parser", void 0), this.options = e || pf;
	}
	space(e) {
		return "";
	}
	code({ text: e, lang: t, escaped: n }) {
		let r = (t || "").match(Y.notSpaceStart)?.[0], i = e.replace(Y.endingNewline, "") + "\n";
		return r ? "<pre><code class=\"language-" + tg(r) + "\">" + (n ? i : tg(i, !0)) + "</code></pre>\n" : "<pre><code>" + (n ? i : tg(i, !0)) + "</code></pre>\n";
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
			e.loose ? e.tokens[0]?.type === "paragraph" ? (e.tokens[0].text = n + " " + e.tokens[0].text, e.tokens[0].tokens && e.tokens[0].tokens.length > 0 && e.tokens[0].tokens[0].type === "text" && (e.tokens[0].tokens[0].text = n + " " + tg(e.tokens[0].tokens[0].text), e.tokens[0].tokens[0].escaped = !0)) : e.tokens.unshift({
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
		return `<code>${tg(e, !0)}</code>`;
	}
	br(e) {
		return "<br>";
	}
	del({ tokens: e }) {
		return `<del>${this.parser.parseInline(e)}</del>`;
	}
	link({ href: e, title: t, tokens: n }) {
		let r = this.parser.parseInline(n), i = ng(e);
		if (i === null) return r;
		e = i;
		let a = "<a href=\"" + e + "\"";
		return t && (a += " title=\"" + tg(t) + "\""), a += ">" + r + "</a>";
	}
	image({ href: e, title: t, text: n, tokens: r }) {
		r && (n = this.parser.parseInline(r, this.parser.textRenderer));
		let i = ng(e);
		if (i === null) return tg(n);
		e = i;
		let a = `<img src="${e}" alt="${n}"`;
		return t && (a += ` title="${tg(t)}"`), a += ">";
	}
	text(e) {
		return "tokens" in e && e.tokens ? this.parser.parseInline(e.tokens) : "escaped" in e && e.escaped ? e.text : tg(e.text);
	}
}, dg = class {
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
}, fg = class e {
	constructor(e) {
		q(this, "options", void 0), q(this, "renderer", void 0), q(this, "textRenderer", void 0), this.options = e || pf, this.options.renderer = this.options.renderer || new ug(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new dg();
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
}, pg = (df = class {
	constructor(e) {
		q(this, "options", void 0), q(this, "block", void 0), this.options = e || pf;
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
		return this.block ? lg.lex : lg.lexInline;
	}
	provideParser() {
		return this.block ? fg.parse : fg.parseInline;
	}
}, q(df, "passThroughHooks", /* @__PURE__ */ new Set([
	"preprocess",
	"postprocess",
	"processAllTokens"
])), df), mg = new class {
	constructor(...e) {
		q(this, "defaults", ff()), q(this, "options", this.setOptions), q(this, "parse", this.parseMarkdown(!0)), q(this, "parseInline", this.parseMarkdown(!1)), q(this, "Parser", fg), q(this, "Renderer", ug), q(this, "TextRenderer", dg), q(this, "Lexer", lg), q(this, "Tokenizer", cg), q(this, "Hooks", pg), this.use(...e);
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
				let t = this.defaults.renderer || new ug(this.defaults);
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
				let t = this.defaults.tokenizer || new cg(this.defaults);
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
				let t = this.defaults.hooks || new pg();
				for (let n in e.hooks) {
					if (!(n in t)) throw Error(`hook '${n}' does not exist`);
					if (["options", "block"].includes(n)) continue;
					let r = n, i = e.hooks[r], a = t[r];
					t[r] = pg.passThroughHooks.has(n) ? (e) => {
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
		return lg.lex(e, t ?? this.defaults);
	}
	parser(e, t) {
		return fg.parse(e, t ?? this.defaults);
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
			let o = i.hooks ? i.hooks.provideLexer() : e ? lg.lex : lg.lexInline, s = i.hooks ? i.hooks.provideParser() : e ? fg.parse : fg.parseInline;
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
				let e = "<p>An error occurred:</p><pre>" + tg(n.message + "", !0) + "</pre>";
				return t ? Promise.resolve(e) : e;
			}
			if (t) return Promise.reject(n);
			throw n;
		};
	}
}();
function X(e, t) {
	return mg.parse(e, t);
}
X.options = X.setOptions = function(e) {
	return mg.setOptions(e), X.defaults = mg.defaults, mf(X.defaults), X;
}, X.getDefaults = ff, X.defaults = pf, X.use = function(...e) {
	return mg.use(...e), X.defaults = mg.defaults, mf(X.defaults), X;
}, X.walkTokens = function(e, t) {
	return mg.walkTokens(e, t);
}, X.parseInline = mg.parseInline, X.Parser = fg, X.parser = fg.parse, X.Renderer = ug, X.TextRenderer = dg, X.Lexer = lg, X.lexer = lg.lex, X.Tokenizer = cg, X.Hooks = pg, X.parse = X, X.options, X.setOptions, X.use, X.walkTokens, X.parseInline, fg.parse, lg.lex;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/chat-styles.js
var hg = [o`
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
  `], gg = o`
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
function _g(e, t) {
	if (!e) return !1;
	let n = /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]);
	for (let r of n) {
		let n = e[r], i = t[r];
		if (n !== i && JSON.stringify(n ?? null) !== JSON.stringify(i ?? null)) return !0;
	}
	return !1;
}
function e_(e) {
	let t = {};
	for (let n of e?.data_schema ?? []) {
		let e = n.description?.suggested_value;
		e === void 0 ? n.default === void 0 ? n.type === "boolean" || n.selector?.boolean !== void 0 ? t[n.name] = !1 : n.selector?.select?.multiple ? t[n.name] = [] : t[n.name] = "" : t[n.name] = n.default : t[n.name] = e;
	}
	return t;
}
function t_(e) {
	return (e?.locale?.language || e?.language || "en").toLowerCase();
}
function n_(e, t) {
	return e === "de" || e === "en" ? e : t_(t).startsWith("de") ? "de" : "en";
}
function r_(e, t, n) {
	if (n) return n[`component.${e}.options.${t}`] || n[`component.${e}.config.${t}`];
}
function i_(e, t, n, r = "en") {
	let i = r_(e, `error.${t}`, n);
	if (i) return i;
	let a = {
		cannot_connect: ["Failed to connect.", "Verbindung fehlgeschlagen."],
		invalid_auth: ["Invalid authentication credentials.", "Ungültige Zugangsdaten."],
		unknown: ["Unexpected error occurred.", "Ein unerwarteter Fehler ist aufgetreten."]
	}[t];
	return a ? r === "de" ? a[1] : a[0] : t.replace(/_/g, " ");
}
function a_(e, t, n, r = "en") {
	return t ? r_(e, `abort.${t}`, n) || (t === "already_configured" ? r === "de" ? "Dieser Dienst ist bereits eingerichtet." : "This service is already configured." : t.replace(/_/g, " ")) : r === "de" ? "Der Konfigurationsdialog wurde beendet." : "The configuration flow ended.";
}
async function o_(e, t) {
	if (!e.callWS) return {};
	let n = t_(e) || "en", r = (r) => e.callWS({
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
async function s_(e, t, n, r) {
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
	let o = r?.liveTranslations !== void 0 && Object.keys(r.liveTranslations).length > 0 ? Promise.resolve(r.liveTranslations) : o_(e, t), [s, c] = await Promise.all([e.callApi("POST", "config/config_entries/options/flow", { handler: a.entry_id }), o]), l = e_(s);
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
async function c_(e, t, n, r) {
	let i = r ? l_(r, n) : n;
	return e.callApi("POST", `config/config_entries/options/flow/${t}`, i);
}
function l_(e, t) {
	let n = {}, r = new Map(e.map((e) => [e.name, e]));
	for (let [e, i] of Object.entries(t)) (!r.get(e)?.optional || i !== "" && i != null) && (n[e] = i);
	return n;
}
async function u_(e, t) {
	await e.callApi("POST", `config/config_entries/entry/${encodeURIComponent(t)}/reload`);
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/fields.js
function d_(e) {
	return e.replace(/_/g, " ").replace(/\b\w/g, (e) => e.toUpperCase());
}
function f_(e, t, n, r, i) {
	let a = t ? n?.fieldDocs?.steps?.[t] : void 0, o = r && t ? i?.[`component.${r}.options.step.${t}.data.${e}`] || i?.[`component.${r}.config.step.${t}.data.${e}`] : void 0, s = r && t ? i?.[`component.${r}.options.step.${t}.data_description.${e}`] || i?.[`component.${r}.config.step.${t}.data_description.${e}`] : void 0;
	return {
		label: o || a?.data?.[e] || n?.fieldDocs?.flatLabels?.[e] || d_(e),
		description: s || a?.dataDescriptions?.[e] || n?.fieldDocs?.flatDescriptions?.[e] || void 0
	};
}
function p_(e, t, n, r, i) {
	if (!n) return E;
	let a = r === "de", o = i?.meta, s = [`${a ? "Typ" : "Type"}: ${e.type || "custom"}`];
	e.default !== void 0 && e.default !== "" && s.push(`${a ? "Standard" : "Default"}: ${String(e.default)}`);
	let c = e.selector?.number?.min ?? e.valueMin, l = e.selector?.number?.max ?? e.valueMax;
	return (c !== void 0 || l !== void 0) && s.push(`${a ? "Bereich" : "Range"}: ${c ?? "—"} .. ${l ?? "—"}`), w`
    <div class="ha-cfg-info-box">
      <div>${t || (a ? "Keine detaillierte Beschreibung für diese Einstellung hinterlegt." : "No detailed inline description configured for this setting.")}</div>
      <div style="font-size:0.72rem;color:var(--muted);margin-top:5px">${s.join(" • ")}</div>
      <div class="ha-cfg-info-links">
        ${i?.onOpenReadme && o?.readmeConfigSectionId ? w`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)"
                @click=${() => i.onOpenReadme?.(o.readmeConfigSectionId)}
              >
                ${a ? "README & Konfig öffnen" : "Open README & Config"}
              </button>
            ` : E}
        ${o?.documentation ? w`
              <a
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)"
                href=${o.documentation}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs ↗
              </a>
            ` : E}
      </div>
    </div>
  `;
}
function m_(e, t, n, r) {
	if (!r) return E;
	let i = n === "de" ? "Details & Dokumentation anzeigen" : "Show setting details & documentation";
	return w`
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
function h_(e, t) {
	return w`<span class="ha-cfg-label">${e}${t.required === !0 && !t.optional ? w`<span class="ha-cfg-req" aria-hidden="true">*</span>` : E}</span>`;
}
function g_(e, t, n, r, i, a, o) {
	let s = o?.meta?.domain ?? "", c = n_(o?.locale, o?.hass), l = c === "de", { label: u, description: d } = f_(e.name, r, o?.meta, s, n.liveTranslations), f = !!n.openInfoKeys?.[e.name], p = m_(e.name, f, c, o?.onToggleInfo), m = p_(e, d, f, c, o), h = i ? i_(s, i, n.liveTranslations, c) : void 0, g = h ? w`<div class="ha-cfg-err" role="alert">${h}</div>` : E, _ = h ? "true" : "false";
	if (e.type === "boolean" || e.selector?.boolean !== void 0) return w`
      <div class="ha-cfg-toggle-card">
        <div class="ha-cfg-toggle-top">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">
            ${h_(u, e)}
            ${p}
          </div>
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
        ${m}
        ${g}
      </div>
    `;
	let ee = e.selector?.select, v = e.options ?? ee?.options;
	if (v) {
		let n = Array.isArray(v) ? v.map((e) => Array.isArray(e) ? [String(e[0]), String(e[1])] : e && typeof e == "object" && "value" in e ? [String(e.value), String(e.label ?? e.value)] : [String(e), String(e)]) : Object.entries(v).map(([e, t]) => [e, String(t)]);
		if (ee?.multiple) {
			let r = Array.isArray(t) ? t.map(String) : [];
			return w`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
          ${m}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => {
				let i = r.includes(t);
				return w`
                <button
                  type="button"
                  class="ha-cfg-pill-opt ${i ? "active" : ""}"
                  aria-pressed=${i ? "true" : "false"}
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
          ${g}
        </div>
      `;
		}
		if (n.length > 0 && n.length <= 4) {
			let r = String(t ?? "");
			return w`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
          ${m}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => w`
                <button
                  type="button"
                  class="ha-cfg-pill-opt ${r === t ? "active" : ""}"
                  aria-pressed=${r === t ? "true" : "false"}
                  @click=${() => a(e.name, t)}
                >
                  ${n}
                </button>
              `)}
          </div>
          ${g}
        </div>
      `;
		}
		return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
        ${m}
        <select
          class="ha-cfg-select"
          aria-invalid=${_}
          .value=${String(t ?? "")}
          @change=${(t) => a(e.name, t.target.value)}
        >
          ${n.map(([e, n]) => w`<option value=${e} ?selected=${String(t ?? "") === e}>${n}</option>`)}
        </select>
        ${g}
      </div>
    `;
	}
	if (e.selector?.entity !== void 0 && o?.hass?.states) {
		let n = e.selector.entity?.domain, r = Array.isArray(n) ? n.map(String) : n ? [String(n)] : null, i = Object.keys(o.hass.states).filter((e) => !r || r.some((t) => e.startsWith(`${t}.`))).sort();
		return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
        ${m}
        <select
          class="ha-cfg-select"
          aria-invalid=${_}
          .value=${String(t ?? "")}
          @change=${(t) => a(e.name, t.target.value)}
        >
          <option value="">${l ? "— Entität wählen —" : "— Select Entity —"}</option>
          ${i.map((e) => {
			let n = o.hass?.states?.[e]?.attributes?.friendly_name;
			return w`<option value=${e} ?selected=${String(t ?? "") === e}>${n ? `${n} (${e})` : e}</option>`;
		})}
        </select>
        ${g}
      </div>
    `;
	}
	let y = e.selector?.number;
	if (e.type === "integer" || e.type === "float" || y) {
		let n = y?.min ?? e.valueMin, r = y?.max ?? e.valueMax, i = y?.step ?? (e.type === "float" ? .1 : 1), o = y?.unit_of_measurement, s = n !== void 0 && r !== void 0 && r > n, c = Number(t ?? n ?? 0);
		return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(`${u}${o ? ` (${o})` : ""}`, e)}${p}</div>
        ${m}
        <div class="ha-cfg-range-row">
          ${s ? w`
                <input
                  type="range"
                  min=${n}
                  max=${r}
                  step=${i}
                  .value=${String(c)}
                  @input=${(t) => a(e.name, Number(t.target.value))}
                />
              ` : E}
          <input
            class="ha-cfg-input"
            aria-invalid=${_}
            style=${s ? "max-width:110px" : ""}
            type="number"
            min=${n ?? E}
            max=${r ?? E}
            step=${i}
            .value=${String(t ?? "")}
            @input=${(t) => {
			let n = t.target.value;
			a(e.name, n === "" ? 0 : Number(n));
		}}
          />
        </div>
        ${g}
      </div>
    `;
	}
	if (e.selector?.object !== void 0) {
		let n = typeof t == "string" ? t : JSON.stringify(t ?? {}, null, 2), r = !1;
		if (typeof t == "string" && t.trim()) try {
			JSON.parse(t);
		} catch {
			r = !0;
		}
		return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
        ${m}
        <textarea
          class="ha-cfg-textarea"
          aria-invalid=${r || h ? "true" : "false"}
          rows="4"
          .value=${n}
          @change=${(t) => {
			let n = t.target.value;
			try {
				a(e.name, JSON.parse(n));
			} catch {
				a(e.name, n);
			}
		}}
        ></textarea>
        ${r ? w`<div class="ha-cfg-err" role="alert">${l ? "Ungültiges JSON-Format." : "Invalid JSON syntax."}</div>` : E}
        ${g}
      </div>
    `;
	}
	if (e.selector?.text?.multiline) return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
        ${m}
        <textarea
          class="ha-cfg-textarea"
          aria-invalid=${_}
          rows="3"
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        ></textarea>
        ${g}
      </div>
    `;
	if (e.selector?.time !== void 0) return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
        ${m}
        <input
          class="ha-cfg-input"
          aria-invalid=${_}
          type="time"
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        />
        ${g}
      </div>
    `;
	if (e.selector?.date !== void 0) return w`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
        ${m}
        <input
          class="ha-cfg-input"
          aria-invalid=${_}
          type="date"
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        />
        ${g}
      </div>
    `;
	let b = e.selector?.text?.type, te = b === "password" || /token|password|secret|api_key|passphrase/i.test(e.name), x = !!n.revealedSecrets?.[e.name], S = te && !x ? "password" : b === "url" || b === "email" ? b : "text";
	return w`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">${h_(u, e)}${p}</div>
      ${m}
      <div style="display:flex;gap:6px;align-items:center">
        <input
          class="ha-cfg-input"
          aria-invalid=${_}
          type=${S}
          autocomplete=${te ? "new-password" : "off"}
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        />
        ${te && o?.onToggleSecret ? w`
              <button
                type="button"
                class="ha-ui-btn"
                style="min-height:var(--faserf-tap-min,44px);padding:8px 12px;font-size:0.76rem;flex-shrink:0"
                @click=${() => o.onToggleSecret?.(e.name)}
              >
                ${x ? l ? "Verbergen" : "Hide" : l ? "Anzeigen" : "Show"}
              </button>
            ` : E}
      </div>
      ${g}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view/view.js
function __(e, t, n, r, i, a, o) {
	let s = a === "de", c = t.menu_options ?? [], l = Array.isArray(c) ? c.map((e) => [e, d_(e)]) : Object.entries(c).map(([e, t]) => [e, String(t)]);
	return w`
    <div class="ha-cfg-step-head">
      <div>
        <strong style="font-size:0.96rem">${r}</strong>
        ${i ? w`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${i}</div>` : E}
      </div>
      ${I(s ? "Aktion wählen" : "Choose Action", "accent")}
    </div>
    <div class="ha-cfg-menu-grid">
      ${l.map(([r, i]) => {
		let a = function(e, t, n, r, i) {
			return {
				label: t && r_(e, `step.${t}.menu_options.${n}`, i) || r,
				description: t ? r_(e, `step.${t}.menu_option_descriptions.${n}`, i) : void 0
			};
		}(e, t.step_id, r, i, n.liveTranslations);
		return w`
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
    ${(n.stepHistory?.length ?? 0) > 1 && o?.onBackStep ? w`
          <div class="ha-cfg-actions">
            <button type="button" class="ha-ui-btn" @click=${o.onBackStep}>
              ← ${s ? "Zurück" : "Back"}
            </button>
          </div>
        ` : E}
  `;
}
function e1(e, t, n, r, i, a, o) {
	let s = n_(o?.locale, o?.hass), c = s === "de", l = (e) => {
		o?.onNavigateHa ? o.onNavigateHa(e) : to(e);
	}, u = er(a), d = a ? w`
        <div class="ha-cfg-appearance-bar">
          <div class="ha-cfg-appearance-meta">
            <span>${c ? "Darstellung (dieses Gerät)" : "Appearance (this device)"}</span>
          </div>
          <faserf-theme-switch
            .theme=${u.theme}
            .oled=${u.oled}
            @change=${(e) => {
		tr(e.detail.theme, e.detail.oled, {
			root: a,
			persist: !0
		}), a.requestUpdate?.();
	}}
          ></faserf-theme-switch>
        </div>
      ` : E;
	if (t.loading) return w`${d}${ns(4, 54)}`;
	let f = t.entries ?? [];
	if (!f.length) return w`${d}${L({
		title: c ? "Keine Konfigurationseinträge gefunden" : "No Config Entries Found",
		subtitle: c ? `Richte ${e} unter Einstellungen → Geräte & Dienste ein.` : `Configure ${e} in Home Assistant Settings → Devices & Services.`,
		actionLabel: c ? "HA-Integrationen öffnen" : "Open HA Integrations",
		onAction: () => l(so(e))
	})}`;
	let p = f.find((e) => e.entry_id === t.selectedEntryId) ?? f[0], m = so(e, p.entry_id), h = t.flow, g = h?.data_schema ?? [], _ = h?.step_id ? o?.meta?.fieldDocs?.steps?.[h.step_id] : void 0, ee = function(e, t, n, r) {
		return t ? {
			title: r_(e, `step.${t}.title`, n) || r?.title,
			description: r_(e, `step.${t}.description`, n) || r?.description
		} : r ?? {};
	}(e, h?.step_id, t.liveTranslations, _), v = ee.title || (h?.step_id ? d_(h.step_id) : c ? "Optionen" : "Options"), y = p.state === "loaded" ? c ? "Geladen" : "Loaded" : p.state === "setup_retry" ? c ? "Wiederholen" : "Retrying" : p.state, b = (t.stepHistory?.length ?? 0) > 1 && !!o?.onBackStep, te = typeof window < "u" ? `${window.location.origin}${window.location.pathname}?tab=settings&config_entry=${encodeURIComponent(p.entry_id)}` : `?tab=settings&config_entry=${encodeURIComponent(p.entry_id)}`;
	return w`
    <div class="ha-tab-enter">
      ${d}
      ${es({
		eyebrow: c ? `Integrationseinstellungen • ${e}` : `Integration Settings • ${e}`,
		value: p.title || e,
		subtitle: `${c ? "Status" : "Entry state"}: ${y}${h?.step_id ? ` • ${c ? "Schritt" : "Step"}: ${v}` : ""}`,
		badge: I(y, p.state === "loaded" ? "pos" : "warn"),
		actions: w`
          ${o?.onReloadEntry ? w`
                <button
                  type="button"
                  class="ha-ui-btn"
                  ?disabled=${t.reloadingEntry}
                  @click=${() => o.onReloadEntry?.(p.entry_id)}
                >
                  ${t.reloadingEntry ? c ? "Lädt neu…" : "Reloading…" : c ? "Neu laden" : "Reload Entry"}
                </button>
              ` : E}
          ${o?.onCopyDeepLink ? w`
                <button
                  type="button"
                  class="ha-ui-btn"
                  title=${c ? "Direktlink zu diesen Einstellungen kopieren" : "Copy direct link to these settings"}
                  @click=${() => o.onCopyDeepLink?.(te)}
                >
                  ${c ? "Link" : "Copy Link"}
                </button>
              ` : E}
          ${o?.standalone ? E : w`
                <a
                  class="ha-ui-btn"
                  href=${m}
                  target="_top"
                  @click=${(e) => {
			o?.onNavigateHa && (e.preventDefault(), l(m));
		}}
                >
                  ${c ? "HA-Einstellungen ↗" : "HA Settings ↗"}
                </a>
              `}
        `
	})}

      ${f.length > 1 ? w`
            <div class="ha-glass-card">
              <label class="ha-cfg-label" for="ha-cfg-entry">${c ? "Konfigurationseintrag" : "Config Entry"}</label>
              <select
                id="ha-cfg-entry"
                class="ha-cfg-select"
                style="margin-top:6px"
                .value=${p.entry_id}
                @change=${(e) => i(e.target.value)}
              >
                ${f.map((e) => w`<option value=${e.entry_id}>${e.title}</option>`)}
              </select>
            </div>
          ` : E}

      <div class="ha-glass-card">
        ${h?.type === "create_entry" ? L({
		title: c ? "Einstellungen gespeichert" : "Settings Saved",
		subtitle: c ? "Deine Konfigurationsänderungen wurden übernommen." : "Your configuration changes have been applied.",
		actionLabel: c ? "Optionen erneut öffnen" : "Re-open Options",
		onAction: () => i(p.entry_id)
	}) : h?.type === "show_progress" ? L({
		title: c ? "Vorgang läuft…" : "Operation In Progress",
		subtitle: h.progress_action ? `${c ? "Schritt" : "Step"}: ${d_(h.progress_action)}` : c ? "Home Assistant wendet diese Einstellung gerade an…" : "Home Assistant is applying this configuration step…",
		actionLabel: c ? "Fortschritt prüfen" : "Check Progress",
		onAction: () => i(p.entry_id)
	}) : h?.type === "abort" ? L({
		title: c ? "Dialog abgebrochen" : "Options Flow Aborted",
		subtitle: a_(e, h.reason, t.liveTranslations, s),
		actionLabel: c ? "Neu starten" : "Restart Flow",
		onAction: () => i(p.entry_id)
	}) : h?.type === "menu" && h.menu_options ? __(e, h, t, v, ee.description, s, o) : g.length ? w`
                      <div class="ha-cfg-step-head">
                        <div>
                          <strong style="font-size:0.96rem">${v}</strong>
                          ${ee.description ? w`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${ee.description}</div>` : E}
                        </div>
                        <div class="ha-cfg-step-badges">
                          ${t.dirty ? I(c ? "Ungespeichert" : "Unsaved", "warn") : E}
                          ${(t.stepHistory?.length ?? 0) > 1 ? I(`${c ? "Schritt" : "Step"} ${t.stepHistory?.length}`, "accent") : E}
                        </div>
                      </div>
                      ${h?.errors?.base ? w`<div class="ha-cfg-err-banner" role="alert">${i_(e, h.errors.base, t.liveTranslations, s)}</div>` : E}
                      ${g.map((e) => g_(e, t.values[e.name], t, h?.step_id, h?.errors?.[e.name], n, o))}
                      ${t.error ? w`<div class="ha-cfg-err-banner" role="alert">${t.error}</div>` : E}
                      ${t.savedMsg ? w`<div class="ha-cfg-saved-banner">${t.savedMsg}</div>` : E}
                      <div class="ha-cfg-actions">
                        ${b ? w`
                              <button type="button" class="ha-ui-btn" ?disabled=${t.saving} @click=${o.onBackStep}>
                                ← ${c ? "Zurück" : "Back"}
                              </button>
                            ` : E}
                        <div class="ha-cfg-actions-right">
                          <button type="button" class="ha-ui-btn" ?disabled=${t.saving} @click=${() => i(p.entry_id)}>
                            ${c ? "Zurücksetzen" : "Reset"}
                          </button>
                          <button type="button" class="ha-ui-btn primary" ?disabled=${t.saving} @click=${r}>
                            ${t.saving ? c ? "Speichert…" : "Applying…" : c ? "Speichern & weiter" : "Save & Continue"}
                          </button>
                        </div>
                      </div>
                    ` : L({
		title: c ? "Keine Inline-Optionen verfügbar" : "No Inline Options Available",
		subtitle: c ? "Diese Integration nutzt entitätsbasierte oder Zero-Config-Einstellungen." : "This integration uses entity-based or zero-config settings.",
		actionLabel: c ? "In HA-Einstellungen öffnen" : "Open in HA Settings",
		onAction: () => l(m)
	})}
      </div>
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/controls.js
var t1 = o`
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
function n1(e) {
	return w`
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
        ${e.countLabel ? I(e.countLabel, "neutral") : E}
        ${e.rightSlot ?? E}
      </div>
      ${e.chips?.length && e.onChipChange ? w`
            <div class="ha-chip-row" role="tablist">
              ${e.chips.map((t) => w`
                  <button
                    type="button"
                    class="ha-chip ${e.activeChip === t.id ? "active" : ""}"
                    @click=${() => e.onChipChange?.(t.id)}
                  >
                    ${t.label}${t.count === void 0 ? "" : ` (${t.count})`}
                  </button>
                `)}
            </div>
          ` : E}
    </div>
  `;
}
function r1(e, t, n = "accent", r = 64) {
	let i = Math.max(0, Math.min(100, Number.isFinite(e) ? e : 0)), a = 2 * Math.PI * 24, o = a - i / 100 * a;
	return w`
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
function i1(e, t = "info", n, r, i) {
	return e ? w`
    <div class="ha-toast ${t === "info" ? "" : t}" role="status" aria-live="polite">
      <span>${e}</span>
      <div style="display:flex;align-items:center;gap:6px">
        ${n && r ? w`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>${n}</button>` : E}
        ${i ? w`<button class="ha-icon-btn" style="min-width:var(--faserf-tap-min,44px);min-height:var(--faserf-tap-min,44px)" aria-label="Dismiss" @click=${i}>✕</button>` : E}
      </div>
    </div>
  ` : E;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/overview-view-sections.js
function a1(e, t) {
	let n = e.toLowerCase();
	return n === "unavailable" || n === "unknown" || n === "error" || n === "problem" ? "neg" : n === "on" || n === "connected" || n === "ok" || n === "home" || n === "active" ? "pos" : n === "off" || n === "idle" || n === "standby" || n === "not_home" ? "neutral" : t === "update" && n === "on" ? "warn" : "accent";
}
function o1(e) {
	if (e == null) return "—";
	if (typeof e == "object") try {
		return JSON.stringify(e, null, 2);
	} catch {
		return String(e);
	}
	return String(e);
}
async function s1(e, t, n, r, i) {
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
function c1(e, t) {
	e && e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
async function l1(e, t) {
	try {
		await navigator.clipboard?.writeText(e), t.onNotify?.(`Copied ${e}`);
	} catch {
		t.onNotify?.(e);
	}
}
function u1(e, t, n, r, i, a) {
	if (!t || !e.callService || t.state === "unavailable") return E;
	let [o] = n.split(".");
	if (o === "switch" || o === "light" || o === "input_boolean") {
		let r = t.state === "on";
		return w`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void s1(e, n, r ? "turn_off" : "turn_on", {}, a)}
      >
        ${r ? "Turn Off" : "Turn On"}
      </button>
    `;
	}
	if (o === "button" || o === "input_button") return w`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void s1(e, n, "press", {}, a)}
      >
        Press
      </button>
    `;
	if (o === "select" && Array.isArray(t.attributes?.options)) {
		let r = t.attributes.options;
		return w`
      <select
        class="ha-ov-inline-input"
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void s1(e, n, "select_option", { option: t.target.value }, a)}
      >
        ${r.map((e) => w`<option value=${e} ?selected=${e === t.state}>${e}</option>`)}
      </select>
    `;
	}
	return o === "number" ? w`
      <input
        class="ha-ov-inline-input"
        type="number"
        min=${Number(t.attributes?.min ?? 0)}
        max=${Number(t.attributes?.max ?? 100)}
        step=${Number(t.attributes?.step ?? 1)}
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void s1(e, n, "set_value", { value: Number(t.target.value) }, a)}
      />
    ` : E;
}
function d1(e, t, n, r) {
	return w`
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
function f1(e, t, n, r, i) {
	let a = t[n.entity_id], o = n.entity_id.split(".")[0] || "entity", s = String(a?.attributes?.friendly_name || n.name || n.original_name || n.entity_id), c = a ? String(a.state) : "unknown", l = a?.attributes?.unit_of_measurement ? ` ${a.attributes.unit_of_measurement}` : "", u = !!r.expandedEntityIds[n.entity_id], d = Object.entries(a?.attributes ?? {}).filter(([e]) => e !== "friendly_name" && e !== "icon");
	return w`
    <div class="ha-ov-ent-row">
      <div class="ha-ov-ent-main">
        <div class="ha-ov-ent-info" style="cursor:pointer" @click=${(e) => c1(e.currentTarget, n.entity_id)}>
          <div class="ha-ov-ent-name">${s}</div>
          <div class="ha-ov-ent-id">${n.entity_id}</div>
        </div>
        <div class="ha-ov-ent-actions">
          ${e ? u1(e, a, n.entity_id, o, r.busyEntityId === n.entity_id, i) : E}
          ${I(`${c}${l}`, a1(c, o))}
          <button
            class="ha-ov-inline-btn"
            title="Copy Entity ID"
            @click=${() => void l1(n.entity_id, i)}
          >
            Copy ID
          </button>
          <button
            class="ha-ov-inline-btn"
            title="Open HA History & More Info"
            @click=${(e) => c1(e.currentTarget, n.entity_id)}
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
      ${u ? w`
            <div class="ha-ov-attr-box">
              ${d.length ? w`
                    <div class="ha-ov-attr-grid">
                      ${d.map(([e, t]) => w`
                          <div class="ha-ov-attr-item">
                            <span class="ha-ov-attr-k">${e}</span>
                            <span class="ha-ov-attr-v">${o1(t)}</span>
                          </div>
                        `)}
                    </div>
                  ` : w`<div style="font-size:0.78rem;color:var(--muted)">No extra attributes reported.</div>`}
            </div>
          ` : E}
    </div>
  `;
}
function p1(e, t, n, r, i, a, o) {
	let s = i === "__integration__" ? void 0 : n.devices[i];
	return w`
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
        ${I(`${a.length} entities`, "neutral")}
      </div>
      <div class="ha-ov-ent-list">
        ${a.map((t) => f1(e, r, t, n, o))}
      </div>
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/overview-view.js
var m1 = o`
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
async function h1(e, t) {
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
function g1(e, t, n, r, i) {
	if (n.loading && !n.entities.length) return w`<div class="ha-tab-enter">${i?.headerSlot ?? E}${ts(3, 92)}</div>`;
	if (n.error) return L({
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
	return w`
    <div class="ha-tab-enter">
      ${i?.headerSlot ?? es({
		eyebrow: t.domain,
		value: t.name,
		subtitle: `v${t.version} • ${n.entities.length} entities across ${f || 1} device(s)`,
		badge: I(c === 0 ? "Healthy" : `${c} Attention`, c === 0 ? "pos" : "warn"),
		actions: w`
          <button class="ha-ui-btn" @click=${r.onReload}>Refresh</button>
          ${r.onOpenSettings ? w`<button class="ha-ui-btn primary" @click=${r.onOpenSettings}>Settings</button>` : E}
        `
	})}

      ${d1(n, f, c, r)}

      ${i?.connectorsSlot ?? E}

      ${i?.beforeDevicesSlot ?? E}

      ${n1({
		query: n.query,
		placeholder: "Search entities, states, or IDs...",
		onQueryChange: (e) => r.onStateChange({ query: e }),
		chips: d,
		activeChip: n.platformFilter,
		onChipChange: (e) => r.onStateChange({ platformFilter: e })
	})}

      ${l.length ? Array.from(u.entries()).map(([i, o]) => p1(e, t, n, a, i, o, r)) : L({
		title: n.entities.length ? "No matching entities" : "No entities registered yet",
		subtitle: n.entities.length ? "Try clearing the search query or platform filter." : `Configure ${t.name} in Settings to add devices and entities.`,
		actionLabel: n.entities.length ? "Clear Filters" : r.onOpenSettings ? "Open Settings" : void 0,
		onAction: n.entities.length ? () => r.onStateChange({
			query: "",
			platformFilter: "all",
			onlyIssues: !1
		}) : r.onOpenSettings
	})}

      ${i?.afterDevicesSlot ?? E}
    </div>
  `;
}
// ../../repo-template/frontend-template/pwa-core/dist/offline-queue.js
var _1 = [
	"/auth/",
	"/health",
	"logs/client",
	"telemetry"
];
function e0() {
	return typeof globalThis.crypto?.randomUUID == "function" ? globalThis.crypto.randomUUID() : `faserf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
function t0(e, t) {
	typeof globalThis.window?.dispatchEvent == "function" && typeof CustomEvent == "function" && globalThis.window.dispatchEvent(new CustomEvent(e, { detail: t }));
}
var n0 = class {
	constructor(e = {}) {
		this.isFlushing = !1, this.lastDecision = null, this.lastDecisionTime = 0;
		let t = e.appId || "default";
		this.storageKey = `faserf_offline_queue:${t}`, this.maxItems = e.maxItems ?? 50, this.maxRetentionMs = e.maxRetentionMs ?? 3e5, this.baseBackoffMs = e.baseBackoffMs ?? 5e3, this.maxBackoffMs = e.maxBackoffMs ?? 3e5, this.decisionCooldownMs = e.decisionCooldownMs ?? 12e4, this.excludePatterns = e.excludePatterns ?? _1;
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
			id: e0(),
			url: e.url,
			method: t,
			data: r,
			params: e.params,
			headers: e.headers,
			timestamp: Date.now(),
			retries: 0,
			extendedRetention: !1
		};
		return n.push(i), this.write(n), t0("faserf:offline-queue-updated", {
			count: n.length,
			storageKey: this.storageKey
		}), i.id;
	}
	remove(e) {
		let t = this.read().filter((t) => t.id !== e);
		this.write(t), t0("faserf:offline-queue-updated", {
			count: t.length,
			storageKey: this.storageKey
		});
	}
	clear() {
		this.write([]), t0("faserf:offline-queue-updated", {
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
		r && (r.retries = (r.retries || 0) + 1, r.lastAttempt = t, this.write(n), t0("faserf:offline-queue-updated", {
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
		r && (this.write(i), t0("faserf:offline-queue-updated", {
			count: i.length,
			storageKey: this.storageKey
		}));
		for (let e of n) t0("faserf:offline-action-expired", {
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
					this.remove(i.id), n.succeeded += 1, t0("faserf:data-synchronized", {
						id: i.id,
						url: i.url,
						method: i.method
					});
				} catch (e) {
					this.incrementRetry(i.id, t);
					let r = r0(e);
					if (r === 502 || r === 503 || r === 504 || i0(e)) {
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
function r0(e) {
	if (typeof e == "object" && e) {
		let t = e;
		if (typeof t.status == "number") return t.status;
		if (typeof t.response?.status == "number") return t.response.status;
	}
	return null;
}
function i0(e) {
	return e instanceof Error ? e.code === "ERR_NETWORK" || e.name === "TypeError" || /network error|failed to fetch|load failed/i.test(e.message) : !1;
}
// ../../repo-template/frontend-template/pwa-core/dist/network-supervisor.js
var a0 = class {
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
}, o0 = class {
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
	}
}), Object.freeze({ type: "SKIP_WAITING" });
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/resilience.js
var s0 = class {
	constructor(e, t) {
		this.queue = new n0({ appId: `ha-${e}` }), this.perfEngine = new o0({ storageKey: `faserf_ha_perf:${e}` }), this.supervisor = new a0({ onStatusChange: (e) => t?.(this.buildState(e)) });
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
}, c0 = o`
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
`, l0 = [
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
], u0 = "faserf-theme", d0 = "faserf-oled";
function f0() {
	try {
		let e = globalThis.localStorage?.getItem(u0), t = globalThis.localStorage?.getItem(d0) === "1";
		if (e === "oled") return "oled";
		if (e === "dark" || e === "glass") return t ? "oled" : "dark";
		if (e === "auto") return "auto";
		if (e === "light" || e === "minimal") return "light";
	} catch {}
	return "auto";
}
function p0(e, t) {
	let n = e === "glass" || e === "oled" ? "dark" : e === "minimal" ? "light" : e, r = e === "oled";
	try {
		globalThis.localStorage?.setItem(u0, n), globalThis.localStorage?.setItem(d0, r ? "1" : "0");
	} catch {}
	return t && (t.setAttribute("data-faserf-theme", n), r ? t.setAttribute("data-faserf-oled", "") : t.removeAttribute("data-faserf-oled")), r ? "oled" : n;
}
var m0 = o`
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
    background: var(--ha-ui-gain, #10b981);
    transition: width 360ms var(--ha-ui-spring);
  }

  .ha-sts-fill.warn {
    background: var(--warn, #f59e0b);
  }

  .ha-sts-fill.neg {
    background: var(--ha-ui-loss, #ef4444);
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
    background: var(--accent, #03a9f4);
    color: var(--accent-fg, #ffffff);
    font: inherit;
    font-size: 0.88rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: var(--faserf-fab-shadow, 0 10px 28px rgba(3, 169, 244, 0.38));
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
    content: "â–¾";
    font-size: 0.82rem;
    transition: transform 160ms ease;
  }

  .ha-disclosure[open] > summary::after {
    transform: rotate(180deg);
  }
`;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/fintech-primitives.js
var h0 = class {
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
var g0 = o`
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
function _0(e, t) {
	let n = t.trim().toLowerCase();
	return n ? e.filter((e) => `${e.title} ${e.subtitle ?? ""} ${e.group ?? ""} ${e.keywords ?? ""}`.toLowerCase().includes(n)).slice(0, 25) : e.slice(0, 20);
}
var ev = /* @__PURE__ */ new WeakMap();
function tv(e, t, n) {
	if (n <= 0) return;
	let r = (t % n + n) % n;
	ev.set(e, r);
	let i = e.querySelectorAll("[role=\"option\"]");
	i.forEach((e, t) => {
		let n = t === r;
		e.classList.toggle("active", n), e.setAttribute("aria-selected", String(n)), n && e.scrollIntoView?.({ block: "nearest" });
	});
	let a = e.querySelector("[role=\"combobox\"]"), o = i[r];
	a && o?.id && a.setAttribute("aria-activedescendant", o.id);
}
function nv(e) {
	if (!e.open) return w`${E}`;
	let t = _0(e.items, e.query), n = Math.min(Math.max(0, e.activeIndex ?? 0), Math.max(0, t.length - 1)), r = "ha-cmd-listbox", i = t[n];
	return w`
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
          aria-activedescendant=${(i ? `ha-cmd-opt-${i.id}` : "") || E}
          class="ha-cmd-input"
          placeholder=${e.placeholder ?? "Search tabs, accounts, assets, actions..."}
          .value=${e.query}
          autofocus
          @input=${(t) => {
		let n = t.target.closest("dialog");
		n && ev.set(n, 0), e.onActiveIndexChange?.(0), e.onQuery(t.target.value);
	}}
          @keydown=${(r) => {
		let i = r.currentTarget.closest("dialog"), a = i ? ev.get(i) ?? n : n;
		if (r.key === "Escape") r.preventDefault(), e.onClose();
		else if (r.key === "ArrowDown" && t.length > 0) {
			r.preventDefault();
			let n = (a + 1) % t.length;
			i && tv(i, n, t.length), e.onActiveIndexChange?.(n);
		} else if (r.key === "ArrowUp" && t.length > 0) {
			r.preventDefault();
			let n = (a - 1 + t.length) % t.length;
			i && tv(i, n, t.length), e.onActiveIndexChange?.(n);
		} else if (r.key === "Home" && t.length > 0) r.preventDefault(), i && tv(i, 0, t.length), e.onActiveIndexChange?.(0);
		else if (r.key === "End" && t.length > 0) {
			r.preventDefault();
			let n = t.length - 1;
			i && tv(i, n, t.length), e.onActiveIndexChange?.(n);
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
        ${t.length === 0 ? w`<div class="ha-cmd-empty" role="status">${e.emptyText ?? "No matching results."}</div>` : t.map((t, r) => w`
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
                    ${t.subtitle || t.group ? w`<div class="ha-cmd-item-sub">${t.group ? `${t.group} · ` : ""}${t.subtitle ?? ""}</div>` : E}
                  </div>
                  ${t.rightText ? w`<span class="ha-cmd-kbd">${t.rightText}</span>` : E}
                </button>
              `)}
      </div>
    </dialog>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-base-helpers.js
function rv() {
	return {
		entities: [],
		devices: {},
		query: "",
		platformFilter: "all",
		expandedEntityIds: {}
	};
}
function iv() {
	return {
		subTab: "overview",
		readmeSectionId: "overview"
	};
}
function av() {
	return {
		status: "online",
		queuedCount: 0,
		secondsToRetry: 15,
		isRetrying: !1,
		lowPerf: !1
	};
}
function ov(e) {
	let t = e;
	return (t?.locale?.language ?? t?.language ?? "").toLowerCase().startsWith("de");
}
function sv(e, t, n, r, i, a) {
	let o = t?.path || (typeof window < "u" ? window.location.pathname : ""), s = typeof window < "u" ? window.location.search : "", c = typeof window < "u" ? window.location.hash : "", l = oo(e.panelConfig, s, o, c), u = !!l.entryId || /[?&](tab|view|config_entry|step)=/i.test(s) || /(config_entry=|tab=|settings|about)/i.test(c) || /\/(settings|config|about)\/?$/i.test(o);
	if (!a && !u) return {
		shouldApply: !1,
		tab: "",
		sysTab: "config",
		shouldLoadConfig: !1
	};
	let d = /[?&]tab=([a-z0-9_-]+)/i.exec(s)?.[1]?.toLowerCase(), f = n.map((e) => e.id.toLowerCase()), p = d && f.includes(d) ? d : l.tab, m = l.aboutSubTab || l.readmeSectionId ? {
		...l.aboutSubTab ? { subTab: l.aboutSubTab } : {},
		...l.readmeSectionId ? { readmeSectionId: l.readmeSectionId } : {}
	} : void 0, h = !(a || !r || p !== "system" || l.sysTab !== "config" || i.loading || i.entries && (!l.entryId || i.selectedEntryId === l.entryId));
	return {
		shouldApply: !0,
		tab: p,
		sysTab: l.sysTab,
		preferredEntryId: l.entryId,
		aboutPatch: m,
		shouldLoadConfig: h
	};
}
function cv(e, t, n, r, i) {
	return {
		tab: e,
		sysTab: t,
		entryId: e === "system" && t === "config" ? n ?? r : void 0,
		aboutSubTab: i.subTab,
		readmeSectionId: i.readmeSectionId
	};
}
function lv(e, t, n) {
	if (t.type === "form" || t.type === "menu") {
		let n = [...e.stepHistory ?? [], t.step_id || t.type], r = t.type === "form" ? e_(t) : e.initialValues;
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
function uv(e, t, n, r, i) {
	let a = e.panelConfig, o = a?.overviewMode !== "disabled", s = t.length === 0 && a?.customSubpage?.enabled !== !1, c = [], l = {
		id: "overview",
		label: i ? "Übersicht" : "Overview",
		badge: r || void 0,
		icon: T`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
	}, u = {
		id: "custom",
		label: a?.customSubpage?.label || "Details",
		icon: T`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.2 2.1 6.8L12 16l-6.6 4 2.1-6.8L2 9h7z"/></svg>`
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
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-base.js
var dv, fv = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, pv = class extends k {
	constructor() {
		super(...arguments), this.narrow = !1, this.standalone = !1, this._tab = "overview", this._sysTab = "config", this._toast = "", this._overview = rv(), this._about = iv(), this._cfg = { values: {} }, this._onLocationChanged = () => {
			this._applyRouteFromLocation(!1);
		}, this._resilienceState = av();
	}
	renderHomeSection() {
		return E;
	}
	renderCustomSection() {
		return E;
	}
	getDomainTabs() {
		return [];
	}
	get topBarActions() {
		return E;
	}
	get isGerman() {
		return ov(this.hass);
	}
	get panelIcon() {
		return T`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12h6M12 9v6"/></svg>`;
	}
	getOverviewSlots() {}
	_applyRouteFromLocation(e = !1) {
		let t = sv(this.repoMeta, this.route, this.getDomainTabs(), !!this.hass, this._cfg, e);
		t.shouldApply && (this._tab = t.tab, this._sysTab = t.sysTab, this._preferredEntryId = t.preferredEntryId, t.aboutPatch && (this._about = {
			...this._about,
			...t.aboutPatch
		}), t.shouldLoadConfig && this._loadConfig(t.preferredEntryId));
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.repoMeta;
		ro(this), this._about = {
			...this._about,
			readmeSectionId: e.readmeSections[0]?.id ?? "overview"
		}, this._applyRouteFromLocation(!0), typeof window < "u" && (window.addEventListener("location-changed", this._onLocationChanged), window.addEventListener("popstate", this._onLocationChanged)), this._resilience = new s0(e.domain ?? "panel", (e) => {
			this._resilienceState = e, this.classList.toggle("faserf-low-perf", e.lowPerf);
		}), this._resilience.start((e) => {
			this._resilienceState = e, this.classList.toggle("faserf-low-perf", e.lowPerf);
		});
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
		(this._cfg.stepHistory ?? []).length <= 1 || this._loadConfig(this._cfg.selectedEntryId ?? this._preferredEntryId);
	}
	async _loadOverview() {
		if (this.hass) {
			this._overview = {
				...this._overview,
				loading: !0,
				error: ""
			};
			try {
				let e = await h1(this.hass, this.repoMeta.domain);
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
	_syncUrl() {
		co(cv(this._tab, this._sysTab, this._cfg.selectedEntryId, this._preferredEntryId, this._about));
	}
	_openSystem(e = "config", t) {
		this._tab = "system", this._sysTab = e, t && (this._preferredEntryId = t), this._syncUrl(), e === "config" && this.hass && (!this._cfg.entries || t) && !this._cfg.loading && this._loadConfig(t ?? this._preferredEntryId), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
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
				let t = await s_(this.hass, this.repoMeta.domain, e, {
					entries: this._cfg.entries,
					liveTranslations: this._cfg.liveTranslations
				});
				this._cfg = {
					...this._cfg,
					...t
				}, this._tab === "system" && this._sysTab === "config" && this._syncUrl();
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
				let n = await c_(this.hass, t, e ?? this._cfg.values, e ? void 0 : this._cfg.flow?.data_schema);
				this._cfg = lv(this._cfg, n, this.isGerman);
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
				await u_(this.hass, e), this.showToast("Integration entry reloaded."), await this._loadConfig(e), await this._loadOverview();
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
			let e = await as(this.repoMeta.githubRepo, !1, this.hass);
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
		let e = this.repoMeta, t = e.panelConfig, { tabs: n, overviewEnabled: r, customEnabled: i, defaultTab: a, activeDomainTab: o, activePrimary: s } = uv(e, this.getDomainTabs(), this._tab, this._overview.entities.length, this.isGerman), c = this.panelIcon, l = this.topBarActions;
		return w`
      ${io({
			host: this,
			title: e.name || t?.title || e.domain,
			icon: c,
			standalone: this.standalone,
			actions: l === E ? void 0 : l,
			showBack: !this.standalone && this._tab !== a,
			onBack: () => {
				this._tab = a, this._syncUrl();
			}
		})}
      <div class="ha-content">
        ${this._tab === "overview" && r ? w`
              ${this.renderHomeSection()}
              ${g1(this.hass, e, this._overview, this.getOverviewCallbacks(), this.getOverviewSlots())}
            ` : o ? w`${o.render()}` : this._tab === "custom" && i ? w`${this.renderCustomSection()}` : w`
                  <div class="ha-subtabs">
                    <button
                      class="ha-subtab ${this._sysTab === "config" ? "active" : ""}"
                      @click=${() => this._openSystem("config")}
                    >
                      ${this.isGerman ? "Einstellungen" : "Settings"}
                    </button>
                    <button
                      class="ha-subtab ${this._sysTab === "about" ? "active" : ""}"
                      @click=${() => this._openSystem("about")}
                    >
                      ${this.isGerman ? "Über & README" : "About & README"}
                    </button>
                  </div>
                  ${this._sysTab === "config" ? e1(e.domain, this._cfg, (e, t) => {
			let n = {
				...this._cfg.values,
				[e]: t
			};
			this._cfg = {
				...this._cfg,
				values: n,
				dirty: _g(this._cfg.initialValues, n)
			};
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e), this, {
			meta: e,
			hass: this.hass,
			locale: this.isGerman ? "de" : "en",
			standalone: this.standalone,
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
			onBackStep: () => this._goBackConfigStep(),
			onOpenReadme: (e) => {
				this._about = {
					...this._about,
					subTab: "readme",
					readmeSectionId: e
				}, this._openSystem("about");
			},
			onReloadEntry: (e) => void this._reloadEntry(e),
			onNavigateHa: (e) => to(e),
			onCopyDeepLink: (e) => void this.copyText(e)
		}) : os(e, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, this._syncUrl(), e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues(), {
			locale: this.isGerman ? "de" : "en",
			standalone: this.standalone,
			onNavigateHa: (e) => to(e),
			onCopyText: (e) => void this.copyText(e),
			onOpenSettings: () => this._openSystem("config")
		})}
                `}
      </div>
      ${this._toast ? i1(this._toast, "info", void 0, void 0, () => {
			this._toast = "";
		}) : E}
      ${ao(n, s, (e) => {
			this._tab = e, this._syncUrl();
		}, "Navigation", {
			active: this._tab === "system",
			label: this.isGerman ? "Einstellungen & Über" : "Settings & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
    `;
	}
};
dv = pv, dv.baseStyles = [
	m0,
	eo,
	_o,
	t1,
	m1,
	go,
	gg,
	c0
], fv([A({ attribute: !1 })], pv.prototype, "hass", void 0), fv([A({ attribute: !1 })], pv.prototype, "route", void 0), fv([A({ type: Boolean })], pv.prototype, "narrow", void 0), fv([A({ type: Boolean })], pv.prototype, "standalone", void 0), fv([j()], pv.prototype, "_tab", void 0), fv([j()], pv.prototype, "_sysTab", void 0), fv([j()], pv.prototype, "_preferredEntryId", void 0), fv([j()], pv.prototype, "_toast", void 0), fv([j()], pv.prototype, "_overview", void 0), fv([j()], pv.prototype, "_about", void 0), fv([j()], pv.prototype, "_cfg", void 0), fv([j()], pv.prototype, "_resilienceState", void 0), o`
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
var mv, hv = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, gv = class extends k {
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
			let e = er(this), t = _n(e.theme, this.hass, this);
			tr(e.theme, e.oled, {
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
mv = gv, mv.styles = [m0, o`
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
    `], hv([A({ attribute: !1 })], gv.prototype, "hass", void 0), hv([j()], gv.prototype, "_config", void 0), o`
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
var _v = o`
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
function ey(e) {
	let t = e.filter((e) => e.pct !== void 0 || e.exhausted || e.blocked);
	return t.length ? w`
    <div class="ha-quota-buckets">
      ${t.map((e) => {
		let t = e.pct !== null && e.pct !== void 0, n = e.blocked || e.exhausted ? 0 : t ? Math.max(0, Math.min(100, Number(e.pct))) : 0, r = e.blocked || e.exhausted || t && n < 15 ? "neg" : t && n < 40 ? "warn" : "", i = e.blocked || e.exhausted ? "0%" : t ? `${n.toFixed(0)}%` : "—";
		return w`
          <div class="ha-quota-bucket">
            <div class="ha-quota-bucket-head">
              <span>${e.label}</span>
              <span style="display:inline-flex;align-items:center;gap:8px">
                ${e.resetText ? w`<span>${e.resetText}</span>` : E}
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
  ` : w``;
}
function ty(e, t = "No data yet.") {
	if (!e.length) return w`<div style="font-size:0.8rem;color:var(--muted)">${t}</div>`;
	let n = Math.max(1, ...e.map((e) => e.value));
	return w`
    <div class="ha-breakdown-list">
      ${e.map((e) => {
		let t = Math.max(2, Math.round(e.value / n * 100));
		return w`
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
function ny(e) {
	if (!e.length) return w`<div style="font-size:0.8rem;color:var(--muted)">No recent activity recorded.</div>`;
	let t = Math.max(1, ...e.map((e) => e.value));
	return w`
    <div class="ha-spark-bars" role="img" aria-label="Daily activity chart">
      ${e.map((e) => {
		let n = Math.max(e.value > 0 ? 12 : 3, Math.round(e.value / t * 100));
		return w`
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
var ry = class extends k {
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
		return w`
      <div class="scrum-wrap">
        <div class="ha-glass-card scrum-bar">
          <div class="agy-u-e19c0e">
            ${this._offline ? I("Add-on Scrum Offline", "warn") : I(`DB: ${this._dbBackend.toUpperCase()}`, "pos")}
            ${I(`OmniRoute: ${this._omniAvailable ? this._settings.omnifilter_enabled ? "ON" : "OFF" : "Offline"}`, this._omniAvailable && this._settings.omnifilter_enabled ? "pos" : "neutral")}
            ${I(`24/7: ${this._settings.auto_dispatch_enabled ? "ON" : "OFF"}`, this._settings.auto_dispatch_enabled ? "pos" : "neutral")}
          </div>
          <div class="agy-u-ab9fcd">
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { omnifilter_enabled: !this._settings.omnifilter_enabled })}>Toggle OmniFilter</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { auto_dispatch_enabled: !this._settings.auto_dispatch_enabled })}>Toggle 24/7</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._err ? w`<div class="ha-glass-card agy-u-fd3d55">${this._err}</div>` : ""}

        <div class="ha-glass-card scrum-form">
          <div class="scrum-row">
            <input class="scrum-input" placeholder="Title (optional)" .value=${this._title} @input=${(e) => this._title = e.target.value} />
            <select class="scrum-select" .value=${this._repo} @change=${(e) => this._repo = e.target.value}>
              <option value="">(Active Workspace)</option>
              ${this._repos.map((e) => w`<option value=${e.path}>${e.name} (${e.branch}${e.dirty ? "*" : ""})</option>`)}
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
			return w`
              <div class="scrum-col">
                <div class="agy-u-e5a515">${e.label} (${t.length})</div>
                ${t.map((e) => w`
                  <div class="scrum-card">
                    <div class="agy-u-552a27">
                      <strong>${e.priority} · ${e.title}</strong>
                      <span>${e.status}</span>
                    </div>
                    <div class="scrum-meta">
                      <span>${(e.repo_path || "default").split("/").pop()}</span>
                      <span>${e.model}/${e.thinking_level}</span>
                    </div>
                    <div class="agy-u-a3defb">${e.prompt}</div>
                    ${(e.subtasks || []).map((e) => w`<div class="scrum-meta">↳ ${e.prompt} (${e.status})</div>`)}
                    <div class="sub-row">
                      <input class="scrum-input" placeholder="Add subtask..." .value=${this._subInputs[e.task_id] || ""} @input=${(t) => this._subInputs = {
				...this._subInputs,
				[e.task_id]: t.target.value
			}} />
                      <button class="ha-ui-btn" @click=${() => void this._addSubtask(e.task_id)}>+Sub</button>
                    </div>
                    <div class="scrum-actions">
                      ${e.status === "running" ? "" : w`<button class="ha-ui-btn" @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(e.task_id)}/dispatch`)}>Run</button>`}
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
}, Q = (ry.styles = [
	m0,
	_o,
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
], ry);
Z([A({ attribute: !1 })], Q.prototype, "hass", void 0), Z([j()], Q.prototype, "_tasks", void 0), Z([j()], Q.prototype, "_repos", void 0), Z([j()], Q.prototype, "_settings", void 0), Z([j()], Q.prototype, "_dbBackend", void 0), Z([j()], Q.prototype, "_omniAvailable", void 0), Z([j()], Q.prototype, "_offline", void 0), Z([j()], Q.prototype, "_busy", void 0), Z([j()], Q.prototype, "_err", void 0), Z([j()], Q.prototype, "_title", void 0), Z([j()], Q.prototype, "_repo", void 0), Z([j()], Q.prototype, "_prio", void 0), Z([j()], Q.prototype, "_model", void 0), Z([j()], Q.prototype, "_thinking", void 0), Z([j()], Q.prototype, "_prompt", void 0), Z([j()], Q.prototype, "_subInputs", void 0), Q = Z([en("agy-scrum-tab")], Q);
// \0virtual:ha-repo-meta
var iy = {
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
			id: "website-live-demo-documentation",
			title: "📖 Website, Live Demo & Documentation",
			html: "<p>&gt; Explore the website &amp; interactive documentation at <strong><a href=\"https://faserf.github.io/ha-agy-headless/\" target=\"_blank\" rel=\"noopener noreferrer\">https://faserf.github.io/ha-agy-headless/</a></strong> — featuring full-text search, dark/light mode, configuration guides, and FAQ.</p>\n<p><a href=\"https://faserf.github.io/ha-agy-headless/security/\" target=\"_blank\" rel=\"noopener noreferrer\">🛡️ Security</a> · <a href=\"https://faserf.github.io/ha-agy-headless/android17-avf/\" target=\"_blank\" rel=\"noopener noreferrer\">📄 Android17 Avf</a> · <a href=\"https://faserf.github.io/ha-agy-headless/mcp/\" target=\"_blank\" rel=\"noopener noreferrer\">📄 Mcp</a></p>"
		},
		{
			id: "architecture-overview",
			title: "🏗️ Architecture Overview",
			html: "<p>Universal Home Assistant integration for Antigravity Headless add-on and remote instances (<code>v0.2.0</code>)</p>\n<ul>\n<li><strong>Type:</strong> <code>ha-integration</code></li>\n<li><strong>Repository:</strong> <code>https://github.com/FaserF/ha-agy-headless</code></li>\n<li><strong>HA Domain:</strong> <code>agy_headless</code> (<code>local_polling</code>)</li>\n</ul>"
		},
		{
			id: "prerequisites",
			title: "📋 Prerequisites",
			html: "<ul>\n<li>Home Assistant <code>2024.12.0+</code></li>\n<li>HACS / Home Assistant Marketplace (recommended) or manual copy</li>\n</ul>"
		},
		{
			id: "quickstart",
			title: "🚀 Quickstart",
			html: "<p>1. Install via <strong>Home Assistant Marketplace (fka HACS)</strong> or copy <code>custom_components/agy_headless</code> into your HA <code>/config/custom_components/</code>.</p>\n<p>2. Restart Home Assistant.</p>\n<p>3. Go to <strong>Settings → Devices &amp; Services → Add Integration</strong> and select <strong>Antigravity Headless</strong>.</p>"
		},
		{
			id: "configuration",
			title: "⚙️ Configuration",
			html: "<p>| Key | Scope | Type | Description |</p>\n<p>| :--- | :--- | :--- | :--- |</p>\n<p>| <code>name</code> | <code>config:user</code> | <code>string/auto</code> | Instance Name |</p>\n<p>| <code>instance_type</code> | <code>config:user</code> | <code>string/auto</code> | Instance Type (addon or remote) |</p>\n<p>| <code>addon_slug</code> | <code>config:user</code> | <code>string/auto</code> | Supervisor Add-on Slug |</p>\n<p>| <code>status_url</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Remote Status URL (optional for add-on) |</p>\n<p>| <code>api_token</code> | <code>config:user, config:reauth_confirm, options:settings</code> | <code>string/auto</code> | Bearer API Token (optional) |</p>\n<p>| <code>enable_quota_probe</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Enable Quota &amp; ToS Monitoring |</p>\n<p>| <code>health_scan_interval</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Local Health Scan Interval (seconds, min 30) |</p>\n<p>| <code>quota_scan_interval</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Local Status &amp; Quota Scan Interval (seconds, min 30) |</p>\n<p>| <code>refresh_cooldown</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Manual Refresh Cooldown (seconds, min 15) |</p>\n<p>| <code>negative_cache_seconds</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Negative Error Backoff Cache (seconds) |</p>\n<p>| <code>jitter_seconds</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Random Polling Jitter (seconds) |</p>\n<p>| <code>fallback_provider</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Fallback Provider Name |</p>\n<p>| <code>allow_free_accounts</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Allow Free-Tier Accounts for Auto-Switch |</p>\n<p>| <code>free_tier_scan_interval</code> | <code>config:user, options:settings</code> | <code>string/auto</code> | Free-Tier Re-Check Interval (seconds, default 7d) |</p>\n<p>| <code>cluster_enabled</code> | <code>config:zeroconf_confirm, options</code> | <code>boolean</code> | Include node in cluster token sync &amp; rebalance (<code>false</code> by default for auto-discovered LAN/Android nodes) |</p>\n<p>| <code>oauth_json</code> | <code>config:reauth_confirm</code> | <code>string/auto</code> | OAuth Token JSON (optional) |</p>\n<p>| <code>privacy_accepted</code> | <code>config:privacy</code> | <code>string/auto</code> | I understand and accept this data processing |</p>\n<p>| <code>sentinel_issues_opt_in</code> | <code>config:privacy</code> | <code>string/auto</code> | Optional: Share redacted error &amp; diagnostic reports via HA Sentinel |</p>\n<p>| <code>sentinel_analytics_opt_in</code> | <code>config:privacy</code> | <code>string/auto</code> | Optional: Share anonymous usage counters via HA Sentinel |</p>\n<p>| <code>auto_sync_integrations</code> | <code>options:integrations</code> | <code>option</code> | Auto-Sync Companion Configs on Startup |</p>\n<p>| <code>mcphub_enabled</code> | <code>options:integrations</code> | <code>option</code> | Enable ha-mcphub Sync |</p>\n<p>| <code>mcphub_url</code> | <code>options:integrations</code> | <code>option</code> | MCPHub API URL |</p>\n<p>| <code>REDACTED_SECRET_19787</code> | <code>options:integrations</code> | <code>option</code> | MCPHub API Key |</p>\n<p>| <code>paseo_enabled</code> | <code>options:integrations</code> | <code>option</code> | Enable Paseo Add-on Sync |</p>\n<p>| <code>paseo_url</code> | <code>options:integrations</code> | <code>option</code> | Paseo API URL |</p>\n<p>| <code>paseo_api_key</code> | <code>options:integrations</code> | <code>option</code> | Paseo API Key |</p>\n<p>| <code>login_oauth_json</code> | <code>options:accounts</code> | <code>option</code> | Sign In via OAuth Token JSON (optional) |</p>\n<p>| <code>logout_account</code> | <code>options:accounts</code> | <code>option</code> | Log Out Google Account |</p>"
		},
		{
			id: "fleet-admin-control-center-auto-discovery-v0-2-0",
			title: "🎛️ Fleet Admin Control Center & Auto-Discovery (`v0.2.0`)",
			html: "<ul>\n<li><strong>Admin Tab</strong>: Centralized sidebar tab to select any node, rename <code>AGY_REMOTE_NAME</code> (synced to HA config entry title), force live quota checks, switch accounts, toggle <code>cluster_enabled</code> and <strong>Primary Cluster Server</strong> (<code>is_primary_node</code>: highest priority for the sole ready account &amp; highest-value tier <code>Ultra &gt; Pro &gt; Pro Trial &gt; Plus &gt; Free</code>), edit AGY CLI <code>settings.json</code>, manage plugins/skills, and add/toggle/remove MCP servers.</li>\n<li><strong>Zeroconf / mDNS Auto-Discovery</strong>: Automatically discovers <code>_agy-headless._tcp.local.</code> nodes (e.g., Android 17+ AVF devices) on the local LAN and connects them with <strong>Cluster Participation disabled by default</strong>.</li>\n<li><strong>Remote Headless Update Entity</strong>: <code>AgyHeadlessUpdateEntity</code> supports <code>INSTALL | PROGRESS | RELEASE_NOTES</code> for triggering remote OTA/bundle updates on non-addon nodes alongside <code>AgyCliUpdateEntity</code>.</li>\n<li><strong>Opt-In Fleet MCP Server (<code>/api/agy_headless/mcp</code>)</strong>: Enable <code>mcp_enabled</code> in <strong>Configure → Polling, Intervals &amp; Endpoints</strong> to expose unified multi-node status, quota/ready ETAs, account switching, cluster sync, smart routing (<code>agy_fleet_route_task</code>), chat control (<code>agy_fleet_chat</code>), and supervision (<code>agy_fleet_supervise</code>) via stateless Streamable HTTP MCP. See [<code>docs/mcp.md</code>](docs/mcp.md).</li>\n<li><strong>A2A Endpoint (<code>/api/agy_headless/a2a</code>)</strong>: Public secret-free discovery at <code>GET /api/agy_headless/.well-known/agent-card.json</code> and authenticated JSON-RPC 2.0 orchestration at <code>POST /api/agy_headless/a2a</code> (<code>agents/discover</code>, <code>agents/status</code>, <code>tasks/send</code>, <code>tasks/get</code>, <code>a2a_orchestrate</code>).</li>\n<li><strong>Central Fleet Supervisor</strong>: Singleton coordinator monitoring all <code>agy_headless</code> and <code>paseo</code> nodes for quota failover (respecting <code>excluded_accounts</code>), context auto-compaction, OmniRoute auto-replies for non-destructive idle questions (firing <code>agy_headless_approval_required</code> on destructive prompts), and bounded transient error self-healing (<code>agy_headless.run_supervisor_tick</code>).</li>\n<li><strong>Hardware- &amp; Quota-Aware Smart Router</strong>: <code>agy_headless.route_task</code> ranks live <code>agy_headless</code> and <code>paseo</code> nodes by health, quota, RAM/CPU/disk/battery/thermal telemetry, and <code>preferred_domains</code>, with optional <code>auto_wake</code>, <code>auto_compact</code>, and <code>dry_run</code>.</li>\n<li><strong>Companion <code>agy-fleet</code> Plugin</strong>: Pairs directly with the <code>/api/agy_headless/mcp</code> and <code>/api/agy_headless/a2a</code> endpoints for IDE/CLI fleet orchestration.</li>\n</ul>"
		},
		{
			id: "services-endpoints",
			title: "🔌 Services & Endpoints",
			html: "<p><strong>Home Assistant Services:</strong> <code>agy_headless.add_scrum_subtask</code>, <code>agy_headless.analyze_camera</code>, <code>agy_headless.checkpoint_context</code>, <code>agy_headless.cleanup_ha_chats</code>, <code>agy_headless.cleanup_sessions</code>, <code>agy_headless.compact_session</code>, <code>agy_headless.create_scrum_task</code>, <code>agy_headless.dispatch_thread</code>, <code>agy_headless.execute_ai_task</code>, <code>agy_headless.generate_home_briefing</code>, <code>agy_headless.generate_image</code>, <code>agy_headless.handoff_to_paseo</code>, <code>agy_headless.new_ha_chat</code>, <code>agy_headless.refresh_quota</code>, <code>agy_headless.restart_instance</code>, <code>agy_headless.resume_task</code>, <code>agy_headless.rotate_account</code>, <code>agy_headless.route_task</code>, <code>agy_headless.run_supervisor_tick</code>, <code>agy_headless.schedule_routine</code>, <code>agy_headless.suggest_automations</code>, <code>agy_headless.wake_node</code></p>"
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
					idle_auto_reply_minutes: "Idle Threshold Before Auto-Reply (minutes)",
					omniroute_model: "OmniRoute Model for Auto-Reply",
					auto_compact_enabled: "Enable Automatic Session Compaction",
					compact_threshold_pct: "Context Compaction Threshold (%)",
					auto_heal_errors: "Enable Transient Error Self-Healing",
					max_auto_retries: "Max Auto-Retries Per Session/Hour",
					excluded_accounts: "Excluded Accounts (comma-separated emails)",
					preferred_domains: "Preferred Domain Tags (comma-separated)"
				},
				dataDescriptions: {},
				title: "Configure Antigravity Headless",
				description: "{start_banner}\n\nMonitor the Home Assistant Antigravity Headless App or any remote headless instance."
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
				data: {
					privacy_accepted: "I understand and accept this data processing",
					sentinel_issues_opt_in: "Optional: Share redacted error & diagnostic reports via HA Sentinel",
					sentinel_analytics_opt_in: "Optional: Share anonymous usage counters via HA Sentinel"
				},
				dataDescriptions: {},
				title: "Data Processing & Privacy",
				description: "**{integration_name}** — Transparency Summary:\n\n- **Data processed:** {data_scope}\n- **External APIs / Data sources:** {external_apis}\n- **Destination:** {destination}\n- **Update frequency:** {frequency}\n- **Local storage:** {storage}\n\n{sentinel_status_hint}"
			},
			zeroconf_confirm: {
				data: {
					name: "Node Name",
					cluster_enabled: "Enable Cluster Participation"
				},
				dataDescriptions: {},
				title: "Discovered Antigravity Node: {name}",
				description: "Connect to **{name}** at `{url}`. Cluster sync is disabled by default for auto-discovered devices and can be enabled anytime in the Admin tab."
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
					idle_auto_reply_minutes: "Idle Threshold Before Auto-Reply (minutes)",
					omniroute_model: "OmniRoute Model for Auto-Reply",
					auto_compact_enabled: "Enable Automatic Session Compaction",
					compact_threshold_pct: "Context Compaction Threshold (%)",
					auto_heal_errors: "Enable Transient Error Self-Healing",
					max_auto_retries: "Max Auto-Retries Per Session/Hour",
					excluded_accounts: "Excluded Accounts (comma-separated emails)",
					preferred_domains: "Preferred Domain Tags (comma-separated)"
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
			idle_auto_reply_minutes: "Idle Threshold Before Auto-Reply (minutes)",
			omniroute_model: "OmniRoute Model for Auto-Reply",
			auto_compact_enabled: "Enable Automatic Session Compaction",
			compact_threshold_pct: "Context Compaction Threshold (%)",
			auto_heal_errors: "Enable Transient Error Self-Healing",
			max_auto_retries: "Max Auto-Retries Per Session/Hour",
			excluded_accounts: "Excluded Accounts (comma-separated emails)",
			preferred_domains: "Preferred Domain Tags (comma-separated)",
			oauth_json: "OAuth Token JSON (optional)",
			privacy_accepted: "I understand and accept this data processing",
			sentinel_issues_opt_in: "Optional: Share redacted error & diagnostic reports via HA Sentinel",
			sentinel_analytics_opt_in: "Optional: Share anonymous usage counters via HA Sentinel",
			cluster_enabled: "Enable Cluster Participation",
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
// panel/src/admin-actions.ts
function ay(e) {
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
async function oy(e, t) {
	let n = t || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && n) {
		e._selectedEntryId = n, e._adminLoading = !0, e._adminError = "";
		try {
			let t = ay(await e.hass.callWS({
				type: "agy_headless/node_settings_get",
				entry_id: n
			}) ?? {});
			e._adminSettings = t, e._adminRenameDraft = t.remote_name || e._activeInst?.name || "", e._adminCliJson = JSON.stringify(t.agy, null, 2);
		} catch (t) {
			e._adminError = t instanceof Error ? t.message : String(t);
		} finally {
			e._adminLoading = !1;
		}
	}
}
async function sy(e, t, n) {
	let r = t || e._selectedEntryId || e._activeInst?.entry_id, i = (n ?? e._adminRenameDraft ?? "").trim();
	if (e.hass && r && i) {
		e._adminSaving = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/node_rename",
				entry_id: r,
				remote_name: i
			}), e._msg = `Renamed node to "${i}".`, await e._load(!0), await oy(e, r);
		} catch (t) {
			e._err = `Rename failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._adminSaving = !1;
		}
	}
}
async function cy(e, t, n) {
	let r = n || e._selectedEntryId || e._activeInst?.entry_id;
	if (e.hass && r) {
		e._adminSaving = !0, e._err = "";
		try {
			await e.hass.callWS({
				type: "agy_headless/node_settings_set",
				entry_id: r,
				patch: t
			}), e._msg = "Node settings updated.", "cluster_enabled" in t && await e._load(!0), await oy(e, r);
		} catch (t) {
			e._err = `Update failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._adminSaving = !1;
		}
	}
}
async function ly(e, t, n = {}, r) {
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
			e._msg = r ? String(r) : `Action ${t} completed.`, await oy(e, i);
		} catch (t) {
			e._err = `Action failed: ${t instanceof Error ? t.message : String(t)}`;
		} finally {
			e._adminSaving = !1;
		}
	}
}
async function uy(e, t) {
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
async function dy(e, t) {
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
async function fy(e, t) {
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
async function py(e, t, n = !1) {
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
// panel/src/panel-actions.ts
async function my(e, t) {
	if (e.hass) {
		e._cfg = {
			...e._cfg,
			loading: !0,
			error: "",
			savedMsg: ""
		};
		try {
			let n = await s_(e.hass, iy.domain, t);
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
async function hy(e, t) {
	let n = e._cfg.flow?.flow_id;
	if (e.hass && n) {
		e._cfg = {
			...e._cfg,
			saving: !0,
			error: "",
			savedMsg: ""
		};
		try {
			let r = await c_(e.hass, n, t ?? e._cfg.values);
			if (r.type === "form" || r.type === "menu") {
				let t = [...e._cfg.stepHistory ?? [], r.step_id || r.type];
				e._cfg = {
					...e._cfg,
					saving: !1,
					flow: r,
					stepHistory: t,
					values: r.type === "form" ? e_(r) : e._cfg.values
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
async function gy(e, t) {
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
async function _y(e, t) {
	if (e.hass) {
		e._cfg = {
			...e._cfg,
			reloadingEntry: !0,
			error: ""
		};
		try {
			await u_(e.hass, t), await e._loadConfig(t);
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
async function e2(e) {
	e._about = {
		...e._about,
		issuesLoading: !0,
		issuesError: ""
	};
	try {
		let t = await as(iy.githubRepo);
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
async function t2(e, t = !1) {
	if (e.hass) {
		t || (e._busy = !0), e._err = "";
		try {
			e._snap = await e.hass.callWS({ type: "agy_headless/snapshot" }), !e._selectedEntryId && e._snap.instances.length && (e._selectedEntryId = e._snap.instances[0].entry_id), e._tab === "quotapool" && (e._loadQuotaNap("status"), e._loadUsage());
		} catch (n) {
			t || (e._err = `Failed to load snapshot: ${n instanceof Error ? n.message : String(n)}`);
		} finally {
			t || (e._busy = !1);
		}
	}
}
async function n2(e) {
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
async function r2(e) {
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
async function i2(e, t) {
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
var a2 = {
	apt: "APT",
	pip: "pip",
	npm: "npm",
	tool: "CLI"
};
function o2(e) {
	if (!e || e <= 0) return "never checked";
	let t = Math.max(0, Math.round((Date.now() / 1e3 - e) / 60));
	if (t < 1) return "just now";
	if (t < 60) return `${t}m ago`;
	let n = Math.round(t / 60);
	return n < 48 ? `${n}h ago` : `${Math.round(n / 24)}d ago`;
}
function s2(e) {
	if (!e || !e.checked_at) return I("OS Unknown", "neutral");
	if (e.in_progress) return I("OS Updating…", "accent");
	let t = Number(e.pending_count ?? 0);
	return t <= 0 ? I("OS Up to date", "pos") : e.skipped ? I(`${t} OS Skipped`, "neutral") : I(t === 1 ? "1 OS Update" : `${t} OS Updates`, "warn");
}
function c2(e) {
	let { instance: t, busy: n } = e, r = t.os_updates, i = Number(r?.pending_count ?? 0), a = !!r?.skipped, o = !!r?.in_progress, s = r?.updates ?? [], c = r?.warnings ?? [], l = r?.last_install, u = n || o || !t.healthy;
	return w`
    <div class="ha-glass-card">
      <div class="row-between" style="gap:10px;flex-wrap:wrap">
        <div style="min-width:180px;flex:1">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="ha-hero-eyebrow">System & Packages</div>
            ${o ? I("Updating…", "accent") : i <= 0 ? I("Up to date", "pos") : a ? I(`${i} skipped`, "neutral") : I(`${i} pending`, "warn")}
          </div>
          <div class="ha-hero-sub" style="margin-top:4px">
            ${r?.os_name || "OS packages"} · Checked ${o2(r?.checked_at)}${r?.fingerprint ? ` · #${r.fingerprint}` : ""}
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
          ${i > 0 && r?.entity_id ? w`
                <button
                  class="ha-ui-btn"
                  ?disabled=${u}
                  @click=${() => e.onSkip(t.entry_id, a)}
                >
                  ${a ? "Clear Skip" : "Skip"}
                </button>
              ` : E}
          <button
            class="ha-ui-btn primary"
            ?disabled=${u || i <= 0}
            @click=${() => e.onInstall(t.entry_id)}
          >
            ${o ? "Installing…" : "Install All"}
          </button>
        </div>
      </div>

      ${c.length ? w`
            <div
              style="margin-top:10px;padding:8px 10px;border-radius:8px;font-size:0.78rem;background:color-mix(in srgb,var(--warn,#f59e0b) 12%,transparent)"
            >
              ${c.join(" · ")}
            </div>
          ` : E}

      ${s.length ? w`
            <div style="margin-top:10px;overflow-x:auto">
              <table style="width:100%;border-collapse:collapse;font-size:0.8rem">
                <thead>
                  <tr style="text-align:left;opacity:0.7;border-bottom:1px solid var(--ha-ui-glass-border)">
                    <th style="padding:5px 8px">Source</th>
                    <th style="padding:5px 8px">Package</th>
                    <th style="padding:5px 8px">Version</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.slice(0, 60).map((e) => w`
                      <tr style="border-bottom:1px solid color-mix(in srgb,var(--ha-ui-glass-border) 50%,transparent)">
                        <td style="padding:5px 8px">
                          ${I(a2[e.source] || e.source, "neutral")}
                        </td>
                        <td style="padding:5px 8px;font-family:monospace">${e.name}</td>
                        <td style="padding:5px 8px;font-family:monospace;white-space:nowrap">
                          ${e.current} → <strong>${e.latest}</strong>
                        </td>
                      </tr>
                    `)}
                </tbody>
              </table>
              ${s.length > 60 ? w`<div class="ha-hero-sub" style="margin-top:6px;font-size:0.76rem">
                    … and ${s.length - 60} more pending packages (see HA Update entity changelog for full list).
                  </div>` : E}
            </div>
          ` : w`<div class="ha-hero-sub" style="margin-top:8px;font-size:0.82rem">
            ${r?.checked_at ? "All monitored APT, Python venv, global npm, and CLI tool packages are up to date." : "No OS update check has completed yet. Click Check Now to scan packages."}
          </div>`}

      ${l?.at ? w`
            <div class="ha-hero-sub" style="margin-top:8px;font-size:0.74rem;opacity:0.8">
              Last install ${o2(l.at)}:
              ${l.ok ? "succeeded" : `error (${l.error || "unknown"})`}
              ${l.upgraded?.length ? ` · ${l.upgraded.length} upgraded` : ""}
              ${l.services_restarted?.length ? ` · restarted ${l.services_restarted.join(", ")}` : ""}
            </div>
          ` : E}
    </div>
  `;
}
// panel/src/admin-tab.ts
function l2(e) {
	if (!e.loaded) return ts(3, 100);
	if (!e.instances.length) return L({
		title: "No Nodes Available",
		subtitle: "Configure at least one Antigravity Headless instance to manage fleet settings."
	});
	let t = e.selected ?? e.instances[0], n = e.settings, r = n?.agy ?? {}, i = t.accounts ?? [], a = n?.active_account || t.active_account || "", o = e.saving || e.busy;
	return w`
    <div class="ha-tab-enter agy-u-63bcac">
      ${es({
		eyebrow: "Fleet Admin Control Center",
		value: t.name,
		subtitle: `${t.healthy ? "Online" : "Offline"} · ${a || "no active account"}${n?.version ? ` · CLI ${n.version}` : ""}`,
		badge: I(n?.cluster_enabled === !1 ? "Cluster Off" : t.healthy ? "Managed" : "Unreachable", t.healthy ? n?.cluster_enabled === !1 ? "warn" : "pos" : "neg"),
		actions: w`
          <button class="ha-ui-btn" ?disabled=${e.loading || o} @click=${e.onReload}>Reload</button>
          <button class="ha-ui-btn primary" ?disabled=${o || !t.healthy} @click=${() => e.onForceQuota(t.entry_id)}>Force Quota</button>
        `
	})}

      <div class="instance-bar" role="tablist" aria-label="Select Node">
        ${e.instances.map((n) => w`
            <button
              class="ha-chip ${n.entry_id === t.entry_id ? "active" : ""}"
              @click=${() => e.onSelectNode(n.entry_id)}
            >
              ${n.healthy ? "●" : "○"} ${n.name}
              ${n.active_account ? w`<span class="agy-u-548f62">${n.active_account.split("@")[0]}</span>` : E}
            </button>
          `)}
      </div>

      ${e.error ? w`<div class="ha-glass-card agy-u-b902a7">
            <strong class="agy-u-421122">Settings error:</strong>
            <span class="agy-u-7a913c">${e.error}</span>
          </div>` : E}

      <div class="pool-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Identity & Rename</div>
          <div class="ha-hero-sub agy-u-af1d23">Syncs remote name across AGY Remote Control and Home Assistant.</div>
          <div class="agy-u-b32917">
            <input
              type="text"
              class="ha-ui-btn agy-u-7ef6d9"
              placeholder="e.g. Dell Worker"
              .value=${e.renameDraft}
              @input=${(t) => e.onRenameDraft(t.target.value)}
            />
            <button class="ha-ui-btn primary" ?disabled=${o || !e.renameDraft.trim()} @click=${e.onRenameSave}>Rename</button>
          </div>
          <div class="row-between agy-u-91780e">
            <div>
              <div class="agy-u-d1d2d7">Cluster Participation</div>
              <div class="ha-hero-sub agy-u-b5e0b8">Include node in cluster token sync & smart rebalance</div>
            </div>
            <button
              class="ha-ui-btn ${n?.cluster_enabled === !1 ? "" : "primary"}"
              ?disabled=${o}
              @click=${() => e.onToggleCluster(n?.cluster_enabled === !1)}
            >
              ${n?.cluster_enabled === !1 ? "Disabled" : "Enabled"}
            </button>
          </div>
          ${e.onTogglePrimary ? w`
                <div class="row-between agy-u-bb7202">
                  <div>
                    <div class="agy-u-d1d2d7">Primary Cluster Server</div>
                    <div class="ha-hero-sub agy-u-b5e0b8">Highest priority for sole ready account & top tier (Ultra &gt; Pro &gt; Trial &gt; Plus &gt; Free)</div>
                  </div>
                  <button
                    class="ha-ui-btn ${n?.is_primary_node ? "primary" : ""}"
                    ?disabled=${o}
                    @click=${() => e.onTogglePrimary(!n?.is_primary_node)}
                  >
                    ${n?.is_primary_node ? "★ Primary" : "Set Primary"}
                  </button>
                </div>
              ` : E}
        </div>

        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Accounts & Cluster Actions</div>
          <div class="ha-hero-sub agy-u-af1d23">Switch active account, probe live quotas, or rebalance fleet.</div>
          ${i.length ? w`
                <select
                  class="ha-ui-btn agy-u-99c766"
                  ?disabled=${o || !t.healthy}
                  .value=${a}
                  @change=${(t) => {
		let n = t.target.value;
		n && n !== a && e.onSwitchAccount(n);
	}}
                >
                  ${i.map((e) => w`<option value=${e.email} ?selected=${e.email === a}>${e.email}${e.status ? ` (${e.status})` : ""}</option>`)}
                </select>
              ` : w`<div class="ha-hero-sub agy-u-761d3a">No pooled accounts reported for this node.</div>`}
          <div class="agy-u-b32917">
            <button class="ha-ui-btn primary" ?disabled=${o || !t.healthy} @click=${() => e.onForceQuota(t.entry_id)}>Force Quota Check</button>
            <button class="ha-ui-btn" ?disabled=${o} @click=${e.onSyncCluster}>Cluster Sync</button>
            <button class="ha-ui-btn" ?disabled=${o} @click=${e.onRebalanceCluster}>Rebalance</button>
          </div>
        </div>
      </div>

      ${e.onOsCheck && e.onOsInstall && e.onOsSkip ? c2({
		instance: t,
		busy: o,
		onCheck: e.onOsCheck,
		onInstall: e.onOsInstall,
		onSkip: e.onOsSkip
	}) : E}

      ${e.loading && !n ? ts(2, 110) : w`
            <div class="ha-glass-card">
              <div class="row-between agy-u-761d3a">
                <div>
                  <div class="ha-hero-eyebrow">AGY CLI Settings</div>
                  <div class="ha-hero-sub agy-u-ca0c64">~/.gemini/antigravity-cli/settings.json</div>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${o || !t.healthy} @click=${e.onSaveCliJson}>Save JSON</button>
              </div>
              <div class="ha-kpi-grid agy-u-761d3a">
                <label class="agy-u-983c32">
                  Model
                  <input class="ha-ui-btn agy-u-a69e07" .value=${String(r.model || "")} @change=${(t) => e.onSaveCliField({ model: t.target.value })} />
                </label>
                <label class="agy-u-983c32">
                  Mode
                  <select class="ha-ui-btn" .value=${String(r.mode || "")} @change=${(t) => e.onSaveCliField({ mode: t.target.value })}>
                    <option value="">default</option>
                    <option value="auto">auto</option>
                    <option value="plan">plan</option>
                    <option value="accept-edits">accept-edits</option>
                  </select>
                </label>
                <label class="agy-u-983c32">
                  Effort
                  <select class="ha-ui-btn" .value=${String(r.effort || "")} @change=${(t) => e.onSaveCliField({ effort: t.target.value })}>
                    <option value="">default</option>
                    <option value="low">low</option>
                    <option value="medium">medium</option>
                    <option value="high">high</option>
                  </select>
                </label>
                <label class="agy-u-b16dd0">
                  <input type="checkbox" ?checked=${!!r.disableTelemetry} @change=${(t) => e.onSaveCliField({ disableTelemetry: t.target.checked })} />
                  Disable Telemetry
                </label>
              </div>
              <textarea class="agy-u-907e83"
                rows="6"
                .value=${e.cliJson}
                @input=${(t) => e.onCliJsonChange(t.target.value)}
              ></textarea>
            </div>

            <div class="pool-grid">
              <div class="ha-glass-card">
                <div class="row-between agy-u-fdf33f">
                  <div class="ha-hero-eyebrow">Plugins (${n?.plugins.length ?? 0}) & Skills (${n?.skills.length ?? 0})</div>
                  <button class="ha-ui-btn agy-u-08cba8" ?disabled=${o} @click=${e.onReload}>Refresh</button>
                </div>
                ${(n?.plugins ?? []).length ? n.plugins.map((t) => w`
                        <div class="row-between agy-u-9bb986">
                          <div class="agy-u-829299">
                            <div class="agy-u-dde46d">${t.name} ${t.version ? w`<span class="agy-u-a697a8">v${t.version}</span>` : E}</div>
                            <div class="ha-hero-sub agy-u-b39b61">${t.description || t.source || ""}</div>
                          </div>
                          <div class="agy-u-84b1b1">
                            <button class="ha-ui-btn agy-u-e684e7" ?disabled=${o} @click=${() => e.onAction(t.enabled ? "plugin_disable" : "plugin_enable", { name: t.name })}>
                              ${t.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn agy-u-c5c0f8" ?disabled=${o} @click=${() => e.onAction("plugin_uninstall", { name: t.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `) : w`<div class="ha-hero-sub agy-u-c95659">No plugins reported.</div>`}
                ${(n?.skills ?? []).length ? w`
                      <div class="agy-u-602745">
                        ${n.skills.map((e) => I(typeof e == "string" ? e : String(e.name || e.id || "skill"), "neutral"))}
                      </div>
                    ` : E}
              </div>

              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow agy-u-fdf33f">MCP Servers (${n?.mcp.length ?? 0})</div>
                ${(n?.mcp ?? []).length ? n.mcp.map((t) => w`
                        <div class="row-between agy-u-9bb986">
                          <div class="agy-u-829299">
                            <div class="agy-u-dde46d">${t.name} ${I(t.type || "mcp", "accent")}</div>
                            <div class="ha-hero-sub agy-u-1c6a95">${t.target || ""}</div>
                          </div>
                          <div class="agy-u-84b1b1">
                            <button class="ha-ui-btn agy-u-e684e7" ?disabled=${o} @click=${() => e.onAction(t.enabled ? "mcp_disable" : "mcp_enable", { name: t.name })}>
                              ${t.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn agy-u-c5c0f8" ?disabled=${o} @click=${() => e.onAction("mcp_remove", { name: t.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `) : w`<div class="ha-hero-sub agy-u-c95659">No MCP servers configured.</div>`}
                <div class="agy-u-d86321">
                  <input class="ha-ui-btn agy-u-81a272" placeholder="name" .value=${e.mcpName} @input=${(t) => e.onMcpField("name", t.target.value)} />
                  <select class="ha-ui-btn" .value=${e.mcpType} @change=${(t) => e.onMcpField("type", t.target.value)}>
                    <option value="http">http</option>
                    <option value="stdio">stdio</option>
                  </select>
                  <input class="ha-ui-btn agy-u-5f9a23" placeholder="URL or command" .value=${e.mcpTarget} @input=${(t) => e.onMcpField("target", t.target.value)} />
                  <button class="ha-ui-btn primary" ?disabled=${o || !e.mcpName.trim() || !e.mcpTarget.trim()} @click=${e.onAddMcp}>Add</button>
                </div>
              </div>
            </div>
          `}
    </div>
  `;
}
// panel/src/quota-utils.ts
var u2 = {
	ultra: 0,
	pro: 1,
	plus: 2,
	pro_trial: 3,
	free: 4,
	unknown: 5
}, d2 = {
	ultra: "Ultra",
	pro: "Pro",
	plus: "Plus",
	pro_trial: "Pro Trial",
	free: "Free"
};
function f2(e) {
	return (e.status === "unknown" || e.quota_pct === null || e.quota_pct === void 0) && e.tos_healthy !== !1 && !e.rate_limited;
}
function p2(e) {
	return e.tos_healthy !== !1 && (!!e.rate_limited || e.status === "quota_exhausted" || e.quota_pct !== null && e.quota_pct !== void 0 && Number(e.quota_pct) <= .01);
}
function m2(e) {
	return e.tos_healthy !== !1 && !p2(e) && !f2(e);
}
function h2(e) {
	return d2[e.plan_tier ?? ""] || (e.tier && e.tier !== "Unknown" ? e.tier : "Unknown");
}
function g2(e, t, n = Date.now()) {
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
function _2(e) {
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
function e4(e) {
	if (!e.loaded) return ts(3, 110);
	if (!e.instances.length) return L({
		title: "No Cluster Nodes Configured",
		subtitle: "Add Antigravity Headless instances in Home Assistant to manage cluster sync & failover."
	});
	let t = e.fleet, n = t?.nodes_online ?? e.instances.filter((e) => e.healthy).length, r = t?.nodes_total ?? e.instances.length, i = t?.healthy_accounts ?? 0, a = t?.total_accounts ?? 0, o = Object.entries(t?.shared_accounts ?? {}), s = t?.auth_error_nodes ?? [], c = g2("Next reset in", t?.next_reset_at), l = s.length > 0 || n === 0 ? "neg" : n < r || o.length > 0 ? "warn" : "pos";
	return w`
    <div class="ha-tab-enter agy-u-63bcac">
      ${es({
		eyebrow: "Cluster Fleet Overview",
		value: `${n}/${r} online`,
		subtitle: `${i}/${a} healthy accounts${t?.expired_tokens ? ` · ${t.expired_tokens} expired token(s)` : ""}${c ? ` · ${c}` : ""}`,
		badge: I(s.length > 0 ? "Auth Error" : o.length > 0 ? "Sharing Survivor" : n === r ? "Synced" : "Degraded", l),
		actions: w`
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onSyncTokens}>Sync Tokens</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onRebalance}>Rebalance Cluster</button>
        `
	})}

      ${s.length > 0 ? w`
            <div class="ha-glass-card agy-u-db49af">
              <div class="row-between">
                <strong class="agy-u-b0d4ac">Authentication blocked on: ${s.join(", ")}</strong>
                ${I("Action Required", "neg")}
              </div>
              <div class="ha-hero-sub agy-u-96ad60">
                Check HA Repairs, Bearer token, or OIDC middleware exemptions on the affected node(s).
              </div>
            </div>
          ` : E}

      ${o.length > 0 ? w`
            <div class="ha-glass-card agy-u-434bb7">
              <div class="row-between">
                <strong class="agy-u-370c86">Shared Account(s)</strong>
                ${I("Last-Survivor Sharing", "warn")}
              </div>
              <div class="ha-hero-sub agy-u-96ad60">
                ${o.map(([e, t]) => w`<div><strong>${e}</strong> -> ${t.join(", ")}</div>`)}
              </div>
            </div>
          ` : E}

      <div class="pool-grid">
        ${e.instances.map((t) => {
		let n = t.active_account_quota ?? t.accounts?.find((e) => e.active), r = _2(t.auto_switch_diagnostics), i = t.cluster_summary?.peer_count ?? 0, a = t.cluster_summary?.last_sync_ts ? Math.max(0, Math.round(Date.now() / 1e3 - Number(t.cluster_summary.last_sync_ts))) : null;
		return w`
            <div class="ha-glass-card interactive pool-card ${t.healthy ? "is-active" : "is-banned"}">
              <div class="pool-card-head">
                <div class="row-between">
                  <strong class="pool-email">${t.name}</strong>
                  <div class="pool-pills">
                    ${t.is_primary_node ? I("★ Primary", "accent") : E}
                    ${I(t.healthy ? "Online" : "Offline", t.healthy ? "pos" : "neg")}
                    ${I(t.busy ? "Busy" : "Idle", t.busy ? "warn" : "neutral")}
                    ${t.version ? I(`v${t.version}`, "accent") : E}
                  </div>
                </div>
                <div class="ha-hero-sub agy-u-0bc862">
                  ${t.active_account || "No active account"} · ${i} peer(s)${a === null ? "" : ` · sync ${Math.round(a / 60)}m ago`}
                </div>
              </div>
              ${ey([{
			label: "Gemini 5h",
			pct: n?.gemini_5h_pct ?? n?.quota_pct ?? null,
			blocked: n?.tos_healthy === !1,
			exhausted: !!t.quota_exhausted,
			resetText: g2("in", n?.cooldown_until)
		}, {
			label: "Gemini 7d",
			pct: n?.gemini_weekly_pct ?? null,
			blocked: n?.tos_healthy === !1,
			exhausted: n?.gemini_weekly_pct === 0,
			resetText: g2("in", n?.gemini_weekly_reset)
		}])}
              <div class="row-between agy-u-8a77e5">
                ${I(r.text, r.tone)}
                <div class="agy-u-9bc036">
                  ${e.onRenameNode ? w`<button class="ha-ui-btn agy-u-50f658" ?disabled=${e.busy} @click=${() => e.onRenameNode(t.entry_id)}>Rename</button>` : E}
                  <button class="ha-ui-btn agy-u-50f658" @click=${() => e.onSelectNode(t.entry_id)}>Pool</button>
                  <button class="ha-ui-btn agy-u-50f658" ?disabled=${e.busy || !t.healthy} @click=${() => e.onSwitchNode(t.entry_id)}>Switch</button>
                  <button class="ha-ui-btn primary agy-u-50f658" ?disabled=${e.busy} @click=${() => e.onForceQuota ? e.onForceQuota(t.entry_id) : e.onRefreshNode(t.entry_id)}>Force Quota</button>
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
function t4(e, t, n) {
	let r = t?.email || e.active_account;
	if (!r) return w`
      <div class="ha-glass-card">
        <div class="row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account Quota</div>
            <div class="ha-hero-sub agy-u-96ad60">No active Google account reported.</div>
          </div>
          <button class="ha-ui-btn" @click=${n}>Manage Pool</button>
        </div>
      </div>
    `;
	let i = t?.tos_healthy === !1 || e.tos_status === "tos_violation", a = t ? p2(t) : !!e.quota_exhausted, o = !t || f2(t), s = t?.gemini_5h_pct ?? t?.quota_pct ?? null, c = t?.gemini_weekly_pct ?? null, l = t?.claude_5h_pct ?? t?.claude_pct ?? null, u = i ? I("ToS Banned", "neg") : a ? I("Exhausted", "warn") : o ? I("Unknown", "neutral") : I("Ready", "pos"), d = t ? h2(t) : "", f = t?.last_checked && t.last_checked > 0 ? Math.max(0, Math.round((Date.now() / 1e3 - Number(t.last_checked)) / 60)) : null;
	return w`
    <div class="ha-glass-card">
      <div class="row-between agy-u-f3d7ce">
        <div class="agy-u-2af12c">
          <div class="ha-hero-eyebrow">
            Active Account Quota${f === null ? "" : ` · checked ${f}m ago`}
          </div>
          <div class="agy-u-02974f"
            title=${r}
          >
            ${r}
          </div>
        </div>
        <div class="agy-u-135485">
          ${d && d !== "Unknown" ? I(d, "accent") : E}
          ${u}
          <button class="ha-ui-btn agy-u-5f98c0" @click=${n}>
            Quota & Pool
          </button>
        </div>
      </div>
      ${ey([
		{
			label: "Gemini 5h",
			pct: s,
			blocked: i,
			exhausted: !i && s !== null && s <= .01,
			resetText: g2("resets in", t?.cooldown_until)
		},
		{
			label: "Gemini 7d Weekly",
			pct: c,
			blocked: i,
			exhausted: !i && c !== null && c <= .01,
			resetText: g2("resets in", t?.gemini_weekly_reset)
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
function n4(e) {
	let t = e.instance;
	if (!e.loaded) return ts(3, 96);
	if (!t) return L({
		title: "No Antigravity Headless Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas."
	});
	let n = t.active_account_quota ?? t.accounts?.find((e) => e.active || t.active_account && e.email === t.active_account), r = n?.tos_healthy === !1 || t.tos_status === "tos_violation", i = n ? p2(n) : !!t.quota_exhausted, a = t.healthy ? r ? "ToS Issue" : i ? "Exhausted" : "Healthy" : "Unreachable", o = !t.healthy || r ? "neg" : i ? "warn" : "pos", s = t.healthy_accounts ?? t.accounts?.filter((e) => e.status === "ok").length ?? 0, c = t.total_accounts ?? t.accounts?.length ?? 0;
	return w`
    <div class="ha-tab-enter">
      ${es({
		eyebrow: t.name || "Antigravity Headless",
		value: t.healthy ? "Online" : "Offline",
		subtitle: t.active_account ? `Active account: ${t.active_account}` : "No active account reported",
		badge: I(a, o),
		actions: w`
          ${(e.nodeCount ?? 0) > 1 && e.onOpenCluster ? w`<button class="ha-ui-btn" @click=${e.onOpenCluster}>Cluster (${e.nodeCount})</button>` : E}
          ${e.onOpenAdmin ? w`<button class="ha-ui-btn" @click=${() => e.onOpenAdmin(t.entry_id)}>Admin</button>` : E}
          ${e.onRenameNode ? w`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onRenameNode(t.entry_id)}>Rename</button>` : E}
          <button class="ha-ui-btn" @click=${e.onOpenChat}>Open Remote</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onForceQuota ? e.onForceQuota(t.entry_id) : e.onRefreshQuota(t.entry_id)}>
            Force Quota
          </button>
        `
	})}

      ${t4(t, n, e.onOpenPool)}

      <div class="ha-kpi-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Runtime</div>
          <div class="agy-u-47bc09">${t.instance_type}</div>
          <div class="ha-hero-sub">${t.version ? `v${t.version}` : "Version unknown"}</div>
        </div>
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Account Pool</div>
          <div class="agy-u-47bc09">
            ${s} / ${c} Healthy
          </div>
          <div class="ha-hero-sub">
            ${t.plan_tier === "pro_trial" ? "Pro Trial ($35/wk · $5/5h)" : t.plan_tier === "pro" ? "Pro ($100/wk · $15/5h)" : t.plan_tier === "plus" ? "Plus ($50/wk · $8/5h)" : t.plan_tier === "ultra" ? "Ultra ($250/wk · $25/5h)" : t.subscription || "Auto-failover pool"}
          </div>
        </div>
      </div>

      <div class="ha-glass-card">
        <div class="row-between agy-u-761d3a">
          <div>
            <div class="ha-hero-eyebrow">Runtime & Model Controls</div>
            <div class="ha-hero-sub">Model, execution mode, CLI update & quick actions (Ctrl+K)</div>
          </div>
          <div class="agy-u-b32917">
            <button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onSyncModels}>Sync Models</button>
            <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onForceUpdate}>Force Update agy</button>
          </div>
        </div>
        <div class="ha-kpi-grid agy-u-ef0b7a">
          <div>
            <div class="ha-hero-eyebrow agy-u-c81ce4">Current Model</div>
            <div class="agy-u-4c35cd">${String(e.modelsInfo.currentModel || "agy default")}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-u-c81ce4">Mode</div>
            <select
              class="ha-ui-btn agy-u-92a3f4"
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
            <div class="ha-hero-eyebrow agy-u-c81ce4">Context Window</div>
            <div class="agy-u-4c35cd">${e.modelsInfo.contextWindow ? String(e.modelsInfo.contextWindow) : "—"}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-u-c81ce4">CLI Version</div>
            <div class="agy-u-4c35cd">${t.version ? `v${t.version}` : "—"}</div>
          </div>
        </div>
      </div>

      ${t.os_updates ? w`
            <div class="ha-glass-card">
              <div class="row-between agy-u-13904a">
                <div class="agy-u-789d7e">
                  <div class="ha-hero-eyebrow">System & Packages</div>
                  ${s2(t.os_updates)}
                </div>
                <div class="agy-u-cf2d28">
                  ${e.onOsInstall && Number(t.os_updates.pending_count ?? 0) > 0 && !t.os_updates.skipped && !t.os_updates.in_progress ? w`<button
                        class="ha-ui-btn primary agy-u-5f98c0"
                        ?disabled=${e.busy || !t.healthy}
                        @click=${() => e.onOsInstall(t.entry_id)}
                      >
                        Install Updates
                      </button>` : E}
                  ${e.onOpenAdmin ? w`<button
                        class="ha-ui-btn agy-u-5f98c0"
                        @click=${() => e.onOpenAdmin(t.entry_id)}
                      >
                        Details
                      </button>` : E}
                </div>
              </div>
            </div>
          ` : E}

      ${t.last_task_summary ? w`
            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Latest Task Summary</div>
              <p class="agy-u-f216cb">${t.last_task_summary}</p>
            </div>
          ` : E}
    </div>
  `;
}
// panel/src/accounts-tab.ts
function r4(e) {
	return typeof e.rank_tier == "number" ? e.rank_tier : e.tos_healthy === !1 ? 4 : f2(e) ? 3 : p2(e) ? 2 : !e.gemini_weekly_reset && !e.weekly_started ? 0 : 1;
}
function i4(e) {
	if (!e.loaded) return ts(4, 96);
	let t = e.instance?.accounts ?? [];
	if (!t.length) return L({
		title: "No Accounts in Pool",
		subtitle: "Add Google accounts to your Antigravity instance to monitor quotas."
	});
	let n = t.filter((e) => e.tos_healthy === !1).length, r = (e) => [
		"expired_refreshable",
		"expired_no_refresh",
		"corrupt"
	].includes(String(e.token_status || "")), i = t.filter(r).length, a = t.filter(f2).length, o = t.filter(p2).length, s = t.filter((e) => m2(e) && !e.gemini_weekly_reset && !e.weekly_started).length, c = t.filter(m2).length, l = e.query.trim().toLowerCase(), u = e.sort ?? "priority", d = t.filter((t) => l && !t.email.toLowerCase().includes(l) && !(t.family_group || "").toLowerCase().includes(l) && !(t.tier || "").toLowerCase().includes(l) ? !1 : e.filter === "healthy" ? m2(t) : e.filter === "unstarted7d" ? m2(t) && !t.gemini_weekly_reset && !t.weekly_started : e.filter === "tos" ? t.tos_healthy === !1 : e.filter === "expired" ? r(t) : e.filter === "unknown" ? f2(t) : e.filter !== "limited" || p2(t)).slice().sort((e, t) => {
		if (u === "email") return e.email.localeCompare(t.email);
		if (u === "quota_desc") return Number(t.quota_pct ?? -1) - Number(e.quota_pct ?? -1);
		if (u === "tier") return (u2[e.plan_tier ?? "unknown"] ?? 5) - (u2[t.plan_tier ?? "unknown"] ?? 5);
		if (u === "reset_asc") return (Date.parse(e.available_at || e.gemini_weekly_reset || e.cooldown_until || "") || 2 ** 53 - 1) - (Date.parse(t.available_at || t.gemini_weekly_reset || t.cooldown_until || "") || 2 ** 53 - 1);
		let n = r4(e), r = r4(t);
		if (n !== r) return n - r;
		let i = Date.parse(e.gemini_weekly_reset || e.available_at || "") || 2 ** 53 - 1, a = Date.parse(t.gemini_weekly_reset || t.available_at || "") || 2 ** 53 - 1;
		return i === a ? e.email.localeCompare(t.email) : i - a;
	});
	return w`
    <div class="ha-tab-enter">
      ${e.embedded ? e.onSortChange ? w`
              <div class="row-between agy-u-fdf33f">
                <span class="agy-u-f26b54">Showing ${d.length} of ${t.length} accounts</span>
                <select
                  aria-label="Sort accounts"
                  class="ha-ui-btn agy-u-b663b6"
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
            ` : E : w`
            <div class="ha-glass-card agy-u-b9a4f4">
              <strong class="agy-u-9c4ef0">Account Pool (${c}/${t.length} ready)</strong>
              <div class="agy-u-73d754">
                ${e.onSortChange ? w`
                      <select
                        aria-label="Sort accounts"
                        class="ha-ui-btn agy-u-b663b6"
                        .value=${u}
                        @change=${(t) => e.onSortChange?.(t.target.value)}
                      >
                        <option value="priority">Sort: Smart 7d Priority</option>
                        <option value="quota_desc">Sort: Quota (High → Low)</option>
                        <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                        <option value="tier">Sort: Subscription Tier</option>
                        <option value="email">Sort: Email (A → Z)</option>
                      </select>
                    ` : E}
                ${e.onAddAccount ? w`<button class="ha-ui-btn agy-u-b663b6" @click=${e.onAddAccount}>+ Add</button>` : E}
                <button class="ha-ui-btn primary agy-u-f87fc2" ?disabled=${e.busy} @click=${e.onRefresh}>
                  Refresh
                </button>
              </div>
            </div>
          `}

      ${n1({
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
		let n = t.tos_healthy === !1, r = p2(t), i = f2(t), a = t.gemini_5h_pct ?? t.quota_pct ?? null, o = t.gemini_weekly_pct ?? null, s = t.claude_5h_pct ?? t.claude_pct ?? null, c = h2(t), l = n ? I(t.tos_status === "family_tos_ban" ? "Family ToS Ban" : "ToS Banned", "neg") : r ? I("Exhausted", "warn") : i ? I("Unknown", "neutral") : !t.gemini_weekly_reset && !t.weekly_started ? I("Ready · 7d Unstarted", "pos") : I("Ready", "pos");
		return w`
            <div class=${`ha-glass-card interactive pool-card${t.active ? " is-active" : ""}${n ? " is-banned" : ""}`}>
              <div class="pool-card-head">
                <strong class="pool-email" title=${t.email}>${t.email}</strong>
                <div class="pool-pills">
                  ${t.active ? I("Active", "accent") : E}
                  ${c === "Unknown" ? E : I(c, "accent")}
                  ${t.family_group ? I(t.family_group, "neutral") : E}
                  ${t.token_status === "expiring_soon" ? I("Token Expiring", "warn") : t.token_status === "expired_refreshable" ? I("Token Expired (Refreshable)", "warn") : t.token_status === "expired_no_refresh" || t.token_status === "corrupt" ? I("Token Invalid", "neg") : t.token_status === "valid" ? I("Token OK", "pos") : E}
                  ${t.stale ? I("Stale", "neutral") : E}
                  ${t.used_by_nodes && t.used_by_nodes.length > 0 ? I(`On: ${t.used_by_nodes.join(", ")}`, t.used_by_nodes.length > 1 ? "warn" : "neutral") : E}
                  ${l}
                </div>
              </div>
              ${ey([
			{
				label: "Gemini 5h",
				pct: a,
				blocked: n,
				exhausted: !n && a !== null && a <= .01,
				resetText: g2("in", t.cooldown_until)
			},
			{
				label: "Gemini 7d",
				pct: o,
				blocked: n,
				exhausted: !n && o !== null && o <= .01,
				resetText: g2("in", t.gemini_weekly_reset)
			},
			{
				label: "Claude 5h",
				pct: s,
				blocked: n,
				exhausted: !n && s !== null && s <= .01
			}
		])}
              ${e.onSwitchAccount || e.onLogoutAccount ? w`
                    <div class="pool-card-actions">
                      ${e.onSwitchAccount ? w`
                            <button
                              class="ha-ui-btn agy-u-d8f96a ${t.active ? "" : "primary"}"
                              ?disabled=${!!(t.active || n || e.switchingEmail === t.email)}
                              @click=${() => e.onSwitchAccount?.(t.email)}
                            >
                              ${e.switchingEmail === t.email ? "Switching…" : t.active ? "Active" : "Switch"}
                            </button>
                          ` : E}
                      ${e.onLogoutAccount ? w`
                            <button
                              class="ha-ui-btn agy-u-a7f171"
                              ?disabled=${e.switchingEmail === t.email}
                              @click=${() => e.onLogoutAccount?.(t.email)}
                            >
                              Remove
                            </button>
                          ` : E}
                    </div>
                  ` : E}
            </div>
          `;
	})}
      </div>
    </div>
  `;
}
// panel/src/quotanap-tab.ts
function a4(e) {
	if (!e.instance) return L({
		title: "No Active Instance",
		subtitle: "Select an Antigravity instance first."
	});
	if (e.loading && !e.status) return ts(4, 96);
	let t = e.status, n = e.usage, r = t?.traffic_light || "green", i = r === "green" ? "pos" : r === "yellow" ? "warn" : r === "red" ? "neg" : "neutral", a = t?.remaining_5h_pct, o = t?.remaining_weekly_pct, s = (n?.top_models ?? []).map((e) => ({
		label: String(e.name || e.model || "unknown"),
		value: Number(e.totalTokens || e.output_tokens || e.turns || 0),
		valueText: e.totalTokens ? `${Number(e.totalTokens).toLocaleString()} tok` : e.turns ? `${Number(e.turns)} turns` : String(e.output_tokens ?? 0)
	})), c = (n?.top_projects ?? []).map((e) => ({
		label: String(e.name || e.project || "CLI Project"),
		value: Number(e.count || e.totalTokens || 0),
		valueText: e.count ? `${Number(e.count)} chats` : `${Number(e.totalTokens || 0).toLocaleString()} tok`
	}));
	return w`
    <div class="ha-tab-enter">
      ${e.embedded ? w`
            <div class="row-between agy-u-761d3a">
              <div class="agy-u-73d754">
                ${I(t?.is_carbon_model ? "Carbon Model Cap" : "Standard Model", t?.is_carbon_model ? "warn" : "accent")}
                <span class="agy-u-f26b54">
                  ${t?.breaker_reason || "Circuit breakers nominal"}
                </span>
              </div>
              <div class="agy-u-b32917">
                <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("checkpoint")}>Checkpoint Now</button>
              </div>
            </div>
          ` : w`
            ${es({
		eyebrow: `QuotaNap Guardrails · ${e.instance.name}`,
		value: r.toUpperCase(),
		subtitle: t?.breaker_reason || "All circuit breakers nominal (local-first polling active)",
		badge: I(t?.is_carbon_model ? "Carbon Model Cap" : "Standard Model", t?.is_carbon_model ? "warn" : "accent"),
		actions: w`
                <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("checkpoint")}>Checkpoint Now</button>
              `
	})}
            <div class="ha-glass-card agy-u-62aadd">
              ${r1(a ?? 0, a == null ? "5h (—)" : "5h Bucket", i, 76)}
              ${r1(o ?? 0, o == null ? "7d (—)" : "Weekly Pool", (t?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
              <div class="agy-u-91a870">
                <div class="ha-hero-eyebrow">Burn Velocity</div>
                <div class="agy-u-754007">${t?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="agy-u-75292b">Dynamic Red Floor: ${t?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-u-91a870">
                <div class="ha-hero-eyebrow">Session Weekly Burn</div>
                <div class="agy-u-754007">${t?.session_weekly_burned_pct ?? 0}%</div>
                <div class="agy-u-75292b">Grace turns: ${t?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          `}

      <div class="ha-glass-card">
        <div class="row-between agy-u-da12f2">
          <div>
            <div class="ha-hero-eyebrow">Usage & CLI Statistics</div>
            <div class="agy-u-01b096">
              <strong class="agy-u-b28f1d">Local-first telemetry</strong>
              ${n?.data_source ? I(n.data_source, "accent") : E}
            </div>
          </div>
          <div class="agy-u-b32917">
            ${e.onRefreshUsage ? w`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onRefreshUsage}>Refresh</button>` : E}
            ${e.onExportUsage ? w`<button class="ha-ui-btn" @click=${e.onExportUsage}>Export JSON</button>` : E}
          </div>
        </div>
        <div class="ha-kpi-grid agy-u-761d3a">
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Conversations</div>
            <div class="agy-u-2718f7">${n?.total_sessions == null ? "—" : n.total_sessions.toLocaleString()}</div>
            <div class="agy-u-2964e2">${n?.total_conversations == null ? "Local DB" : `${n.total_conversations} total in DB`}</div>
          </div>
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Total Steps</div>
            <div class="agy-u-2718f7">${n?.total_steps == null ? "—" : n.total_steps.toLocaleString()}</div>
            <div class="agy-u-2964e2">${n?.total_projects == null ? "" : `${n.total_projects} projects`}</div>
          </div>
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Active Days</div>
            <div class="agy-u-2718f7">${n?.days_active == null ? "—" : n.days_active}</div>
            <div class="agy-u-2964e2">${n?.longest_streak_days == null ? "" : `Best streak: ${n.longest_streak_days}d`}</div>
          </div>
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div class="agy-u-2718f7">${n?.cache_hit_rate_pct == null ? "—" : `${Number(n.cache_hit_rate_pct).toFixed(1)}%`}</div>
            <div class="agy-u-2964e2">${n?.tps == null ? "Speed n/a" : `${Number(n.tps).toFixed(1)} tok/s`}</div>
          </div>
        </div>
        ${n?.daily_activity?.length ? w`
              <div class="agy-u-56f435">
                <div class="ha-hero-eyebrow agy-u-4e420a">Activity (Last 14 Days)</div>
                ${ny(n.daily_activity)}
              </div>
            ` : E}
      </div>

      <div class="ha-kpi-grid">
        <div class="ha-glass-card agy-u-116966">
          <div class="ha-hero-eyebrow agy-u-fdf33f">Top Projects</div>
          ${ty(c, "No project activity recorded yet.")}
        </div>
        <div class="ha-glass-card agy-u-116966">
          <div class="ha-hero-eyebrow agy-u-fdf33f">Top Models</div>
          ${ty(s, "No model token stats recorded yet.")}
        </div>
      </div>

      ${t?.handoff ? w`
            <div class="ha-glass-card">
              <div class="row-between agy-u-fdf33f">
                <div>
                  <div class="ha-hero-eyebrow">Active Handoff (.quotanap/handoff.json)</div>
                  <strong class="agy-u-b28f1d">${String(t.handoff.goal || "Saved Checkpoint")}</strong>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("resume")}>
                  Resume Handoff
                </button>
              </div>
              <pre class="agy-u-54dd53">${JSON.stringify(t.handoff, null, 2)}</pre>
            </div>
          ` : E}
    </div>
  `;
}
// panel/src/quota-pool-tab.ts
function o4(e) {
	let t = e.instance;
	if (!e.loaded) return ts(4, 96);
	if (!t) return L({
		title: "No Active Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings first."
	});
	let n = t.accounts ?? [], r = n.filter(m2).length, i = e.status, a = i?.traffic_light || (r > 0 ? "green" : "yellow"), o = a === "green" ? "pos" : a === "yellow" ? "warn" : a === "red" ? "neg" : "neutral", s = i?.remaining_5h_pct, c = i?.remaining_weekly_pct, l = t.auto_switch_diagnostics, u = l?.state === "auth_error" || l?.state === "error" ? "neg" : l?.state === "cooldown" || l?.state === "shared_last_survivor" || l?.state === "no_candidate" ? "warn" : l?.state === "switched" || l?.state === "healthy" ? "pos" : "neutral", d = r <= 1 ? g2("Next reset in", e.fleet?.next_reset_at) : "";
	return w`
    <div class="ha-tab-enter agy-u-63bcac">
      ${es({
		eyebrow: `Quota & Pool · ${t.name}`,
		value: `${r}/${n.length} ready`,
		subtitle: i?.breaker_reason || (t.active_account ? `Active: ${t.active_account}` : "Auto-failover pool & QuotaNap guardrails"),
		badge: I(`Quota ${a.toUpperCase()}`, o),
		actions: w`
          ${e.onAddAccount ? w`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onAddAccount}>+ Add Account</button>` : E}
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onQuotaAction("poll")}>Poll</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onRefreshQuota}>Refresh</button>
        `
	})}

      ${l && l.state && l.state !== "idle" && l.state !== "healthy" ? w`
            <div class="ha-glass-card agy-u-2126a6">
              <div class="row-between">
                <span class="agy-u-9c2721">
                  <strong>Auto-switch:</strong> ${l.error || l.reason || l.state}${l.target ? ` (${l.target})` : ""}${l.cooldown_remaining_sec ? ` · ${l.cooldown_remaining_sec}s cooldown` : ""}
                </span>
                ${I(l.state.replace(/_/g, " "), u)}
              </div>
            </div>
          ` : E}

      ${d ? w`
            <div class="ha-glass-card agy-u-687a33">
              <div class="row-between">
                <span class="agy-u-9c2721">
                  <strong>Low Pool Reserve:</strong> ${d}${e.fleet?.next_reset_email ? ` (${e.fleet.next_reset_email})` : ""}
                </span>
                ${I("Monitor", "warn")}
              </div>
            </div>
          ` : E}

      ${s != null || c != null ? w`
            <div class="ha-glass-card agy-u-75e4a9">
              ${r1(s ?? 0, s == null ? "5h (—)" : "5h Bucket", o, 68)}
              ${r1(c ?? 0, c == null ? "7d (—)" : "Weekly Pool", (i?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 68)}
              <div class="agy-u-91a870">
                <div class="ha-hero-eyebrow">Burn Rate</div>
                <div class="agy-u-0778f1">${i?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="agy-u-3a39ba">Floor ${i?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-u-91a870">
                <div class="ha-hero-eyebrow">Weekly Burn</div>
                <div class="agy-u-0778f1">${i?.session_weekly_burned_pct ?? 0}%</div>
                <div class="agy-u-3a39ba">Grace ${i?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          ` : E}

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

      ${e.subTab === "pool" ? i4({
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
	}) : a4({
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
// panel/src/remote-chat-tab.ts
var s4 = "https://antigravity.google.com/", c4 = "https://antigravity.google/download", l4 = "https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity", u4 = "https://antigravity.google/";
function d4(e) {
	let t = e.instance;
	if (!t) return L({
		title: "No Active Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings first."
	});
	let n = String(t.active_account || "").trim(), r = function(e) {
		let t = String(e || "").trim();
		return t ? "https://accounts.google.com/AccountChooser?continue=https%3A%2F%2Fantigravity.google.com&Email=" + encodeURIComponent(t) : s4;
	}(n), i = e.cliVersion || t.version;
	return w`
    <div class="ha-tab-enter agy-u-63bcac">
      ${es({
		eyebrow: `Antigravity Remote · ${t.name}`,
		value: "Remote Chat",
		subtitle: n ? `Opens directly with account ${n} pre-selected.` : "Open the official Antigravity Remote web workspace to chat and steer active sessions.",
		badge: I(t.healthy ? "Instance Online" : "Instance Offline", t.healthy ? "pos" : "neg"),
		actions: w`
          <a
            class="ha-ui-btn primary agy-u-80d654"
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

      <div class="ha-glass-card agy-u-48c2b9">
        <div class="row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account & Runtime</div>
            <div class="agy-u-c9f7f4">
              ${n || "No active Google account reported"}
            </div>
          </div>
          <div class="agy-u-4f2b35">
            ${i ? I(`v${i}`, "accent") : E}
            ${I(t.instance_type, "neutral")}
          </div>
        </div>
        <div class="agy-u-83d897">
          The built-in Home Assistant chat view is currently paused. Use Antigravity Remote in your browser
          or the native mobile apps for the full real-time experience (diffs, approvals, and live agent steering).
        </div>
      </div>

      <div class="pool-grid">
        <div class="ha-glass-card agy-u-ac7186">
          <div>
            <div class="ha-hero-eyebrow">Desktop, CLI & Downloads</div>
            <strong class="agy-u-35c807">Antigravity Download Hub</strong>
            <div class="agy-u-c83062">
              Installers for Windows, macOS, Linux, and mobile app links.
            </div>
          </div>
          <div>
            <a class="ha-ui-btn agy-u-80d654" href=${c4} target="_blank" rel="noopener noreferrer">
              Download Page ↗
            </a>
          </div>
        </div>

        <div class="ha-glass-card agy-u-ac7186">
          <div>
            <div class="ha-hero-eyebrow">Mobile Apps</div>
            <strong class="agy-u-35c807">iOS & Android</strong>
            <div class="agy-u-c83062">
              Pair via QR code in <em>Settings → Environments → Enable Remote Control</em>.
            </div>
          </div>
          <div class="agy-u-b32917">
            <a class="ha-ui-btn agy-u-80d654" href=${l4} target="_blank" rel="noopener noreferrer">
              Android (Play Store) ↗
            </a>
            <a class="ha-ui-btn agy-u-80d654" href=${u4} target="_blank" rel="noopener noreferrer">
              iOS / iPadOS ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}
function f4(e) {
	return n4({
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
function p4(e) {
	let t = e._activeInst;
	return e._snap ? t ? w`
    <div class="ha-tab-enter">
      <div class="ha-glass-card">
        <div class="row-between">
          <div>
            <h3 class="agy-u-ae0815">Instance Controls</h3>
            <div class="ha-hero-sub">Trigger manual diagnostics or restart the headless runtime.</div>
          </div>
          <button class="ha-ui-btn" ?disabled=${e._busy} @click=${() => e._restartInstance(t.entry_id)}>
            Restart Instance
          </button>
        </div>
      </div>
      ${t.last_diagnosis ? w`
            <div class="ha-glass-card">
              <div class="row-between">
                <h3 class="agy-u-ae0815">Latest Failure Diagnosis</h3>
                ${I(t.last_diagnosis.diag_id || "Diagnosed", "warn")}
              </div>
              <p class="agy-u-e56a88">${t.last_diagnosis.summary || t.last_diagnosis.root_cause || "No details."}</p>
            </div>
          ` : L({
		title: "No Recent Failure Diagnoses",
		subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies."
	})}
    </div>
  ` : E : ts(2, 96);
}
function m4(e) {
	let t = e._activeInst, n = e._snap?.fleet, r = (n?.auth_error_nodes?.length ?? 0) + Math.max(0, (n?.nodes_total ?? 0) - (n?.nodes_online ?? 0)), i = [
		{
			id: "overview",
			label: "Overview",
			shortLabel: "Home",
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`
		},
		{
			id: "cluster",
			label: "Cluster",
			shortLabel: "Fleet",
			badge: r > 0 ? r : void 0,
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3h2v-3h2v3h2v2h-2v2h-2v-2h-2v-2z"/></svg>`
		},
		{
			id: "chat",
			label: "Remote",
			shortLabel: "Chat",
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`
		},
		{
			id: "quotapool",
			label: "Quota & Pool",
			shortLabel: "Quota",
			badge: t?.healthy_accounts ?? void 0,
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`
		},
		{
			id: "scrum",
			label: "Scrum",
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>`
		},
		{
			id: "admin",
			label: "Admin",
			shortLabel: "Admin",
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94a7.49 7.49 0 0 0 .05-.94 7.49 7.49 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.59-.22l-2.39.96a7.14 7.14 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.5.5 0 0 0-.59.22L2.74 8.87a.5.5 0 0 0 .12.61l2.03 1.58c-.03.31-.05.63-.05.94s.02.63.05.94l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.5.5 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>`
		},
		{
			id: "diagnostics",
			label: "Logs",
			icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>`
		}
	];
	return w`
    ${io({
		host: e,
		title: "Antigravity",
		icon: T`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`,
		actions: w`
    ${t ? w`<span class="pulse-wrap">${function(e, t) {
			return w`
    <span class="ha-pulse">
      <span class="ha-pulse-dot ${e ? "" : "off"}" aria-hidden="true"></span>
      <span>${t ?? (e ? "Connected" : "Offline")}</span>
    </span>
  `;
		}(t.healthy, t.healthy ? "Online" : "Offline")}</span>` : E}
    <button class="ha-icon-btn" title="Quick Search (Ctrl+K)" aria-label="Command Palette" @click=${() => {
			e._cmdOpen = !0, e._cmdQuery = "";
		}}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    </button>
    <span class="desktop-theme-wrap">${function(e, t) {
			let n = er(e);
			return w`
    <faserf-theme-switch
      .theme=${n.theme}
      .oled=${n.oled}
      @change=${(t) => {
				tr(t.detail.theme, t.detail.oled, {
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
		return t.length <= 1 ? E : w`
    <div class="instance-bar" role="tablist" aria-label="Fleet Instances">
      ${t.map((t) => w`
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
      ${e._tab === "overview" ? f4(e) : e._tab === "cluster" ? e4({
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
	}) : e._tab === "chat" ? d4({
		instance: t,
		cliVersion: t?.version,
		onCopyUrl: (t) => {
			navigator.clipboard?.writeText(t), e._msg = "Remote link copied.";
		}
	}) : e._tab === "quotapool" ? o4({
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
	}) : e._tab === "scrum" ? w`<agy-scrum-tab .hass=${e.hass}></agy-scrum-tab>` : e._tab === "admin" ? l2({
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
		onOsSkip: (t, n) => void e._skipOsUpdates(t, n)
	}) : e._tab === "diagnostics" ? p4(e) : w`
                      <div class="ha-subtabs">
                        <button class="ha-subtab ${e._sysTab === "config" ? "active" : ""}" @click=${() => e._openSystem("config")}>
                          Integration Config
                        </button>
                        <button class="ha-subtab ${e._sysTab === "about" ? "active" : ""}" @click=${() => e._openSystem("about")}>
                          About & Credits
                        </button>
                      </div>
                      ${e._sysTab === "config" ? e1(iy.domain, e._cfg, (t, n) => {
		let r = {
			...e._cfg.values,
			[t]: n
		};
		e._cfg = {
			...e._cfg,
			values: r,
			dirty: _g(e._cfg.initialValues, r)
		};
	}, () => void e._saveConfig(), (t) => void e._loadConfig(t), e, {
		meta: iy,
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
		onNavigateHa: (e) => to(e),
		onCopyDeepLink: (e) => {
			navigator.clipboard?.writeText(e);
		}
	}) : os(iy, e._about, (t) => {
		e._about = {
			...e._about,
			...t
		}, co({
			tab: "system",
			sysTab: "about",
			aboutSubTab: e._about.subTab,
			readmeSectionId: e._about.readmeSectionId
		}), t.subTab === "issues" && !e._about.issues && !e._about.issuesLoading && e._loadIssues();
	}, () => void e._loadIssues(), {
		locale: e.hass?.locale?.language?.toLowerCase().startsWith("de") || e.hass?.language?.toLowerCase().startsWith("de") ? "de" : "en",
		onNavigateHa: (e) => to(e),
		onCopyText: (e) => {
			navigator.clipboard?.writeText(e);
		},
		onOpenSettings: () => e._openSystem("config")
	})}
                    `}
    </div>
    ${ao(i, e._tab === "system" ? "overview" : e._tab, (t) => {
		e._tab = t, e._scrollChrome?.reveal(), t === "quotapool" && (e._loadQuotaNap("status"), e._loadUsage()), t === "admin" && e._loadAdminSettings();
	}, "Antigravity sections", {
		active: e._tab === "system",
		label: "Config & About",
		onClick: () => {
			e._scrollChrome?.reveal(), e._openSystem(e._sysTab);
		}
	})}
    ${e._oauthOpen ? function(e) {
		return e.open ? w`
    <div
      class="ha-ui-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label=${e.title}
      @click=${(t) => {
			t.target === t.currentTarget && e.onClose();
		}}
    >
      <div class="ha-ui-modal gpu-layer">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px">
          <h3 style="margin:0;font-size:1.05rem;font-weight:700">${e.title}</h3>
          <button class="ha-icon-btn" aria-label="Close" @click=${e.onClose}>✕</button>
        </div>
        <div>${e.body}</div>
        ${e.footer ? w`<div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px">${e.footer}</div>` : E}
      </div>
    </div>
  ` : E;
	}({
		open: !0,
		title: "Sign in with Google",
		onClose: () => e._oauthOpen = !1,
		body: w`
            <div class="agy-u-63bcac">
              ${e._oauthStatus ? w`<div class="agy-u-9cfbdf">${e._oauthStatus}</div>` : E}
              ${e._oauthError ? w`
                    <div class="agy-u-8b9e4a">${e._oauthError}</div>
                    <div>
                      <button class="ha-ui-btn" ?disabled=${e._oauthBusy} @click=${() => void e._openOAuthModal()}>
                        Retry
                      </button>
                    </div>
                  ` : E}
              ${e._oauthUrl ? w`<a class="ha-ui-btn primary" href=${e._oauthUrl} target="_blank" rel="noopener noreferrer">Open Google Sign-In ↗</a>` : E}
              <input
                type="text"
                class="ha-ui-btn agy-u-eb6969"
                placeholder="Paste authorization code or callback URL…"
                .value=${e._oauthCode}
                @input=${(t) => e._oauthCode = t.target.value}
              />
              <div class="agy-u-4caff5">
                <button class="ha-ui-btn" @click=${() => e._oauthOpen = !1}>Cancel</button>
                <button class="ha-ui-btn primary" ?disabled=${e._oauthBusy || !e._oauthCode.trim()} @click=${() => void e._submitOAuthCode()}>Verify & Link</button>
              </div>
            </div>
          `
	}) : E}
    ${nv({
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
				title: "Remote Chat & App Downloads",
				group: "Navigate",
				run: () => {
					e._tab = "chat";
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
    ${i1(e._err || e._msg, e._err ? "err" : "ok", void 0, void 0, () => {
		e._err = "", e._msg = "";
	})}
  `;
}
// panel/src/panel-session-actions.ts
async function h4(e, t) {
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
async function g4(e, t) {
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
async function _4(e, t, n, r) {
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
async function e3(e, t) {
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
async function t3(e, t) {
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
async function n3(e) {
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
async function r3(e, t) {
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
async function i3(e) {
	let t = e._activeInst;
	if (e.hass && t) try {
		let n = await e.hass.callWS({
			type: "agy_headless/usage",
			entry_id: t.entry_id
		});
		n?.summary && (e._usage = n.summary);
	} catch {}
}
function a3(e) {
	let t = new Blob([JSON.stringify(e._usage ?? {}, null, 2)], { type: "application/json" }), n = URL.createObjectURL(t), r = document.createElement("a");
	r.href = n, r.download = `antigravity-usage-${e._activeInst?.name || "node"}.json`, r.click(), URL.revokeObjectURL(n);
}
async function o3(e) {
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
async function s3(e) {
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
async function c3(e, t) {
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
async function l3(e, t) {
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
async function u3(e, t) {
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
async function d3(e) {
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
// panel/src/utility-styles.ts
var f3 = o`
  .agy-u-63bcac {
    display:flex; flex-direction:column; gap:12px;
  }
  .agy-u-548f62 {
    opacity:0.7; margin-left:4px;
  }
  .agy-u-b902a7 {
    border-color:color-mix(in srgb,var(--neg) 45%,transparent);
  }
  .agy-u-421122 {
    color:var(--neg); font-size:0.86rem;
  }
  .agy-u-7a913c {
    font-size:0.84rem; margin-left:6px;
  }
  .agy-u-af1d23 {
    margin:4px 0 10px;
  }
  .agy-u-b32917 {
    display:flex; gap:8px; flex-wrap:wrap;
  }
  .agy-u-7ef6d9 {
    flex:1 1 180px; text-align:left; font-weight:400;
  }
  .agy-u-91780e {
    margin-top:12px; padding-top:10px; border-top:1px solid var(--ha-ui-glass-border);
  }
  .agy-u-d1d2d7 {
    font-size:0.86rem; font-weight:600;
  }
  .agy-u-b5e0b8 {
    font-size:0.76rem;
  }
  .agy-u-bb7202 {
    margin-top:10px; padding-top:10px; border-top:1px solid var(--ha-ui-glass-border);
  }
  .agy-u-99c766 {
    width:100%; text-align:left; margin-bottom:10px;
  }
  .agy-u-761d3a {
    margin-bottom:10px;
  }
  .agy-u-ca0c64 {
    font-size:0.78rem;
  }
  .agy-u-983c32 {
    display:flex; flex-direction:column; gap:4px; font-size:0.78rem;
  }
  .agy-u-a69e07 {
    text-align:left; font-weight:400;
  }
  .agy-u-b16dd0 {
    display:flex; align-items:center; gap:8px; font-size:0.82rem; margin-top:16px;
  }
  .agy-u-907e83 {
    width:100%; box-sizing:border-box; font-family:monospace; font-size:0.78rem; padding:8px; border-radius:10px; border:1px solid var(--ha-ui-glass-border); background:var(--surface-2); color:inherit;
  }
  .agy-u-fdf33f {
    margin-bottom:8px;
  }
  .agy-u-08cba8 {
    min-height:28px; padding:2px 8px; font-size:0.74rem;
  }
  .agy-u-9bb986 {
    padding:6px 0; border-top:1px solid var(--ha-ui-glass-border);
  }
  .agy-u-829299 {
    min-width:0; flex:1;
  }
  .agy-u-dde46d {
    font-size:0.84rem; font-weight:600;
  }
  .agy-u-a697a8 {
    opacity:0.65;
  }
  .agy-u-b39b61 {
    font-size:0.74rem;
  }
  .agy-u-84b1b1 {
    display:flex; gap:5px;
  }
  .agy-u-e684e7 {
    min-height:28px; padding:2px 8px; font-size:0.72rem;
  }
  .agy-u-c5c0f8 {
    min-height:28px; padding:2px 8px; font-size:0.72rem; color:var(--neg);
  }
  .agy-u-c95659 {
    font-size:0.8rem;
  }
  .agy-u-602745 {
    margin-top:10px; padding-top:8px; border-top:1px solid var(--ha-ui-glass-border); display:flex; gap:6px; flex-wrap:wrap;
  }
  .agy-u-1c6a95 {
    font-size:0.74rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  }
  .agy-u-d86321 {
    margin-top:10px; padding-top:10px; border-top:1px solid var(--ha-ui-glass-border); display:flex; gap:6px; flex-wrap:wrap;
  }
  .agy-u-81a272 {
    flex:1 1 90px; text-align:left; font-weight:400;
  }
  .agy-u-5f9a23 {
    flex:2 1 140px; text-align:left; font-weight:400;
  }
  .agy-u-73d754 {
    display:flex; gap:8px; align-items:center; flex-wrap:wrap;
  }
  .agy-u-f26b54 {
    font-size:0.8rem; color:var(--muted);
  }
  .agy-u-62aadd {
    display:flex; justify-content:space-around; align-items:center; flex-wrap:wrap; gap:16px;
  }
  .agy-u-91a870 {
    text-align:center;
  }
  .agy-u-754007 {
    font-size:1.45rem; font-weight:800; margin-top:4px;
  }
  .agy-u-75292b {
    font-size:0.75rem; color:var(--muted);
  }
  .agy-u-da12f2 {
    margin-bottom:12px;
  }
  .agy-u-01b096 {
    display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:2px;
  }
  .agy-u-b28f1d {
    font-size:0.95rem;
  }
  .agy-u-116966 {
    margin:0;
  }
  .agy-u-2718f7 {
    font-size:1.35rem; font-weight:800; margin-top:4px;
  }
  .agy-u-2964e2 {
    font-size:0.72rem; color:var(--muted);
  }
  .agy-u-56f435 {
    margin-top:12px;
  }
  .agy-u-4e420a {
    margin-bottom:6px;
  }
  .agy-u-54dd53 {
    margin:0; padding:10px; border-radius:10px; background:var(--surface-2); overflow:auto; font-size:0.76rem;
  }
  .agy-u-96ad60 {
    margin-top:4px;
  }
  .agy-u-f3d7ce {
    gap:10px;
  }
  .agy-u-2af12c {
    min-width:0; flex:1 1 180px;
  }
  .agy-u-02974f {
    font-size:0.95rem; font-weight:700; margin-top:4px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  }
  .agy-u-135485 {
    display:flex; gap:6px; align-items:center; flex-wrap:wrap;
  }
  .agy-u-5f98c0 {
    padding:5px 10px; font-size:0.78rem;
  }
  .agy-u-47bc09 {
    font-size:1.15rem; font-weight:700; margin-top:4px;
  }
  .agy-u-ef0b7a {
    margin-bottom:0;
  }
  .agy-u-c81ce4 {
    margin-bottom:4px;
  }
  .agy-u-4c35cd {
    font-size:0.88rem; font-weight:600;
  }
  .agy-u-92a3f4 {
    padding:5px 10px; width:100%;
  }
  .agy-u-13904a {
    gap:10px; flex-wrap:wrap;
  }
  .agy-u-789d7e {
    display:flex; align-items:center; gap:8px; flex-wrap:wrap;
  }
  .agy-u-cf2d28 {
    display:flex; gap:6px; flex-wrap:wrap;
  }
  .agy-u-f216cb {
    margin:8px 0 0; font-size:0.88rem; line-height:1.45;
  }
  .agy-u-80d654 {
    text-decoration:none;
  }
  .agy-u-48c2b9 {
    display:flex; flex-direction:column; gap:10px;
  }
  .agy-u-c9f7f4 {
    font-size:0.95rem; font-weight:700; margin-top:2px;
  }
  .agy-u-4f2b35 {
    display:flex; gap:6px; flex-wrap:wrap; align-items:center;
  }
  .agy-u-83d897 {
    font-size:0.8rem; color:var(--muted); line-height:1.45;
  }
  .agy-u-ac7186 {
    display:flex; flex-direction:column; justify-content:space-between; gap:10px; margin:0;
  }
  .agy-u-35c807 {
    display:block; font-size:0.98rem; margin-top:4px;
  }
  .agy-u-c83062 {
    font-size:0.8rem; color:var(--muted); margin-top:4px; line-height:1.4;
  }
  .agy-u-db49af {
    border-color:color-mix(in srgb, var(--neg) 50%, transparent); margin:0;
  }
  .agy-u-b0d4ac {
    color:var(--neg); font-size:0.88rem;
  }
  .agy-u-434bb7 {
    border-color:color-mix(in srgb, var(--warn) 45%, transparent); margin:0;
  }
  .agy-u-370c86 {
    font-size:0.86rem;
  }
  .agy-u-0bc862 {
    font-size:0.78rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  }
  .agy-u-8a77e5 {
    margin-top:8px;
  }
  .agy-u-9bc036 {
    display:flex; gap:5px; flex-wrap:wrap; justify-content:flex-end;
  }
  .agy-u-50f658 {
    min-height:30px; padding:3px 9px; font-size:0.74rem;
  }
  .agy-u-2126a6 {
    padding:10px 14px; margin:0;
  }
  .agy-u-9c2721 {
    font-size:0.83rem;
  }
  .agy-u-687a33 {
    padding:10px 14px; margin:0; border-color:color-mix(in srgb, var(--warn) 45%, transparent);
  }
  .agy-u-75e4a9 {
    display:flex; justify-content:space-around; align-items:center; flex-wrap:wrap; gap:14px; padding:12px 16px; margin:0;
  }
  .agy-u-0778f1 {
    font-size:1.25rem; font-weight:800; margin-top:2px;
  }
  .agy-u-3a39ba {
    font-size:0.74rem; color:var(--muted);
  }
  .agy-u-b663b6 {
    padding:5px 10px; font-size:0.8rem;
  }
  .agy-u-b9a4f4 {
    margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;
  }
  .agy-u-9c4ef0 {
    font-size:0.96rem;
  }
  .agy-u-f87fc2 {
    padding:5px 12px; font-size:0.8rem;
  }
  .agy-u-d8f96a {
    min-height:32px; padding:4px 12px; font-size:0.76rem;
  }
  .agy-u-a7f171 {
    min-height:32px; padding:4px 12px; font-size:0.76rem; color:var(--neg);
  }
  .agy-u-ae0815 {
    margin:0; font-size:1rem;
  }
  .agy-u-e56a88 {
    margin:8px 0 0; font-size:0.86rem;
  }
  .agy-u-9cfbdf {
    font-size:0.86rem; color:var(--muted);
  }
  .agy-u-8b9e4a {
    font-size:0.84rem; color:var(--neg);
  }
  .agy-u-eb6969 {
    width:100%; text-align:left; font-weight:400;
  }
  .agy-u-4caff5 {
    display:flex; justify-content:flex-end; gap:8px;
  }
  .agy-u-e19c0e {
    display:flex; gap:8px; flex-wrap:wrap; font-size:0.8rem; align-items:center;
  }
  .agy-u-ab9fcd {
    display:flex; gap:6px;
  }
  .agy-u-fd3d55 {
    color:var(--faserf-err);
  }
  .agy-u-e5a515 {
    font-weight:600; font-size:0.8rem; opacity:0.8;
  }
  .agy-u-552a27 {
    display:flex; justify-content:space-between;
  }
  .agy-u-a3defb {
    white-space:pre-wrap; max-height:60px; overflow:hidden;
  }
  .agy-u-ab3382 {
    display:inline-flex; align-items:center; gap:5px; cursor:pointer;
  }
  .agy-u-2e7e86 {
    display:flex; flex-wrap:wrap; align-items:center; gap:12px; padding:10px 12px;
  }
  .agy-u-1c4b8f {
    display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:12px;
  }
  .agy-u-d6b042 {
    font-size:12px; opacity:0.85;
  }
`, p3 = [
	m0,
	eo,
	_o,
	t1,
	g0,
	go,
	gg,
	_v,
	...hg,
	f3,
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
  `
], m3 = class extends k {
	constructor(...e) {
		super(...e), this._tab = "overview", this._quotaSubTab = "pool", this._sysTab = "config", this._selectedEntryId = "", this._sessions = [], this._activeSessionId = "", this._sessionSearch = "", this._sessionsLoading = !1, this._sessionsTotal = 0, this._sessionsEmptyCount = 0, this._showEmptySessions = !1, this._collapsedGroups = /* @__PURE__ */ new Set(), this._historyLoading = !1, this._readOnlyActive = !1, this._cleanupOpen = !1, this._cleanupBusy = !1, this._cleanupIngestPgvector = !1, this._cleanupResult = "", this._usage = null, this._switchingEmail = "", this._modelsInfo = {}, this._settingsInfo = {}, this._cmdOpen = !1, this._cmdQuery = "", this._oauthOpen = !1, this._oauthStatus = "", this._oauthUrl = "", this._oauthCode = "", this._oauthError = "", this._oauthBusy = !1, this._onKeyDown = (e) => {
			(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && (e.preventDefault(), this._cmdOpen = !this._cmdOpen, this._cmdQuery = "");
		}, this._about = {
			subTab: "overview",
			readmeSectionId: iy.readmeSections[0]?.id ?? "overview"
		}, this._cfg = { values: {} }, this._quotanapLoading = !1, this._chatDraft = "", this._chatSending = !1, this._messages = [], this._busy = !1, this._msg = "", this._err = "", this._poolFilter = "all", this._poolSort = "priority", this._poolQuery = "", this._adminSettings = null, this._adminLoading = !1, this._adminSaving = !1, this._adminError = "", this._adminRenameDraft = "", this._adminCliJson = "{}", this._adminMcpName = "", this._adminMcpType = "http", this._adminMcpTarget = "";
	}
	get _activeInst() {
		let e = this._snap?.instances ?? [];
		if (e.length) return e.find((e) => e.entry_id === this._selectedEntryId) ?? e[0];
	}
	_openSystem(e = "config") {
		this._tab = "system", this._sysTab = e, e === "config" && this.hass && !this._cfg.entries && !this._cfg.loading && this._loadConfig(), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
	}
	_loadConfig(e) {
		return my(this, e);
	}
	_saveConfig(e) {
		return hy(this, e);
	}
	_runCleanup(e) {
		return gy(this, e);
	}
	_reloadEntry(e) {
		return _y(this, e);
	}
	_loadIssues() {
		return e2(this);
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("data-faserf-eco", "ha"), globalThis.window?.addEventListener("keydown", this._onKeyDown);
		let e = oo(iy.panelConfig);
		e.tab === "system" && (this._tab = "system", this._sysTab = e.sysTab, this._preferredEntryId = e.entryId), this._scrollChrome = new lo(this), this._scrollChrome.attach(), this._silentRefresh = new h0({
			intervalMs: 6e4,
			load: async (e) => {
				this.hass && await this._load(e);
			},
			onStateChange: () => this.requestUpdate()
		}), this._silentRefresh.start();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), globalThis.window?.removeEventListener("keydown", this._onKeyDown), this._scrollChrome?.detach(), this._silentRefresh?.stop();
	}
	willUpdate(e) {
		e.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), e.has("hass") && this.hass && !this._snap && !this._busy && this._load(!1);
	}
	_load(e = !1) {
		return t2(this, e);
	}
	_loadSessions(e) {
		return h4(this, e);
	}
	_selectSession(e) {
		return g4(this, e);
	}
	_onSessionSearchChange(e) {
		this._sessionSearch = e, this._searchTimer && globalThis.clearTimeout(this._searchTimer), this._searchTimer = globalThis.setTimeout(() => void this._loadSessions(e), 250);
	}
	_toggleGroup(e) {
		let t = new Set(this._collapsedGroups);
		t.has(e) ? t.delete(e) : t.add(e), this._collapsedGroups = t;
	}
	_sessionAction(e, t, n) {
		return _4(this, e, t, n);
	}
	_switchAccount(e) {
		return e3(this, e);
	}
	_logoutAccount(e) {
		return t3(this, e);
	}
	_forceUpdateAgy() {
		return n3(this);
	}
	_updateRuntimeSetting(e) {
		return r3(this, e);
	}
	_loadUsage() {
		return i3(this);
	}
	_exportUsage() {
		a3(this);
	}
	_openOAuthModal() {
		return o3(this);
	}
	_submitOAuthCode() {
		return s3(this);
	}
	_loadQuotaNap(e) {
		return c3(this, e);
	}
	_refreshQuota(e) {
		return l3(this, e);
	}
	_restartInstance(e) {
		return u3(this, e);
	}
	_sendPrompt() {
		return d3(this);
	}
	_cycleTheme() {
		let e = f0(), t = l0[(l0.findIndex((t) => t.id === e) + 1) % l0.length];
		t && (p0(t.id, this), this.requestUpdate());
	}
	_clusterSyncTokens() {
		return n2(this);
	}
	_clusterRebalance() {
		return r2(this);
	}
	_clusterSwitchNode(e) {
		return i2(this, e);
	}
	_loadAdminSettings(e) {
		return oy(this, e);
	}
	_renameNode(e, t) {
		return sy(this, e, t);
	}
	_saveAdminSettings(e, t) {
		return cy(this, e, t);
	}
	_runAdminAction(e, t = {}, n) {
		return ly(this, e, t, n);
	}
	_forceQuotaProbe(e) {
		return uy(this, e);
	}
	_checkOsUpdates(e) {
		return dy(this, e);
	}
	_installOsUpdates(e) {
		return fy(this, e);
	}
	_skipOsUpdates(e, t = !1) {
		return py(this, e, t);
	}
	render() {
		return m4(this);
	}
}, $ = (m3.styles = p3, m3);
Z([A({ attribute: !1 })], $.prototype, "hass", void 0), Z([j()], $.prototype, "_tab", void 0), Z([j()], $.prototype, "_quotaSubTab", void 0), Z([j()], $.prototype, "_sysTab", void 0), Z([j()], $.prototype, "_selectedEntryId", void 0), Z([j()], $.prototype, "_sessions", void 0), Z([j()], $.prototype, "_activeSessionId", void 0), Z([j()], $.prototype, "_sessionSearch", void 0), Z([j()], $.prototype, "_sessionsLoading", void 0), Z([j()], $.prototype, "_sessionsTotal", void 0), Z([j()], $.prototype, "_sessionsEmptyCount", void 0), Z([j()], $.prototype, "_showEmptySessions", void 0), Z([j()], $.prototype, "_collapsedGroups", void 0), Z([j()], $.prototype, "_historyLoading", void 0), Z([j()], $.prototype, "_readOnlyActive", void 0), Z([j()], $.prototype, "_cleanupOpen", void 0), Z([j()], $.prototype, "_cleanupBusy", void 0), Z([j()], $.prototype, "_cleanupIngestPgvector", void 0), Z([j()], $.prototype, "_cleanupResult", void 0), Z([j()], $.prototype, "_usage", void 0), Z([j()], $.prototype, "_switchingEmail", void 0), Z([j()], $.prototype, "_modelsInfo", void 0), Z([j()], $.prototype, "_settingsInfo", void 0), Z([j()], $.prototype, "_cmdOpen", void 0), Z([j()], $.prototype, "_cmdQuery", void 0), Z([j()], $.prototype, "_oauthOpen", void 0), Z([j()], $.prototype, "_oauthStatus", void 0), Z([j()], $.prototype, "_oauthUrl", void 0), Z([j()], $.prototype, "_oauthCode", void 0), Z([j()], $.prototype, "_oauthError", void 0), Z([j()], $.prototype, "_oauthBusy", void 0), Z([j()], $.prototype, "_about", void 0), Z([j()], $.prototype, "_cfg", void 0), Z([j()], $.prototype, "_preferredEntryId", void 0), Z([j()], $.prototype, "_snap", void 0), Z([j()], $.prototype, "_quotanap", void 0), Z([j()], $.prototype, "_quotanapLoading", void 0), Z([j()], $.prototype, "_chatDraft", void 0), Z([j()], $.prototype, "_chatSending", void 0), Z([j()], $.prototype, "_messages", void 0), Z([j()], $.prototype, "_busy", void 0), Z([j()], $.prototype, "_msg", void 0), Z([j()], $.prototype, "_err", void 0), Z([j()], $.prototype, "_poolFilter", void 0), Z([j()], $.prototype, "_poolSort", void 0), Z([j()], $.prototype, "_poolQuery", void 0), Z([j()], $.prototype, "_adminSettings", void 0), Z([j()], $.prototype, "_adminLoading", void 0), Z([j()], $.prototype, "_adminSaving", void 0), Z([j()], $.prototype, "_adminError", void 0), Z([j()], $.prototype, "_adminRenameDraft", void 0), Z([j()], $.prototype, "_adminCliJson", void 0), Z([j()], $.prototype, "_adminMcpName", void 0), Z([j()], $.prototype, "_adminMcpType", void 0), Z([j()], $.prototype, "_adminMcpTarget", void 0), $ = Z([en("agy-headless-panel")], $);
export { $ as AgyHeadlessPanel };
