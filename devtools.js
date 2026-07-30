// ============================================================
// DEVTOOLS PORTÁTIL - Bookmarklet Edition
// Carregue com: javascript:(function(){fetch('URL').then(r=>r.text()).then(eval);})();
// ============================================================

(function() {
  'use strict';

  // ---------- CONFIG ----------
  const CONFIG = {
    theme: 'dark',
    plugins: [
      { name: 'Contador de Elementos', run: () => alert(`Elementos: ${document.querySelectorAll('*').length}`) }
    ]
  };

  // ---------- ESTILOS ----------
  const styles = `
    /* Reset e base */
    #dt-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }
    #dt-root {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 99999;
      color: #e0e0e0; font-size: 13px;
    }
    #dt-root.dt-visible { pointer-events: auto; }
    #dt-root .dt-hidden { display: none !important; }

    /* Botão flutuante */
    #dt-toggle {
      position: fixed; bottom: 20px; right: 20px;
      width: 48px; height: 48px; border-radius: 50%;
      background: #1e1e2f; border: 1px solid #444;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      z-index: 100000; transition: 0.2s;
      pointer-events: auto;
    }
    #dt-toggle:hover { transform: scale(1.05); border-color: #888; }
    #dt-toggle svg { fill: #a0c4ff; width: 28px; height: 28px; }

    /* Painel principal */
    #dt-panel {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background: #12121e; display: flex; flex-direction: column;
      pointer-events: auto; opacity: 0; transition: opacity 0.2s;
      overflow: hidden; border: none;
    }
    #dt-root.dt-visible #dt-panel { opacity: 1; }

    /* Cabeçalho */
    .dt-header {
      background: #1a1a2e; padding: 8px 16px; display: flex;
      align-items: center; gap: 12px; border-bottom: 1px solid #2a2a3e;
      flex-shrink: 0; min-height: 44px;
    }
    .dt-header .dt-title { font-weight: 600; color: #a0c4ff; font-size: 16px; margin-right: auto; }
    .dt-header .dt-close {
      background: none; border: none; color: #ff6b6b; font-size: 20px;
      cursor: pointer; padding: 0 6px;
    }
    .dt-header .dt-close:hover { color: #ff4444; }

    /* Abas */
    .dt-tabs {
      display: flex; gap: 2px; background: #11111c; padding: 0 12px;
      border-bottom: 1px solid #2a2a3e; flex-shrink: 0;
    }
    .dt-tab {
      padding: 8px 16px; cursor: pointer; color: #888; border-bottom: 2px solid transparent;
      background: none; border: none; font-size: 13px; font-weight: 500;
      transition: 0.2s;
    }
    .dt-tab:hover { color: #ccc; }
    .dt-tab.dt-active { color: #a0c4ff; border-bottom-color: #a0c4ff; }

    /* Conteúdo */
    .dt-content {
      flex: 1; overflow: auto; padding: 12px; background: #0e0e18;
    }
    .dt-pane { display: none; height: 100%; }
    .dt-pane.dt-active { display: block; }

    /* Network */
    .dt-network-item {
      padding: 4px 0; border-bottom: 1px solid #1e1e2e; display: flex; gap: 12px;
      font-size: 12px; align-items: center;
    }
    .dt-network-item .dt-method { font-weight: bold; color: #f9a825; min-width: 50px; }
    .dt-network-item .dt-url { color: #a0c4ff; word-break: break-all; flex: 1; }
    .dt-network-item .dt-status { min-width: 40px; }
    .dt-network-item .dt-status.dt-ok { color: #69db7c; }
    .dt-network-item .dt-status.dt-err { color: #ff6b6b; }

    /* Sources / Resources */
    .dt-file-item {
      padding: 3px 0; border-bottom: 1px solid #1a1a2a;
      cursor: pointer; color: #b0b0b0;
    }
    .dt-file-item:hover { color: #fff; background: #1e1e2e; }

    /* Console */
    .dt-console-input {
      display: flex; gap: 8px; margin-top: 8px;
    }
    .dt-console-input input {
      flex: 1; background: #1a1a2a; border: 1px solid #333;
      color: #e0e0e0; padding: 6px 10px; border-radius: 4px;
      outline: none; font-family: monospace;
    }
    .dt-console-input input:focus { border-color: #a0c4ff; }
    .dt-console-input button {
      background: #2a2a4a; border: none; color: #e0e0e0;
      padding: 6px 14px; border-radius: 4px; cursor: pointer;
    }
    .dt-console-input button:hover { background: #3a3a5a; }
    .dt-console-history {
      background: #0a0a12; padding: 8px; border-radius: 4px;
      max-height: 300px; overflow-y: auto; font-family: monospace;
      font-size: 12px; white-space: pre-wrap; word-break: break-all;
      border: 1px solid #1a1a2a; min-height: 60px;
    }
    .dt-console-history .dt-log { border-bottom: 1px solid #1a1a2a; padding: 2px 0; }

    /* Modal para ver conteúdo */
    .dt-modal {
      position: fixed; top: 10%; left: 10%; width: 80%; height: 80%;
      background: #0e0e18; border: 1px solid #333; border-radius: 8px;
      z-index: 100001; display: none; flex-direction: column;
      box-shadow: 0 8px 32px rgba(0,0,0,0.8);
    }
    .dt-modal.dt-open { display: flex; }
    .dt-modal-header {
      padding: 8px 16px; background: #1a1a2e; display: flex;
      justify-content: space-between; align-items: center;
      border-radius: 8px 8px 0 0;
    }
    .dt-modal-header .dt-close-modal {
      background: none; border: none; color: #ff6b6b; font-size: 20px; cursor: pointer;
    }
    .dt-modal-body {
      flex: 1; overflow: auto; padding: 12px;
      background: #0a0a12; color: #d0d0d0;
      font-family: monospace; white-space: pre-wrap; font-size: 12px;
    }
  `;

  // ---------- SVG ICONS ----------
  const ICONS = {
    logo: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-13h-2v6l5.25 3.15L17 12.23l-4-2.37V7z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" style="fill:#ff6b6b"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
    network: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-13h-2v6l5.25 3.15L17 12.23l-4-2.37V7z"/></svg>`,
    sources: `<svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>`,
    resources: `<svg viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/></svg>`,
    console: `<svg viewBox="0 0 24 24"><path d="M8 10.5L12.5 6 8 1.5 9.5 0l6 6-6 6L8 10.5z"/></svg>`,
    edit: `<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 5.63l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83a1 1 0 0 0 0-1.41z"/></svg>`
  };

  // ---------- UTILITÁRIOS ----------
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  // ---------- INJEÇÃO ----------
  const root = document.createElement('div');
  root.id = 'dt-root';
  document.body.appendChild(root);

  // Estilos
  const styleTag = document.createElement('style');
  styleTag.textContent = styles;
  root.appendChild(styleTag);

  // ---------- ESTADO ----------
  const state = {
    visible: false,
    activeTab: 'network',
    networkLogs: [],
    consoleHistory: [],
    modalContent: '',
  };

  // ---------- FUNÇÕES ----------
  function captureNetwork() {
    // Intercepta fetch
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
    // Intercepta XHR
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
    container.innerHTML = state.networkLogs.map(log => `
      <div class="dt-network-item">
        <span class="dt-method">${log.method}</span>
        <span class="dt-url">${log.url}</span>
        <span class="dt-status ${log.status < 400 ? 'dt-ok' : 'dt-err'}">${log.status}</span>
        <span>${log.time}ms</span>
        <span>${log.size}</span>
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
      <div class="dt-file-item" onclick="window._dtViewContent('${url}')">${url}</div>
    `).join('');
    window._dtViewContent = async (url) => {
      try {
        const res = await fetch(url);
        const txt = await res.text();
        state.modalContent = txt;
        document.getElementById('dt-modal-body').textContent = txt;
        document.getElementById('dt-modal').classList.add('dt-open');
      } catch(e) {
        alert('Não foi possível carregar: '+e.message);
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
      <div class="dt-file-item">${src}</div>
    `).join('');
  }

  function renderConsole() {
    const container = document.getElementById('dt-console-history');
    if (!container) return;
    container.innerHTML = state.consoleHistory.map(log => `
      <div class="dt-log">> ${log}</div>
    `).join('');
  }

  // ---------- CONSTRUIR UI ----------
  function buildUI() {
    root.innerHTML = `
      <!-- Botão flutuante -->
      <div id="dt-toggle" onclick="window._dtToggle()">
        ${ICONS.logo}
      </div>

      <!-- Painel -->
      <div id="dt-panel">
        <div class="dt-header">
          <span class="dt-title">🛠️ DevTools Portátil</span>
          <button class="dt-close" onclick="window._dtClose()">✕</button>
        </div>

        <div class="dt-tabs">
          <button class="dt-tab dt-active" data-tab="network" onclick="window._dtSwitchTab('network')">Network</button>
          <button class="dt-tab" data-tab="sources" onclick="window._dtSwitchTab('sources')">Sources</button>
          <button class="dt-tab" data-tab="resources" onclick="window._dtSwitchTab('resources')">Resources</button>
          <button class="dt-tab" data-tab="console" onclick="window._dtSwitchTab('console')">Console</button>
          <button class="dt-tab" data-tab="edit" onclick="window._dtSwitchTab('edit')">Editar</button>
          <button class="dt-tab" data-tab="plugins" onclick="window._dtSwitchTab('plugins')">Plugins</button>
        </div>

        <div class="dt-content">
          <!-- Network -->
          <div id="dt-pane-network" class="dt-pane dt-active">
            <div id="dt-network-list"></div>
          </div>

          <!-- Sources -->
          <div id="dt-pane-sources" class="dt-pane">
            <div id="dt-sources-list"></div>
          </div>

          <!-- Resources -->
          <div id="dt-pane-resources" class="dt-pane">
            <div id="dt-resources-list"></div>
          </div>

          <!-- Console -->
          <div id="dt-pane-console" class="dt-pane">
            <div id="dt-console-history" class="dt-console-history"></div>
            <div class="dt-console-input">
              <input id="dt-console-input" placeholder="Digite JavaScript..." />
              <button onclick="window._dtRunConsole()">Executar</button>
            </div>
          </div>

          <!-- Edit -->
          <div id="dt-pane-edit" class="dt-pane">
            <button onclick="window._dtEditPage()">Editar HTML (toggle)</button>
            <button onclick="window._dtEditCSS()">Editar CSS</button>
          </div>

          <!-- Plugins -->
          <div id="dt-pane-plugins" class="dt-pane">
            ${CONFIG.plugins.map((p, i) => `
              <button onclick="window._dtRunPlugin(${i})">${p.name}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Modal -->
      <div id="dt-modal" class="dt-modal">
        <div class="dt-modal-header">
          <span>Conteúdo</span>
          <button class="dt-close-modal" onclick="document.getElementById('dt-modal').classList.remove('dt-open')">✕</button>
        </div>
        <div id="dt-modal-body" class="dt-modal-body"></div>
      </div>
    `;

    // Eventos globais
    window._dtToggle = () => {
      state.visible = !state.visible;
      root.classList.toggle('dt-visible', state.visible);
      if (state.visible) {
        renderNetwork();
        renderSources();
        renderResources();
        renderConsole();
      }
    };
    window._dtClose = () => {
      state.visible = false;
      root.classList.remove('dt-visible');
    };
    window._dtSwitchTab = (tab) => {
      state.activeTab = tab;
      $$('.dt-tab').forEach(el => el.classList.toggle('dt-active', el.dataset.tab === tab));
      $$('.dt-pane').forEach(el => el.classList.toggle('dt-active', el.id === `dt-pane-${tab}`));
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
      alert('ContentEditable: ' + document.body.contentEditable);
    };
    window._dtEditCSS = () => {
      const css = prompt('Digite CSS para injetar:');
      if (css) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        alert('CSS injetado!');
      }
    };
    window._dtRunPlugin = (idx) => {
      if (CONFIG.plugins[idx]) CONFIG.plugins[idx].run();
    };

    // Enter no console
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.id === 'dt-console-input') {
        window._dtRunConsole();
      }
    });

    // Fechar modal com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('dt-modal').classList.remove('dt-open');
      }
    });
  }

  // ---------- INICIALIZAR ----------
  buildUI();
  captureNetwork();

  // Adiciona atalho (Ctrl+Shift+D)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'D') {
      e.preventDefault();
      window._dtToggle();
    }
  });

  console.log('[DevTools] Carregado! Use Ctrl+Shift+D para abrir/fechar.');
})();
