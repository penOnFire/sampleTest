'use strict';

const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 8080;

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

function getPathname(rawUrl) {
  try {
    return new URL(rawUrl || '/', 'http://localhost').pathname;
  } catch {
    return (rawUrl || '/').split('?')[0].replace(/[\r\n]/g, '') || '/';
  }
}

function renderDashboard(now) {
  const badge = `Azure App Service • Node.js ${process.version}`;
  const siteName = process.env.WEBSITE_SITE_NAME?.trim() || 'Local Dev Server';
  const banner =
    process.env.WELCOME_BANNER?.trim() ||
    'Welcome to our Azure App Service Live Demo!';
  const region = process.env.REGION_NAME?.trim() || 'Local Machine';
  const uptime = `${Math.floor(process.uptime())}s`;
  const platform = `${os.platform()} (${os.arch()})`;
  const utcTime = now.toUTCString();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(siteName)} — azure-node-inspector</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='4' fill='%230A4D4A'/%3E%3Cpath d='M16 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z' fill='%23F9C74F'/%3E%3C/svg%3E">
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    :root {
      color-scheme: light;
      --bg: #F4F9F6;
      --surface: #FFFFFF;
      --surface-subtle: #EEF5F1;
      --border: #D2E3DA;
      --brand: #0A4D4A;
      --brand-hover: #083D3B;
      --accent: #F9C74F;
      --ink: #0D2B29;
      --muted: #3B5E5B;
      --font-sans: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
      --font-mono: Consolas, ui-monospace, SFMono-Regular, Menlo, Monaco, monospace;
    }

    ::selection {
      background: #DCEFE3;
      color: var(--ink);
    }

    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-sans);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    code {
      font-family: var(--font-mono);
      font-size: 0.92em;
    }

    .topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .topbar::before {
      content: "";
      display: block;
      height: 4px;
      background: linear-gradient(to right, var(--brand) 0 78%, var(--accent) 78% 100%);
    }

    .topbar-inner {
      max-width: 880px;
      margin: 0 auto;
      padding: 13px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px 20px;
      flex-wrap: wrap;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--brand);
      letter-spacing: -0.01em;
    }

    .runtime {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .shell {
      max-width: 880px;
      margin: 0 auto;
      padding: 40px 24px 56px;
    }

    .page-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px 24px;
      flex-wrap: wrap;
    }

    .identity {
      min-width: 0;
      flex: 1 1 320px;
    }

    h1 {
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.2;
      color: var(--ink);
      text-wrap: balance;
      overflow-wrap: anywhere;
    }

    .source-note {
      margin: 6px 0 0;
      font-size: 0.8125rem;
      color: var(--muted);
    }

    .source-note code {
      padding: 1px 5px;
      border-radius: 3px;
      background: var(--surface-subtle);
      color: var(--brand);
    }

    .refresh {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 16px;
      min-height: 38px;
      border-radius: 4px;
      border: 1px solid var(--brand);
      background: var(--surface);
      color: var(--brand);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1;
      flex: none;
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
    }

    .refresh:hover {
      background: var(--brand);
      color: var(--surface);
    }

    .refresh:active {
      background: var(--brand-hover);
      border-color: var(--brand-hover);
      color: var(--surface);
    }

    .refresh:focus-visible {
      outline: 2px solid var(--brand);
      outline-offset: 2px;
    }

    .banner {
      margin-top: 28px;
      padding: 20px 24px;
      border-radius: 4px;
      background: var(--brand);
      color: var(--surface);
    }

    .banner ::selection {
      background: var(--accent);
      color: var(--ink);
    }

    .banner-msg {
      margin: 0;
      max-width: 65ch;
      font-size: 1.125rem;
      font-weight: 600;
      line-height: 1.45;
      overflow-wrap: anywhere;
    }

    .banner-src {
      margin: 8px 0 0;
      font-size: 0.75rem;
      color: var(--accent);
      letter-spacing: 0.01em;
    }

    .telemetry {
      margin-top: 36px;
    }

    h2 {
      margin: 0 0 12px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--ink);
    }

    .grid {
      margin: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: 4px;
      overflow: hidden;
    }

    .metric {
      background: var(--surface);
      padding: 20px 24px;
      min-width: 0;
    }

    dt {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--muted);
    }

    dd.val {
      margin: 6px 0 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--ink);
      line-height: 1.35;
      font-variant-numeric: tabular-nums;
      overflow-wrap: anywhere;
    }

    dd.val.mono {
      font-family: var(--font-mono);
      font-size: 1rem;
      font-weight: 600;
    }

    dd.expr {
      margin: 8px 0 0;
      font-size: 0.75rem;
      color: var(--muted);
    }

    dd.expr code {
      padding: 1px 5px;
      border-radius: 3px;
      background: var(--surface-subtle);
      color: var(--brand);
    }

    .foot {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px 16px;
      flex-wrap: wrap;
      font-size: 0.8125rem;
      color: var(--muted);
    }

    .foot code {
      color: var(--brand);
    }

    @media (max-width: 640px) {
      .topbar-inner { padding: 12px 16px; }
      .shell { padding: 28px 16px 40px; }
      h1 { font-size: 1.625rem; }
      .banner { padding: 16px 18px; }
      .grid { grid-template-columns: 1fr; }
      .metric { padding: 16px 18px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .refresh { transition: none; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <span class="brand">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect width="16" height="16" rx="2" fill="#0A4D4A"/>
          <path d="M8 2.5L9.6 6.4L13.5 8L9.6 9.6L8 13.5L6.4 9.6L2.5 8L6.4 6.4L8 2.5Z" fill="#F9C74F"/>
        </svg>
        azure-node-inspector
      </span>
      <span class="runtime">${escapeHtml(badge)}</span>
    </div>
  </header>

  <main class="shell">
    <div class="page-head">
      <div class="identity">
        <h1>${escapeHtml(siteName)}</h1>
        <p class="source-note">Resolved from <code>process.env.WEBSITE_SITE_NAME</code></p>
      </div>
      <a class="refresh" href="/">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9"/>
          <path d="M12 1.8v2.5H9.5"/>
        </svg>
        Refresh Telemetry
      </a>
    </div>

    <section class="banner" aria-label="Welcome banner">
      <p class="banner-msg" role="status">${escapeHtml(banner)}</p>
      <p class="banner-src"><code>process.env.WELCOME_BANNER</code></p>
    </section>

    <section class="telemetry" aria-labelledby="telemetry-heading">
      <h2 id="telemetry-heading">Container Telemetry</h2>
      <dl class="grid">
        <div class="metric">
          <dt>Azure Region</dt>
          <dd class="val">${escapeHtml(region)}</dd>
          <dd class="expr"><code>process.env.REGION_NAME</code></dd>
        </div>
        <div class="metric">
          <dt>Server Uptime</dt>
          <dd class="val mono">${escapeHtml(uptime)}</dd>
          <dd class="expr"><code>process.uptime()</code></dd>
        </div>
        <div class="metric">
          <dt>Platform &amp; Architecture</dt>
          <dd class="val mono">${escapeHtml(platform)}</dd>
          <dd class="expr"><code>os.platform() / os.arch()</code></dd>
        </div>
        <div class="metric">
          <dt>Live Server Time (UTC)</dt>
          <dd class="val mono">${escapeHtml(utcTime)}</dd>
          <dd class="expr"><code>new Date().toUTCString()</code></dd>
        </div>
      </dl>
    </section>

    <footer class="foot">
      <span>Server-rendered on each request using Node.js <code>http</code> and <code>os</code></span>
      <code>GET /</code>
    </footer>
  </main>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const now = new Date();
  const pathname = getPathname(req.url);
  console.log(`[${now.toISOString()}] ${req.method} ${pathname}`);

  if (pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (pathname !== '/') {
    res.writeHead(404, {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : 'Not Found\n');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      Allow: 'GET, HEAD',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end('Method Not Allowed\n');
    return;
  }

  const body = renderDashboard(now);
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.on('error', (err) => {
  console.error(`[${new Date().toISOString()}] Server error: ${err.message}`);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(
    `[${new Date().toISOString()}] azure-node-inspector listening on port ${PORT}`
  );
});

// Close cleanly on Azure App Service container restarts.
function shutdown() {
  server.close(() => process.exit(0));
  server.closeIdleConnections?.();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
