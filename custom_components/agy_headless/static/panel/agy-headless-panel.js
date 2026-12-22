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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, ee = h.trustedTypes, te = ee ? ee.emptyScript : "", ne = h.reactiveElementPolyfillSupport, re = (e, t) => e, ie = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? te : null;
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
}, ae = (e, t) => !l(e, t), oe = {
	attribute: !0,
	type: String,
	converter: ie,
	reflect: !1,
	useDefault: !1,
	hasChanged: ae
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var g = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = oe) {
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
		return this.elementProperties.get(e) ?? oe;
	}
	static _$Ei() {
		if (this.hasOwnProperty(re("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(re("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(re("properties"))) {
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
			let i = (n.converter?.toAttribute === void 0 ? ie : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? ie : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ae)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
g.elementStyles = [], g.shadowRootOptions = { mode: "open" }, g[re("elementProperties")] = /* @__PURE__ */ new Map(), g[re("finalized")] = /* @__PURE__ */ new Map(), ne?.({ ReactiveElement: g }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var se = globalThis, ce = (e) => e, le = se.trustedTypes, ue = le ? le.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, de = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, fe = "?" + _, pe = `<${fe}>`, v = document, me = () => v.createComment(""), he = (e) => e === null || typeof e != "object" && typeof e != "function", ge = Array.isArray, _e = (e) => ge(e) || typeof e?.[Symbol.iterator] == "function", ve = "[ 	\n\f\r]", ye = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, be = /-->/g, xe = />/g, y = RegExp(`>|${ve}(?:([^\\s"'>=/]+)(${ve}*=${ve}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), Se = /'/g, Ce = /"/g, we = /^(?:script|style|textarea|title)$/i, Te = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), b = Te(1), x = Te(2), S = Symbol.for("lit-noChange"), C = Symbol.for("lit-nothing"), Ee = /* @__PURE__ */ new WeakMap(), w = v.createTreeWalker(v, 129);
function De(e, t) {
	if (!ge(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ue === void 0 ? t : ue.createHTML(t);
}
var Oe = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = ye;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === ye ? c[1] === "!--" ? o = be : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = y) : (we.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = y) : o = xe : o === y ? c[0] === ">" ? (o = i ?? ye, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? y : c[3] === "\"" ? Ce : Se) : o === Ce || o === Se ? o = y : o === be || o === xe ? o = ye : (o = y, i = void 0);
		let d = o === y && e[t + 1].startsWith("/>") ? " " : "";
		a += o === ye ? n + pe : l >= 0 ? (r.push(s), n.slice(0, l) + de + n.slice(l) + _ + d) : n + _ + (l === -2 ? t : d);
	}
	return [De(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, ke = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Oe(t, n);
		if (this.el = e.createElement(l, r), w.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = w.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(de)) {
					let t = u[o++], n = i.getAttribute(e).split(_), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ne : r[1] === "?" ? Pe : r[1] === "@" ? Fe : Me
					}), i.removeAttribute(e);
				} else e.startsWith(_) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (we.test(i.tagName)) {
					let e = i.textContent.split(_), t = e.length - 1;
					if (t > 0) {
						i.textContent = le ? le.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], me()), w.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], me());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === fe) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(_, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += _.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = v.createElement("template");
		return n.innerHTML = e, n;
	}
};
function T(e, t, n = e, r) {
	if (t === S) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = he(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = T(e, i._$AS(e, t.values), i, r)), t;
}
var Ae = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? v).importNode(t, !0);
		w.currentNode = r;
		let i = w.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new je(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ie(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = w.nextNode(), a++);
		}
		return w.currentNode = v, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, je = class e {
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
		e = T(this, e, t), he(e) ? e === C || e == null || e === "" ? (this._$AH !== C && this._$AR(), this._$AH = C) : e !== this._$AH && e !== S && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? _e(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== C && he(this._$AH) ? this._$AA.nextSibling.data = e : this.T(v.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = ke.createElement(De(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Ae(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Ee.get(e.strings);
		return t === void 0 && Ee.set(e.strings, t = new ke(e)), t;
	}
	k(t) {
		ge(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(me()), this.O(me()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ce(e).nextSibling;
			ce(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Me = class {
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
		if (i === void 0) e = T(this, e, t, 0), a = !he(e) || e !== this._$AH && e !== S, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = T(this, r[n + o], t, o), s === S && (s = this._$AH[o]), a ||= !he(s) || s !== this._$AH[o], s === C ? e = C : e !== C && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === C ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ne = class extends Me {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === C ? void 0 : e;
	}
}, Pe = class extends Me {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== C);
	}
}, Fe = class extends Me {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = T(this, e, t, 0) ?? C) === S) return;
		let n = this._$AH, r = e === C && n !== C || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== C && (n === C || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ie = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		T(this, e);
	}
};
(0, se.litHtmlPolyfillSupport)?.(ke, je), (se.litHtmlVersions ??= []).push("3.3.3");
var Le = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new je(t.insertBefore(me(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Re = globalThis, E = class extends g {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Le(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return S;
	}
};
E._$litElement$ = !0, E.finalized = !0, Re.litElementHydrateSupport?.({ LitElement: E }), (0, Re.litElementPolyfillSupport)?.({ LitElement: E }), (Re.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/custom-element.js
var ze = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, Be = {
	attribute: !0,
	type: String,
	converter: ie,
	reflect: !1,
	hasChanged: ae
}, Ve = (e = Be, t, n) => {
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
	return (t, n) => typeof n == "object" ? Ve(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function O(e) {
	return D({
		...e,
		state: !0,
		attribute: !1
	});
}
// node_modules/@lit/reactive-element/decorators/base.js
var He = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
// node_modules/@lit/reactive-element/decorators/query.js
function Ue(e, t) {
	return (n, r, i) => {
		let a = (t) => t.renderRoot?.querySelector(e) ?? null;
		if (t) {
			let { get: e, set: t } = typeof r == "object" ? n : i ?? (() => {
				let e = Symbol();
				return {
					get() {
						return this[e];
					},
					set(t) {
						this[e] = t;
					}
				};
			})();
			return He(n, r, { get() {
				let n = e.call(this);
				return n === void 0 && (n = a(this), (n !== null || this.hasUpdated) && t.call(this, n)), n;
			} });
		}
		return He(n, r, { get() {
			return a(this);
		} });
	};
}
// node_modules/@faserf/ui-core/dist/theme.js
var We = "faserf-theme", Ge = "faserf-oled", Ke = "data-faserf-eco", qe = "data-faserf-theme", Je = "data-faserf-oled", Ye = [
	"faserf_addon_theme",
	"faserf_theme",
	"faserf-theme-pref",
	"theme"
];
function Xe(e) {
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
function Ze(e) {
	try {
		return globalThis.localStorage?.getItem(e) ?? null;
	} catch {
		return null;
	}
}
function k(e, t) {
	try {
		globalThis.localStorage?.setItem(e, t);
	} catch {}
}
function Qe(e) {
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
	return null;
}
function $e(e, t) {
	if (typeof e?.themes?.darkMode == "boolean") return e.themes.darkMode;
	let n = t ?? globalThis.document?.documentElement;
	if (n && typeof globalThis.getComputedStyle == "function") {
		let e = Qe(globalThis.getComputedStyle(n).getPropertyValue("--primary-background-color"));
		if (e !== null) return e < .5;
	}
	return null;
}
function et(e, t, n) {
	if (e === "light") return "light";
	if (e === "dark") return "dark";
	let r = $e(t, n);
	return r === null ? typeof globalThis.matchMedia == "function" && globalThis.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark" : r ? "dark" : "light";
}
function tt(e = globalThis.document?.documentElement ?? null) {
	let t = Ze(We), n = Ze(Ge), r = Xe(t);
	if (r) {
		let e = n === "1" || n !== "0" && !!r.oled;
		return t !== r.theme && k(We, r.theme), n === null && r.oled !== void 0 && k(Ge, e ? "1" : "0"), {
			theme: r.theme,
			oled: e
		};
	}
	for (let e of Ye) {
		let t = Xe(Ze(e));
		if (t) {
			let e = !!t.oled;
			return k(We, t.theme), k(Ge, e ? "1" : "0"), {
				theme: t.theme,
				oled: e
			};
		}
	}
	let i = Xe(e?.getAttribute("data-theme"));
	if (i) {
		let e = !!i.oled;
		return k(We, i.theme), k(Ge, e ? "1" : "0"), {
			theme: i.theme,
			oled: e
		};
	}
	return {
		theme: "auto",
		oled: n === "1"
	};
}
function A(e, t, n) {
	let r = n?.root ?? globalThis.document?.documentElement ?? null, i = et(e, n?.hass, r), a = i === "dark" && t;
	return n?.persist !== !1 && (k(We, e), k(Ge, t ? "1" : "0")), r && (r.setAttribute(qe, e), r.style.colorScheme = i, a ? r.setAttribute(Je, "") : r.removeAttribute(Je), n?.eco && r.setAttribute(Ke, n.eco), r.dispatchEvent(new CustomEvent("faserf:theme-change", {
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
function nt(e, t) {
	if (typeof globalThis.matchMedia != "function") return () => void 0;
	let n = globalThis.matchMedia("(prefers-color-scheme: light)"), r = () => {
		let n = tt(t?.root);
		n.theme === "auto" && e(A("auto", n.oled, {
			root: t?.root,
			hass: t?.hass,
			persist: !1
		}));
	};
	return n.addEventListener?.("change", r), () => n.removeEventListener?.("change", r);
}
function rt(e) {
	if (e && typeof e == "string") try {
		return Intl.getCanonicalLocales(e.replace("_", "-"))[0];
	} catch {
		return;
	}
}
function it(e) {
	if (typeof e == "string") return rt(e) ?? it();
	let t = e ?? {}, n = t.hass ?? (t.locale && typeof t.locale == "object" ? t : void 0), r = [
		typeof t.locale == "string" ? t.locale : void 0,
		n?.locale && typeof n.locale == "object" ? n.locale.language : void 0,
		n?.language ?? (typeof t.language == "string" ? t.language : void 0),
		typeof document < "u" ? document.documentElement?.lang : void 0,
		typeof navigator < "u" ? navigator.language : void 0
	];
	for (let e of r) {
		let t = rt(e);
		if (t) return t;
	}
	return "en";
}
function at(e) {
	return e == null ? !0 : typeof e == "string" ? e.trim() === "" : typeof e == "number" ? !Number.isFinite(e) : e instanceof Date && Number.isNaN(e.getTime());
}
function ot(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "bigint") return Number(e);
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
function st(e) {
	if (e == null || e === "") return null;
	let t = e instanceof Date ? e : new Date(e);
	return Number.isNaN(t.getTime()) ? null : t;
}
function ct(e) {
	let { locale: t, hass: n, fallback: r, ...i } = e ?? {};
	return {
		locale: it({
			locale: t,
			hass: n
		}),
		fallback: r ?? "—",
		intl: i
	};
}
function lt(e, t) {
	let { locale: n, fallback: r, intl: i } = ct(t), a = ot(e);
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
function ut(e, t) {
	let { locale: n, fallback: r, intl: i } = ct(t), a = st(e);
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
function dt(e, t) {
	return ut(e, {
		dateStyle: "medium",
		timeStyle: "short",
		...t
	});
}
function ft(e, t) {
	let n = t?.fallback ?? "—";
	if (at(e)) return n;
	if (typeof e == "string") {
		let t = e.trim();
		return t === "undefined" || t === "null" || t === "NaN" || t === "Invalid Date" || t === "[object Object]" ? n : e;
	}
	if (typeof e == "number" || typeof e == "bigint") return lt(e, t);
	if (typeof e == "boolean") return e ? "✓" : "✗";
	if (e instanceof Date) return dt(e, t);
	if (Array.isArray(e)) {
		let r = e.map((e) => ft(e, {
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
		]) if (e in r && !at(r[e]) && typeof r[e] != "object") return ft(r[e], t);
		let i = e.toString;
		if (i && i !== Object.prototype.toString) {
			let t = String(e);
			return t && t !== "[object Object]" ? t : n;
		}
		return n;
	}
	return n;
}
function pt(e, t = "Unexpected error") {
	if (at(e)) return t;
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
				let e = pt(n, "");
				if (e) return e;
			}
		}
		if (typeof t.status == "number") return `HTTP ${t.status}`;
	}
	return ft(e, { fallback: t });
}
// node_modules/@faserf/ui-core/dist/components/states.js
var mt, ht, gt, j = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, _t = class extends E {
	constructor() {
		super(...arguments), this.heading = "No data available", this.description = "", this.actionLabel = "";
	}
	render() {
		return b`
      <div class="wrap" role="status" data-faserf-empty>
        <h3>${this.heading}</h3>
        ${this.description ? b`<p>${this.description}</p>` : null}
        <slot></slot>
        ${this.actionLabel ? b`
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
mt = _t, mt.styles = o`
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
  `, j([D({ type: String })], _t.prototype, "heading", void 0), j([D({ type: String })], _t.prototype, "description", void 0), j([D({
	type: String,
	attribute: "action-label"
})], _t.prototype, "actionLabel", void 0);
var M = class extends E {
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
		return b`
      <div class="wrap" role="alert" data-faserf-error>
        <h3>${this.heading}</h3>
        ${this.message ? b`<p>${this.message}</p>` : null}
        <slot></slot>
        ${this.hideRetry ? null : b`<button type="button" data-retry-btn @click=${this._onRetry}>${this.retryLabel}</button>`}
      </div>
    `;
	}
};
ht = M, ht.styles = o`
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
  `, j([D({ type: String })], M.prototype, "heading", void 0), j([D({ type: String })], M.prototype, "message", void 0), j([D({
	type: String,
	attribute: "retry-label"
})], M.prototype, "retryLabel", void 0), j([D({
	type: Boolean,
	attribute: "hide-retry"
})], M.prototype, "hideRetry", void 0);
var vt = class extends E {
	constructor() {
		super(...arguments), this.count = 3, this.height = "1.25rem", this.label = "Loading…";
	}
	render() {
		let e = Array.from({ length: Math.max(1, this.count) });
		return b`
      <div class="stack" role="status" aria-busy="true" aria-label=${this.label} data-faserf-skeleton>
        ${e.map(() => b`<div class="bar" style=${`--skeleton-height:${this.height}`}></div>`)}
      </div>
    `;
	}
};
gt = vt, gt.styles = o`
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
  `, j([D({ type: Number })], vt.prototype, "count", void 0), j([D({ type: String })], vt.prototype, "height", void 0), j([D({ type: String })], vt.prototype, "label", void 0), customElements.get("faserf-empty-state") || customElements.define("faserf-empty-state", _t), customElements.get("faserf-error-state") || customElements.define("faserf-error-state", M), customElements.get("faserf-skeleton") || customElements.define("faserf-skeleton", vt);
// node_modules/@faserf/ui-core/dist/components/app-shell.js
var yt, bt = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, xt = class extends E {
	constructor() {
		super(...arguments), this.heading = "", this.subtitle = "", this.hasNav = !1;
	}
	render() {
		return b`
      <header>
        <div class="brand">
          <slot name="brand"></slot>
          ${this.heading || this.subtitle ? b`
                <div class="titles">
                  ${this.heading ? b`<h1 class="title">${this.heading}</h1>` : null}
                  ${this.subtitle ? b`<p class="subtitle">${this.subtitle}</p>` : null}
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
yt = xt, yt.styles = o`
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
      border-right: 1px solid var(--faserf-border, rgba(127, 127, 127, 0.22));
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
  `, bt([D({ type: String })], xt.prototype, "heading", void 0), bt([D({ type: String })], xt.prototype, "subtitle", void 0), bt([D({
	type: Boolean,
	attribute: "has-nav"
})], xt.prototype, "hasNav", void 0), customElements.get("faserf-app-shell") || customElements.define("faserf-app-shell", xt);
// node_modules/@faserf/ui-core/dist/components/footer.js
var St, N = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, Ct = "https://github.com/FaserF", wt = "https://fabiseitz.de/sponsor.html", Tt = "https://github.com/FaserF/repo-template", Et = "AI Transparency: Artificial intelligence assists in developing, reviewing, and maintaining FaserF open-source repositories under human oversight.", P = class extends E {
	constructor() {
		super(...arguments), this.repoUrl = Tt, this.profileUrl = Ct, this.sponsorUrl = wt, this.attributionUrl = Tt, this.attributionLabel = "FaserF/repo-template", this.showAiNotice = !0, this.aiNotice = Et;
	}
	render() {
		return b`
      <footer data-faserf-footer>
        <div class="extra"><slot></slot></div>
        <div class="links">
          <a href=${this.repoUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-repo>
            GitHub Repository ↗
          </a>
          <a href=${this.profileUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-profile>
            @FaserF ↗
          </a>
          <a href=${this.sponsorUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-sponsor class="sponsor">
            ♥ Support / Donate
          </a>
          <a href=${this.attributionUrl} target="_blank" rel="noopener noreferrer" data-faserf-footer-attribution>
            ${this.attributionLabel}
          </a>
        </div>
        ${this.showAiNotice ? b`<p class="ai" data-faserf-ai-notice>${this.aiNotice}</p>` : null}
      </footer>
    `;
	}
};
St = P, St.styles = o`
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
  `, N([D({
	type: String,
	attribute: "repo-url"
})], P.prototype, "repoUrl", void 0), N([D({
	type: String,
	attribute: "profile-url"
})], P.prototype, "profileUrl", void 0), N([D({
	type: String,
	attribute: "sponsor-url"
})], P.prototype, "sponsorUrl", void 0), N([D({
	type: String,
	attribute: "attribution-url"
})], P.prototype, "attributionUrl", void 0), N([D({
	type: String,
	attribute: "attribution-label"
})], P.prototype, "attributionLabel", void 0), N([D({
	type: Boolean,
	attribute: "show-ai-notice"
})], P.prototype, "showAiNotice", void 0), N([D({
	type: String,
	attribute: "ai-notice"
})], P.prototype, "aiNotice", void 0), customElements.get("faserf-footer") || customElements.define("faserf-footer", P);
// node_modules/@faserf/ui-core/dist/components/theme-switch.js
var Dt, Ot = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, kt = class extends E {
	constructor() {
		super(...arguments), this.theme = "auto", this.oled = !1, this.hideOled = !1, this._onExternalChange = (e) => {
			let t = e.detail;
			t && (this.theme = t.theme, this.oled = t.oled);
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = tt();
		this.theme = e.theme, this.oled = e.oled, A(this.theme, this.oled, { persist: !1 }), this._unwatch = nt((e) => {
			this.theme = e.theme, this.oled = e.oled;
		}), globalThis.document?.documentElement?.addEventListener("faserf:theme-change", this._onExternalChange);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._unwatch?.(), globalThis.document?.documentElement?.removeEventListener("faserf:theme-change", this._onExternalChange);
	}
	_selectTheme(e) {
		this.theme = e;
		let t = A(e, this.oled, { persist: !0 });
		this.dispatchEvent(new CustomEvent("change", {
			bubbles: !0,
			composed: !0,
			detail: t
		}));
	}
	_toggleOled() {
		this.oled = !this.oled;
		let e = A(this.theme, this.oled, { persist: !0 });
		this.dispatchEvent(new CustomEvent("change", {
			bubbles: !0,
			composed: !0,
			detail: e
		}));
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
		return b`
      <div class="group" role="radiogroup" aria-label="Color theme">
        ${e.map((e) => b`
            <button
              type="button"
              role="radio"
              data-theme-option=${e.id}
              aria-checked=${String(this.theme === e.id)}
              @click=${() => this._selectTheme(e.id)}
            >
              ${e.label}
            </button>
          `)}
      </div>
      ${this.hideOled ? null : b`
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
Dt = kt, Dt.styles = o`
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
  `, Ot([D({ type: String })], kt.prototype, "theme", void 0), Ot([D({ type: Boolean })], kt.prototype, "oled", void 0), Ot([D({
	type: Boolean,
	attribute: "hide-oled"
})], kt.prototype, "hideOled", void 0), customElements.get("faserf-theme-switch") || customElements.define("faserf-theme-switch", kt);
// node_modules/@faserf/ui-core/dist/components/about-sheet.js
var At, F = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, I = class extends E {
	constructor() {
		super(...arguments), this.open = !1, this.heading = "About", this.version = "", this.license = "MIT", this.githubRepo = "", this.credits = [], this._lastFocus = null;
	}
	updated(e) {
		if (!e.has("open")) return;
		let t = this._dialog;
		t && (this.open ? (this._lastFocus = globalThis.document?.activeElement ?? null, t.open || (typeof t.showModal == "function" ? t.showModal() : t.setAttribute("open", ""))) : t.open && (typeof t.close == "function" ? t.close() : t.removeAttribute("open"), this._lastFocus?.focus?.(), this._lastFocus = null));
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
		return b`
      <dialog
        aria-label=${this.heading}
        @cancel=${(e) => {
			e.preventDefault(), this._requestClose();
		}}
        @click=${this._onBackdropClick}
      >
        <div class="panel">
          <header>
            <div>
              <h2>${this.heading}</h2>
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
              ${e ? b`<a class="action" href=${e} target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>` : null}
              ${t ? b`<a class="action primary" href=${t} target="_blank" rel="noopener noreferrer">Report Issue ↗</a>` : null}
            </div>
            ${this.credits.length > 0 ? b`
                  <div class="credits">
                    ${this.credits.map((e) => b`<span class="chip">${e}</span>`)}
                  </div>
                ` : null}
            <slot></slot>
          </div>
        </div>
      </dialog>
    `;
	}
};
At = I, At.styles = o`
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
    }
    dialog::backdrop {
      background: var(--faserf-overlay, rgba(0, 0, 0, 0.6));
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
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
  `, F([D({
	type: Boolean,
	reflect: !0
})], I.prototype, "open", void 0), F([D({ type: String })], I.prototype, "heading", void 0), F([D({ type: String })], I.prototype, "version", void 0), F([D({ type: String })], I.prototype, "license", void 0), F([D({
	type: String,
	attribute: "github-repo"
})], I.prototype, "githubRepo", void 0), F([D({ type: Array })], I.prototype, "credits", void 0), F([Ue("dialog")], I.prototype, "_dialog", void 0), customElements.get("faserf-about-sheet") || customElements.define("faserf-about-sheet", I);
// node_modules/@faserf/ui-core/dist/components/status-banner.js
var jt, Mt = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, L = class extends E {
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
		return b`
      <div class=${`banner ${e}`} role="status" aria-live="polite" data-faserf-status-banner=${this.mode}>
        <span>${t}</span>
        <div class="actions">
          ${this.mode === "update" ? b`<button type="button" class="primary" @click=${this._onReload}>Reload</button>` : null}
          <button type="button" aria-label="Dismiss status message" @click=${this._onDismiss}>Dismiss</button>
        </div>
      </div>
    `;
	}
};
jt = L, jt.styles = o`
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
  `, Mt([D({ type: String })], L.prototype, "mode", void 0), Mt([D({ type: String })], L.prototype, "message", void 0), Mt([D({
	type: Boolean,
	attribute: "auto-listen"
})], L.prototype, "autoListen", void 0), Mt([O()], L.prototype, "_updateCallback", void 0), customElements.get("faserf-status-banner") || customElements.define("faserf-status-banner", L);
// node_modules/@faserf/ui-core/dist/components/toast.js
var Nt, Pt = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, R = class extends E {
	constructor() {
		super(...arguments), this.open = !1, this.message = "", this.tone = "info", this.actionLabel = "";
	}
	render() {
		return !this.open || !this.message ? null : b`
      <div class=${`toast ${this.tone}`} role="status" aria-live="polite" data-faserf-toast>
        <span>${this.message}</span>
        <div class="actions">
          ${this.actionLabel ? b`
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
Nt = R, Nt.styles = o`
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
  `, Pt([D({
	type: Boolean,
	reflect: !0
})], R.prototype, "open", void 0), Pt([D({ type: String })], R.prototype, "message", void 0), Pt([D({ type: String })], R.prototype, "tone", void 0), Pt([D({
	type: String,
	attribute: "action-label"
})], R.prototype, "actionLabel", void 0), customElements.get("faserf-toast") || customElements.define("faserf-toast", R);
// node_modules/@faserf/ui-core/dist/components/card.js
var Ft, It = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, Lt = class extends E {
	constructor() {
		super(...arguments), this.heading = "", this.subtitle = "", this.interactive = !1;
	}
	render() {
		return b`
      <article data-faserf-card>
        ${this.heading || this.subtitle ? b`
              <header>
                <div>
                  ${this.heading ? b`<h3>${this.heading}</h3>` : null}
                  ${this.subtitle ? b`<p class="sub">${this.subtitle}</p>` : null}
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
Ft = Lt, Ft.styles = o`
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
  `, It([D({ type: String })], Lt.prototype, "heading", void 0), It([D({ type: String })], Lt.prototype, "subtitle", void 0), It([D({
	type: Boolean,
	reflect: !0
})], Lt.prototype, "interactive", void 0), customElements.get("faserf-card") || customElements.define("faserf-card", Lt);
// node_modules/@faserf/ui-core/dist/components/stat.js
var Rt, zt = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, z = class extends E {
	constructor() {
		super(...arguments), this.label = "", this.value = "", this.delta = "", this.trend = "neutral", this.subtitle = "";
	}
	render() {
		return b`
      <div class="stat" data-faserf-stat>
        <div class="label">${this.label}</div>
        <div class="value">${ft(this.value)}</div>
        ${this.delta || this.subtitle ? b`
              <div class="meta">
                ${this.delta ? b`<span class=${`delta ${this.trend}`}>${this.delta}</span>` : null}
                ${this.subtitle ? b`<span>${this.subtitle}</span>` : null}
              </div>
            ` : null}
      </div>
    `;
	}
};
Rt = z, Rt.styles = o`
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
  `, zt([D({ type: String })], z.prototype, "label", void 0), zt([D({ type: String })], z.prototype, "value", void 0), zt([D({ type: String })], z.prototype, "delta", void 0), zt([D({ type: String })], z.prototype, "trend", void 0), zt([D({ type: String })], z.prototype, "subtitle", void 0), customElements.get("faserf-stat") || customElements.define("faserf-stat", z);
// node_modules/@faserf/ui-core/dist/components/data-table.js
var Bt, B = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, V = class extends E {
	constructor() {
		super(...arguments), this.columns = [], this.rows = [], this.loading = !1, this.error = "", this.emptyTitle = "No records found", this.emptyDescription = "", this.caption = "";
	}
	render() {
		return this.loading ? b`<faserf-skeleton count="4" height="2.25rem"></faserf-skeleton>` : this.error ? b`
        <faserf-error-state
          heading="Failed to load data"
          .message=${pt(this.error)}
          @retry=${(e) => {
			e.stopPropagation(), this.dispatchEvent(new CustomEvent("retry", {
				bubbles: !0,
				composed: !0
			}));
		}}
        ></faserf-error-state>
      ` : this.rows.length ? b`
      <div class="table-wrap" data-faserf-data-table>
        <table>
          ${this.caption ? b`<caption>${this.caption}</caption>` : null}
          <thead>
            <tr>
              ${this.columns.map((e) => b`<th scope="col" style=${`text-align:${e.align ?? "left"}`}>${e.label}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${this.rows.map((e) => b`
                <tr>
                  ${this.columns.map((t) => b`
                      <td data-label=${t.label} style=${`text-align:${t.align ?? "left"}`}>
                        ${ft(e[t.key])}
                      </td>
                    `)}
                </tr>
              `)}
          </tbody>
        </table>
      </div>
    ` : b`
        <faserf-empty-state
          .heading=${this.emptyTitle}
          .description=${this.emptyDescription}
        ></faserf-empty-state>
      `;
	}
};
Bt = V, Bt.styles = o`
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
      text-align: left;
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
      td {
        display: flex;
        justify-content: space-between;
        gap: var(--faserf-space-sm, 0.75rem);
        border-bottom: none;
        padding: 4px 0;
        text-align: right;
      }
      td::before {
        content: attr(data-label);
        font-weight: 600;
        color: var(--faserf-text-muted, #94a3b8);
        text-align: left;
      }
    }
  `, B([D({ type: Array })], V.prototype, "columns", void 0), B([D({ type: Array })], V.prototype, "rows", void 0), B([D({ type: Boolean })], V.prototype, "loading", void 0), B([D({ type: String })], V.prototype, "error", void 0), B([D({
	type: String,
	attribute: "empty-title"
})], V.prototype, "emptyTitle", void 0), B([D({
	type: String,
	attribute: "empty-description"
})], V.prototype, "emptyDescription", void 0), B([D({ type: String })], V.prototype, "caption", void 0), customElements.get("faserf-data-table") || customElements.define("faserf-data-table", V);
// node_modules/@faserf/ha-ui/dist/ha-ui/panel-shell/styles.js
var Vt = o`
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
    background: color-mix(in srgb, var(--accent) 14%, transparent);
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
    background: color-mix(in srgb, var(--accent) 14%, transparent);
    color: var(--accent);
  }

  .ha-content {
    max-width: 1280px;
    margin: 0 auto;
    padding: 14px max(12px, env(safe-area-inset-right, 0px)) calc(112px + env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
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
// node_modules/@faserf/ha-ui/dist/ha-ui/panel-shell/nav.js
function Ht(e) {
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
function Ut() {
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
function Wt(e) {
	let t = tt(e);
	return A(t.theme, t.oled, {
		root: e,
		persist: !1
	}), t.theme;
}
function Gt(e, t) {
	let n = tt(e);
	return b`
    <faserf-theme-switch
      .theme=${n.theme}
      .oled=${n.oled}
      @change=${(n) => {
		A(n.detail.theme, n.detail.oled, {
			root: e,
			persist: !0
		}), t?.(n.detail.theme), e.requestUpdate?.();
	}}
    ></faserf-theme-switch>
  `;
}
function Kt(e) {
	e.host.hasAttribute("data-faserf-theme") || Wt(e.host);
	let t = e.standalone ? !1 : e.showSidebarToggle ?? !0, n = e.standalone ? !1 : e.showBack ?? !0;
	return b`
    <header class="ha-topbar">
      <div class="ha-topbar-left">
        ${t ? b`
              <button
                class="ha-icon-btn"
                title="Toggle Home Assistant sidebar"
                aria-label="Toggle Home Assistant sidebar"
                @click=${() => Ht(e.host)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
                </svg>
              </button>
            ` : C}
        ${n ? b`
              <button
                class="ha-icon-btn"
                title="Back to Home Assistant"
                aria-label="Back to Home Assistant"
                @click=${() => e.onBack ? e.onBack() : Ut()}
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
function qt(e, t, n, r = "Panel sections", i) {
	let a = b`
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  `;
	return b`
    <div class="ha-dock">
      <nav class="ha-nav-strip" aria-label=${r}>
        ${e.map((e) => b`
            <button
              class=${t === e.id ? "active" : ""}
              aria-current=${t === e.id ? "page" : "false"}
              @click=${() => n(e.id)}
            >
              ${e.icon ?? C}
              <span class="ha-nav-label">${e.shortLabel ?? e.label}</span>
              ${e.badge === void 0 ? C : b`<span class="ha-nav-badge">${e.badge}</span>`}
            </button>
          `)}
      </nav>
      ${i ? b`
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
// node_modules/@faserf/ha-ui/dist/ha-ui/panel-shell/routing.js
function Jt(e, t = typeof window < "u" ? window.location.search : "", n = typeof window < "u" ? window.location.pathname : "") {
	let r = new URLSearchParams(t), i = r.get("config_entry") || void 0, a = (r.get("tab") || r.get("view") || "").toLowerCase(), o = (r.get("sub") || "").toLowerCase(), s = r.get("section") || void 0, c = (n || "").replace(/\/+$/, "").toLowerCase();
	if (i || a === "settings" || a === "config" || c.endsWith("/settings") || c.endsWith("/config")) return {
		tab: "system",
		sysTab: "config",
		entryId: i
	};
	if (a === "about" || c.endsWith("/about")) return {
		tab: "system",
		sysTab: "about",
		aboutSubTab: o === "readme" || o === "issues" || o === "overview" ? o : void 0,
		readmeSectionId: s
	};
	if (a === "custom" && e?.customSubpage?.enabled !== !1) return {
		tab: "custom",
		sysTab: "config"
	};
	if (a === "overview" && e?.overviewMode !== "disabled") return {
		tab: "overview",
		sysTab: "config"
	};
	let l = e?.startTab;
	return l === "settings" ? {
		tab: "system",
		sysTab: "config"
	} : l === "about" ? {
		tab: "system",
		sysTab: "about"
	} : l === "custom" && e?.customSubpage?.enabled !== !1 || e?.overviewMode === "disabled" && e?.customSubpage?.enabled !== !1 ? {
		tab: "custom",
		sysTab: "config"
	} : {
		tab: "overview",
		sysTab: "config"
	};
}
function Yt(e) {
	if (typeof window < "u" && window.history?.replaceState) try {
		let t = new URL(window.location.href), n = t.searchParams;
		n.delete("config_entry"), n.delete("sub"), n.delete("section"), e.tab === "system" ? e.sysTab === "about" ? (n.set("tab", "about"), e.aboutSubTab && e.aboutSubTab !== "overview" && (n.set("sub", e.aboutSubTab), e.aboutSubTab === "readme" && e.readmeSectionId && n.set("section", e.readmeSectionId))) : (n.set("tab", "settings"), e.entryId && n.set("config_entry", e.entryId)) : e.tab && e.tab !== "overview" ? n.set("tab", e.tab) : n.delete("tab");
		let r = n.toString(), i = `${t.pathname}${r ? `?${r}` : ""}${t.hash}`;
		i !== `${window.location.pathname}${window.location.search}${window.location.hash}` && window.history.replaceState(window.history.state, "", i);
	} catch {}
}
// node_modules/@faserf/ha-ui/dist/ha-ui/panel-shell/scroll-chrome.js
var Xt = class {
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
}, Zt = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Qt = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), $t = class {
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
}, en = class extends $t {
	constructor(e) {
		if (super(e), this.it = C, e.type !== Zt.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === C || e == null) return this._t = void 0, this.it = e;
		if (e === S) return e;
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
en.directiveName = "unsafeHTML", en.resultType = 1;
var tn = Qt(en), nn = o`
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
function H(e, t = "neutral") {
	return b`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function rn(e) {
	return b`
    <section class="ha-hero-card gpu-layer">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div>
          <div class="ha-hero-eyebrow">${e.eyebrow}</div>
          <div class="ha-hero-value">${e.value}</div>
          ${e.subtitle ? b`<div class="ha-hero-sub">${e.subtitle}</div>` : C}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${e.badge ?? C}
          ${e.actions ?? C}
        </div>
      </div>
    </section>
  `;
}
function an(e = 4, t = 88) {
	return b`
    <div class="ha-kpi-grid" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: e }).map(() => b`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function on(e = 4, t = 44) {
	return b`
    <div style="display:flex;flex-direction:column;gap:8px" aria-busy="true">
      ${Array.from({ length: e }).map(() => b`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function U(e) {
	return b`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? b`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : C}
      ${e.actionLabel && e.onAction ? b`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : C}
    </div>
  `;
}
function sn(e) {
	return e.open ? b`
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
        ${e.footer ? b`<div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px">${e.footer}</div>` : C}
      </div>
    </div>
  ` : C;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/about-view.js
var cn = o`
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
`, ln = 3e5, un = /* @__PURE__ */ new Map();
async function dn(e, t = !1) {
	if (!e) return [];
	let n = un.get(e);
	if (!t && n && Date.now() - n.at < ln) return n.items;
	let r = typeof AbortController < "u" ? new AbortController() : void 0, i = r ? setTimeout(() => r.abort(), 5e3) : void 0;
	try {
		let t = await fetch(`https://api.github.com/repos/${e}/issues?state=open&per_page=8`, {
			headers: { Accept: "application/vnd.github+json" },
			signal: r?.signal
		});
		if (!t.ok) throw Error(`GitHub API ${t.status}`);
		let n = (await t.json()).filter((e) => !e.pull_request);
		return un.set(e, {
			at: Date.now(),
			items: n
		}), n;
	} catch (e) {
		if (n) return n.items;
		throw e;
	} finally {
		i !== void 0 && clearTimeout(i);
	}
}
function fn(e, t, n, r) {
	let i = e.issueTracker ? `${e.issueTracker.replace(/\/$/, "")}/new/choose` : "";
	return b`
    <div class="ha-tab-enter">
      ${rn({
		eyebrow: e.domain,
		value: e.name,
		subtitle: `License: ${e.license}${e.codeowners.length ? ` • Maintainers: ${e.codeowners.join(", ")}` : ""}`,
		badge: H(`v${e.version}`, "accent"),
		actions: i ? b`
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

      ${t.subTab === "overview" ? b`
            <div class="ha-link-grid">
              ${e.documentation ? b`
                    <a class="ha-link-tile" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Repository</span>
                      <strong>GitHub & Docs ↗</strong>
                    </a>
                  ` : C}
              ${e.issueTracker ? b`
                    <a class="ha-link-tile" href=${e.issueTracker} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Support</span>
                      <strong>Issue Tracker ↗</strong>
                    </a>
                  ` : C}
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
              ${e.credits.length ? b`
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
                      ${e.credits.map((e) => H(e, "neutral"))}
                    </div>
                  ` : C}
            </div>
          ` : t.subTab === "readme" ? pn(e, t, n) : mn(e, t, i, r)}
    </div>
  `;
}
function pn(e, t, n) {
	if (!e.readmeSections.length) return U({
		title: "No README found",
		subtitle: "Add a README.md to the repository root."
	});
	let r = e.readmeSections.find((e) => e.id === t.readmeSectionId) ?? e.readmeSections[0];
	return b`
    <div class="ha-subtabs" aria-label="README chapters">
      ${e.readmeSections.map((e) => b`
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
      ${tn(r.html)}
    </div>
  `;
}
function mn(e, t, n, r) {
	if (t.issuesLoading) return on(4, 52);
	if (t.issuesError) return U({
		title: "Could not load GitHub issues",
		subtitle: t.issuesError,
		actionLabel: r ? "Retry" : void 0,
		onAction: r
	});
	let i = t.issues ?? [];
	return i.length ? b`
    <div class="ha-glass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span class="ha-hero-eyebrow">Open GitHub Issues (${e.githubRepo})</span>
        ${r ? b`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>Refresh</button>` : C}
      </div>
      ${i.map((e) => b`
          <a class="ha-issue-row" href=${e.html_url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>#${e.number} ${e.title}</strong>
              <div style="font-size:0.76rem;color:var(--muted);margin-top:3px">
                Opened ${e.created_at.slice(0, 10)}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${(e.labels ?? []).slice(0, 2).map((e) => H(e.name, "accent"))}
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
  ` : U({
		title: "No Open Issues",
		subtitle: e.githubRepo ? `Everything looks clean in ${e.githubRepo}.` : "No GitHub repository linked.",
		actionLabel: n ? "Open New Issue" : void 0,
		onAction: n ? () => window.open(n, "_blank", "noopener,noreferrer") : void 0
	});
}
o`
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
      grid-template-columns: 300px minmax(0, 1fr);
      min-height: min(68dvh, 720px);
      height: min(72dvh, 760px);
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
      outline: none;
    }
    .ha-chat-session-list {
      flex: 1 1 auto;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      padding: 6px;
      gap: 4px;
    }
    .ha-chat-session-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;
      text-align: left;
      padding: 9px 11px;
      border-radius: 12px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .ha-chat-session-item:hover {
      background: var(--surface-2, rgba(255, 255, 255, 0.05));
    }
    .ha-chat-session-item.active {
      background: color-mix(in srgb, var(--accent) 16%, var(--ha-ui-glass-elevated));
      border-color: color-mix(in srgb, var(--accent) 34%, var(--ha-ui-glass-border));
    }
    .ha-chat-session-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .ha-chat-session-title {
      font-size: 0.86rem;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ha-chat-session-sub {
      font-size: 0.74rem;
      color: var(--muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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
    }
    .ha-chat-back-btn {
      display: none;
    }
    @media (max-width: 780px) {
      .ha-chat-master-detail {
        grid-template-columns: 1fr;
        height: calc(100dvh - 180px - env(safe-area-inset-bottom, 0px));
        min-height: 420px;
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
  `;
// node_modules/@faserf/ha-ui/dist/ha-ui/config-view/styles.js
var hn = o`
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
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 10px;
  }
  .ha-cfg-menu-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    min-height: var(--faserf-tap-min, 44px);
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
// node_modules/@faserf/ha-ui/dist/ha-ui/config-view/api.js
function gn(e) {
	let t = {};
	for (let n of e?.data_schema ?? []) {
		let e = n.description?.suggested_value;
		e === void 0 ? n.default === void 0 ? n.type === "boolean" || n.selector?.boolean !== void 0 ? t[n.name] = !1 : n.selector?.select?.multiple ? t[n.name] = [] : t[n.name] = "" : t[n.name] = n.default : t[n.name] = e;
	}
	return t;
}
async function _n(e, t, n, r) {
	let i = r?.entries && r.entries.length > 0 ? r.entries : await e.callApi("GET", `config/config_entries/entry?domain=${encodeURIComponent(t)}`);
	if (!i.length) return {
		entries: [],
		flow: null,
		values: {},
		stepHistory: [],
		loading: !1
	};
	let a = i.find((e) => e.entry_id === n) ?? i[0];
	if (a.supports_options === !1) return {
		entries: i,
		selectedEntryId: a.entry_id,
		flow: null,
		values: {},
		stepHistory: [],
		liveTranslations: r?.liveTranslations ?? {},
		loading: !1
	};
	let o = r?.liveTranslations !== void 0 && Object.keys(r.liveTranslations).length > 0 ? Promise.resolve(r.liveTranslations) : e.callWS ? e.callWS({
		type: "frontend/get_translations",
		category: "options",
		integration: t,
		language: e.language || "en"
	}).then((e) => e?.resources ?? {}).catch(() => ({})) : Promise.resolve({}), [s, c] = await Promise.all([e.callApi("POST", "config/config_entries/options/flow", { handler: a.entry_id }), o]);
	return {
		entries: i,
		selectedEntryId: a.entry_id,
		flow: s,
		stepHistory: s.step_id ? [s.step_id] : [],
		values: gn(s),
		liveTranslations: c,
		loading: !1,
		error: ""
	};
}
async function vn(e, t, n, r) {
	let i = r ? yn(r, n) : n;
	return e.callApi("POST", `config/config_entries/options/flow/${t}`, i);
}
function yn(e, t) {
	let n = {}, r = new Map(e.map((e) => [e.name, e]));
	for (let [e, i] of Object.entries(t)) (!r.get(e)?.optional || i !== "" && i != null) && (n[e] = i);
	return n;
}
async function bn(e, t) {
	await e.callApi("POST", `config/config_entries/entry/${encodeURIComponent(t)}/reload`);
}
// node_modules/@faserf/ha-ui/dist/ha-ui/config-view/fields.js
function xn(e) {
	return e.replace(/_/g, " ").replace(/\b\w/g, (e) => e.toUpperCase());
}
function Sn(e, t, n, r, i) {
	let a = t ? n?.fieldDocs?.steps?.[t] : void 0, o = r && t ? i?.[`component.${r}.options.step.${t}.data.${e}`] : void 0, s = r && t ? i?.[`component.${r}.options.step.${t}.data_description.${e}`] : void 0;
	return {
		label: o || a?.data?.[e] || n?.fieldDocs?.flatLabels?.[e] || xn(e),
		description: s || a?.dataDescriptions?.[e] || n?.fieldDocs?.flatDescriptions?.[e] || void 0
	};
}
function Cn(e, t, n, r) {
	if (!n) return C;
	let i = r?.meta, a = [`Type: ${e.type || "custom"}`];
	e.default !== void 0 && e.default !== "" && a.push(`Default: ${String(e.default)}`);
	let o = e.selector?.number?.min ?? e.valueMin, s = e.selector?.number?.max ?? e.valueMax;
	return (o !== void 0 || s !== void 0) && a.push(`Range: ${o ?? "—"} .. ${s ?? "—"}`), b`
    <div class="ha-cfg-info-box">
      <div>${t || "No detailed inline description configured for this setting."}</div>
      <div style="font-size:0.72rem;color:var(--muted);margin-top:5px">${a.join(" • ")}</div>
      <div class="ha-cfg-info-links">
        ${r?.onOpenReadme && i?.readmeConfigSectionId ? b`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)"
                @click=${() => r.onOpenReadme?.(i.readmeConfigSectionId)}
              >
                Open README & Config
              </button>
            ` : C}
        ${i?.documentation ? b`
              <a
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem;min-height:var(--faserf-tap-min,44px)"
                href=${i.documentation}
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
function wn(e, t, n) {
	return n ? b`
    <button
      type="button"
      class="ha-cfg-info-btn ${t ? "active" : ""}"
      title="Show setting details & documentation"
      aria-label="Show setting details & documentation"
      aria-expanded=${t ? "true" : "false"}
      @click=${(t) => {
		t.preventDefault(), t.stopPropagation(), n(e);
	}}
    >
      i
    </button>
  ` : C;
}
function Tn(e, t, n, r, i, a, o) {
	let { label: s, description: c } = Sn(e.name, r, o?.meta, o?.meta?.domain, n.liveTranslations), l = !!n.openInfoKeys?.[e.name], u = wn(e.name, l, o?.onToggleInfo), d = Cn(e, c, l, o), f = i ? b`<div class="ha-cfg-err">${i}</div>` : C;
	if (e.type === "boolean" || e.selector?.boolean !== void 0) return b`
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
			return b`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => {
				let i = r.includes(t);
				return b`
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
			return b`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => b`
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
		return b`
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
          ${n.map(([e, n]) => b`<option value=${e} ?selected=${String(t ?? "") === e}>${n}</option>`)}
        </select>
        ${f}
      </div>
    `;
	}
	if (e.selector?.entity !== void 0 && o?.hass?.states) {
		let n = e.selector.entity?.domain, r = Array.isArray(n) ? n.map(String) : n ? [String(n)] : null, i = Object.keys(o.hass.states).filter((e) => !r || r.some((t) => e.startsWith(`${t}.`))).sort();
		return b`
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
          ${i.map((e) => {
			let n = o.hass?.states?.[e]?.attributes?.friendly_name;
			return b`<option value=${e} ?selected=${String(t ?? "") === e}>${n ? `${n} (${e})` : e}</option>`;
		})}
        </select>
        ${f}
      </div>
    `;
	}
	let h = e.selector?.number;
	if (e.type === "integer" || e.type === "float" || h) {
		let n = h?.min ?? e.valueMin, r = h?.max ?? e.valueMax, i = h?.step ?? (e.type === "float" ? .1 : 1), o = h?.unit_of_measurement, c = n !== void 0 && r !== void 0 && r > n, l = Number(t ?? n ?? 0);
		return b`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}${o ? ` (${o})` : ""}</label>
          ${u}
        </div>
        ${d}
        <div class="ha-cfg-range-row">
          ${c ? b`
                <input
                  type="range"
                  min=${n}
                  max=${r}
                  step=${i}
                  .value=${String(l)}
                  @input=${(t) => a(e.name, Number(t.target.value))}
                />
              ` : C}
          <input
            class="ha-cfg-input"
            style=${c ? "max-width:110px" : ""}
            type="number"
            min=${n ?? C}
            max=${r ?? C}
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
	if (e.selector?.object !== void 0) return b`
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
	if (e.selector?.text?.multiline) return b`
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
	let ee = e.selector?.text?.type === "password" || /token|password|secret|api_key|passphrase/i.test(e.name), te = !!n.revealedSecrets?.[e.name];
	return b`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">
        <label class="ha-cfg-label">${s}</label>
        ${u}
      </div>
      ${d}
      <div style="display:flex;gap:6px;align-items:center">
        <input
          class="ha-cfg-input"
          type=${ee && !te ? "password" : "text"}
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        />
        ${ee && o?.onToggleSecret ? b`
              <button
                type="button"
                class="ha-ui-btn"
                style="min-height:var(--faserf-tap-min,44px);padding:8px 12px;font-size:0.76rem"
                @click=${() => o.onToggleSecret?.(e.name)}
              >
                ${te ? "Hide" : "Show"}
              </button>
            ` : C}
      </div>
      ${f}
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/config-view/view.js
function En(e, t, n, r) {
	let i = e.menu_options ?? [], a = Array.isArray(i) ? i.map((e) => [e, xn(e)]) : Object.entries(i).map(([e, t]) => [e, String(t)]);
	return b`
    <div class="ha-cfg-step-head">
      <div>
        <strong style="font-size:0.96rem">${t}</strong>
        ${n ? b`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${n}</div>` : C}
      </div>
      ${H("Choose Action", "accent")}
    </div>
    <div class="ha-cfg-menu-grid">
      ${a.map(([e, t]) => b`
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
function Dn(e, t, n, r, i, a, o) {
	let s = tt(a), c = a ? b`
        <div class="ha-glass-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <div class="ha-hero-eyebrow">Appearance (This Device)</div>
              <div style="font-size:0.82rem;color:var(--muted);margin-top:2px">Choose your preferred color theme.</div>
            </div>
            <faserf-theme-switch
              .theme=${s.theme}
              .oled=${s.oled}
              @change=${(e) => {
		A(e.detail.theme, e.detail.oled, {
			root: a,
			persist: !0
		}), a.requestUpdate?.();
	}}
            ></faserf-theme-switch>
          </div>
        </div>
      ` : C;
	if (t.loading) return b`${c}${on(4, 54)}`;
	let l = t.entries ?? [];
	if (!l.length) return b`${c}${U({
		title: "No Config Entries Found",
		subtitle: `Configure ${e} in Home Assistant Settings -> Devices & Services.`,
		actionLabel: "Open HA Integrations",
		onAction: () => window.parent?.location?.assign("/config/integrations")
	})}`;
	let u = l.find((e) => e.entry_id === t.selectedEntryId) ?? l[0], d = t.flow, f = d?.data_schema ?? [], p = d?.step_id ? o?.meta?.fieldDocs?.steps?.[d.step_id] : void 0, m = p?.title || (d?.step_id ? xn(d.step_id) : "Options");
	return b`
    <div class="ha-tab-enter">
      ${c}
      ${rn({
		eyebrow: "Integration Settings",
		value: u.title || e,
		subtitle: `Entry state: ${u.state}${d?.step_id ? ` • Step: ${m}` : ""}`,
		badge: H(u.state === "loaded" ? "Loaded" : u.state, u.state === "loaded" ? "pos" : "warn"),
		actions: b`
          ${o?.onReloadEntry ? b`
                <button
                  class="ha-ui-btn"
                  ?disabled=${t.reloadingEntry}
                  @click=${() => o.onReloadEntry?.(u.entry_id)}
                >
                  ${t.reloadingEntry ? "Reloading..." : "Reload Entry"}
                </button>
              ` : C}
          <a class="ha-ui-btn" href=${`/config/integrations/integration/${e}`} target="_top">
            HA Settings ↗
          </a>
        `
	})}

      ${l.length > 1 ? b`
            <div class="ha-glass-card">
              <label class="ha-cfg-label" for="ha-cfg-entry">Config Entry</label>
              <select
                id="ha-cfg-entry"
                class="ha-cfg-select"
                style="margin-top:6px"
                .value=${u.entry_id}
                @change=${(e) => i(e.target.value)}
              >
                ${l.map((e) => b`<option value=${e.entry_id}>${e.title}</option>`)}
              </select>
            </div>
          ` : C}

      <div class="ha-glass-card">
        ${d?.type === "create_entry" ? U({
		title: "Settings Saved",
		subtitle: "Your configuration changes have been applied.",
		actionLabel: "Re-open Options",
		onAction: () => i(u.entry_id)
	}) : d?.type === "show_progress" ? U({
		title: "Operation In Progress",
		subtitle: d.progress_action ? `Step: ${xn(d.progress_action)}` : "Home Assistant is applying this configuration step...",
		actionLabel: "Check Progress",
		onAction: () => i(u.entry_id)
	}) : d?.type === "abort" ? U({
		title: "Options Flow Aborted",
		subtitle: d.reason ? `Reason: ${d.reason}` : "The configuration flow ended.",
		actionLabel: "Restart Flow",
		onAction: () => i(u.entry_id)
	}) : d?.type === "menu" && d.menu_options ? En(d, m, p?.description, o) : f.length ? b`
                    <div class="ha-cfg-step-head">
                      <div>
                        <strong style="font-size:0.96rem">${m}</strong>
                        ${p?.description ? b`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${p.description}</div>` : C}
                      </div>
                      ${(t.stepHistory?.length ?? 0) > 1 ? H(`Step ${t.stepHistory?.length}`, "accent") : C}
                    </div>
                    ${d?.errors?.base ? b`<div class="ha-cfg-err" style="margin-bottom:10px">${d.errors.base}</div>` : C}
                    ${f.map((e) => Tn(e, t.values[e.name], t, d?.step_id, d?.errors?.[e.name], n, o))}
                    ${t.error ? b`<div class="ha-cfg-err" style="margin-bottom:10px">${t.error}</div>` : C}
                    ${t.savedMsg ? b`<div style="color:var(--pos);font-size:0.84rem;margin-bottom:10px">${t.savedMsg}</div>` : C}
                    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">
                      <button class="ha-ui-btn" ?disabled=${t.saving} @click=${() => i(u.entry_id)}>
                        Reset
                      </button>
                      <button class="ha-ui-btn primary" ?disabled=${t.saving} @click=${r}>
                        ${t.saving ? "Applying..." : "Save & Continue"}
                      </button>
                    </div>
                  ` : U({
		title: "No Inline Options Available",
		subtitle: "This integration uses entity-based or zero-config settings.",
		actionLabel: "Open in HA Settings",
		onAction: () => window.parent?.location?.assign(`/config/integrations/integration/${e}`)
	})}
      </div>
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/controls.js
var On = o`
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
function kn(e) {
	return b`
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
        ${e.countLabel ? H(e.countLabel, "neutral") : C}
        ${e.rightSlot ?? C}
      </div>
      ${e.chips?.length && e.onChipChange ? b`
            <div class="ha-chip-row" role="tablist">
              ${e.chips.map((t) => b`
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
function An(e, t, n = "accent", r = 64) {
	let i = Math.max(0, Math.min(100, Number.isFinite(e) ? e : 0)), a = 2 * Math.PI * 24, o = a - i / 100 * a;
	return b`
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
function jn(e, t = "info", n, r, i) {
	return e ? b`
    <div class="ha-toast ${t === "info" ? "" : t}" role="status" aria-live="polite">
      <span>${e}</span>
      <div style="display:flex;align-items:center;gap:6px">
        ${n && r ? b`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>${n}</button>` : C}
        ${i ? b`<button class="ha-icon-btn" style="min-width:var(--faserf-tap-min,44px);min-height:var(--faserf-tap-min,44px)" aria-label="Dismiss" @click=${i}>✕</button>` : C}
      </div>
    </div>
  ` : C;
}
function Mn(e, t) {
	return b`
    <span class="ha-pulse">
      <span class="ha-pulse-dot ${e ? "" : "off"}" aria-hidden="true"></span>
      <span>${t ?? (e ? "Connected" : "Offline")}</span>
    </span>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/overview-view.js
var Nn = o`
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
async function Pn(e, t) {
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
function Fn(e, t) {
	let n = e.toLowerCase();
	return n === "unavailable" || n === "unknown" || n === "error" || n === "problem" ? "neg" : n === "on" || n === "connected" || n === "ok" || n === "home" || n === "active" ? "pos" : n === "off" || n === "idle" || n === "standby" || n === "not_home" ? "neutral" : t === "update" && n === "on" ? "warn" : "accent";
}
function In(e) {
	if (e == null) return "—";
	if (typeof e == "object") try {
		return JSON.stringify(e, null, 2);
	} catch {
		return String(e);
	}
	return String(e);
}
async function Ln(e, t, n, r, i) {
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
function Rn(e, t) {
	e && e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
async function zn(e, t) {
	try {
		await navigator.clipboard?.writeText(e), t.onNotify?.(`Copied ${e}`);
	} catch {
		t.onNotify?.(e);
	}
}
function Bn(e, t, n, r, i, a) {
	if (!t || !e.callService || t.state === "unavailable") return C;
	let [o] = n.split(".");
	if (o === "switch" || o === "light" || o === "input_boolean") {
		let r = t.state === "on";
		return b`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void Ln(e, n, r ? "turn_off" : "turn_on", {}, a)}
      >
        ${r ? "Turn Off" : "Turn On"}
      </button>
    `;
	}
	if (o === "button" || o === "input_button") return b`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void Ln(e, n, "press", {}, a)}
      >
        Press
      </button>
    `;
	if (o === "select" && Array.isArray(t.attributes?.options)) {
		let r = t.attributes.options;
		return b`
      <select
        class="ha-ov-inline-input"
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void Ln(e, n, "select_option", { option: t.target.value }, a)}
      >
        ${r.map((e) => b`<option value=${e} ?selected=${e === t.state}>${e}</option>`)}
      </select>
    `;
	}
	return o === "number" ? b`
      <input
        class="ha-ov-inline-input"
        type="number"
        min=${Number(t.attributes?.min ?? 0)}
        max=${Number(t.attributes?.max ?? 100)}
        step=${Number(t.attributes?.step ?? 1)}
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void Ln(e, n, "set_value", { value: Number(t.target.value) }, a)}
      />
    ` : C;
}
function Vn(e, t, n, r, i) {
	if (n.loading && !n.entities.length) return b`<div class="ha-tab-enter">${i?.headerSlot ?? C}${an(3, 92)}</div>`;
	if (n.error) return U({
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
	return b`
    <div class="ha-tab-enter">
      ${i?.headerSlot ?? rn({
		eyebrow: t.domain,
		value: t.name,
		subtitle: `v${t.version} • ${n.entities.length} entities across ${f || 1} device(s)`,
		badge: H(c === 0 ? "Healthy" : `${c} Attention`, c === 0 ? "pos" : "warn"),
		actions: b`
          <button class="ha-ui-btn" @click=${r.onReload}>Refresh</button>
          ${r.onOpenSettings ? b`<button class="ha-ui-btn primary" @click=${r.onOpenSettings}>Settings</button>` : C}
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

      ${i?.beforeDevicesSlot ?? C}

      ${kn({
		query: n.query,
		placeholder: "Search entities, states, or IDs...",
		onQueryChange: (e) => r.onStateChange({ query: e }),
		chips: d,
		activeChip: n.platformFilter,
		onChipChange: (e) => r.onStateChange({ platformFilter: e })
	})}

      ${l.length ? Array.from(u.entries()).map(([i, o]) => {
		let s = i === "__integration__" ? void 0 : n.devices[i];
		return b`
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
                  ${H(`${o.length} entities`, "neutral")}
                </div>
                <div class="ha-ov-ent-list">
                  ${o.map((t) => {
			let i = a[t.entity_id], o = t.entity_id.split(".")[0] || "entity", s = String(i?.attributes?.friendly_name || t.name || t.original_name || t.entity_id), c = i ? String(i.state) : "unknown", l = i?.attributes?.unit_of_measurement ? ` ${i.attributes.unit_of_measurement}` : "", u = !!n.expandedEntityIds[t.entity_id], d = Object.entries(i?.attributes ?? {}).filter(([e]) => e !== "friendly_name" && e !== "icon");
			return b`
                      <div class="ha-ov-ent-row">
                        <div class="ha-ov-ent-main">
                          <div class="ha-ov-ent-info" style="cursor:pointer" @click=${(e) => Rn(e.currentTarget, t.entity_id)}>
                            <div class="ha-ov-ent-name">${s}</div>
                            <div class="ha-ov-ent-id">${t.entity_id}</div>
                          </div>
                          <div class="ha-ov-ent-actions">
                            ${e ? Bn(e, i, t.entity_id, o, n.busyEntityId === t.entity_id, r) : C}
                            ${H(`${c}${l}`, Fn(c, o))}
                            <button
                              class="ha-ov-inline-btn"
                              title="Copy Entity ID"
                              @click=${() => void zn(t.entity_id, r)}
                            >
                              Copy ID
                            </button>
                            <button
                              class="ha-ov-inline-btn"
                              title="Open HA History & More Info"
                              @click=${(e) => Rn(e.currentTarget, t.entity_id)}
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
                        ${u ? b`
                              <div class="ha-ov-attr-box">
                                ${d.length ? b`
                                      <div class="ha-ov-attr-grid">
                                        ${d.map(([e, t]) => b`
                                            <div class="ha-ov-attr-item">
                                              <span class="ha-ov-attr-k">${e}</span>
                                              <span class="ha-ov-attr-v">${In(t)}</span>
                                            </div>
                                          `)}
                                      </div>
                                    ` : b`<div style="font-size:0.78rem;color:var(--muted)">No extra attributes reported.</div>`}
                              </div>
                            ` : C}
                      </div>
                    `;
		})}
                </div>
              </div>
            `;
	}) : U({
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
// node_modules/@faserf/pwa-core/dist/offline-queue.js
var Hn = [
	"/auth/",
	"/health",
	"logs/client",
	"telemetry"
];
function Un() {
	return typeof globalThis.crypto?.randomUUID == "function" ? globalThis.crypto.randomUUID() : `faserf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
function W(e, t) {
	typeof globalThis.window?.dispatchEvent == "function" && typeof CustomEvent == "function" && globalThis.window.dispatchEvent(new CustomEvent(e, { detail: t }));
}
var Wn = class {
	constructor(e = {}) {
		this.isFlushing = !1, this.lastDecision = null, this.lastDecisionTime = 0;
		let t = e.appId || "default";
		this.storageKey = `faserf_offline_queue:${t}`, this.maxItems = e.maxItems ?? 50, this.maxRetentionMs = e.maxRetentionMs ?? 3e5, this.baseBackoffMs = e.baseBackoffMs ?? 5e3, this.maxBackoffMs = e.maxBackoffMs ?? 3e5, this.decisionCooldownMs = e.decisionCooldownMs ?? 12e4, this.excludePatterns = e.excludePatterns ?? Hn;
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
			id: Un(),
			url: e.url,
			method: t,
			data: r,
			params: e.params,
			headers: e.headers,
			timestamp: Date.now(),
			retries: 0,
			extendedRetention: !1
		};
		return n.push(i), this.write(n), W("faserf:offline-queue-updated", {
			count: n.length,
			storageKey: this.storageKey
		}), i.id;
	}
	remove(e) {
		let t = this.read().filter((t) => t.id !== e);
		this.write(t), W("faserf:offline-queue-updated", {
			count: t.length,
			storageKey: this.storageKey
		});
	}
	clear() {
		this.write([]), W("faserf:offline-queue-updated", {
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
		r && (r.retries = (r.retries || 0) + 1, r.lastAttempt = t, this.write(n), W("faserf:offline-queue-updated", {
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
		r && (this.write(i), W("faserf:offline-queue-updated", {
			count: i.length,
			storageKey: this.storageKey
		}));
		for (let e of n) W("faserf:offline-action-expired", {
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
					this.remove(i.id), n.succeeded += 1, W("faserf:data-synchronized", {
						id: i.id,
						url: i.url,
						method: i.method
					});
				} catch (e) {
					this.incrementRetry(i.id, t);
					let r = Gn(e);
					if (r === 502 || r === 503 || r === 504 || Kn(e)) {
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
function Gn(e) {
	if (typeof e == "object" && e) {
		let t = e;
		if (typeof t.status == "number") return t.status;
		if (typeof t.response?.status == "number") return t.response.status;
	}
	return null;
}
function Kn(e) {
	return e instanceof Error ? e.code === "ERR_NETWORK" || e.name === "TypeError" || /network error|failed to fetch|load failed/i.test(e.message) : !1;
}
// node_modules/@faserf/pwa-core/dist/network-supervisor.js
var qn = class {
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
}, Jn = class {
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
// node_modules/@faserf/ha-ui/dist/ha-ui/resilience.js
var Yn = class {
	constructor(e, t) {
		this.queue = new Wn({ appId: `ha-${e}` }), this.perfEngine = new Jn({ storageKey: `faserf_ha_perf:${e}` }), this.supervisor = new qn({ onStatusChange: (e) => t?.(this.buildState(e)) });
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
}, Xn = o`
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
`, Zn = [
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
], Qn = "faserf-theme", $n = "faserf-oled";
function er() {
	try {
		let e = globalThis.localStorage?.getItem(Qn);
		if (e === "auto" || e === "light" || e === "dark") return e;
		if (e === "glass" || e === "oled") return "dark";
		if (e === "minimal") return "light";
	} catch {}
	return "auto";
}
function tr(e, t) {
	let n = e === "glass" || e === "oled" ? "dark" : e === "minimal" ? "light" : e, r = e === "oled";
	try {
		globalThis.localStorage?.setItem(Qn, n), r && globalThis.localStorage?.setItem($n, "1");
	} catch {}
	return t && (t.setAttribute("data-faserf-theme", n), r && t.setAttribute("data-faserf-oled", "")), n;
}
var nr = o`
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
    --primary-background-color: var(--faserf-bg, oklch(0.975 0.006 250));
    --ha-panel-background: var(--faserf-bg, oklch(0.975 0.006 250));
    --card-background-color: var(--faserf-surface, oklch(1 0 0));
    --ha-card-background: var(--faserf-surface, oklch(1 0 0));
    --primary-text-color: var(--faserf-text, oklch(0.205 0.025 258));
    --secondary-text-color: var(--faserf-text-muted, oklch(0.42 0.024 256));
    --divider-color: var(--faserf-border, oklch(0.86 0.012 252));
  }

  :host([data-faserf-theme="dark"]),
  :host([data-faserf-theme="glass"]) {
    color-scheme: dark;
    --primary-background-color: var(--faserf-bg, oklch(0.145 0.016 255));
    --ha-panel-background: var(--faserf-bg, oklch(0.145 0.016 255));
    --card-background-color: var(--faserf-surface, oklch(0.19 0.018 255));
    --ha-card-background: var(--faserf-surface, oklch(0.19 0.018 255));
    --primary-text-color: var(--faserf-text, oklch(0.955 0.008 250));
    --secondary-text-color: var(--faserf-text-muted, oklch(0.73 0.022 255));
    --divider-color: var(--faserf-border, oklch(1 0 0 / 0.12));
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
    will-change: transform, opacity;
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
`;
var rr = class {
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
  .ha-sheet-backdrop {
    position: fixed;
    inset: 0;
    z-index: 80;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    animation: ha-sheet-fade 160ms ease both;
  }

  .ha-sheet-panel {
    width: 100%;
    max-width: 600px;
    max-height: min(88dvh, 820px);
    display: flex;
    flex-direction: column;
    border-radius: 22px 22px 0 0;
    background: var(--ha-ui-sheet-bg, var(--surface));
    border: 1px solid var(--ha-ui-glass-border);
    border-bottom: none;
    box-shadow: var(--faserf-sheet-shadow, 0 -10px 40px rgba(0, 0, 0, 0.36));
    padding: 8px 18px calc(18px + env(safe-area-inset-bottom, 0px));
    overflow: hidden;
    animation: ha-sheet-up 240ms var(--ha-ui-spring) both;
  }

  @media (min-width: 720px) {
    .ha-sheet-backdrop {
      align-items: center;
      padding: 20px;
    }

    .ha-sheet-panel {
      width: min(620px, 100%);
      max-height: min(86vh, 780px);
      border-radius: 20px;
      border-bottom: 1px solid var(--ha-ui-glass-border);
      padding: 18px 22px 22px;
      animation: ha-modal-in 220ms var(--ha-ui-spring) both;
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
    padding-right: 2px;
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

  @keyframes ha-sheet-fade {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes ha-sheet-up {
    from { transform: translate3d(0, 32px, 0); opacity: 0.6; }
    to { transform: translate3d(0, 0, 0); opacity: 1; }
  }
`;
// node_modules/@faserf/ha-ui/dist/ha-ui/command-palette.js
var ir = o`
  .ha-cmd-backdrop {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: min(12vh, 92px) 16px 20px;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .ha-cmd-box {
    width: min(580px, 100%);
    max-height: min(72vh, 520px);
    display: flex;
    flex-direction: column;
    border-radius: 18px;
    background: var(--ha-ui-sheet-bg, var(--surface));
    border: 1px solid var(--ha-ui-glass-border);
    box-shadow: var(--ha-ui-shadow-float, 0 22px 48px rgba(0, 0, 0, 0.42));
    overflow: hidden;
    animation: ha-modal-in 180ms var(--ha-ui-spring) both;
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
    outline: none;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.96rem;
    padding: 4px 0;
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
    text-align: left;
    border: none;
    border-radius: 10px;
    padding: 10px 12px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    cursor: pointer;
  }

  .ha-cmd-item:hover,
  .ha-cmd-item.active {
    background: color-mix(in srgb, var(--accent) 14%, var(--surface-2));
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
function ar(e, t) {
	let n = t.trim().toLowerCase();
	return n ? e.filter((e) => `${e.title} ${e.subtitle ?? ""} ${e.group ?? ""} ${e.keywords ?? ""}`.toLowerCase().includes(n)).slice(0, 25) : e.slice(0, 20);
}
function or(e) {
	if (!e.open) return b`${C}`;
	let t = ar(e.items, e.query);
	return b`
    <div
      class="ha-cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      @click=${(t) => {
		t.target === t.currentTarget && e.onClose();
	}}
    >
      <div class="ha-cmd-box">
        <div class="ha-cmd-input-row">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            class="ha-cmd-input"
            placeholder=${e.placeholder ?? "Search tabs, accounts, assets, actions..."}
            .value=${e.query}
            autofocus
            @input=${(t) => e.onQuery(t.target.value)}
            @keydown=${(n) => {
		if (n.key === "Escape") n.preventDefault(), e.onClose();
		else if (n.key === "Enter" && t.length > 0) {
			n.preventDefault();
			let r = t[0];
			e.onClose(), r.run();
		}
	}}
          />
          <span class="ha-cmd-kbd">ESC</span>
        </div>
        <div class="ha-cmd-list" role="listbox">
          ${t.length === 0 ? b`<div class="ha-cmd-empty">${e.emptyText ?? "No matching results."}</div>` : t.map((t) => b`
                  <button
                    type="button"
                    class="ha-cmd-item"
                    role="option"
                    @click=${() => {
		e.onClose(), t.run();
	}}
                  >
                    <div>
                      <div class="ha-cmd-item-title">${t.title}</div>
                      ${t.subtitle || t.group ? b`<div class="ha-cmd-item-sub">${t.group ? `${t.group} · ` : ""}${t.subtitle ?? ""}</div>` : C}
                    </div>
                    ${t.rightText ? b`<span class="ha-cmd-kbd">${t.rightText}</span>` : C}
                  </button>
                `)}
        </div>
      </div>
    </div>
  `;
}
// node_modules/@faserf/ha-ui/dist/ha-ui/panel-base.js
var sr, G = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, K = class extends E {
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
		}, this._cfg = { values: {} }, this._onLocationChanged = () => {
			this._applyRouteFromLocation(!1);
		}, this._resilienceState = {
			status: "online",
			queuedCount: 0,
			secondsToRetry: 15,
			isRetrying: !1,
			lowPerf: !1
		};
	}
	renderHomeSection() {
		return C;
	}
	renderCustomSection() {
		return C;
	}
	get panelIcon() {
		return x`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12h6M12 9v6"/></svg>`;
	}
	getOverviewSlots() {}
	_applyRouteFromLocation(e = !1) {
		let t = this.route?.path || (typeof window < "u" ? window.location.pathname : ""), n = typeof window < "u" ? window.location.search : "", r = Jt(this.repoMeta.panelConfig, n, t), i = !!r.entryId || /[?&](tab|view|config_entry)=/i.test(n) || /\/(settings|config|about)\/?$/i.test(t);
		(e || i) && (this._tab = r.tab, this._sysTab = r.sysTab, this._preferredEntryId = r.entryId, (r.aboutSubTab || r.readmeSectionId) && (this._about = {
			...this._about,
			...r.aboutSubTab ? { subTab: r.aboutSubTab } : {},
			...r.readmeSectionId ? { readmeSectionId: r.readmeSectionId } : {}
		}), !e && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.loading && (!this._cfg.entries || r.entryId && this._cfg.selectedEntryId !== r.entryId) && this._loadConfig(r.entryId));
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.repoMeta;
		this._about = {
			...this._about,
			readmeSectionId: e.readmeSections[0]?.id ?? "overview"
		}, this._applyRouteFromLocation(!0), typeof window < "u" && (window.addEventListener("location-changed", this._onLocationChanged), window.addEventListener("popstate", this._onLocationChanged)), this._resilience = new Yn(e.domain ?? "panel", (e) => {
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
	async _loadOverview() {
		if (this.hass) {
			this._overview = {
				...this._overview,
				loading: !0,
				error: ""
			};
			try {
				let e = await Pn(this.hass, this.repoMeta.domain);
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
		Yt({
			tab: this._tab,
			sysTab: this._sysTab,
			entryId: this._tab === "system" && this._sysTab === "config" ? this._cfg.selectedEntryId ?? this._preferredEntryId : void 0,
			aboutSubTab: this._about.subTab,
			readmeSectionId: this._about.readmeSectionId
		});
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
				let t = await _n(this.hass, this.repoMeta.domain, e, {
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
				let n = await vn(this.hass, t, e ?? this._cfg.values, e ? void 0 : this._cfg.flow?.data_schema);
				if (n.type === "form" || n.type === "menu") {
					let e = [...this._cfg.stepHistory ?? [], n.step_id || n.type];
					this._cfg = {
						...this._cfg,
						saving: !1,
						flow: n,
						stepHistory: e,
						values: n.type === "form" ? gn(n) : this._cfg.values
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
				await bn(this.hass, e), this.showToast("Integration entry reloaded."), await this._loadConfig(e), await this._loadOverview();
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
			let e = await dn(this.repoMeta.githubRepo);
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
			icon: x`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
		}, o = {
			id: "custom",
			label: t?.customSubpage?.label || "Details",
			icon: x`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.2 2.1 6.8L12 16l-6.6 4 2.1-6.8L2 9h7z"/></svg>`
		};
		n && i.push(a), r && i.push(o);
		let s = n ? "overview" : "custom", c = this._tab === "system" ? "" : this._tab, l = this.panelIcon;
		return b`
      ${Kt({
			host: this,
			title: e.name || t?.title || e.domain,
			icon: l,
			showBack: this._tab !== s,
			onBack: () => {
				this._tab = s, this._syncUrl();
			}
		})}
      <div class="ha-content">
        ${this._tab === "overview" && n ? b`
              ${this.renderHomeSection()}
              ${Vn(this.hass, e, this._overview, this.getOverviewCallbacks(), this.getOverviewSlots())}
            ` : this._tab === "custom" && r ? b`${this.renderCustomSection()}` : b`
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
                ${this._sysTab === "config" ? Dn(e.domain, this._cfg, (e, t) => {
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
		}) : fn(e, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, this._syncUrl(), e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues())}
              `}
      </div>
      ${this._toast ? jn(this._toast, "info", void 0, void 0, () => {
			this._toast = "";
		}) : C}
      ${qt(i, c, (e) => {
			this._tab = e, this._syncUrl();
		}, "Navigation", {
			active: this._tab === "system",
			label: "Settings & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
    `;
	}
};
sr = K, sr.baseStyles = [
	nr,
	Vt,
	nn,
	On,
	Nn,
	cn,
	hn,
	Xn
], G([D({ attribute: !1 })], K.prototype, "hass", void 0), G([D({ attribute: !1 })], K.prototype, "route", void 0), G([D({ type: Boolean })], K.prototype, "narrow", void 0), G([O()], K.prototype, "_tab", void 0), G([O()], K.prototype, "_sysTab", void 0), G([O()], K.prototype, "_preferredEntryId", void 0), G([O()], K.prototype, "_toast", void 0), G([O()], K.prototype, "_overview", void 0), G([O()], K.prototype, "_about", void 0), G([O()], K.prototype, "_cfg", void 0), G([O()], K.prototype, "_resilienceState", void 0);
// \0@oxc-project+runtime@0.161.0/helpers/esm/decorate.js
function q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// panel/src/scrum-tab.ts
var cr = class extends E {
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
		return b`
      <div class="scrum-wrap">
        <div class="ha-glass-card scrum-bar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.8rem;align-items:center">
            ${this._offline ? H("Add-on Scrum Offline", "warn") : H(`DB: ${this._dbBackend.toUpperCase()}`, "pos")}
            ${H(`OmniRoute: ${this._omniAvailable ? this._settings.omnifilter_enabled ? "ON" : "OFF" : "Offline"}`, this._omniAvailable && this._settings.omnifilter_enabled ? "pos" : "neutral")}
            ${H(`24/7: ${this._settings.auto_dispatch_enabled ? "ON" : "OFF"}`, this._settings.auto_dispatch_enabled ? "pos" : "neutral")}
          </div>
          <div style="display:flex;gap:6px">
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { omnifilter_enabled: !this._settings.omnifilter_enabled })}>Toggle OmniFilter</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { auto_dispatch_enabled: !this._settings.auto_dispatch_enabled })}>Toggle 24/7</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._err ? b`<div class="ha-glass-card" style="color:var(--error-color,#f87171)">${this._err}</div>` : ""}

        <div class="ha-glass-card scrum-form">
          <div class="scrum-row">
            <input class="scrum-input" placeholder="Title (optional)" .value=${this._title} @input=${(e) => this._title = e.target.value} />
            <select class="scrum-select" .value=${this._repo} @change=${(e) => this._repo = e.target.value}>
              <option value="">(Active Workspace)</option>
              ${this._repos.map((e) => b`<option value=${e.path}>${e.name} (${e.branch}${e.dirty ? "*" : ""})</option>`)}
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
			return b`
              <div class="scrum-col">
                <div style="font-weight:600;font-size:0.8rem;opacity:0.8">${e.label} (${t.length})</div>
                ${t.map((e) => b`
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
                    ${(e.subtasks || []).map((e) => b`<div class="scrum-meta">↳ ${e.prompt} (${e.status})</div>`)}
                    <div class="sub-row">
                      <input class="scrum-input" placeholder="Add subtask..." .value=${this._subInputs[e.task_id] || ""} @input=${(t) => this._subInputs = {
				...this._subInputs,
				[e.task_id]: t.target.value
			}} />
                      <button class="ha-ui-btn" @click=${() => void this._addSubtask(e.task_id)}>+Sub</button>
                    </div>
                    <div class="scrum-actions">
                      ${e.status === "running" ? "" : b`<button class="ha-ui-btn" @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(e.task_id)}/dispatch`)}>Run</button>`}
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
}, J = (cr.styles = [
	nr,
	nn,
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
], cr);
q([D({ attribute: !1 })], J.prototype, "hass", void 0), q([O()], J.prototype, "_tasks", void 0), q([O()], J.prototype, "_repos", void 0), q([O()], J.prototype, "_settings", void 0), q([O()], J.prototype, "_dbBackend", void 0), q([O()], J.prototype, "_omniAvailable", void 0), q([O()], J.prototype, "_offline", void 0), q([O()], J.prototype, "_busy", void 0), q([O()], J.prototype, "_err", void 0), q([O()], J.prototype, "_title", void 0), q([O()], J.prototype, "_repo", void 0), q([O()], J.prototype, "_prio", void 0), q([O()], J.prototype, "_model", void 0), q([O()], J.prototype, "_thinking", void 0), q([O()], J.prototype, "_prompt", void 0), q([O()], J.prototype, "_subInputs", void 0), J = q([ze("agy-scrum-tab")], J);
// \0virtual:ha-repo-meta
var Y = {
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
				data: { privacy_accepted: "I understand and accept this data processing" },
				dataDescriptions: {},
				title: "Data Processing & Privacy",
				description: "**{integration_name}** — Transparency Summary:\n\n- **Data processed:** {data_scope}\n- **External APIs / Data sources:** {external_apis}\n- **Destination:** {destination}\n- **Update frequency:** {frequency}\n- **Local storage:** {storage}"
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
o`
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
    padding: 14px max(12px, env(safe-area-inset-right, 0px)) calc(112px + env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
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
// shared/ha-ui/panel-shell/nav.ts
function lr(e, t = !1) {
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
// shared/ha-ui/panel-shell/routing.ts
function ur(e) {
	if (typeof window < "u" && window.history?.replaceState) try {
		let t = new URL(window.location.href), n = t.searchParams;
		n.delete("config_entry"), n.delete("sub"), n.delete("section"), e.tab === "system" ? e.sysTab === "about" ? (n.set("tab", "about"), e.aboutSubTab && e.aboutSubTab !== "overview" && (n.set("sub", e.aboutSubTab), e.aboutSubTab === "readme" && e.readmeSectionId && n.set("section", e.readmeSectionId))) : (n.set("tab", "settings"), e.entryId && n.set("config_entry", e.entryId)) : e.tab && e.tab !== "overview" ? n.set("tab", e.tab) : n.delete("tab");
		let r = n.toString(), i = `${t.pathname}${r ? `?${r}` : ""}${t.hash}`;
		i !== `${window.location.pathname}${window.location.search}${window.location.hash}` && window.history.replaceState(window.history.state, "", i);
	} catch {}
}
// shared/ha-ui/config-view/api.ts
function dr(e, t) {
	if (!e) return !1;
	let n = /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]);
	for (let r of n) {
		let n = e[r], i = t[r];
		if (n !== i && JSON.stringify(n ?? null) !== JSON.stringify(i ?? null)) return !0;
	}
	return !1;
}
// shared/ha-ui/markdown.ts
var fr = o`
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
function pr(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function mr(e) {
	let t = pr(e);
	return t = t.replace(/`([^`]+)`/g, "<code>$1</code>"), t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"), t = t.replace(/\*([^*]+)\*/g, "<em>$1</em>"), t = t.replace(/\[([^\]]+)\]\((file:\/\/[^)]+)\)/g, "<button type=\"button\" class=\"ha-file-badge\" data-copy-path=\"$2\" title=\"Tap to copy path\">📄 $1</button>"), t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "<a href=\"$2\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:var(--accent)\">$1</a>");
}
function hr(e) {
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
			n.push(`${pr(o)}\n`);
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
			n.push(`<h${e}>${mr(c[2])}</h${e}>`);
			continue;
		}
		if (s.startsWith("> ")) {
			a(), n.push(`<blockquote>${mr(s.slice(2))}</blockquote>`);
			continue;
		}
		let l = s.match(/^[-*]\s+(.+)/);
		if (l) {
			i !== "ul" && (a(), n.push("<ul>"), i = "ul"), n.push(`<li>${mr(l[1])}</li>`);
			continue;
		}
		let u = s.match(/^\d+\.\s+(.+)/);
		u ? (i !== "ol" && (a(), n.push("<ol>"), i = "ol"), n.push(`<li>${mr(u[1])}</li>`)) : (a(), n.push(`<p>${mr(s)}</p>`));
	}
	return a(), r && n.push("</code></pre>"), n.join("");
}
function gr(e) {
	return b`
    <div
      class="ha-md-rich"
      @click=${(e) => {
		let t = (e.target?.closest("[data-copy-path]"))?.getAttribute("data-copy-path");
		t && navigator.clipboard && navigator.clipboard.writeText(t.replace(/^file:\/\//, ""));
	}}
    >
      ${tn(hr(e))}
    </div>
  `;
}
// shared/ha-ui/chat-styles.ts
var _r = [fr, o`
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
      outline: none;
    }
    .ha-chat-sidebar-search input:focus {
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
      outline: none;
    }
  `];
function vr(e, t) {
	try {
		let n = new URL(globalThis.window.location.href);
		t ? n.searchParams.set(e, t) : n.searchParams.delete(e), globalThis.window.history.replaceState({}, "", n.toString());
	} catch {}
}
// shared/ha-ui/quota-stats.ts
var yr = o`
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
function br(e) {
	let t = e.filter((e) => e.pct !== void 0 || e.exhausted || e.blocked);
	return t.length ? b`
    <div class="ha-quota-buckets">
      ${t.map((e) => {
		let t = e.pct !== null && e.pct !== void 0, n = e.blocked || e.exhausted ? 0 : t ? Math.max(0, Math.min(100, Number(e.pct))) : 0, r = e.blocked || e.exhausted || t && n < 15 ? "neg" : t && n < 40 ? "warn" : "", i = e.blocked || e.exhausted ? "0%" : t ? `${n.toFixed(0)}%` : "—";
		return b`
          <div class="ha-quota-bucket">
            <div class="ha-quota-bucket-head">
              <span>${e.label}</span>
              <span style="display:inline-flex;align-items:center;gap:8px">
                ${e.resetText ? b`<span>${e.resetText}</span>` : C}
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
  ` : b``;
}
function xr(e, t = "No data yet.") {
	if (!e.length) return b`<div style="font-size:0.8rem;color:var(--muted)">${t}</div>`;
	let n = Math.max(1, ...e.map((e) => e.value));
	return b`
    <div class="ha-breakdown-list">
      ${e.map((e) => {
		let t = Math.max(2, Math.round(e.value / n * 100));
		return b`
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
function Sr(e) {
	if (!e.length) return b`<div style="font-size:0.8rem;color:var(--muted)">No recent activity recorded.</div>`;
	let t = Math.max(1, ...e.map((e) => e.value));
	return b`
    <div class="ha-spark-bars" role="img" aria-label="Daily activity chart">
      ${e.map((e) => {
		let n = Math.max(e.value > 0 ? 12 : 3, Math.round(e.value / t * 100));
		return b`
          <div class="ha-spark-col" title="${e.label}: ${e.value}">
            <div class="ha-spark-bar" style="height:${n}%"></div>
            <span class="ha-spark-lbl">${e.label}</span>
          </div>
        `;
	})}
    </div>
  `;
}
// panel/src/quota-utils.ts
var Cr = {
	ultra: 0,
	pro: 1,
	plus: 2,
	pro_trial: 3,
	free: 4,
	unknown: 5
}, wr = {
	ultra: "Ultra",
	pro: "Pro",
	plus: "Plus",
	pro_trial: "Pro Trial",
	free: "Free"
};
function X(e) {
	return (e.status === "unknown" || e.quota_pct === null || e.quota_pct === void 0) && e.tos_healthy !== !1 && !e.rate_limited;
}
function Z(e) {
	return e.tos_healthy !== !1 && (!!e.rate_limited || e.status === "quota_exhausted" || e.quota_pct !== null && e.quota_pct !== void 0 && Number(e.quota_pct) <= .01);
}
function Tr(e) {
	return e.tos_healthy !== !1 && !Z(e) && !X(e);
}
function Er(e) {
	return wr[e.plan_tier ?? ""] || (e.tier && e.tier !== "Unknown" ? e.tier : "Unknown");
}
function Dr(e, t, n = Date.now()) {
	if (!t) return "";
	let r = Date.parse(t);
	if (Number.isNaN(r) || r <= n) return "";
	let i = Math.round((r - n) / 6e4);
	if (i <= 0) return "";
	if (i < 60) return `${e} ${i}m`;
	let a = Math.floor(i / 60);
	return a < 24 ? `${e} ${a}h ${i % 60}m` : `${e} ${Math.floor(a / 24)}d ${a % 24}h`;
}
// panel/src/accounts-tab.ts
function Or(e) {
	return typeof e.rank_tier == "number" ? e.rank_tier : e.tos_healthy === !1 ? 4 : X(e) ? 3 : Z(e) ? 2 : !e.gemini_weekly_reset && !e.weekly_started ? 0 : 1;
}
function kr(e) {
	if (!e.loaded) return an(4, 96);
	let t = e.instance?.accounts ?? [];
	if (!t.length) return U({
		title: "No Accounts in Pool",
		subtitle: "Add Google accounts to your Antigravity instance to monitor quotas."
	});
	let n = t.filter((e) => e.tos_healthy === !1).length, r = t.filter(X).length, i = t.filter(Z).length, a = t.filter((e) => Tr(e) && !e.gemini_weekly_reset && !e.weekly_started).length, o = t.filter(Tr).length, s = e.query.trim().toLowerCase(), c = e.sort ?? "priority", l = t.filter((t) => s && !t.email.toLowerCase().includes(s) && !(t.family_group || "").toLowerCase().includes(s) && !(t.tier || "").toLowerCase().includes(s) ? !1 : e.filter === "healthy" ? Tr(t) : e.filter === "unstarted7d" ? Tr(t) && !t.gemini_weekly_reset && !t.weekly_started : e.filter === "tos" ? t.tos_healthy === !1 : e.filter === "unknown" ? X(t) : e.filter !== "limited" || Z(t)).slice().sort((e, t) => {
		if (c === "email") return e.email.localeCompare(t.email);
		if (c === "quota_desc") return Number(t.quota_pct ?? -1) - Number(e.quota_pct ?? -1);
		if (c === "tier") return (Cr[e.plan_tier ?? "unknown"] ?? 5) - (Cr[t.plan_tier ?? "unknown"] ?? 5);
		if (c === "reset_asc") return (Date.parse(e.available_at || e.gemini_weekly_reset || e.cooldown_until || "") || 2 ** 53 - 1) - (Date.parse(t.available_at || t.gemini_weekly_reset || t.cooldown_until || "") || 2 ** 53 - 1);
		let n = Or(e), r = Or(t);
		if (n !== r) return n - r;
		let i = Date.parse(e.gemini_weekly_reset || e.available_at || "") || 2 ** 53 - 1, a = Date.parse(t.gemini_weekly_reset || t.available_at || "") || 2 ** 53 - 1;
		return i === a ? e.email.localeCompare(t.email) : i - a;
	});
	return b`
    <div class="ha-tab-enter">
      <div class="ha-glass-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <strong style="font-size:0.96rem">Account Pool (${o}/${t.length} ready)</strong>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          ${e.onSortChange ? b`
                <select
                  aria-label="Sort accounts"
                  class="ha-ui-btn"
                  style="padding:5px 10px;font-size:0.8rem"
                  .value=${c}
                  @change=${(t) => e.onSortChange?.(t.target.value)}
                >
                  <option value="priority">Sort: Smart 7d Priority</option>
                  <option value="quota_desc">Sort: Quota (High → Low)</option>
                  <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                  <option value="tier">Sort: Subscription Tier</option>
                  <option value="email">Sort: Email (A → Z)</option>
                </select>
              ` : C}
          ${e.onAddAccount ? b`<button class="ha-ui-btn" style="padding:5px 10px;font-size:0.8rem" @click=${e.onAddAccount}>+ Add</button>` : C}
          <button class="ha-ui-btn primary" style="padding:5px 12px;font-size:0.8rem" ?disabled=${e.busy} @click=${e.onRefresh}>
            Refresh
          </button>
        </div>
      </div>

      ${kn({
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
				count: o
			},
			{
				id: "unstarted7d",
				label: "7d Unstarted",
				count: a
			},
			{
				id: "limited",
				label: "Exhausted",
				count: i
			},
			{
				id: "unknown",
				label: "Unknown",
				count: r
			},
			{
				id: "tos",
				label: "ToS Issue",
				count: n
			}
		]
	})}

      <div class="pool-grid">
        ${l.map((t) => {
		let n = t.tos_healthy === !1, r = Z(t), i = X(t), a = t.gemini_5h_pct ?? t.quota_pct ?? null, o = t.gemini_weekly_pct ?? null, s = t.claude_5h_pct ?? t.claude_pct ?? null, c = Er(t), l = n ? H(t.tos_status === "family_tos_ban" ? "Family ToS Ban" : "ToS Banned", "neg") : r ? H("Exhausted", "warn") : i ? H("Unknown", "neutral") : !t.gemini_weekly_reset && !t.weekly_started ? H("Ready · 7d Unstarted", "pos") : H("Ready", "pos");
		return b`
            <div class=${`ha-glass-card interactive pool-card${t.active ? " is-active" : ""}${n ? " is-banned" : ""}`}>
              <div class="pool-card-head">
                <strong class="pool-email" title=${t.email}>${t.email}</strong>
                <div class="pool-pills">
                  ${t.active ? H("Active", "accent") : C}
                  ${c === "Unknown" ? C : H(c, "accent")}
                  ${t.family_group ? H(t.family_group, "neutral") : C}
                  ${l}
                </div>
              </div>
              ${br([
			{
				label: "Gemini 5h",
				pct: a,
				blocked: n,
				exhausted: !n && a !== null && a <= .01,
				resetText: Dr("in", t.cooldown_until)
			},
			{
				label: "Gemini 7d",
				pct: o,
				blocked: n,
				exhausted: !n && o !== null && o <= .01,
				resetText: Dr("in", t.gemini_weekly_reset)
			},
			{
				label: "Claude 5h",
				pct: s,
				blocked: n,
				exhausted: !n && s !== null && s <= .01
			}
		])}
              ${e.onSwitchAccount || e.onLogoutAccount ? b`
                    <div class="pool-card-actions">
                      ${e.onSwitchAccount ? b`
                            <button
                              class="ha-ui-btn ${t.active ? "" : "primary"}"
                              style="min-height:32px;padding:4px 12px;font-size:0.76rem"
                              ?disabled=${!!(t.active || n || e.switchingEmail === t.email)}
                              @click=${() => e.onSwitchAccount?.(t.email)}
                            >
                              ${e.switchingEmail === t.email ? "Switching…" : t.active ? "Active" : "Switch"}
                            </button>
                          ` : C}
                      ${e.onLogoutAccount ? b`
                            <button
                              class="ha-ui-btn"
                              style="min-height:32px;padding:4px 12px;font-size:0.76rem;color:var(--neg)"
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
o`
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
function Q(e, t = "neutral") {
	return b`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function Ar(e) {
	return b`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? b`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : C}
      ${e.actionLabel && e.onAction ? b`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : C}
    </div>
  `;
}
// shared/ha-ui/chat.ts
function jr(e, t) {
	return e ? e instanceof Set ? e.has(t) : e.includes(t) : !1;
}
function Mr(e) {
	let t = e.trim().split(/\s+/).filter(Boolean);
	return t.length ? t.length === 1 ? t[0].slice(0, 2).toUpperCase() : `${t[0][0] ?? ""}${t[1][0] ?? ""}`.toUpperCase() : "?";
}
function Nr(e, t, n) {
	let r = !e.readOnly && !!(t.onPinSession || t.onRenameSession || t.onDeleteSession);
	return b`
    <div class="ha-chat-session-wrap ${e.id === t.activeSessionId ? "active" : ""}">
      <button
        type="button"
        class="ha-chat-session-item"
        @click=${() => n(e.id)}
      >
        ${t.showAvatar ? b`
              <span class="ha-chat-avatar" aria-hidden="true">
                ${e.avatarText || Mr(e.title)}
                ${e.online ? b`<span class="ha-chat-avatar-dot"></span>` : C}
              </span>
            ` : C}
        <span class="ha-chat-session-content">
          <span class="ha-chat-session-row">
            <span class="ha-chat-session-title" title=${e.title}>
              ${e.pinned ? "📌 " : ""}${e.title}
            </span>
            ${e.meta ? b`<span style="font-size:0.68rem;color:var(--muted);flex-shrink:0">${e.meta}</span>` : C}
          </span>
          <span class="ha-chat-session-row">
            <span class="ha-chat-session-sub">${e.subtitle ?? ""}</span>
            <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0">
              ${e.badge ? Q(e.badge, "accent") : C}
              ${e.readOnly ? Q("RO", "neutral") : C}
              ${e.unread && e.unread > 0 ? Q(String(e.unread), "pos") : C}
            </span>
          </span>
        </span>
      </button>
      ${r ? b`
            <div class="ha-chat-session-actions" @click=${(e) => e.stopPropagation()}>
              ${t.onPinSession ? b`
                    <button
                      type="button"
                      class="ha-chat-mini-btn"
                      title=${e.pinned ? "Unpin" : "Pin"}
                      aria-label=${e.pinned ? "Unpin chat" : "Pin chat"}
                      @click=${() => t.onPinSession?.(e.id, !e.pinned)}
                    >📌</button>
                  ` : C}
              ${t.onRenameSession ? b`
                    <button
                      type="button"
                      class="ha-chat-mini-btn"
                      title="Rename"
                      aria-label="Rename chat"
                      @click=${() => t.onRenameSession?.(e.id, e.title)}
                    >✎</button>
                  ` : C}
              ${t.onDeleteSession ? b`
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
function Pr(e, t = "No messages yet", n = "Send a message or prompt to start.", r, i) {
	return i?.loading && !e.length ? Ar({
		title: "Loading conversation…",
		subtitle: "Fetching message history."
	}) : e.length ? b`
    <div class="ha-chat-feed" role="log" aria-live="polite">
      ${i?.hasMore && i?.onLoadOlder ? b`
            <div style="display:flex;justify-content:center;padding:4px 0">
              <button type="button" class="ha-ui-btn" style="padding:4px 12px;font-size:0.74rem" @click=${i.onLoadOlder}>
                Load older messages
              </button>
            </div>
          ` : C}
      ${e.map((e) => {
		let t = (e.steps ?? []).filter((e) => e.status === "done").length;
		return b`
          <div class="ha-chat-msg ${e.role}">
            <div class="ha-chat-meta">
              <span>${e.author ?? (e.role === "user" ? "You" : e.role === "assistant" ? "Agent" : "System")}</span>
              <span style="display:inline-flex;align-items:center;gap:6px">
                ${e.status && e.status !== "sent" ? Q(e.status, e.status === "error" ? "neg" : e.status === "streaming" ? "accent" : "warn") : C}
              </span>
            </div>
            ${e.attachments?.length ? b`
                  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">
                    ${e.attachments.map((e) => Q(`📎 ${e.name}`, "neutral"))}
                  </div>
                ` : C}
            ${e.reasoning ? b`
                  <details class="ha-tool-group" style="margin-top:0;margin-bottom:8px">
                    <summary style="cursor:pointer;font-weight:600;color:var(--muted)">Reasoning</summary>
                    <div style="margin-top:6px;white-space:pre-wrap;color:var(--muted)">${e.reasoning}</div>
                  </details>
                ` : C}
            ${e.role === "assistant" ? b`${gr(e.text)}${e.status === "streaming" ? b`<span class="ha-stream-cursor" aria-hidden="true"></span>` : C}` : b`<div style="white-space:pre-wrap;word-break:break-word;font-size:0.88rem;line-height:1.48">${e.text}</div>`}
            ${e.steps?.length ? b`
                  <div class="ha-steps-card">
                    <div style="display:flex;justify-content:space-between;font-weight:600;margin-bottom:4px">
                      <span>Steps</span>
                      <span>${t}/${e.steps.length}</span>
                    </div>
                    ${e.steps.map((e) => b`
                        <div class="ha-step-row">
                          <span>${e.status === "done" ? "✓" : e.status === "in_progress" ? "●" : e.status === "failed" ? "✕" : "○"}</span>
                          <span>${e.title}</span>
                        </div>
                      `)}
                  </div>
                ` : C}
            ${e.toolGroup?.length ? b`
                  <details class="ha-tool-group">
                    <summary style="cursor:pointer;font-weight:600">
                      Operations (${e.toolGroup.length})
                    </summary>
                    <div style="margin-top:6px;display:flex;flex-direction:column;gap:4px">
                      ${e.toolGroup.map((e) => b`
                          <div style="display:flex;justify-content:space-between;gap:8px">
                            <span>${e.name}${e.summary ? ` · ${e.summary}` : ""}</span>
                            ${e.status ? Q(e.status, e.status === "error" ? "neg" : e.status === "done" ? "pos" : "accent") : C}
                          </div>
                        `)}
                    </div>
                  </details>
                ` : C}
            ${e.diff ? b`<pre class="ha-diff-block">${e.diff}</pre>` : C}
            ${e.quickReplies?.length && r ? b`
                  <div class="ha-quick-replies">
                    ${e.quickReplies.map((e) => b`<button class="ha-ui-btn" style="padding:5px 10px;font-size:0.78rem" @click=${() => r(e)}>${e}</button>`)}
                  </div>
                ` : C}
            ${e.meta ? b`<div style="font-size:0.74rem;color:var(--muted);margin-top:4px">${e.meta}</div>` : C}
            ${e.timestamp ? b`<div class="ha-chat-time">${e.timestamp}</div>` : C}
          </div>
        `;
	})}
    </div>
  ` : Ar({
		title: t,
		subtitle: n
	});
}
function Fr(e) {
	let t = e.mobileShowDetail ?? !!e.activeSessionId, n = (t) => {
		e.urlParamKey && vr(e.urlParamKey, t), e.onSelectSession(t);
	}, r;
	if (!e.sessions.length) r = Ar({
		title: e.loading ? "Loading chats..." : "No chats found",
		subtitle: e.loading ? "Fetching conversations..." : "Start a new chat or adjust filters."
	});
	else if (e.groupByProject) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.sessions) {
			let e = n.group || "General", r = t.get(e) ?? [];
			r.push(n), t.set(e, r);
		}
		r = b`
      ${Array.from(t.entries()).map(([t, r]) => {
			let i = jr(e.collapsedGroups, t);
			return b`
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
            ${i ? C : b`<div class="ha-chat-group-body">${r.map((t) => Nr(t, e, n))}</div>`}
          </div>
        `;
		})}
    `;
	} else r = b`${e.sessions.map((t) => Nr(t, e, n))}`;
	return b`
    <div class="ha-chat-master-detail ${t ? "show-detail" : ""}">
      <aside class="ha-chat-sidebar" aria-label=${e.sidebarTitle ?? "Conversations"}>
        <div class="ha-chat-sidebar-head">
          <strong style="font-size:0.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.sidebarTitle ?? "Chats"}</strong>
          ${e.onNewSession ? b`<button type="button" class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem;flex-shrink:0" @click=${e.onNewSession}>+ New</button>` : C}
        </div>
        ${e.onSearch || e.sidebarFilters ? b`
              <div class="ha-chat-sidebar-search">
                ${e.onSearch ? b`
                      <input
                        type="search"
                        .value=${e.searchValue ?? ""}
                        placeholder=${e.searchPlaceholder ?? "Search chats..."}
                        @input=${(t) => e.onSearch?.(t.target.value)}
                      />
                    ` : C}
                ${e.sidebarFilters || e.searchMeta ? b`
                      <div class="ha-chat-sidebar-filters">
                        <div>${e.sidebarFilters ?? C}</div>
                        ${e.searchMeta ? b`<span>${e.searchMeta}</span>` : C}
                      </div>
                    ` : C}
              </div>
            ` : C}
        <div class="ha-chat-session-list">${r}</div>
      </aside>
      <section class="ha-chat-detail">
        <div class="ha-chat-detail-head">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1 1 180px">
            ${e.onMobileBack ? b`<button type="button" class="ha-ui-btn ha-chat-back-btn" style="padding:4px 8px;font-size:0.78rem" @click=${e.onMobileBack}>←</button>` : C}
            <div style="min-width:0">
              <div style="font-weight:600;font-size:0.92rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.headerTitle ?? "Select a chat"}</div>
              ${e.headerSubtitle ? b`<div style="font-size:0.72rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.headerSubtitle}</div>` : C}
            </div>
          </div>
          ${e.headerActions ? b`<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${e.headerActions}</div>` : C}
        </div>
        ${e.readOnlyBanner ? b`<div class="ha-chat-readonly-bar">${e.readOnlyBanner}</div>` : C}
        <div class="ha-chat-detail-body">
          ${Pr(e.messages, e.emptyTitle ?? "No messages yet", e.emptySubtitle ?? "Send a message or prompt to start.", e.onQuickReply, {
		loading: e.loadingHistory,
		hasMore: e.hasMoreHistory,
		onLoadOlder: e.onLoadOlder
	})}
        </div>
        <div class="ha-chat-detail-foot">
          ${e.composer.toolbar ? b`<div class="ha-chat-toolbar">${e.composer.toolbar}</div>` : C}
          ${Ir(e.composer)}
        </div>
      </section>
    </div>
  `;
}
function Ir(e) {
	return b`
    <div class="ha-chat-composer">
      ${e.voiceEnabled && e.onToggleVoice ? b`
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
      ${e.sending && e.onCancel ? b`
            <button
              type="button"
              class="ha-ui-btn"
              style="color:var(--neg)"
              ?disabled=${!!e.cancelling}
              @click=${e.onCancel}
            >
              ${e.cancelling ? "Stopping…" : "Stop"}
            </button>
          ` : b`
            <button
              type="button"
              class="ha-ui-btn primary"
              ?disabled=${!!(e.disabled || e.sending || !e.value.trim())}
              @click=${e.onSend}
            >
              ${e.sending ? "..." : e.sendLabel ?? "Send"}
            </button>
          `}
    </div>
  `;
}
// panel/src/chat-tab.ts
function Lr(e) {
	let t = e.instance;
	if (!t) return U({
		title: "No Active Instance",
		subtitle: "Configure Antigravity in Home Assistant Settings first."
	});
	let n = e.sessionSearch.trim().toLowerCase(), r = n ? e.sessions.filter((e) => e.title.toLowerCase().includes(n) || (e.subtitle || "").toLowerCase().includes(n) || (e.group || "").toLowerCase().includes(n)) : e.sessions, i = e.sessions.find((t) => t.id === e.activeSessionId), a = e.totalSessions === void 0 ? `${r.length}` : `${r.length} / ${e.totalSessions}`, o = e.onToggleEmpty ? b`
        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
          <input
            type="checkbox"
            .checked=${!!e.showEmpty}
            @change=${(t) => e.onToggleEmpty?.(t.target.checked)}
          />
          <span>Show empty${e.emptyCount ? ` (${e.emptyCount})` : ""}</span>
        </label>
      ` : void 0;
	return b`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:10px">
      <div class="row-between">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${H(t.name, t.healthy ? "pos" : "neg")}
          ${e.cliVersion || t.version ? H(`v${e.cliVersion || t.version}`, "accent") : C}
          ${t.active_account ? H(t.active_account, "neutral") : C}
        </div>
        ${e.onToggleCleanup ? b`<button class="ha-btn" @click=${e.onToggleCleanup}>
              ${e.cleanupOpen ? "Hide Cleanup" : "Cleanup & Archive"}
            </button>` : C}
      </div>

      ${e.cleanupOpen ? b`
            <div class="ha-card" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 12px">
              <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:12px">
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
              ${e.cleanupResult ? b`<span style="font-size:12px;opacity:0.85">${e.cleanupResult}</span>` : C}
            </div>
          ` : C}

      ${Fr({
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
		headerActions: b`${H(t.healthy ? "Connected" : "Offline", t.healthy ? "pos" : "neg")}`,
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
// panel/src/overview-tab.ts
function Rr(e, t, n) {
	let r = t?.email || e.active_account;
	if (!r) return b`
      <div class="ha-glass-card">
        <div class="row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account Quota</div>
            <div class="ha-hero-sub" style="margin-top:4px">No active Google account reported.</div>
          </div>
          <button class="ha-ui-btn" @click=${n}>Manage Pool</button>
        </div>
      </div>
    `;
	let i = t?.tos_healthy === !1 || e.tos_status === "tos_violation", a = t ? Z(t) : !!e.quota_exhausted, o = !t || X(t), s = t?.gemini_5h_pct ?? t?.quota_pct ?? null, c = t?.gemini_weekly_pct ?? null, l = t?.claude_5h_pct ?? t?.claude_pct ?? null, u = i ? H("ToS Banned", "neg") : a ? H("Exhausted", "warn") : o ? H("Unknown", "neutral") : H("Ready", "pos"), d = t ? Er(t) : "", f = t?.last_checked && t.last_checked > 0 ? Math.max(0, Math.round((Date.now() / 1e3 - Number(t.last_checked)) / 60)) : null;
	return b`
    <div class="ha-glass-card">
      <div class="row-between" style="gap:10px">
        <div style="min-width:0;flex:1 1 180px">
          <div class="ha-hero-eyebrow">
            Active Account Quota${f === null ? "" : ` · checked ${f}m ago`}
          </div>
          <div
            style="font-size:0.95rem;font-weight:700;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"
            title=${r}
          >
            ${r}
          </div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          ${d && d !== "Unknown" ? H(d, "accent") : C}
          ${u}
          <button class="ha-ui-btn" style="padding:5px 10px;font-size:0.78rem" @click=${n}>
            Manage Pool
          </button>
        </div>
      </div>
      ${br([
		{
			label: "Gemini 5h",
			pct: s,
			blocked: i,
			exhausted: !i && s !== null && s <= .01,
			resetText: Dr("resets in", t?.cooldown_until)
		},
		{
			label: "Gemini 7d Weekly",
			pct: c,
			blocked: i,
			exhausted: !i && c !== null && c <= .01,
			resetText: Dr("resets in", t?.gemini_weekly_reset)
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
function zr(e) {
	let t = e.instance;
	if (!e.loaded) return an(3, 96);
	if (!t) return U({
		title: "No Antigravity Headless Instance",
		subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas."
	});
	let n = t.active_account_quota ?? t.accounts?.find((e) => e.active || t.active_account && e.email === t.active_account), r = n?.tos_healthy === !1 || t.tos_status === "tos_violation", i = n ? Z(n) : !!t.quota_exhausted, a = t.healthy ? r ? "ToS Issue" : i ? "Exhausted" : "Healthy" : "Unreachable", o = !t.healthy || r ? "neg" : i ? "warn" : "pos", s = t.healthy_accounts ?? t.accounts?.filter((e) => e.status === "ok").length ?? 0, c = t.total_accounts ?? t.accounts?.length ?? 0;
	return b`
    <div class="ha-tab-enter">
      ${rn({
		eyebrow: t.name || "Antigravity Headless",
		value: t.healthy ? "Online" : "Offline",
		subtitle: t.active_account ? `Active account: ${t.active_account}` : "No active account reported",
		badge: H(a, o),
		actions: b`
          <button class="ha-ui-btn" @click=${e.onOpenChat}>Open Chat</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onRefreshQuota(t.entry_id)}>
            Refresh Quota
          </button>
        `
	})}

      ${Rr(t, n, e.onOpenPool)}

      <div class="ha-kpi-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Runtime</div>
          <div style="font-size:1.15rem;font-weight:700;margin-top:4px">${t.instance_type}</div>
          <div class="ha-hero-sub">${t.version ? `v${t.version}` : "Version unknown"}</div>
        </div>
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Account Pool</div>
          <div style="font-size:1.15rem;font-weight:700;margin-top:4px">
            ${s} / ${c} Healthy
          </div>
          <div class="ha-hero-sub">
            ${t.plan_tier === "pro_trial" ? "Pro Trial ($35/wk · $5/5h)" : t.plan_tier === "pro" ? "Pro ($100/wk · $15/5h)" : t.plan_tier === "plus" ? "Plus ($50/wk · $8/5h)" : t.plan_tier === "ultra" ? "Ultra ($250/wk · $25/5h)" : t.subscription || "Auto-failover pool"}
          </div>
        </div>
      </div>

      <div class="ha-glass-card">
        <div class="row-between" style="margin-bottom:10px">
          <div>
            <div class="ha-hero-eyebrow">Runtime & Model Controls</div>
            <div class="ha-hero-sub">Model, execution mode, CLI update & quick actions (Ctrl+K)</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onSyncModels}>Sync Models</button>
            <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${e.onForceUpdate}>Force Update agy</button>
          </div>
        </div>
        <div class="ha-kpi-grid" style="margin-bottom:0">
          <div>
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">Current Model</div>
            <div style="font-size:0.88rem;font-weight:600">${String(e.modelsInfo.currentModel || "agy default")}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">Mode</div>
            <select
              class="ha-ui-btn"
              style="padding:5px 10px;width:100%"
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
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">Context Window</div>
            <div style="font-size:0.88rem;font-weight:600">${e.modelsInfo.contextWindow ? String(e.modelsInfo.contextWindow) : "—"}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">CLI Version</div>
            <div style="font-size:0.88rem;font-weight:600">${t.version ? `v${t.version}` : "—"}</div>
          </div>
        </div>
      </div>

      ${t.last_task_summary ? b`
            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Latest Task Summary</div>
              <p style="margin:8px 0 0;font-size:0.88rem;line-height:1.45">${t.last_task_summary}</p>
            </div>
          ` : C}
    </div>
  `;
}
// panel/src/quotanap-tab.ts
function Br(e) {
	if (!e.instance) return U({
		title: "No Active Instance",
		subtitle: "Select an Antigravity instance first."
	});
	if (e.loading && !e.status) return an(4, 96);
	let t = e.status, n = e.usage, r = t?.traffic_light || "green", i = r === "green" ? "pos" : r === "yellow" ? "warn" : r === "red" ? "neg" : "neutral", a = t?.remaining_5h_pct, o = t?.remaining_weekly_pct, s = (n?.top_models ?? []).map((e) => ({
		label: String(e.name || e.model || "unknown"),
		value: Number(e.totalTokens || e.output_tokens || e.turns || 0),
		valueText: e.totalTokens ? `${Number(e.totalTokens).toLocaleString()} tok` : e.turns ? `${Number(e.turns)} turns` : String(e.output_tokens ?? 0)
	})), c = (n?.top_projects ?? []).map((e) => ({
		label: String(e.name || e.project || "CLI Project"),
		value: Number(e.count || e.totalTokens || 0),
		valueText: e.count ? `${Number(e.count)} chats` : `${Number(e.totalTokens || 0).toLocaleString()} tok`
	}));
	return b`
    <div class="ha-tab-enter">
      ${rn({
		eyebrow: `QuotaNap Guardrails · ${e.instance.name}`,
		value: r.toUpperCase(),
		subtitle: t?.breaker_reason || "All circuit breakers nominal (local-first polling active)",
		badge: H(t?.is_carbon_model ? "Carbon Model Cap" : "Standard Model", t?.is_carbon_model ? "warn" : "accent"),
		actions: b`
          <button class="ha-ui-btn" ?disabled=${e.busy} @click=${() => e.onAction("poll")}>Poll Now</button>
          <button class="ha-ui-btn primary" ?disabled=${e.busy} @click=${() => e.onAction("checkpoint")}>Checkpoint Now</button>
        `
	})}

      <div class="ha-glass-card" style="display:flex;justify-content:space-around;align-items:center;flex-wrap:wrap;gap:16px">
        ${An(a ?? 0, a == null ? "5h (—)" : "5h Bucket", i, 76)}
        ${An(o ?? 0, o == null ? "7d (—)" : "Weekly Pool", (t?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
        <div style="text-align:center">
          <div class="ha-hero-eyebrow">Burn Velocity</div>
          <div style="font-size:1.45rem;font-weight:800;margin-top:4px">${t?.burn_rate_pct_per_hr ?? 0}%/hr</div>
          <div style="font-size:0.75rem;color:var(--muted)">Dynamic Red Floor: ${t?.dynamic_red_floor_pct ?? 10}%</div>
        </div>
        <div style="text-align:center">
          <div class="ha-hero-eyebrow">Session Weekly Burn</div>
          <div style="font-size:1.45rem;font-weight:800;margin-top:4px">${t?.session_weekly_burned_pct ?? 0}%</div>
          <div style="font-size:0.75rem;color:var(--muted)">Grace turns: ${t?.red_grace_remaining ?? 2}</div>
        </div>
      </div>

      <div class="ha-glass-card">
        <div class="row-between" style="margin-bottom:12px">
          <div>
            <div class="ha-hero-eyebrow">Usage & CLI Statistics</div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px">
              <strong style="font-size:0.95rem">Local-first telemetry</strong>
              ${n?.data_source ? H(n.data_source, "accent") : C}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${e.onRefreshUsage ? b`<button class="ha-ui-btn" ?disabled=${e.busy} @click=${e.onRefreshUsage}>Refresh</button>` : C}
            ${e.onExportUsage ? b`<button class="ha-ui-btn" @click=${e.onExportUsage}>Export JSON</button>` : C}
          </div>
        </div>
        <div class="ha-kpi-grid" style="margin-bottom:10px">
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Conversations</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${n?.total_sessions == null ? "—" : n.total_sessions.toLocaleString()}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${n?.total_conversations == null ? "Local DB" : `${n.total_conversations} total in DB`}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Total Steps</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${n?.total_steps == null ? "—" : n.total_steps.toLocaleString()}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${n?.total_projects == null ? "" : `${n.total_projects} projects`}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Active Days</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${n?.days_active == null ? "—" : n.days_active}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${n?.longest_streak_days == null ? "" : `Best streak: ${n.longest_streak_days}d`}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${n?.cache_hit_rate_pct == null ? "—" : `${Number(n.cache_hit_rate_pct).toFixed(1)}%`}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${n?.tps == null ? "Speed n/a" : `${Number(n.tps).toFixed(1)} tok/s`}</div>
          </div>
        </div>
        ${n?.daily_activity?.length ? b`
              <div style="margin-top:12px">
                <div class="ha-hero-eyebrow" style="margin-bottom:6px">Activity (Last 14 Days)</div>
                ${Sr(n.daily_activity)}
              </div>
            ` : C}
      </div>

      <div class="ha-kpi-grid">
        <div class="ha-glass-card" style="margin:0">
          <div class="ha-hero-eyebrow" style="margin-bottom:8px">Top Projects</div>
          ${xr(c, "No project activity recorded yet.")}
        </div>
        <div class="ha-glass-card" style="margin:0">
          <div class="ha-hero-eyebrow" style="margin-bottom:8px">Top Models</div>
          ${xr(s, "No model token stats recorded yet.")}
        </div>
      </div>

      ${t?.handoff ? b`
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
          ` : C}
    </div>
  `;
}
// panel/src/index.ts
var Vr = class extends E {
	constructor(...e) {
		super(...e), this._tab = "overview", this._sysTab = "config", this._selectedEntryId = "", this._sessions = [], this._activeSessionId = "", this._sessionSearch = "", this._sessionsLoading = !1, this._sessionsTotal = 0, this._sessionsEmptyCount = 0, this._showEmptySessions = !1, this._collapsedGroups = /* @__PURE__ */ new Set(), this._historyLoading = !1, this._readOnlyActive = !1, this._cleanupOpen = !1, this._cleanupBusy = !1, this._cleanupIngestPgvector = !1, this._cleanupResult = "", this._usage = null, this._switchingEmail = "", this._modelsInfo = {}, this._settingsInfo = {}, this._cmdOpen = !1, this._cmdQuery = "", this._oauthOpen = !1, this._oauthStatus = "", this._oauthUrl = "", this._oauthCode = "", this._oauthError = "", this._oauthBusy = !1, this._onKeyDown = (e) => {
			(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && (e.preventDefault(), this._cmdOpen = !this._cmdOpen, this._cmdQuery = "");
		}, this._about = {
			subTab: "overview",
			readmeSectionId: Y.readmeSections[0]?.id ?? "overview"
		}, this._cfg = { values: {} }, this._quotanapLoading = !1, this._chatDraft = "", this._chatSending = !1, this._messages = [], this._busy = !1, this._msg = "", this._err = "", this._poolFilter = "all", this._poolSort = "priority", this._poolQuery = "";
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
				let t = await _n(this.hass, Y.domain, e);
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
				let n = await vn(this.hass, t, e ?? this._cfg.values);
				if (n.type === "form" || n.type === "menu") {
					let e = [...this._cfg.stepHistory ?? [], n.step_id || n.type];
					this._cfg = {
						...this._cfg,
						saving: !1,
						flow: n,
						stepHistory: e,
						values: n.type === "form" ? gn(n) : this._cfg.values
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
	async _runCleanup(e) {
		if (this.hass && this._selectedEntryId) {
			this._cleanupBusy = !0, this._cleanupResult = e ? "Previewing…" : "Cleaning…";
			try {
				let t = await this.hass.callWS({
					type: "agy_headless/cleanup_sessions",
					entry_id: this._selectedEntryId,
					dry_run: e,
					older_than_days: 7,
					delete_spam: !0,
					delete_archived_repos: !0,
					include_desktop_store: !0,
					ingest_to_pgvector: this._cleanupIngestPgvector,
					require_ingest_success: !0
				}), n = Number(t?.matched ?? 0), r = Number(t?.deleted ?? 0), i = Number(t?.ingested ?? 0), a = t?.by_reason ?? {};
				this._cleanupResult = e ? `Preview: ${n} matched (spam=${a.spam ?? 0}, >7d=${a.expired ?? 0}, archived=${a.archived_repo ?? 0})` : `Deleted ${r} (ingested=${i}, spam=${a.spam ?? 0}, >7d=${a.expired ?? 0}, archived=${a.archived_repo ?? 0})`, e || this._loadSessions();
			} catch (e) {
				this._cleanupResult = `Error: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._cleanupBusy = !1;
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
				await bn(this.hass, e), await this._loadConfig(e);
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
			let e = await dn(Y.githubRepo);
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
		super.connectedCallback(), this.setAttribute("data-faserf-eco", "ha"), globalThis.window?.addEventListener("keydown", this._onKeyDown);
		let e = Jt(Y.panelConfig);
		e.tab === "system" && (this._tab = "system", this._sysTab = e.sysTab, this._preferredEntryId = e.entryId), this._scrollChrome = new Xt(this), this._scrollChrome.attach(), this._silentRefresh = new rr({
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
	async _load(e = !1) {
		if (this.hass) {
			e || (this._busy = !0), this._err = "";
			try {
				this._snap = await this.hass.callWS({ type: "agy_headless/snapshot" }), !this._selectedEntryId && this._snap.instances.length && (this._selectedEntryId = this._snap.instances[0].entry_id), this._tab === "quotanap" && (this._loadQuotaNap("status"), this._loadUsage()), this._tab === "chat" && !this._sessions.length && this._loadSessions();
			} catch (t) {
				e || (this._err = `Failed to load snapshot: ${t instanceof Error ? t.message : String(t)}`);
			} finally {
				e || (this._busy = !1);
			}
		}
	}
	async _loadSessions(e) {
		let t = this._activeInst;
		if (this.hass && t) {
			this._sessionsLoading = !0;
			try {
				let n = (e ?? this._sessionSearch).trim(), r = await this.hass.callWS({
					type: "agy_headless/sessions",
					entry_id: t.entry_id,
					include_empty: this._showEmptySessions,
					limit: 200,
					...n ? { q: n } : {}
				}), i = Array.isArray(r?.sessions) ? r.sessions : [];
				this._sessionsTotal = Number(r?.total ?? i.length), this._sessionsEmptyCount = Number(r?.empty_count ?? 0), this._sessions = i.map((e, t) => ({
					id: String(e.id || e.session_id || e.sessionId || `s-${t}`),
					title: String(e.title || e.name || `Chat ${t + 1}`),
					subtitle: String(e.subtitle || e.summary || e.cwd || e.project || ""),
					group: String(e.group || e.project || "CLI Project"),
					stepCount: typeof e.step_count == "number" ? e.step_count : void 0,
					readOnly: !!e.read_only,
					source: e.source ? String(e.source) : void 0,
					meta: e.updated_at ? String(e.updated_at).slice(5, 16).replace("T", " ") : void 0,
					pinned: !!e.pinned
				})), r?.models && (this._modelsInfo = r.models), r?.settings && (this._settingsInfo = r.settings);
			} catch {
				this._sessions = [];
			} finally {
				this._sessionsLoading = !1;
			}
		}
	}
	async _selectSession(e) {
		this._activeSessionId = e;
		let t = this._activeInst;
		if (!this.hass || !t || !e) {
			this._messages = [], this._readOnlyActive = !1;
			return;
		}
		let n = this._sessions.find((t) => t.id === e);
		this._readOnlyActive = !!n?.readOnly, this._historyLoading = !0, this._messages = [];
		try {
			let r = await this.hass.callWS({
				type: "agy_headless/session_history",
				entry_id: t.entry_id,
				session_id: e,
				limit: 200
			});
			this._readOnlyActive = !!(r?.read_only ?? n?.readOnly), this._messages = Array.isArray(r?.messages) ? r.messages : [];
		} catch (e) {
			this._err = `Failed to load chat history: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._historyLoading = !1;
		}
	}
	_onSessionSearchChange(e) {
		this._sessionSearch = e, this._searchTimer && globalThis.clearTimeout(this._searchTimer), this._searchTimer = globalThis.setTimeout(() => void this._loadSessions(e), 250);
	}
	_toggleGroup(e) {
		let t = new Set(this._collapsedGroups);
		t.has(e) ? t.delete(e) : t.add(e), this._collapsedGroups = t;
	}
	async _sessionAction(e, t, n) {
		let r = this._activeInst;
		if (this.hass && r && (e !== "delete" || globalThis.confirm?.("Delete this conversation?"))) try {
			let i = await this.hass.callWS({
				type: "agy_headless/session_action",
				entry_id: r.entry_id,
				action: e,
				session_id: t,
				...n
			});
			i?.ok ? (e === "delete" && this._activeSessionId === t && (this._activeSessionId = "", this._messages = []), await this._loadSessions()) : this._err = i?.error || `Session ${e} failed.`;
		} catch (e) {
			this._err = e instanceof Error ? e.message : String(e);
		}
	}
	async _switchAccount(e) {
		let t = this._activeInst;
		if (this.hass && t && e && !this._switchingEmail) {
			this._switchingEmail = e, this._err = "";
			try {
				let n = await this.hass.callWS({
					type: "agy_headless/switch_account",
					entry_id: t.entry_id,
					account: e
				});
				n?.ok ? (this._msg = `Switched active account to ${e}`, await this._load(!0)) : this._err = `Switch failed: ${n?.error || "unknown error"}`;
			} catch (e) {
				this._err = `Switch failed: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._switchingEmail = "";
			}
		}
	}
	async _logoutAccount(e) {
		let t = this._activeInst;
		if (this.hass && t && e && globalThis.confirm?.(`Remove Google account ${e} from ${t.name}?`)) {
			this._switchingEmail = e, this._err = "";
			try {
				let n = await this.hass.callWS({
					type: "agy_headless/logout_account",
					entry_id: t.entry_id,
					account: e
				});
				n?.ok ? (this._msg = `Removed account ${e}`, await this._load(!0)) : this._err = `Remove failed: ${n?.error || "unknown error"}`;
			} catch (e) {
				this._err = `Remove failed: ${e instanceof Error ? e.message : String(e)}`;
			} finally {
				this._switchingEmail = "";
			}
		}
	}
	async _forceUpdateAgy() {
		let e = this._activeInst;
		if (this.hass && e) {
			this._busy = !0;
			try {
				let t = await this.hass.callWS({
					type: "agy_headless/update_settings",
					entry_id: e.entry_id,
					action: "force_update"
				});
				t?.ok ? this._msg = "Antigravity CLI update triggered." : this._err = t?.error || "CLI update failed.";
			} catch (e) {
				this._err = e instanceof Error ? e.message : String(e);
			} finally {
				this._busy = !1;
			}
		}
	}
	async _updateRuntimeSetting(e) {
		let t = this._activeInst;
		if (this.hass && t) try {
			let n = await this.hass.callWS({
				type: "agy_headless/update_settings",
				entry_id: t.entry_id,
				updates: e
			});
			n?.ok ? this._msg = "Runtime setting saved." : this._err = n?.error || "Failed to update setting.";
		} catch (e) {
			this._err = e instanceof Error ? e.message : String(e);
		}
	}
	async _loadUsage() {
		let e = this._activeInst;
		if (this.hass && e) try {
			let t = await this.hass.callWS({
				type: "agy_headless/usage",
				entry_id: e.entry_id
			});
			t?.summary && (this._usage = t.summary);
		} catch {}
	}
	_exportUsage() {
		let e = new Blob([JSON.stringify(this._usage ?? {}, null, 2)], { type: "application/json" }), t = URL.createObjectURL(e), n = document.createElement("a");
		n.href = t, n.download = `antigravity-usage-${this._activeInst?.name || "node"}.json`, n.click(), URL.revokeObjectURL(t);
	}
	async _openOAuthModal() {
		let e = this._activeInst;
		if (this.hass && e) {
			this._oauthOpen = !0, this._oauthError = "", this._oauthUrl = "", this._oauthCode = "", this._oauthStatus = "Generating Google OAuth sign-in link…", this._oauthBusy = !0;
			try {
				let t = await this.hass.callWS({
					type: "agy_headless/oauth_login",
					action: "start",
					entry_id: e.entry_id
				});
				t?.url ? (this._oauthUrl = t.url, this._oauthStatus = "Open the link below, sign in, and paste the code or callback URL.") : (this._oauthError = t?.error || "Could not generate Google OAuth URL.", this._oauthStatus = "");
			} catch (e) {
				this._oauthError = e instanceof Error ? e.message : String(e), this._oauthStatus = "";
			} finally {
				this._oauthBusy = !1;
			}
		}
	}
	async _submitOAuthCode() {
		let e = this._activeInst, t = this._oauthCode.trim();
		if (this.hass && e && t) {
			this._oauthBusy = !0, this._oauthError = "";
			try {
				let n = await this.hass.callWS({
					type: "agy_headless/oauth_login",
					action: "code",
					code: t,
					entry_id: e.entry_id
				});
				n?.ok ? (this._oauthOpen = !1, this._msg = "Google account linked successfully.", await this._load(!0)) : this._oauthError = n?.error || "Verification failed.";
			} catch (e) {
				this._oauthError = e instanceof Error ? e.message : String(e);
			} finally {
				this._oauthBusy = !1;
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
		return e.length <= 1 ? C : b`
      <div class="instance-bar" role="tablist" aria-label="Fleet Instances">
        ${e.map((e) => b`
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
	_cycleTheme() {
		let e = er(), t = Zn[(Zn.findIndex((t) => t.id === e) + 1) % Zn.length];
		t && (tr(t.id, this), this.requestUpdate());
	}
	_renderOverview() {
		return zr({
			loaded: !!this._snap,
			instance: this._activeInst,
			busy: this._busy,
			modelsInfo: this._modelsInfo,
			onOpenChat: () => this._tab = "chat",
			onOpenPool: () => this._tab = "accounts",
			onRefreshQuota: (e) => void this._refreshQuota(e),
			onSyncModels: () => void this._loadSessions(),
			onForceUpdate: () => void this._forceUpdateAgy(),
			onModeChange: (e) => void this._updateRuntimeSetting({ mode: e })
		});
	}
	_renderDiagnostics() {
		let e = this._activeInst;
		return this._snap ? e ? b`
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
        ${e.last_diagnosis ? b`
              <div class="ha-glass-card">
                <div class="row-between">
                  <h3 style="margin:0;font-size:1rem">Latest Failure Diagnosis</h3>
                  ${H(e.last_diagnosis.diag_id || "Diagnosed", "warn")}
                </div>
                <p style="margin:8px 0 0;font-size:0.86rem">${e.last_diagnosis.summary || e.last_diagnosis.root_cause || "No details."}</p>
              </div>
            ` : U({
			title: "No Recent Failure Diagnoses",
			subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies."
		})}
      </div>
    ` : C : an(2, 96);
	}
	render() {
		let e = this._activeInst, t = [
			{
				id: "overview",
				label: "Overview",
				shortLabel: "Home",
				icon: x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`
			},
			{
				id: "chat",
				label: "Chat",
				icon: x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`
			},
			{
				id: "quotanap",
				label: "QuotaNap",
				shortLabel: "Quota",
				icon: x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10h-2a8 8 0 1 1-8-8V2zm1 5h-2v6l5 3 1-1.7-4-2.3V7z"/></svg>`
			},
			{
				id: "accounts",
				label: "Pool",
				badge: e?.healthy_accounts ?? void 0,
				icon: x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`
			},
			{
				id: "scrum",
				label: "Scrum",
				icon: x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>`
			},
			{
				id: "diagnostics",
				label: "Logs",
				icon: x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>`
			}
		], n = x`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`, r = b`
      ${e ? b`<span class="pulse-wrap">${Mn(e.healthy, e.healthy ? "Online" : "Offline")}</span>` : C}
      <button class="ha-icon-btn" title="Quick Search (Ctrl+K)" aria-label="Command Palette" @click=${() => {
			this._cmdOpen = !0, this._cmdQuery = "";
		}}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      </button>
      <span class="desktop-theme-wrap">${Gt(this)}</span>
      <button class="ha-icon-btn mobile-theme-btn" title="Switch Theme" aria-label="Switch Theme" @click=${() => this._cycleTheme()}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      </button>
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
		return b`
      ${Kt({
			host: this,
			title: "Antigravity",
			icon: n,
			actions: r,
			showBack: this._tab !== "overview",
			onBack: () => this._tab = "overview"
		})}
      <div class="ha-content">
        ${this._renderInstanceSwitcher()}
        ${this._tab === "overview" ? this._renderOverview() : this._tab === "chat" ? Lr({
			instance: e,
			sessions: this._sessions,
			activeSessionId: this._activeSessionId,
			sessionSearch: this._sessionSearch,
			totalSessions: this._sessionsTotal,
			emptyCount: this._sessionsEmptyCount,
			showEmpty: this._showEmptySessions,
			collapsedGroups: this._collapsedGroups,
			loadingSessions: this._sessionsLoading,
			loadingHistory: this._historyLoading,
			readOnlyActive: this._readOnlyActive,
			onToggleEmpty: (e) => {
				this._showEmptySessions = e, this._loadSessions();
			},
			onToggleGroup: (e) => this._toggleGroup(e),
			onSearchChange: (e) => this._onSessionSearchChange(e),
			onSelectSession: (e) => void this._selectSession(e),
			onNewSession: () => {
				this._activeSessionId = "", this._readOnlyActive = !1, this._messages = [];
			},
			onMobileBack: () => this._activeSessionId = "",
			onPinSession: (e, t) => void this._sessionAction("pin", e, { pinned: t }),
			onRenameSession: (e, t) => {
				let n = globalThis.prompt?.("Rename conversation", t)?.trim();
				n && n !== t && this._sessionAction("rename", e, { title: n });
			},
			onDeleteSession: (e) => void this._sessionAction("delete", e),
			messages: this._messages,
			draft: this._chatDraft,
			sending: this._chatSending,
			onDraftChange: (e) => this._chatDraft = e,
			onSend: () => void this._sendPrompt(),
			cleanupOpen: this._cleanupOpen,
			cleanupBusy: this._cleanupBusy,
			cleanupIngestPgvector: this._cleanupIngestPgvector,
			cleanupResult: this._cleanupResult,
			onToggleCleanup: () => this._cleanupOpen = !this._cleanupOpen,
			onToggleCleanupIngest: (e) => this._cleanupIngestPgvector = e,
			onRunCleanup: (e) => void this._runCleanup(e),
			cliVersion: e?.version
		}) : this._tab === "quotanap" ? Br({
			instance: e,
			status: this._quotanap,
			usage: this._usage,
			loading: this._quotanapLoading,
			busy: this._busy || this._quotanapLoading,
			onAction: (e) => void this._loadQuotaNap(e),
			onRefreshUsage: () => void this._loadUsage(),
			onExportUsage: () => this._exportUsage()
		}) : this._tab === "accounts" ? kr({
			instance: e,
			loaded: !!this._snap,
			filter: this._poolFilter,
			sort: this._poolSort,
			query: this._poolQuery,
			busy: this._busy,
			switchingEmail: this._switchingEmail,
			onFilterChange: (e) => this._poolFilter = e,
			onSortChange: (e) => this._poolSort = e,
			onQueryChange: (e) => this._poolQuery = e,
			onRefresh: () => void this._refreshQuota(e?.entry_id),
			onOpenOverview: () => this._tab = "overview",
			onAddAccount: () => void this._openOAuthModal(),
			onSwitchAccount: (e) => void this._switchAccount(e),
			onLogoutAccount: (e) => void this._logoutAccount(e)
		}) : this._tab === "scrum" ? b`<agy-scrum-tab .hass=${this.hass}></agy-scrum-tab>` : this._tab === "diagnostics" ? this._renderDiagnostics() : b`
                        <div class="ha-subtabs">
                          <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                            Integration Config
                          </button>
                          <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                            About & Credits
                          </button>
                        </div>
                        ${this._sysTab === "config" ? Dn(Y.domain, this._cfg, (e, t) => {
			let n = {
				...this._cfg.values,
				[e]: t
			};
			this._cfg = {
				...this._cfg,
				values: n,
				dirty: dr(this._cfg.initialValues, n)
			};
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e), this, {
			meta: Y,
			hass: this.hass,
			locale: this.hass?.locale?.language?.toLowerCase().startsWith("de") || this.hass?.language?.toLowerCase().startsWith("de") ? "de" : "en",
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
			onBackStep: () => void this._loadConfig(this._cfg.selectedEntryId),
			onOpenReadme: (e) => {
				this._about = {
					...this._about,
					subTab: "readme",
					readmeSectionId: e
				}, this._openSystem("about");
			},
			onReloadEntry: (e) => void this._reloadEntry(e),
			onNavigateHa: (e) => lr(e),
			onCopyDeepLink: (e) => {
				navigator.clipboard?.writeText(e);
			}
		}) : fn(Y, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, ur({
				tab: "system",
				sysTab: "about",
				aboutSubTab: this._about.subTab,
				readmeSectionId: this._about.readmeSectionId
			}), e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues(), {
			locale: this.hass?.locale?.language?.toLowerCase().startsWith("de") || this.hass?.language?.toLowerCase().startsWith("de") ? "de" : "en",
			onNavigateHa: (e) => lr(e),
			onCopyText: (e) => {
				navigator.clipboard?.writeText(e);
			},
			onOpenSettings: () => this._openSystem("config")
		})}
                      `}
      </div>
      ${qt(t, this._tab === "system" ? "overview" : this._tab, (e) => {
			this._tab = e, this._scrollChrome?.reveal(), e === "quotanap" && (this._loadQuotaNap("status"), this._loadUsage()), e === "chat" && this._loadSessions();
		}, "Antigravity sections", {
			active: this._tab === "system",
			label: "Config & About",
			onClick: () => {
				this._scrollChrome?.reveal(), this._openSystem(this._sysTab);
			}
		})}
      ${this._oauthOpen ? sn({
			open: !0,
			title: "Sign in with Google",
			onClose: () => this._oauthOpen = !1,
			body: b`
              <div style="display:flex;flex-direction:column;gap:12px">
                ${this._oauthStatus ? b`<div style="font-size:0.86rem;color:var(--muted)">${this._oauthStatus}</div>` : C}
                ${this._oauthError ? b`
                      <div style="font-size:0.84rem;color:var(--neg)">${this._oauthError}</div>
                      <div>
                        <button class="ha-ui-btn" ?disabled=${this._oauthBusy} @click=${() => void this._openOAuthModal()}>
                          Retry
                        </button>
                      </div>
                    ` : C}
                ${this._oauthUrl ? b`<a class="ha-ui-btn primary" href=${this._oauthUrl} target="_blank" rel="noopener noreferrer">Open Google Sign-In ↗</a>` : C}
                <input
                  type="text"
                  class="ha-ui-btn"
                  style="width:100%;text-align:left;font-weight:400"
                  placeholder="Paste authorization code or callback URL…"
                  .value=${this._oauthCode}
                  @input=${(e) => this._oauthCode = e.target.value}
                />
                <div style="display:flex;justify-content:flex-end;gap:8px">
                  <button class="ha-ui-btn" @click=${() => this._oauthOpen = !1}>Cancel</button>
                  <button class="ha-ui-btn primary" ?disabled=${this._oauthBusy || !this._oauthCode.trim()} @click=${() => void this._submitOAuthCode()}>Verify & Link</button>
                </div>
              </div>
            `
		}) : C}
      ${or({
			open: this._cmdOpen,
			query: this._cmdQuery,
			onQuery: (e) => this._cmdQuery = e,
			onClose: () => this._cmdOpen = !1,
			items: [
				{
					id: "tab-overview",
					title: "Overview",
					group: "Navigate",
					run: () => this._tab = "overview"
				},
				{
					id: "tab-chat",
					title: "Unified Chat",
					group: "Navigate",
					run: () => {
						this._tab = "chat", this._loadSessions();
					}
				},
				{
					id: "tab-accounts",
					title: "Accounts & Quota Pool",
					group: "Navigate",
					run: () => this._tab = "accounts"
				},
				{
					id: "tab-quotanap",
					title: "QuotaNap & Usage Monitor",
					group: "Navigate",
					run: () => {
						this._tab = "quotanap", this._loadQuotaNap("status"), this._loadUsage();
					}
				},
				{
					id: "tab-scrum",
					title: "Scrum Board",
					group: "Navigate",
					run: () => this._tab = "scrum"
				},
				{
					id: "act-refresh",
					title: "Refresh Account Pool",
					group: "Action",
					run: () => void this._refreshQuota(e?.entry_id)
				},
				{
					id: "act-oauth",
					title: "Add Google Account (OAuth)",
					group: "Action",
					run: () => void this._openOAuthModal()
				},
				{
					id: "act-poll",
					title: "Poll QuotaNap Now",
					group: "Action",
					run: () => void this._loadQuotaNap("poll")
				},
				{
					id: "act-update",
					title: "Force Update agy CLI",
					group: "Action",
					run: () => void this._forceUpdateAgy()
				}
			]
		})}
      ${jn(this._err || this._msg, this._err ? "err" : "ok", void 0, void 0, () => {
			this._err = "", this._msg = "";
		})}
    `;
	}
}, $ = (Vr.styles = [
	nr,
	Vt,
	nn,
	On,
	ir,
	cn,
	hn,
	yr,
	..._r,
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
      }
    `
], Vr);
q([D({ attribute: !1 })], $.prototype, "hass", void 0), q([O()], $.prototype, "_tab", void 0), q([O()], $.prototype, "_sysTab", void 0), q([O()], $.prototype, "_selectedEntryId", void 0), q([O()], $.prototype, "_sessions", void 0), q([O()], $.prototype, "_activeSessionId", void 0), q([O()], $.prototype, "_sessionSearch", void 0), q([O()], $.prototype, "_sessionsLoading", void 0), q([O()], $.prototype, "_sessionsTotal", void 0), q([O()], $.prototype, "_sessionsEmptyCount", void 0), q([O()], $.prototype, "_showEmptySessions", void 0), q([O()], $.prototype, "_collapsedGroups", void 0), q([O()], $.prototype, "_historyLoading", void 0), q([O()], $.prototype, "_readOnlyActive", void 0), q([O()], $.prototype, "_cleanupOpen", void 0), q([O()], $.prototype, "_cleanupBusy", void 0), q([O()], $.prototype, "_cleanupIngestPgvector", void 0), q([O()], $.prototype, "_cleanupResult", void 0), q([O()], $.prototype, "_usage", void 0), q([O()], $.prototype, "_switchingEmail", void 0), q([O()], $.prototype, "_modelsInfo", void 0), q([O()], $.prototype, "_settingsInfo", void 0), q([O()], $.prototype, "_cmdOpen", void 0), q([O()], $.prototype, "_cmdQuery", void 0), q([O()], $.prototype, "_oauthOpen", void 0), q([O()], $.prototype, "_oauthStatus", void 0), q([O()], $.prototype, "_oauthUrl", void 0), q([O()], $.prototype, "_oauthCode", void 0), q([O()], $.prototype, "_oauthError", void 0), q([O()], $.prototype, "_oauthBusy", void 0), q([O()], $.prototype, "_about", void 0), q([O()], $.prototype, "_cfg", void 0), q([O()], $.prototype, "_snap", void 0), q([O()], $.prototype, "_quotanap", void 0), q([O()], $.prototype, "_quotanapLoading", void 0), q([O()], $.prototype, "_chatDraft", void 0), q([O()], $.prototype, "_chatSending", void 0), q([O()], $.prototype, "_messages", void 0), q([O()], $.prototype, "_busy", void 0), q([O()], $.prototype, "_msg", void 0), q([O()], $.prototype, "_err", void 0), q([O()], $.prototype, "_poolFilter", void 0), q([O()], $.prototype, "_poolSort", void 0), q([O()], $.prototype, "_poolQuery", void 0), q([O()], $.prototype, "_preferredEntryId", void 0), $ = q([ze("agy-headless-panel")], $);
export { $ as AgyHeadlessPanel };
