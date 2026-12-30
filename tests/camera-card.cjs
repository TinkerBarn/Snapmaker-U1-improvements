// Regression fixtures for legacy and current Fluidd AppCollapsableCard markup.
// Dependency-free DOM fixture; no printer requests or G-code are executed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = path.join(__dirname, '../filesystem/home/lava/printer_data/misc/u1-ui-tweaks');
const variants = ['custom.js', 'custom-devel.js', 'custom-top-cover.js', 'custom-dashboard.js'];

class Element {
  constructor(className = '', id = '') {
    this.className = className; this.id = id; this.children = []; this.parent = null;
    this.classList = {
      contains: name => this.className.split(/\s+/).includes(name),
      add: name => { if (!this.classList.contains(name)) this.className += ' ' + name; },
      remove: name => { this.className = this.className.split(/\s+/).filter(c => c !== name).join(' '); },
      toggle: (name, value) => value ? this.classList.add(name) : this.classList.remove(name)
    };
  }
  appendChild(node) { node.parent = this; this.children.push(node); return node; }
  insertAdjacentElement(where, node) {
    assert.equal(where, 'afterend');
    node.parent = this.parent;
    this.parent.children.splice(this.parent.children.indexOf(this) + 1, 0, node);
  }
  remove() { this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null; }
  setAttribute() {} removeAttribute() {} addEventListener() {}
  matches(selector) {
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('svg path[d=')) return this.cameraIcon === true;
    if (selector.startsWith('.')) return selector.slice(1).split('.').every(c => this.classList.contains(c));
    throw new Error('Unsupported fixture selector: ' + selector);
  }
  closest(selector) { return this.matches(selector) ? this : this.parent?.closest(selector) || null; }
  querySelectorAll(selector) {
    const result = [];
    const walk = node => {
      for (const child of node.children) {
        const parts = selector.split(' ');
        const match = selector === '.collapsable-card .camera-container'
          ? child.matches(parts[1]) && child.parent.closest(parts[0])
          : child.matches(selector);
        if (match) result.push(child);
        walk(child);
      }
    };
    walk(this); return result;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
}
function fixture(legacy, count, icon = legacy) {
  const root = new Element();
  const other = root.appendChild(new Element('collapsable-card'));
  other.appendChild(new Element('collapsable-card-title'));
  const otherContent = other.appendChild(new Element('overflow-hidden', 'card-content'));
  const card = root.appendChild(new Element('collapsable-card'));
  const title = card.appendChild(new Element('collapsable-card-title'));
  title.appendChild(new Element()).cameraIcon = icon;
  card.appendChild(new Element()); // collapsed-content slot
  const content = card.appendChild(new Element('overflow-hidden', legacy ? 'card-content' : ''));
  const grid = count > 1 ? content.appendChild(new Element('row ma-2 justify-space-around')) : content;
  for (let i = 0; i < count; i++) grid.appendChild(new Element('camera-container')).appendChild(new Element('camera-image overflow-hidden'));
  return { root, otherContent, card, content };
}
function loadUi(source, root) {
  const context = {
    document: { querySelectorAll: root.querySelectorAll.bind(root), createElement: () => new Element() },
    window: { addEventListener() {} }, URL, console,
    fetch: async url => {
      assert(!url.includes('/printer/gcode/script'));
      if (url.startsWith('/printer/objects/query?')) return { ok: true, json: async () => ({ result: { status: { 'led cavity_led': { color_data: [[0, 0, 0, 0]] } } } }) };
      return { ok: false };
    }
  };
  vm.runInNewContext(source.replace('  window.addEventListener("load"', '  globalThis.testApi = { findCamerasCard, findCamerasContent, inject };\n  window.addEventListener("load"'), context);
  return context.testApi;
}
for (const variant of variants) {
  const source = fs.readFileSync(path.join(base, variant), 'utf8');
  for (const [legacy, count, icon] of [[true, 2, true], [false, 2, true], [false, 2, false], [false, 1, false]]) {
    const { root, card, content, otherContent } = fixture(legacy, count, icon);
    const api = loadUi(source, root);
    assert.equal(api.findCamerasCard(), card);
    assert.equal(api.findCamerasContent(card), content);
    api.inject(); api.inject();
    const rows = content.querySelectorAll('.u1-led-row');
    assert.equal(rows.length, variant === 'custom.js' ? 2 : 3);
    assert.equal(content.children[content.children.length - 1], rows[rows.length - 1]);
    assert.equal(content.querySelectorAll('.camera-container').length, count);
    assert.equal(otherContent.querySelectorAll('.u1-led-row').length, 0);
    assert(rows.every(row => row.parent === content));
    assert(rows.every(row => row.classList.contains('mx-2') && row.classList.contains('my-0') && !row.classList.contains('ma-2')));
    assert(rows.every(row => row.children.every(col => col.classList.contains('py-1'))));
    content.remove(); card.classList.add('collapsed');
    assert.equal(api.findCamerasContent(card), null);
    api.inject();
    const reopened = card.appendChild(new Element('overflow-hidden', legacy ? 'card-content' : ''));
    reopened.appendChild(new Element('camera-container'));
    card.classList.remove('collapsed');
    api.inject();
    assert.equal(reopened.querySelectorAll('.u1-led-row').length, rows.length);
  }
}
console.log('PASS: all four UI variants restore controls under legacy and current camera feeds, including collapse/reopen without duplicate rows');
