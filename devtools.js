// ============================================================
// DEVTOOLS PORTÁTIL V3 - Bookmarklet Edition (Robusto)
// ============================================================
(function() {
  'use strict';

  // Verifica se já foi carregado
  if (window.__DT_LOADED) {
    // Se já carregado, só alterna visibilidade
    if (window.__DT_TOGGLE) window.__DT_TOGGLE();
    return;
  }
  window.__DT_LOADED = true;

  // ========== Cria o contêiner principal ==========
  const root = document.createElement('div');
  root.id = 'dt-root';
  root.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none; z-index: 99999;
    font-family: 'Segoe UI', system-ui, sans-serif;
  `;
  document.body.appendChild(root);

  // ========== CSS INLINE ==========
  const style = document.createElement('style');
  style.textContent = `
    #dt-root * { box-sizing: border-box; margin: 0; padding: 0; }
    #dt-toggle {
      position: fixed; bottom: 20px; right: 20px;
      width: 50px; height: 50px; border-radius: 50%;
      background: #1e1e2f; border: 2px solid #3a3a5a;
      box-shadow: 0 4px 16px rgba(0,0,0,0.6);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      z-index: 100000; pointer-events: auto;
      touch-action: manipulation;
      color: #a0c4ff; font-size: 24px;
    }
    #dt-toggle:hover { transform: scale(1.05); border-color: #6a6a9a; }
    #dt-panel {
      position: fixed; top: 5%; left: 5%; width: 90%; max-width: 500px;
      max-height: 90vh; background: #12121e; border: 1px solid #2a2a3e;
      border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.8);
      display: none; flex-direction: column; pointer-events: auto;
      overflow: hidden; color: #e0e0e0; font-size: 13px;
    }
    #dt-panel.dt-open { display: flex; }
    .dt-header {
      background: #1a1a2e; padding: 8px 12px; display: flex;
      align-items: center; gap: 8px; border-bottom: 1px solid #2a2a3e;
      cursor: grab; user-select: none;
    }
    .dt-header:active { cursor: grabbing; }
    .dt-title { font-weight: 600; color: #a0c4ff; flex: 1; }
    .dt-btn {
      background: none; border: none; color: #ccc; cursor: pointer;
      padding: 4px 8px; font-size: 16px; border-radius: 4px;
    }
    .dt-btn:hover { background: #2a2a4a; }
    .dt-close { color: #ff6b6b; }
    .dt-close:hover { background: #3a1a1a; }
    .dt-tabs {
      display: flex; gap: 2px; background: #0e0e18; padding: 0 8px;
      border-bottom: 1px solid #1e1e2e; overflow-x: auto;
    }
    .dt-tab {
      padding: 6px 12px; cursor: pointer; color: #888; border-bottom: 2px solid transparent;
      background: none; border: none; font-size: 12px; font-weight: 500;
      white-space: nowrap;
    }
    .dt-tab:hover { color: #ccc; }
    .dt-tab.active { color: #a0c4ff; border-bottom-color: #a0c4ff; }
    .dt-content {
      flex: 1; overflow: auto; padding: 8px; background: #0a0a12;
      max-height: 60vh;
    }
    .dt-pane { display: none; }
    .dt-pane.active { display: block; }
    .dt-file-item {
      padding: 3px 0; border-bottom: 1px solid #14141e;
      cursor: pointer; color: #b0b0b0; font-size: 12px;
      word-break: break-all;
    }
    .dt-file-item:hover { color: #fff; background: #1a1a2a; }
    .dt-console-history {
      background: #0a0a12; padding: 6px; border-radius: 4px;
      max-height: 150px; overflow-y: auto; font-family: monospace;
      font-size: 11px; border: 1px solid #1a1a2a; min-height: 40px;
    }
    .dt-console-input {
      display: flex; gap: 6px; margin-top: 6px;
    }
    .dt-console-input input {
      flex: 1; background: #14141e; border: 1px solid #2a2a3e;
      color: #e0e0e0; padding: 4px 8px; border-radius: 4px;
      outline: none; font-family: monospace; font-size: 12px;
    }
    .dt-console-input input:focus { border-color: #a0c4ff; }
    .dt-console-input button {
      background: #2a2a4a; border: none; color: #e0e0e0;
      padding: 4px 12px; border-radius: 4px; cursor: pointer;
    }
    .dt-console-input button:hover { background: #3a3a5a; }
    .dt-modal {
      position: fixed; top: 5%; left: 5%; width: 90%; height: 80%;
      background: #0e0e18; border: 1px solid #2a2a3e; border-radius: 8px;
      z-index: 100001; display: none; flex-direction: column;
      box-shadow: 0 8px 32px rgba(0,0,0,0.9);
    }
    .dt-modal.open { display: flex; }
    .dt-modal-header {
      padding: 6px 12px; background: #1a1a2e; display: flex;
      justify-content: space-between; align-items: center;
      border-radius: 8px 8px 0 0;
    }
    .dt-modal-body {
      flex: 1; overflow: auto; padding: 10px;
      background: #0a0a12; color: #d0d0d0;
      font-family: monospace; font-size: 12px; white-space: pre-wrap;
    }
    @media (max-width: 600px) {
      #dt-panel { top: 2%; left: 2%; width: 96%; max-width: 96%; max-height: 94vh; }
      #dt-toggle { width: 44px; height: 44px; bottom: 14px; right: 14px; font-size: 20px; }
    }
  `;
  root.appendChild(style);

  // ========== ESTADO ==========
  const state = {
    visible: false,
    activeTab: 'network',
    networkLogs: [],
    consoleHistory: [],
  };

  // ========== FUNÇÕES ==========
  function renderNetwork() {
    const container = document.getElementById('dt-network-list');
    if (!container) return;
    container.innerHTML = state.networkLogs.slice(-30).map(log => `
      <div style="padding:2px 0;border-bottom:1px solid #1a1a2a;display:flex;gap:8px;font-size:11px;align-items:center;flex-wrap:wrap;">
        <span style="font-weight:bold;color:#f9a825;min-width:40px;">${log.method}</span>
        <span style="color:#a0c4ff;word-break:break-all;flex:1;">${log.url}</span>
        <span style="color:${log.status < 400 ? '#69db7c' : '#ff6b6b'}">${log.status}</span>
        <span style="color:#888;font-size:10px;">${log.time}ms</span>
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
        document.getElementById('dt-modal-body').textContent = txt;
        document.getElementById('dt-modal').classList.add('open');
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
    container.innerHTML = state.consoleHistory.slice(-30).map(log => `
      <div style="border-bottom:1px solid #14141e;padding:2px 0;">> ${log}</div>
    `).join('');
    container.scrollTop = container.scrollHeight;
  }

  // ========== CRIA INTERFACE ==========
  function buildUI() {
    // Botão flutuante
    const toggle = document.createElement('div');
    toggle.id = 'dt-toggle';
    toggle.textContent = '🛠️';
    toggle.setAttribute('aria-label', 'Abrir DevTools');
    root.appendChild(toggle);

    // Painel
    const panel = document.createElement('div');
    panel.id = 'dt-panel';
    panel.innerHTML = `
      <div class="dt-header" id="dt-header">
        <span class="dt-title">🛠️ DevTools</span>
        <button class="dt-btn" id="dt-minimize-btn" onclick="window._dtMinimize()">−</button>
        <button class="dt-btn dt-close" onclick="window._dtClose()">✕</button>
      </div>
      <div class="dt-tabs">
        <button class="dt-tab active" data-tab="network">🌐 Net</button>
        <button class="dt-tab" data-tab="sources">📂 Sources</button>
        <button class="dt-tab" data-tab="resources">🖼️ Resources</button>
        <button class="dt-tab" data-tab="console">💻 Console</button>
        <button class="dt-tab" data-tab="edit">✏️ Edit</button>
      </div>
      <div class="dt-content">
        <div id="dt-pane-network" class="dt-pane active"><div id="dt-network-list"></div></div>
        <div id="dt-pane-sources" class="dt-pane"><div id="dt-sources-list"></div></div>
        <div id="dt-pane-resources" class="dt-pane"><div id="dt-resources-list"></div></div>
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
      </div>
    `;
    root.appendChild(panel);

    // Modal
    const modal = document.createElement('div');
    modal.id = 'dt-modal';
    modal.className = 'dt-modal';
    modal.innerHTML = `
      <div class="dt-modal-header">
        <span>📄 Conteúdo</span>
        <button class="dt-btn dt-close" onclick="document.getElementById('dt-modal').classList.remove('open')">✕</button>
      </div>
      <div id="dt-modal-body" class="dt-modal-body"></div>
    `;
    root.appendChild(modal);

    // ========== EVENTOS ==========
    window._dtToggle = () => {
      state.visible = !state.visible;
      panel.classList.toggle('dt-open', state.visible);
      if (state.visible) {
        renderNetwork();
        renderSources();
        renderResources();
        renderConsole();
      }
    };

    window._dtClose = () => {
      state.visible = false;
      panel.classList.remove('dt-open');
    };

    window._dtMinimize = () => {
      const btn = document.getElementById('dt-minimize-btn');
      const content = panel.querySelector('.dt-tabs, .dt-content');
      if (content.style.display === 'none') {
        content.style.display = '';
        btn.textContent = '−';
      } else {
        content.style.display = 'none';
        btn.textContent = '+';
      }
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

    // Alternar abas
    document.querySelectorAll('.dt-tab').forEach(tab => {
      tab.addEventListener('click', function() {
        document.querySelectorAll('.dt-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        const pane = this.dataset.tab;
        document.querySelectorAll('.dt-pane').forEach(p => p.classList.remove('active'));
        const target = document.getElementById(`dt-pane-${pane}`);
        if (target) target.classList.add('active');
        if (pane === 'network') renderNetwork();
        if (pane === 'sources') renderSources();
        if (pane === 'resources') renderResources();
        if (pane === 'console') renderConsole();
      });
    });

    // Enter no console
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.id === 'dt-console-input') {
        e.preventDefault();
        window._dtRunConsole();
      }
      if (e.key === 'Escape') {
        document.getElementById('dt-modal').classList.remove('open');
      }
    });

    // Clique no botão toggle
    toggle.addEventListener('click', window._dtToggle);

    // Fechar modal com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('dt-modal').classList.remove('open');
      }
    });

    // Atalho Ctrl+Shift+D
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        window._dtToggle();
      }
    });

    // Capturar Network
    interceptNetwork();

    console.log('[DevTools V3] Carregado! Clique no botão 🛠️ para abrir.');
  }

  // ========== INTERCEPTAR NETWORK ==========
  function interceptNetwork() {
    const origFetch = window.fetch;
    window.fetch = function(...args) {
      const url = args[0];
      const method = args[1]?.method || 'GET';
      const start = performance.now();
      return origFetch.apply(this, args).then(res => {
        const end = performance.now();
        state.networkLogs.push({ url, method, status: res.status, time: (end-start).toFixed(1) });
        if (document.getElementById('dt-pane-network')) renderNetwork();
        return res;
      });
    };
    const origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url) {
      const start = performance.now();
      this.addEventListener('load', function() {
        const end = performance.now();
        state.networkLogs.push({ url, method, status: this.status, time: (end-start).toFixed(1) });
        if (document.getElementById('dt-pane-network')) renderNetwork();
      });
      return origOpen.apply(this, arguments);
    };
  }

  // ========== INICIAR ==========
  buildUI();

})();
