/*
 * TECgpt prototype runtime.
 * Renders the design-canvas template (src/TECgpt.dc.html) in a plain browser:
 *   {{a.b}} holes, <sc-if value="{{x}}">, <sc-for list="{{xs}}" as="x">,
 *   onClick/onChange/onSubmit/onDrag* handlers, ref callbacks.
 * The DOM is patched with morphdom on every state change, so canvases and inputs keep their state.
 */
(function () {
  'use strict';
  var EVENTS = { click: 'click', change: 'input', submit: 'submit', dragstart: 'dragstart', dragend: 'dragend', dragover: 'dragover', dragleave: 'dragleave', drop: 'drop' };
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var ONE = /^\{\{\s*([^}]+?)\s*\}\}$/;

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function str(v) { return v == null || v === false ? '' : String(v); }

  function Renderer(templateHTML) {
    var t = document.createElement('template');
    t.innerHTML = templateHTML;
    this.tpl = t.content;
  }
  Renderer.prototype.render = function (vals, fns) {
    var frag = document.createDocumentFragment();
    var self = this;
    function reg(fn) { fns.push(fn); return String(fns.length - 1); }
    function walk(node, scope, out) {
      if (node.nodeType === 3) { out.appendChild(document.createTextNode(node.nodeValue.replace(HOLE, function (_, p) { return str(lookup(scope, p)); }))); return; }
      if (node.nodeType !== 1) return;
      var tag = node.localName;
      if (tag === 'sc-if') {
        var cond = node.getAttribute('value') || '', m = cond.match(ONE), val = m ? lookup(scope, m[1]) : cond;
        if (val) kids(node, scope, out);
        return;
      }
      if (tag === 'sc-for') {
        var lm = (node.getAttribute('list') || '').match(ONE), as = node.getAttribute('as');
        var list = lm ? lookup(scope, lm[1]) : null;
        if (list && list.length) for (var i = 0; i < list.length; i++) { var s2 = Object.create(scope); s2[as] = list[i]; kids(node, s2, out); }
        return;
      }
      var el = node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml' ? document.createElementNS(node.namespaceURI, tag) : document.createElement(tag);
      var attrs = node.attributes;
      for (var a = 0; a < attrs.length; a++) {
        var name = attrs[a].name, raw = attrs[a].value;
        if (name.indexOf('hint-placeholder') === 0) continue;
        var one = raw.match(ONE);
        if (/^on[a-z]+$/.test(name) && one) {
          var ev = name.slice(2), fn = lookup(scope, one[1]);
          if (typeof fn === 'function' && EVENTS[ev]) el.setAttribute('data-ev-' + ev, reg(fn));
          continue;
        }
        if (name === 'ref' && one) { var rf = lookup(scope, one[1]); if (typeof rf === 'function') el.setAttribute('data-ref', reg(rf)); continue; }
        if (one) {
          var v = lookup(scope, one[1]);
          if (v === false || v == null) continue;
          if (v === true) { el.setAttribute(name, ''); continue; }
          if (name === 'value' && (tag === 'textarea')) { el.textContent = String(v); continue; }
          el.setAttribute(name, String(v));
        } else {
          el.setAttribute(name, raw.indexOf('{{') < 0 ? raw : raw.replace(HOLE, function (_, p) { return str(lookup(scope, p)); }));
        }
      }
      kids(node.content || node, scope, el);
      out.appendChild(el);
    }
    function kids(node, scope, out) { for (var c = node.firstChild; c; c = c.nextSibling) walk(c, scope, out); }
    kids(this.tpl, vals, frag);
    return frag;
  };

  function mount(root, Component, props, templateHTML) {
    var r = new Renderer(templateHTML), fns = [], queued = false, refSeen = new WeakMap();
    var comp = new Component(props);
    function draw() {
      queued = false;
      var next = [], vals = comp.renderVals();
      var frag = r.render(vals, next);
      var shell = document.createElement('div');
      shell.appendChild(frag);
      window.morphdom(root, shell, {
        childrenOnly: true,
        onBeforeElUpdated: function (from, to) {
          if (from.localName === 'canvas') {
            for (var i = 0; i < from.attributes.length; i++) { var n = from.attributes[i].name; if ((n === 'width' || n === 'height' || n.indexOf('data-') === 0) && !to.hasAttribute(n)) to.setAttribute(n, from.attributes[i].value); }
          }
          return true;
        }
      });
      fns = next;
      var refs = root.querySelectorAll('[data-ref]');
      for (var k = 0; k < refs.length; k++) { var f = fns[+refs[k].getAttribute('data-ref')]; if (f && refSeen.get(refs[k]) !== f) { refSeen.set(refs[k], f); try { f(refs[k]); } catch (e) { console.error(e); } } }
    }
    comp.__schedule = function () { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    Object.keys(EVENTS).forEach(function (ev) {
      root.addEventListener(EVENTS[ev], function (e) {
        if (ev === 'submit') e.preventDefault();
        for (var n = e.target; n && n !== root.parentNode; n = n.parentNode) {
          if (n.nodeType !== 1) continue;
          var id = n.getAttribute('data-ev-' + ev);
          if (id != null && fns[+id]) { fns[+id](e); if (e.cancelBubble) break; }
        }
      }, ev === 'dragover' || ev === 'dragleave');
    });
    draw();
    return comp;
  }

  function DCLogic(props) { this.props = props; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var p = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, p);
    if (this.__schedule) this.__schedule();
  };

  window.DCLogic = DCLogic;
  window.TECgptRuntime = { mount: mount };
})();
