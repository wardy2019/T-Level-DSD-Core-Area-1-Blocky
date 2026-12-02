(() => {
  'use strict';

  const VERSION = '12.3.1';
  const SITE_VERSION = '1.2.0';
  const LOAD_TIMEOUT_MS = 8000;
  const blocklyHost = document.getElementById('blockly-div');
  const codeStatus = document.getElementById('code-status');

  const assets = [
    [
      `https://cdnjs.cloudflare.com/ajax/libs/blockly/${VERSION}/blockly.min.js`,
      `https://unpkg.com/blockly@${VERSION}/blockly_compressed.js`,
      `https://cdn.jsdelivr.net/npm/blockly@${VERSION}/blockly_compressed.js`
    ],
    [
      `https://cdnjs.cloudflare.com/ajax/libs/blockly/${VERSION}/blocks_compressed.min.js`,
      `https://unpkg.com/blockly@${VERSION}/blocks_compressed.js`,
      `https://cdn.jsdelivr.net/npm/blockly@${VERSION}/blocks_compressed.js`
    ],
    [
      `https://cdnjs.cloudflare.com/ajax/libs/blockly/${VERSION}/python_compressed.min.js`,
      `https://unpkg.com/blockly@${VERSION}/python_compressed.js`,
      `https://cdn.jsdelivr.net/npm/blockly@${VERSION}/python_compressed.js`
    ],
    [
      `https://cdnjs.cloudflare.com/ajax/libs/blockly/${VERSION}/msg/en.min.js`,
      `https://unpkg.com/blockly@${VERSION}/msg/en.js`,
      `https://cdn.jsdelivr.net/npm/blockly@${VERSION}/msg/en.js`
    ]
  ];

  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let settled = false;
      const timeout = window.setTimeout(() => finish(false), LOAD_TIMEOUT_MS);

      function finish(success) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        script.onload = null;
        script.onerror = null;
        if (success) {
          resolve();
        } else {
          script.remove();
          reject(new Error(`Could not load ${url}`));
        }
      }

      script.src = url;
      script.async = false;
      script.referrerPolicy = 'no-referrer';
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      document.head.appendChild(script);
    });
  }

  async function loadWithFallback(candidates) {
    let lastError;
    for (const url of candidates) {
      try {
        await loadScript(url);
        return;
      } catch (error) {
        lastError = error;
        console.warn(error.message);
      }
    }
    throw lastError || new Error('No script source was available.');
  }

  function showLoadFailure() {
    blocklyHost.setAttribute('aria-busy', 'false');
    blocklyHost.innerHTML = `
      <div class="workspace-error" role="alert">
        <strong>The visual workspace could not load.</strong>
        <span>Check the internet connection or ask your network administrator to allow cdnjs, unpkg or jsDelivr, then reload this page.</span>
        <button class="button button-secondary" type="button" id="retry-load">Reload page</button>
      </div>`;
    codeStatus.textContent = 'Blockly could not be loaded from the available content delivery networks.';
    document.getElementById('retry-load').addEventListener('click', () => window.location.reload());
  }

  async function start() {
    try {
      for (const candidates of assets) {
        await loadWithFallback(candidates);
      }
      await loadScript(`python-controls-integration.js?v=${SITE_VERSION}`);
      await loadScript(`app.js?v=${SITE_VERSION}`);
    } catch (error) {
      console.error('Blockly startup failed:', error);
      showLoadFailure();
    }
  }

  start();
})();
