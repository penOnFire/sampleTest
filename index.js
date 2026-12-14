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
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230f172a'/%3E%3Ccircle cx='16' cy='16' r='6' fill='%2338bdf8'/%3E%3C/svg%3E">
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    :root {
      color-scheme: dark;
      --bg: #0f172a;
      --surface: #1e293b;
      --border: #334155;
      --ink: #f8fafc;
      --ink-secondary: #cbd5e1;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --live: #34d399;
    }

    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: clamp(20px, 5vw, 48px) clamp(16px, 4vw, 24px);
      background: var(--bg);
      color: var(--ink);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    .card {
      width: 100%;
      max-width: 680px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 24px 48px -24px rgba(2, 6, 23, 0.75);
    }

    .card-header {
      padding: clamp(22px, 4vw, 32px);
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px;
      border-radius: 999px;
      background: var(--bg);
      border: 1px solid var(--border);
      color: var(--ink-secondary);
      font-size: 0.8125rem;
      font-weight: 500;
      line-height: 1.3;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--live);
      flex: none;
    }

    h1 {
      margin: 18px 0 0;
      font-size: clamp(1.625rem, 3.6vw, 2.0625rem);
      font-weight: 650;
      letter-spacing: -0.025em;
      line-height: 1.2;
      color: var(--ink);
      overflow-wrap: anywhere;
    }

    .banner {
      margin: 20px 0 0;
      padding: 14px 16px 14px 18px;
      border-radius: 8px;
      background: rgba(56, 189, 248, 0.09);
      border: 1px solid rgba(56, 189, 248, 0.24);
      box-shadow: inset 3px 0 0 var(--accent);
      color: #e0f2fe;
      font-size: 1rem;
      font-weight: 500;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }

    .grid {
      margin: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1px;
      background: var(--border);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }

    .metric {
      background: var(--surface);
      padding: 20px clamp(22px, 4vw, 32px);
      min-width: 0;
    }

    dt {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--muted);
      margin-bottom: 6px;
    }

    dd {
      margin: 0;
      font-size: 1.0625rem;
      font-weight: 600;
      color: var(--ink);
      line-height: 1.4;
      font-variant-numeric: tabular-nums;
      overflow-wrap: anywhere;
    }

    .card-footer {
      padding: 16px clamp(22px, 4vw, 32px);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .app-id {
      font-size: 0.8125rem;
      color: var(--muted);
    }

    .refresh {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--ink-secondary);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    }

    .refresh:hover {
      background: #273549;
      border-color: #475569;
      color: var(--ink);
    }

    .refresh:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    @media (max-width: 560px) {
      .grid { grid-template-columns: 1fr; }
    }

    @media (prefers-reduced-motion: reduce) {
      .refresh { transition: none; }
    }
  </style>
</head>
<body>
  <main class="card">
    <header class="card-header">
      <div class="badge">
        <span class="dot" aria-hidden="true"></span>
        <span>${escapeHtml(badge)}</span>
      </div>
      <h1>${escapeHtml(siteName)}</h1>
      <p class="banner" role="status">${escapeHtml(banner)}</p>
    </header>

    <dl class="grid" aria-label="Server telemetry">
      <div class="metric">
        <dt>Azure Region</dt>
        <dd>${escapeHtml(region)}</dd>
      </div>
      <div class="metric">
        <dt>Server Uptime</dt>
        <dd>${escapeHtml(uptime)}</dd>
      </div>
      <div class="metric">
        <dt>Platform &amp; Architecture</dt>
        <dd>${escapeHtml(platform)}</dd>
      </div>
      <div class="metric">
        <dt>Live Server Time (UTC)</dt>
        <dd>${escapeHtml(utcTime)}</dd>
      </div>
    </dl>

    <footer class="card-footer">
      <span class="app-id">azure-node-inspector</span>
      <a class="refresh" href="/">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9"/>
          <path d="M12 1.8v2.5H9.5"/>
        </svg>
        Refresh Telemetry
      </a>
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
