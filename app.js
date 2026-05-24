(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const canvas = document.getElementById('canvas');
  const content = document.getElementById('content');
  const bgRect = document.getElementById('bgRect');
  const layersList = document.getElementById('layers');
  const status = document.getElementById('status');
  const propsEmpty = document.getElementById('propsEmpty');
  const propsPanel = document.getElementById('props');

  const state = {
    elements: [],
    selectedId: null,
    nextId: 1,
    dragging: null,
    bgMode: 'solid',
  };

  const ICON_LIB = {
    star: '<polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="currentColor"/>',
    heart: '<path d="M12 21s-7-4.5-9.5-9C.5 7.5 4 3 8 4.5c1.7.6 3 2 4 3.5 1-1.5 2.3-2.9 4-3.5C20 3 23.5 7.5 21.5 12 19 16.5 12 21 12 21z" fill="currentColor"/>',
    bolt: '<polygon points="13,2 4,14 11,14 9,22 20,10 13,10" fill="currentColor"/>',
    leaf: '<path d="M5 19c0-9 7-15 16-15 0 9-6 16-15 16-1 0-1 0-1-1z" fill="currentColor"/>',
    drop: '<path d="M12 2c4 6 7 9 7 13a7 7 0 11-14 0c0-4 3-7 7-13z" fill="currentColor"/>',
    flame: '<path d="M12 2c2 4 6 6 6 11a6 6 0 11-12 0c0-2 1-3 2-4-1 3 1 4 2 4-1-4 1-7 2-11z" fill="currentColor"/>',
    moon: '<path d="M21 13a9 9 0 11-10-10 7 7 0 0010 10z" fill="currentColor"/>',
    sun: '<g fill="currentColor"><circle cx="12" cy="12" r="4"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.5" y1="4.5" x2="6.5" y2="6.5"/><line x1="17.5" y1="17.5" x2="19.5" y2="19.5"/><line x1="4.5" y1="19.5" x2="6.5" y2="17.5"/><line x1="17.5" y1="6.5" x2="19.5" y2="4.5"/></g></g>',
    cloud: '<path d="M7 18a5 5 0 010-10 7 7 0 0113 2 4 4 0 01-2 8H7z" fill="currentColor"/>',
    shield: '<path d="M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5l8-3z" fill="currentColor"/>',
    diamond: '<polygon points="12,2 22,12 12,22 2,12" fill="currentColor"/>',
    hexagon: '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="currentColor"/>',
    crown: '<path d="M3 18l2-10 4 5 3-8 3 8 4-5 2 10z" fill="currentColor"/>',
    rocket: '<path d="M12 2c3 3 5 6 5 11l-2 4h-6l-2-4c0-5 2-8 5-11zm0 8a2 2 0 100-4 2 2 0 000 4z" fill="currentColor"/>',
    music: '<path d="M9 18V6l10-2v12" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="7" cy="18" r="2" fill="currentColor"/><circle cx="17" cy="16" r="2" fill="currentColor"/>',
    code: '<polyline points="8,6 2,12 8,18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="16,6 22,12 16,18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  };

  function buildIconLibrary() {
    const lib = document.getElementById('iconLibrary');
    Object.entries(ICON_LIB).forEach(([name, inner]) => {
      const btn = document.createElement('button');
      btn.innerHTML = `<svg viewBox="0 0 24 24">${inner}</svg>`;
      btn.title = name;
      btn.addEventListener('click', () => addIcon(name));
      lib.appendChild(btn);
    });
  }

  function genId() {
    return 'el-' + (state.nextId++);
  }

  function addText() {
    const id = genId();
    const el = document.createElementNS(SVG_NS, 'text');
    el.setAttribute('id', id);
    el.setAttribute('x', 300);
    el.setAttribute('y', 300);
    el.setAttribute('text-anchor', 'middle');
    el.setAttribute('dominant-baseline', 'middle');
    el.setAttribute('font-family', 'Inter, sans-serif');
    el.setAttribute('font-size', 64);
    el.setAttribute('font-weight', 700);
    el.setAttribute('fill', '#111827');
    el.textContent = 'Brand';
    content.appendChild(el);
    state.elements.push({ id, type: 'text', node: el, label: 'Text' });
    selectElement(id);
    refreshLayers();
  }

  function addShape(shape) {
    const id = genId();
    let el;
    if (shape === 'rect') {
      el = document.createElementNS(SVG_NS, 'rect');
      el.setAttribute('x', 200);
      el.setAttribute('y', 200);
      el.setAttribute('width', 200);
      el.setAttribute('height', 200);
      el.setAttribute('rx', 12);
    } else if (shape === 'circle') {
      el = document.createElementNS(SVG_NS, 'ellipse');
      el.setAttribute('cx', 300);
      el.setAttribute('cy', 300);
      el.setAttribute('rx', 120);
      el.setAttribute('ry', 120);
    } else if (shape === 'triangle') {
      el = document.createElementNS(SVG_NS, 'polygon');
      el.setAttribute('points', '300,180 420,420 180,420');
    }
    el.setAttribute('id', id);
    el.setAttribute('fill', '#6366f1');
    el.setAttribute('stroke', '#000000');
    el.setAttribute('stroke-width', 0);
    content.appendChild(el);
    state.elements.push({ id, type: shape, node: el, label: shape.charAt(0).toUpperCase() + shape.slice(1) });
    selectElement(id);
    refreshLayers();
  }

  function addIcon(name) {
    const id = genId();
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('id', id);
    g.setAttribute('transform', 'translate(240,240) scale(5)');
    g.setAttribute('color', '#6366f1');
    g.innerHTML = ICON_LIB[name];
    content.appendChild(g);
    state.elements.push({ id, type: 'icon', node: g, label: 'Icon: ' + name, iconName: name });
    selectElement(id);
    refreshLayers();
  }

  function getElementById(id) {
    return state.elements.find(e => e.id === id);
  }

  function selectElement(id) {
    state.selectedId = id;
    removeOutline();
    if (id) {
      drawOutline(id);
      showProps(id);
    } else {
      propsEmpty.classList.remove('hidden');
      propsPanel.classList.add('hidden');
    }
    refreshLayers();
  }

  function removeOutline() {
    const old = canvas.querySelector('.selected-outline');
    if (old) old.remove();
  }

  function drawOutline(id) {
    const elObj = getElementById(id);
    if (!elObj) return;
    const bbox = elObj.node.getBBox();
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('class', 'selected-outline');
    rect.setAttribute('x', bbox.x - 4);
    rect.setAttribute('y', bbox.y - 4);
    rect.setAttribute('width', bbox.width + 8);
    rect.setAttribute('height', bbox.height + 8);
    const tr = elObj.node.getAttribute('transform');
    if (tr) rect.setAttribute('transform', tr);
    canvas.appendChild(rect);
  }

  function showProps(id) {
    const elObj = getElementById(id);
    if (!elObj) return;
    propsEmpty.classList.add('hidden');
    propsPanel.classList.remove('hidden');

    const isText = elObj.type === 'text';
    document.querySelectorAll('.text-only').forEach(e => e.classList.toggle('hidden', !isText));
    document.querySelectorAll('.shape-only').forEach(e => e.classList.toggle('hidden', isText || elObj.type === 'icon'));
    document.querySelectorAll('.non-text').forEach(e => e.classList.toggle('hidden', isText || elObj.type === 'icon'));

    const n = elObj.node;
    if (isText) {
      document.getElementById('propText').value = n.textContent;
      document.getElementById('propFont').value = n.getAttribute('font-family') || 'Inter, sans-serif';
      document.getElementById('propWeight').value = n.getAttribute('font-weight') || '700';
      document.getElementById('propFontSize').value = n.getAttribute('font-size') || 64;
      document.getElementById('propFill').value = n.getAttribute('fill') || '#000000';
      document.getElementById('propX').value = Math.round(parseFloat(n.getAttribute('x') || 0));
      document.getElementById('propY').value = Math.round(parseFloat(n.getAttribute('y') || 0));
    } else if (elObj.type === 'icon') {
      const t = parseTransform(n.getAttribute('transform'));
      document.getElementById('propFill').value = n.getAttribute('color') || '#000000';
      document.getElementById('propX').value = Math.round(t.tx);
      document.getElementById('propY').value = Math.round(t.ty);
    } else {
      const bbox = n.getBBox();
      document.getElementById('propFill').value = n.getAttribute('fill') || '#000000';
      document.getElementById('propStroke').value = n.getAttribute('stroke') || '#000000';
      document.getElementById('propStrokeWidth').value = n.getAttribute('stroke-width') || 0;
      document.getElementById('propX').value = Math.round(bbox.x);
      document.getElementById('propY').value = Math.round(bbox.y);
      document.getElementById('propW').value = Math.round(bbox.width);
      document.getElementById('propH').value = Math.round(bbox.height);
    }
    const rot = getRotation(n);
    document.getElementById('propRot').value = rot;
    const opacity = parseFloat(n.getAttribute('opacity') || 1) * 100;
    document.getElementById('propOpacity').value = opacity;
  }

  function parseTransform(tr) {
    const out = { tx: 0, ty: 0, sx: 1, sy: 1, rot: 0 };
    if (!tr) return out;
    const t = tr.match(/translate\(([-\d.]+)[,\s]+([-\d.]+)\)/);
    if (t) { out.tx = parseFloat(t[1]); out.ty = parseFloat(t[2]); }
    const s = tr.match(/scale\(([-\d.]+)(?:[,\s]+([-\d.]+))?\)/);
    if (s) { out.sx = parseFloat(s[1]); out.sy = parseFloat(s[2] || s[1]); }
    const r = tr.match(/rotate\(([-\d.]+)(?:[,\s]+([-\d.]+)[,\s]+([-\d.]+))?\)/);
    if (r) { out.rot = parseFloat(r[1]); }
    return out;
  }

  function setRotation(node, angle) {
    let bbox;
    try { bbox = node.getBBox(); } catch { return; }
    const cx = bbox.x + bbox.width / 2;
    const cy = bbox.y + bbox.height / 2;
    const tr = node.getAttribute('transform') || '';
    const cleaned = tr.replace(/rotate\([^)]+\)/g, '').trim();
    const newTr = (cleaned + ` rotate(${angle} ${cx} ${cy})`).trim();
    node.setAttribute('transform', newTr);
  }

  function getRotation(node) {
    const tr = node.getAttribute('transform') || '';
    const r = tr.match(/rotate\(([-\d.]+)/);
    return r ? parseFloat(r[1]) : 0;
  }

  function refreshLayers() {
    layersList.innerHTML = '';
    [...state.elements].reverse().forEach(elObj => {
      const li = document.createElement('li');
      li.className = elObj.id === state.selectedId ? 'active' : '';
      li.innerHTML = `<span class="layer-ico">${iconForType(elObj.type)}</span><span class="layer-label">${elObj.label}</span>`;
      li.addEventListener('click', () => selectElement(elObj.id));
      layersList.appendChild(li);
    });
  }

  function iconForType(t) {
    if (t === 'text') return 'T';
    if (t === 'rect') return '▪';
    if (t === 'circle') return '●';
    if (t === 'triangle') return '▲';
    if (t === 'icon') return '★';
    return '?';
  }

  function deleteSelected() {
    if (!state.selectedId) return;
    const idx = state.elements.findIndex(e => e.id === state.selectedId);
    if (idx >= 0) {
      state.elements[idx].node.remove();
      state.elements.splice(idx, 1);
      selectElement(null);
      refreshLayers();
    }
  }

  function duplicateSelected() {
    if (!state.selectedId) return;
    const elObj = getElementById(state.selectedId);
    if (!elObj) return;
    const clone = elObj.node.cloneNode(true);
    const newId = genId();
    clone.setAttribute('id', newId);
    content.appendChild(clone);
    if (elObj.type === 'text' || elObj.type === 'icon') {
      // offset slightly via transform or x/y
      if (elObj.type === 'text') {
        clone.setAttribute('x', parseFloat(clone.getAttribute('x') || 0) + 20);
        clone.setAttribute('y', parseFloat(clone.getAttribute('y') || 0) + 20);
      } else {
        const t = parseTransform(clone.getAttribute('transform'));
        clone.setAttribute('transform', `translate(${t.tx + 20},${t.ty + 20}) scale(${t.sx})`);
      }
    } else {
      // shift x/y
      if (clone.tagName.toLowerCase() === 'rect') {
        clone.setAttribute('x', parseFloat(clone.getAttribute('x')) + 20);
        clone.setAttribute('y', parseFloat(clone.getAttribute('y')) + 20);
      } else if (clone.tagName.toLowerCase() === 'ellipse') {
        clone.setAttribute('cx', parseFloat(clone.getAttribute('cx')) + 20);
        clone.setAttribute('cy', parseFloat(clone.getAttribute('cy')) + 20);
      }
    }
    state.elements.push({ id: newId, type: elObj.type, node: clone, label: elObj.label + ' copy' });
    selectElement(newId);
    refreshLayers();
  }

  function bringToFront() {
    if (!state.selectedId) return;
    const elObj = getElementById(state.selectedId);
    if (!elObj) return;
    content.appendChild(elObj.node);
    const idx = state.elements.findIndex(e => e.id === state.selectedId);
    state.elements.push(state.elements.splice(idx, 1)[0]);
    refreshLayers();
    drawOutline(state.selectedId);
  }

  function sendToBack() {
    if (!state.selectedId) return;
    const elObj = getElementById(state.selectedId);
    if (!elObj) return;
    content.insertBefore(elObj.node, content.firstChild);
    const idx = state.elements.findIndex(e => e.id === state.selectedId);
    state.elements.unshift(state.elements.splice(idx, 1)[0]);
    refreshLayers();
    drawOutline(state.selectedId);
  }

  function svgPoint(evt) {
    const pt = canvas.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    const ctm = canvas.getScreenCTM().inverse();
    return pt.matrixTransform(ctm);
  }

  function attachCanvasInteractions() {
    canvas.addEventListener('mousedown', (e) => {
      const target = e.target.closest('[id^="el-"]');
      if (target && target !== canvas) {
        const id = target.getAttribute('id');
        selectElement(id);
        const p = svgPoint(e);
        const elObj = getElementById(id);
        state.dragging = {
          id,
          startX: p.x,
          startY: p.y,
          initial: captureInitial(elObj),
        };
      } else if (e.target === canvas || e.target === bgRect) {
        selectElement(null);
      }
    });

    canvas.addEventListener('mousemove', (e) => {
      if (!state.dragging) return;
      const p = svgPoint(e);
      const dx = p.x - state.dragging.startX;
      const dy = p.y - state.dragging.startY;
      const elObj = getElementById(state.dragging.id);
      applyDragOffset(elObj, state.dragging.initial, dx, dy);
      // update outline live
      removeOutline();
      drawOutline(state.dragging.id);
    });

    window.addEventListener('mouseup', () => {
      if (state.dragging) {
        showProps(state.dragging.id);
        state.dragging = null;
      }
    });
  }

  function captureInitial(elObj) {
    const n = elObj.node;
    if (elObj.type === 'text') {
      return { x: parseFloat(n.getAttribute('x') || 0), y: parseFloat(n.getAttribute('y') || 0) };
    }
    if (elObj.type === 'rect') {
      return { x: parseFloat(n.getAttribute('x')), y: parseFloat(n.getAttribute('y')) };
    }
    if (elObj.type === 'circle') {
      return { cx: parseFloat(n.getAttribute('cx')), cy: parseFloat(n.getAttribute('cy')) };
    }
    if (elObj.type === 'triangle') {
      return { points: n.getAttribute('points') };
    }
    if (elObj.type === 'icon') {
      const t = parseTransform(n.getAttribute('transform'));
      return { tx: t.tx, ty: t.ty, sx: t.sx, sy: t.sy, rot: t.rot };
    }
    return {};
  }

  function applyDragOffset(elObj, init, dx, dy) {
    const n = elObj.node;
    if (elObj.type === 'text') {
      n.setAttribute('x', init.x + dx);
      n.setAttribute('y', init.y + dy);
    } else if (elObj.type === 'rect') {
      n.setAttribute('x', init.x + dx);
      n.setAttribute('y', init.y + dy);
    } else if (elObj.type === 'circle') {
      n.setAttribute('cx', init.cx + dx);
      n.setAttribute('cy', init.cy + dy);
    } else if (elObj.type === 'triangle') {
      const pts = init.points.split(/\s+/).map(p => {
        const [x, y] = p.split(',').map(Number);
        return `${x + dx},${y + dy}`;
      }).join(' ');
      n.setAttribute('points', pts);
    } else if (elObj.type === 'icon') {
      n.setAttribute('transform', `translate(${init.tx + dx},${init.ty + dy}) scale(${init.sx})${init.rot ? ` rotate(${init.rot})` : ''}`);
    }
  }

  function attachPropHandlers() {
    document.getElementById('propText').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (elObj && elObj.type === 'text') {
        elObj.node.textContent = e.target.value || ' ';
        elObj.label = 'Text: ' + e.target.value.slice(0, 12);
        refreshLayers();
      }
    });
    document.getElementById('propFont').addEventListener('change', (e) => {
      const elObj = getElementById(state.selectedId);
      if (elObj?.type === 'text') elObj.node.setAttribute('font-family', e.target.value);
    });
    document.getElementById('propWeight').addEventListener('change', (e) => {
      const elObj = getElementById(state.selectedId);
      if (elObj?.type === 'text') elObj.node.setAttribute('font-weight', e.target.value);
    });
    document.getElementById('propFontSize').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (elObj?.type === 'text') {
        elObj.node.setAttribute('font-size', e.target.value);
        removeOutline(); drawOutline(state.selectedId);
      }
    });
    document.getElementById('propFill').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      if (elObj.type === 'icon') elObj.node.setAttribute('color', e.target.value);
      else elObj.node.setAttribute('fill', e.target.value);
    });
    document.getElementById('propStroke').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (elObj && elObj.type !== 'text' && elObj.type !== 'icon') elObj.node.setAttribute('stroke', e.target.value);
    });
    document.getElementById('propStrokeWidth').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (elObj && elObj.type !== 'text' && elObj.type !== 'icon') elObj.node.setAttribute('stroke-width', e.target.value);
    });
    document.getElementById('propX').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      if (elObj.type === 'text') elObj.node.setAttribute('x', v);
      else if (elObj.type === 'rect') elObj.node.setAttribute('x', v);
      else if (elObj.type === 'circle') elObj.node.setAttribute('cx', v + parseFloat(elObj.node.getAttribute('rx')));
      else if (elObj.type === 'icon') {
        const t = parseTransform(elObj.node.getAttribute('transform'));
        elObj.node.setAttribute('transform', `translate(${v},${t.ty}) scale(${t.sx})`);
      }
      removeOutline(); drawOutline(state.selectedId);
    });
    document.getElementById('propY').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      if (elObj.type === 'text') elObj.node.setAttribute('y', v);
      else if (elObj.type === 'rect') elObj.node.setAttribute('y', v);
      else if (elObj.type === 'circle') elObj.node.setAttribute('cy', v + parseFloat(elObj.node.getAttribute('ry')));
      else if (elObj.type === 'icon') {
        const t = parseTransform(elObj.node.getAttribute('transform'));
        elObj.node.setAttribute('transform', `translate(${t.tx},${v}) scale(${t.sx})`);
      }
      removeOutline(); drawOutline(state.selectedId);
    });
    document.getElementById('propW').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      if (elObj.type === 'rect') elObj.node.setAttribute('width', v);
      else if (elObj.type === 'circle') elObj.node.setAttribute('rx', v / 2);
      removeOutline(); drawOutline(state.selectedId);
    });
    document.getElementById('propH').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      if (elObj.type === 'rect') elObj.node.setAttribute('height', v);
      else if (elObj.type === 'circle') elObj.node.setAttribute('ry', v / 2);
      removeOutline(); drawOutline(state.selectedId);
    });
    document.getElementById('propRot').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      setRotation(elObj.node, e.target.value);
      removeOutline(); drawOutline(state.selectedId);
    });
    document.getElementById('propOpacity').addEventListener('input', (e) => {
      const elObj = getElementById(state.selectedId);
      if (!elObj) return;
      elObj.node.setAttribute('opacity', e.target.value / 100);
    });

    document.getElementById('delBtn').addEventListener('click', deleteSelected);
    document.getElementById('dupBtn').addEventListener('click', duplicateSelected);
    document.getElementById('toFrontBtn').addEventListener('click', bringToFront);
    document.getElementById('toBackBtn').addEventListener('click', sendToBack);
  }

  function attachBgHandlers() {
    document.querySelectorAll('.bg-tabs .tab').forEach(t => {
      t.addEventListener('click', () => {
        document.querySelectorAll('.bg-tabs .tab').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        const mode = t.dataset.bgTab;
        state.bgMode = mode;
        document.querySelector('.bg-solid').classList.toggle('hidden', mode !== 'solid');
        document.querySelector('.bg-gradient').classList.toggle('hidden', mode !== 'gradient');
        updateBackground();
      });
    });
    document.getElementById('bgColor').addEventListener('input', updateBackground);
    document.getElementById('bgGradFrom').addEventListener('input', updateBackground);
    document.getElementById('bgGradTo').addEventListener('input', updateBackground);
    document.getElementById('bgGradAngle').addEventListener('input', updateBackground);
  }

  function updateBackground() {
    if (state.bgMode === 'none') {
      bgRect.setAttribute('fill', 'transparent');
      bgRect.setAttribute('fill-opacity', '0');
    } else if (state.bgMode === 'solid') {
      const c = document.getElementById('bgColor').value;
      bgRect.setAttribute('fill', c);
      bgRect.setAttribute('fill-opacity', '1');
    } else {
      const from = document.getElementById('bgGradFrom').value;
      const to = document.getElementById('bgGradTo').value;
      const angle = parseFloat(document.getElementById('bgGradAngle').value);
      const rad = angle * Math.PI / 180;
      const x1 = 0.5 - Math.cos(rad) / 2;
      const y1 = 0.5 - Math.sin(rad) / 2;
      const x2 = 0.5 + Math.cos(rad) / 2;
      const y2 = 0.5 + Math.sin(rad) / 2;
      const grad = document.getElementById('bgGradient');
      grad.setAttribute('x1', x1);
      grad.setAttribute('y1', y1);
      grad.setAttribute('x2', x2);
      grad.setAttribute('y2', y2);
      grad.children[0].setAttribute('stop-color', from);
      grad.children[1].setAttribute('stop-color', to);
      bgRect.setAttribute('fill', 'url(#bgGradient)');
      bgRect.setAttribute('fill-opacity', '1');
    }
  }

  function attachToolbarHandlers() {
    document.querySelectorAll('.tool').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.add;
        if (t === 'text') addText();
        else addShape(t);
      });
    });
    document.getElementById('newBtn').addEventListener('click', () => {
      if (!confirm('Start a new logo? Current work will be lost.')) return;
      content.innerHTML = '';
      state.elements = [];
      state.selectedId = null;
      removeOutline();
      refreshLayers();
      selectElement(null);
    });
    document.getElementById('exportSvgBtn').addEventListener('click', exportSVG);
    document.getElementById('exportPngBtn').addEventListener('click', exportPNG);
  }

  function getCleanSVG() {
    const clone = canvas.cloneNode(true);
    const outline = clone.querySelector('.selected-outline');
    if (outline) outline.remove();
    clone.setAttribute('xmlns', SVG_NS);
    return new XMLSerializer().serializeToString(clone);
  }

  function exportSVG() {
    const str = getCleanSVG();
    const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
    download(blob, 'logo.svg');
  }

  function exportPNG() {
    const svgStr = getCleanSVG();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const size = 1200;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      c.toBlob((b) => download(b, 'logo.png'), 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      alert('Failed to export PNG.');
    };
    img.src = url;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function attachInstallPrompt() {
    let deferred = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferred = e;
      document.getElementById('installPrompt').classList.remove('hidden');
    });
    document.getElementById('installBtn').addEventListener('click', async () => {
      if (deferred) {
        deferred.prompt();
        await deferred.userChoice;
        deferred = null;
        document.getElementById('installPrompt').classList.add('hidden');
      }
    });
    document.getElementById('dismissInstallBtn').addEventListener('click', () => {
      document.getElementById('installPrompt').classList.add('hidden');
    });
  }

  function attachKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (state.selectedId) { e.preventDefault(); deleteSelected(); }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault();
        duplicateSelected();
      }
      if (e.key === 'Escape') selectElement(null);
    });
  }

  function seedDefault() {
    addText();
    const el = state.elements[0];
    el.node.textContent = 'BRAND';
    el.label = 'Text: BRAND';
    refreshLayers();
    selectElement(el.id);
  }

  buildIconLibrary();
  attachCanvasInteractions();
  attachPropHandlers();
  attachBgHandlers();
  attachToolbarHandlers();
  attachInstallPrompt();
  attachKeyboard();
  seedDefault();
})();
