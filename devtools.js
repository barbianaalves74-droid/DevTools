// ============================================================
// DEVTOOLS PORTÁTIL V2 - Bookmarklet Edition
// ============================================================
(function() {
  'use strict';

  // ========== CONFIG ==========
  const CONFIG = {
    theme: 'dark',
    plugins: [
      { name: 'Contar Elementos', run: () => alert(`Elementos: ${document.querySelectorAll('*').length}`) },
      { name: 'Listar Eventos', run: () => console.log('Eventos:', getEventListeners ? getEventListeners(document) : 'Use Chrome') },
      { name: 'Limpar Console', run: () => { document.getElementById('dt-console-history').innerHTML = ''; } }
    ]
  };

  // ========== ESTILOS ==========
  const styles = `
    /* Reset e base */
    #dt-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    #dt-root {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: 99999;
      color: #e0e0e0; font-size: 13px;
    }
    #dt-root.dt-visible { pointer-events: auto; }
    #dt-root .dt-hidden { display: none !important; }

    /* Botão flutuante */
    #dt-toggle {
      position: fixed; bottom: 20px; right: 20px;
      width: 50px; height: 50px; border-radius: 50%;
      background: #1e1e2f; border: 2px solid #3a3a5a;
      box-shadow: 0 4px 16px rgba(0,0,0,0.6);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      z-index: 100000; transition: all 0.2s;
      pointer-events: auto;
      touch-action: manipulation;
    }
    #dt-toggle:hover { transform: scale(1.05); border-color: #6a6a9a; }
    #dt-toggle svg { fill: #a0c4ff; width: 28px; height: 28px; }

    /* Painel principal */
    #dt-panel {
      position: fixed; top: 5%; left: 5%; width: 90%; max-width: 480px;
      max-height: 90vh; background: #12121e; border: 1px solid #2a2a3e;
      border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.8);
      display: flex; flex-direction: column; pointer-events: auto;
      opacity: 0; transform: scale(0.95); transition: all 0.2s ease;
      overflow: hidden; resize: both;
    }
    #dt-root.dt-visible #dt-panel {
      opacity: 1; transform: scale(1);
    }
    #dt-panel.dt-minimized {
      max-height: 48px !important;
      min-height: 48px !important;
      overflow: hidden;
    }

    /* Cabeçalho (arrastável) */
    .dt-header {
      background: #1a1a2e; padding: 8px 12px; display: flex;
      align-items: center; gap: 8px; border-bottom: 1px solid #2a2a3e;
      flex-shrink: 0; min-height: 44px; cursor: grab;
      touch-action: none; user-select: none;
    }
    .dt-header:active { cursor: grabbing; }
    .dt-header .dt-title {
      font-weight: 600; color: #a0c4ff; font-size: 14px;
      flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .dt-header .dt-btn {
      background: none; border: none; color: #ccc; cursor: pointer;
      padding: 4px 6px; font-size: 16px; line-height: 1;
      border-radius: 4px; transition: 0.2s; display: flex; align-items: center;
      touch-action: manipulation;
    }
    .dt-header .dt-btn:hover { background: #2a2a4a; color: #fff; }
    .dt-header .dt-btn.dt-close { color: #ff6b6b; }
    .dt-header .dt-btn.dt-close:hover { background: #3a1a1a; }

    /* Abas */
    .dt-tabs {
      display: flex; gap: 2px; background: #0e0e18; padding: 0 8px;
      border-bottom: 1px solid #1e1e2e; flex-shrink: 0; overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .dt-tab {
      padding: 6px 12px; cursor: pointer; color: #888; border-bottom: 2px solid transparent;
      background: none; border: none; font-size: 12px; font-weight: 500;
      transition: 0.2s; white-space: nowrap; touch-action: manipulation;
    }
    .dt-tab:hover { color: #ccc; }
    .dt-tab.dt-active { color: #a0c4ff; border-bottom-color: #a0c4ff; }

    /* Conteúdo */
    .dt-content {
      flex: 1; overflow: auto; padding: 8px; background: #0a0a12;
      min-height: 100px; max-height: 60vh;
    }
    .dt-pane { display: none; height: 100%; }
    .dt-pane.dt-active { display: block; }

    /* Network */
    .dt-network-item {
      padding: 3px 0; border-bottom: 1px solid #1a1a2a; display: flex; gap: 8px;
      font-size: 11px; align-items: center; flex-wrap: wrap;
    }
    .dt-network-item .dt-method { font-weight: bold; color: #f9a825; min-width: 45px; }
    .dt-network-item .dt-url { color: #a0c4ff; word-break: break-all; flex: 1; }
    .dt-network-item .dt-status { min-width: 35px; }
    .dt-network-item .dt-status.dt-ok { color: #69db7c; }
    .dt-network-item .dt-status.dt-err { color: #ff6b6b; }
    .dt-network-item .dt-time { color: #888; font-size: 10px; }
    .dt-network-item .dt-size { color: #888; font-size: 10px; }

    /* Sources / Resources / Files */
    .dt-file-item {
      padding: 3px 0; border-bottom: 1px solid #14141e;
      cursor: pointer; color: #b0b0b0; font-size: 12px;
      word-break: break-all; touch-action: manipulation;
    }
    .dt-file-item:hover { color: #fff; background: #1a1a2a; }

    /* Console */
    .dt-console-input {
      display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap;
    }
    .dt-console-input input {
      flex: 1; background: #14141e; border: 1px solid #2a2a3e;
      color: #e0e0e0; padding: 5px 8px; border-radius: 4px;
      outline: none; font-family: monospace; font-size: 12px;
      min-width: 100px;
    }
    .dt-console-input input:focus { border-color: #a0c4ff; }
    .dt-console-input button {
      background: #2a2a4a; border: none; color: #e0e0e0;
      padding: 5px 12px; border-radius: 4px; cursor: pointer;
      font-size: 12px; touch-action: manipulation;
    }
    .dt-console-input button:hover { background: #3a3a5a; }
    .dt-console-history {
      background: #0a0a12; padding: 6px; border-radius: 4px;
      max-height: 200px; overflow-y: auto; font-family: monospace;
      font-size: 11px; white-space: pre-wrap; word-break: break-all;
      border: 1px solid #1a1a2a; min-height: 40px;
    }
    .dt-console-history .dt-log { border-bottom: 1px solid #14141e; padding: 2px 0; }

    /* Modal para ver conteúdo */
    .dt-modal {
      position: fixed; top: 5%; left: 5%; width: 90%; height: 80%;
      background: #0e0e18; border: 1px solid #2a2a3e; border-radius: 8px;
      z-index: 100001; display: none; flex-direction: column;
      box-shadow: 0 8px 32px rgba(0,0,0,0.9);
      pointer-events: auto;
    }
    .dt-modal.dt-open { display: flex; }
    .dt-modal-header {
      padding: 6px 12px; background: #1a1a2e; display: flex;
      justify-content: space-between; align-items: center;
      border-radius: 8px 8px 0 0;
    }
    .dt-modal-header .dt-close-modal {
      background: none; border: none; color: #ff6b6b; font-size: 20px; cursor: pointer;
      touch-action: manipulation;
    }
    .dt-modal-body {
      flex: 1; overflow: auto; padding: 10px;
      background: #0a0a12; color: #d0d0d0;
      font-family: monospace; white-space: pre-wrap; font-size: 12px;
    }

    /* Responsivo para mobile */
    @media (max-width: 600px) {
      #dt-panel { top: 2%; left: 2%; width: 96%; max-width: 96%; max-height: 94vh; }
      .dt-tab { font-size: 11px; padding: 4px 8px; }
      .dt-content { padding: 6px; }
      #dt-toggle { width: 44px; height: 44px; bottom: 14px; right: 14px; }
      #dt-toggle svg { width: 24px; height: 24px; }
    }
  `;

  // ========== SVG ICONS ==========
  const ICONS = {
    logo: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-13h-2v6l5.25 3.15L17 12.23l-4-2.37V7z"/></svg>`,
    minimize: `<svg viewBox="0 0 24 24" width="18" height="18" style="fill:#ccc"><path d="M19 13H5v-2h14v2z"/></svg>`,
    maximize: `<svg viewBox="0 0 24 24" width="18" height="18" style="fill:#ccc"><path d="M19 13H5v-2h14v2z"/><path d="M19 19H5v-2h14v2z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#ff6b6b" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
  };

  // ========== UTILITÁRIOS ==========
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  // ========== INJEÇÃO ==========
  const root = document.createElement('div');
  root.id = 'dt-root';
  document.body.appendChild(root);

  const styleTag = document.createElement('style');
  styleTag.textContent = styles;
  root.appendChild(styleTag);

  // ========== ESTADO ==========
  const state = {
    visible: false,
    minimized: false,
    activeTab: 'network',
    networkLogs: [],
    consoleHistory: [],
    modalContent: '',
    drag: { active: false, startX: 0, startY: 0, origX: 0, origY: 0 }
  };

  // ========== FUNÇÕES ==========
  function captureNetwork() {
    const origFetch = window.fetch;
    window.fetch = function(...args) {
      const url = args[0];
      const method = args[1]?.method || 'GET';
      const start = performance.now();
      return origFetch.apply(this, args).then(res => {
        const end = performance.now();
        state.networkLogs.push({ url, method, status: res.status, time: (end-start).toFixed(1), size: res.headers.get('content-length') || '?' });
        renderNetwork();
        return res;
      }).catch(err => {
        state.networkLogs.push({ url, method, status: 'ERR', time: '-', size: '-' });
        renderNetwork();
        throw err;
      });
    };
    const origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url) {
      this._dtUrl = url;
      this._dtMethod = method;
      const start = performance.now();
      this.addEventListener('load', function() {
        const end = performance.now();
        state.networkLogs.push({
          url: this._dtUrl,
          method: this._dtMethod,
          status: this.status,
          time: (end-start).toFixed(1),
          size: this.getResponseHeader('content-length') || '?'
        });
        renderNetwork();
      });
      this.addEventListener('error', function() {
        state.networkLogs.push({ url: this._dtUrl, method: this._dtMethod, status: 'ERR', time: '-', size: '-' });
        renderNetwork();
      });
      return origOpen.apply(this, arguments);
    };
  }

  function renderNetwork() {
    const container = document.getElementById('dt-network-list');
    if (!container) return;
    container.innerHTML = state.networkLogs.slice(-50).map(log => `
      <div class="dt-network-item">
        <span class="dt-method">${log.method}</span>
        <span class="dt-url">${log.url}</span>
        <span class="dt-status ${log.status < 400 ? 'dt-ok' : 'dt-err'}">${log.status}</span>
        <span class="dt-time">${log.time}ms</span>
        <span class="dt-size">${log.size}</span>
      </div>
    `).join('');
  }

  function renderSources() {
    const container = document.getElementById('dt-sources-list');
    if (!container) return;
    const scripts = Array.from(document.scripts).map(s => s.src).filter(Boolean);
    const styles = Array.from(document.styleSheets).map(s => s.href).filter(Boolean);
    const all = [...scripts, ...styles];
    container.innerHTML = all.map(url => `
      <div class="dt-file-item" onclick="window._dtViewContent('${url}')">📄 ${url}</div>
    `).join('');
    window._dtViewContent = async (url) => {
      try {
        const res = await fetch(url);
        const txt = await res.text();
        state.modalContent = txt;
        document.getElementById('dt-modal-body').textContent = txt;
        document.getElementById('dt-modal').classList.add('dt-open');
      } catch(e) {
        alert('Erro: '+e.message);
      }
    };
  }

  function renderResources() {
    const container = document.getElementById('dt-resources-list');
    if (!container) return;
    const imgs = Array.from(document.images).map(i => i.src);
    const iframes = Array.from(document.querySelectorAll('iframe')).map(f => f.src);
    const fonts = Array.from(document.fonts || []).map(f => f.family || '');
    const all = [...imgs, ...iframes, ...fonts].filter(Boolean);
    container.innerHTML = all.map(src => `
      <div class="dt-file-item">📁 ${src}</div>
    `).join('');
  }

  function renderConsole() {
    const container = document.getElementById('dt-console-history');
    if (!container) return;
    container.innerHTML = state.consoleHistory.slice(-50).map(log => `
      <div class="dt-log">> ${log}</div>
    `).join('');
    container.scrollTop = container.scrollHeight;
  }

  function renderExplorer() {
    const container = document.getElementById('dt-explorer-list');
    if (!container) return;
    const all = {
      'Scripts': Array.from(document.scripts).filter(s => s.src).map(s => s.src),
      'CSS': Array.from(document.styleSheets).filter(s => s.href).map(s => s.href),
      'Imagens': Array.from(document.images).map(i => i.src),
      'Iframes': Array.from(document.querySelectorAll('iframe')).map(f => f.src),
    };
    let html = '';
    for (const [cat, items] of Object.entries(all)) {
      html += `<div style="font-weight:bold;color:#a0c4ff;margin-top:6px;">${cat}</div>`;
      items.forEach(url => {
        html += `<div class="dt-file-item" onclick="window._dtViewContent('${url}')">📄 ${url}</div>`;
      });
    }
    container.innerHTML = html;
  }

  // ========== CONSTRUIR UI ==========
  function buildUI() {
    root.innerHTML = `
      <!-- Botão flutuante -->
      <div id="dt-toggle" onclick="window._dtToggle(event)">
        ${ICONS.logo}
      </div>

      <!-- Painel -->
      <div id="dt-panel">
        <div class="dt-header" id="dt-header">
          <span class="dt-title">🛠️ DevTools</span>
          <button class="dt-btn" id="dt-minimize-btn" onclick="window._dtMinimize()">${ICONS.minimize}</button>
          <button class="dt-btn dt-close" onclick="window._dtClose()">✕</button>
        </div>

        <div class="dt-tabs">
          <button class="dt-tab dt-active" data-tab="network" onclick="window._dtSwitchTab('network')">🌐 Net</button>
          <button class="dt-tab" data-tab="sources" onclick="window._dtSwitchTab('sources')">📂 Sources</button>
          <button class="dt-tab" data-tab="resources" onclick="window._dtSwitchTab('resources')">🖼️ Resources</button>
          <button class="dt-tab" data-tab="explorer" onclick="window._dtSwitchTab('explorer')">📁 Explorer</button>
          <button class="dt-tab" data-tab="console" onclick="window._dtSwitchTab('console')">💻 Console</button>
          <button class="dt-tab" data-tab="edit" onclick="window._dtSwitchTab('edit')">✏️ Edit</button>
          <button class="dt-tab" data-tab="plugins" onclick="window._dtSwitchTab('plugins')">🧩 Plugins</button>
        </div>

        <div class="dt-content">
          <div id="dt-pane-network" class="dt-pane dt-active"><div id="dt-network-list"></div></div>
          <div id="dt-pane-sources" class="dt-pane"><div id="dt-sources-list"></div></div>
          <div id="dt-pane-resources" class="dt-pane"><div id="dt-resources-list"></div></div>
          <div id="dt-pane-explorer" class="dt-pane"><div id="dt-explorer-list"></div></div>
          <div id="dt-pane-console" class="dt-pane">
            <div id="dt-console-history" class="dt-console-history"></div>
            <div class="dt-console-input">
              <input id="dt-console-input" placeholder="JS aqui..." />
              <button onclick="window._dtRunConsole()">Exec</button>
            </div>
          </div>
          <div id="dt-pane-edit" class="dt-pane">
            <button onclick="window._dtEditPage()">Toggle Edit HTML</button>
            <button onclick="window._dtEditCSS()">Injetar CSS</button>
            <button onclick="window._dtEditJS()">Injetar JS</button>
          </div>
          <div id="dt-pane-plugins" class="dt-pane">
            ${CONFIG.plugins.map((p, i) => `<button onclick="window._dtRunPlugin(${i})">${p.name}</button>`).join(' ')}
          </div>
        </div>
      </div>

      <!-- Modal -->
      <div id="dt-modal" class="dt-modal">
        <div class="dt-modal-header">
          <span>📄 Conteúdo</span>
          <button class="dt-close-modal" onclick="document.getElementById('dt-modal').classList.remove('dt-open')">✕</button>
        </div>
        <div id="dt-modal-body" class="dt-modal-body"></div>
      </div>
    `;

    // ========== EVENTOS GLOBAIS ==========
    window._dtToggle = (e) => {
      e?.stopPropagation?.();
      state.visible = !state.visible;
      root.classList.toggle('dt-visible', state.visible);
      if (state.visible) {
        renderNetwork();
        renderSources();
        renderResources();
        renderExplorer();
        renderConsole();
        // Se minimizado, restaura
        if (state.minimized) {
          state.minimized = false;
          document.getElementById('dt-panel').classList.remove('dt-minimized');
          document.getElementById('dt-minimize-btn').innerHTML = ICONS.minimize;
        }
      }
    };

    window._dtClose = () => {
      state.visible = false;
      root.classList.remove('dt-visible');
    };

    window._dtMinimize = () => {
      state.minimized = !state.minimized;
      const panel = document.getElementById('dt-panel');
      const btn = document.getElementById('dt-minimize-btn');
      if (state.minimized) {
        panel.classList.add('dt-minimized');
        btn.innerHTML = ICONS.maximize;
      } else {
        panel.classList.remove('dt-minimized');
        btn.innerHTML = ICONS.minimize;
      }
    };

    window._dtSwitchTab = (tab) => {
      state.activeTab = tab;
      $$('.dt-tab').forEach(el => el.classList.toggle('dt-active', el.dataset.tab === tab));
      $$('.dt-pane').forEach(el => el.classList.toggle('dt-active', el.id === `dt-pane-${tab}`));
      if (tab === 'explorer') renderExplorer();
      if (tab === 'network') renderNetwork();
      if (tab === 'sources') renderSources();
      if (tab === 'resources') renderResources();
      if (tab === 'console') renderConsole();
    };

    window._dtRunConsole = () => {
      const input = document.getElementById('dt-console-input');
      if (!input) return;
      const code = input.value.trim();
      if (!code) return;
      try {
        const result = eval(code);
        state.consoleHistory.push(`${code} => ${result}`);
      } catch(e) {
        state.consoleHistory.push(`${code} => ERRO: ${e.message}`);
      }
      renderConsole();
      input.value = '';
    };

    window._dtEditPage = () => {
      document.body.contentEditable = document.body.contentEditable === 'true' ? 'false' : 'true';
      alert('Edit mode: ' + document.body.contentEditable);
    };

    window._dtEditCSS = () => {
      const css = prompt('Digite CSS:');
      if (css) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        alert('CSS injetado!');
      }
    };

    window._dtEditJS = () => {
      const js = prompt('Digite JS:');
      if (js) {
        try { eval(js); } catch(e) { alert('Erro: '+e.message); }
      }
    };

    window._dtRunPlugin = (idx) => {
      if (CONFIG.plugins[idx]) CONFIG.plugins[idx].run();
    };

    // Enter no console
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.id === 'dt-console-input') {
        e.preventDefault();
        window._dtRunConsole();
      }
    });

    // Fechar modal com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('dt-modal').classList.remove('dt-open');
      }
    });

    // ========== DRAG (movimentar painel) ==========
    const header = document.getElementById('dt-header');
    const panel = document.getElementById('dt-panel');
    let drag = state.drag;

    header.addEventListener('mousedown', startDrag);
    header.addEventListener('touchstart', startDrag, { passive: false });

    function startDrag(e) {
      const pos = getPos(e);
      drag.active = true;
      drag.startX = pos.x;
      drag.startY = pos.y;
      const rect = panel.getBoundingClientRect();
      drag.origX = rect.left;
      drag.origY = rect.top;
      header.style.cursor = 'grabbing';
      e.preventDefault();
    }

    function moveDrag(e) {
      if (!drag.active) return;
      const pos = getPos(e);
      const dx = pos.x - drag.startX;
      const dy = pos.y - drag.startY;
      panel.style.left = (drag.origX + dx) + 'px';
      panel.style.top = (drag.origY + dy) + 'px';
      // remove posicionamento fixo relativo a viewport
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }

    function endDrag() {
      drag.active = false;
      header.style.cursor = 'grab';
    }

    function getPos(e) {
      if (e.touches) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      return { x: e.clientX, y: e.clientY };
    }

    document.addEventListener('mousemove', moveDrag);
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchmove', moveDrag, { passive: false });
    document.addEventListener('touchend', endDrag);

    // ========== ATALHO DE TECLADO ==========
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        window._dtToggle();
      }
    });

    console.log('[DevTools V2] Carregado! Use Ctrl+Shift+D ou toque no botão.');
  }

  // ========== INICIALIZAR ==========
  buildUI();
  captureNetwork();

  // Garante que o botão apareça mesmo se algo falhar
  setTimeout(() => {
    if (!document.getElementById('dt-toggle')) {
      console.warn('[DevTools] Botão não encontrado, recriando...');
      buildUI();
    }
  }, 500);

})();
