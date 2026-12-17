# azure-node-inspector

A lightweight, single-file, zero-dependency Node.js telemetry dashboard built for live deployment demos on **Azure App Service (Linux, Node 20/22 LTS)**.

Aligned with the official Microsoft Learn module [**Host a web application with Azure App Service**](https://learn.microsoft.com/en-us/training/modules/host-a-web-app-with-azure-app-service/) (900 XP). Only Node.js built-in modules (`http` and `os`) are used—so deploys take seconds and attendees can read the entire server in [index.js](index.js).

**Prerequisites:** Node.js 20/22 LTS, an [Azure for Students](https://azure.microsoft.com/en-us/free/students) (or Azure) subscription, and the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli).

---

## Explaining This Project During the Event

### 30-Second Pitch
> "This isn't a static HTML page—it's a live Node.js server running inside a managed Linux container on **Azure App Service**. Every time you refresh the page, the server executes JavaScript in the cloud, reads live Azure environment variables, inspects its own Linux container, renders fresh HTML, and streams your request log in real time."

### What Is Azure App Service?
**Azure App Service** is Microsoft Azure's managed **Platform as a Service (PaaS)** for hosting long-running web apps and APIs (Node.js, Python, .NET, Java, PHP, or containers). You bring the app; Azure manages OS patching, HTTPS/TLS, port routing (`PORT`), scaling (starting on Free `F1` or Basic `B1`), runtime **Environment Variables**, and real-time container **Log Stream**.

### Why App Service Instead of a Static Web App?

| Dimension | Azure App Service (Today's Demo) | Azure Static Web Apps (CDN) |
| --- | --- | --- |
| **How Requests Work** | Runs a live backend process (`node index.js`) on every request. | Serves pre-built HTML/CSS/JS files from a global CDN. |
| **Environment Variables** | Read at **runtime**—update in Azure Portal with **zero rebuild**. | Baked in at **build time**—changes require a full rebuild. |
| **Live Container Telemetry** | Inspects real running Linux OS, uptime, and UTC server clock. | No persistent server process to inspect. |
| **Azure Log Stream** | Streams live server `stdout` (`[ISO] GET /`) as users hit the URL. | No continuous server `stdout` stream. |

**Rule of thumb to share:** Use **Azure Static Web Apps** for portfolios and React/Vite SPAs. Use **Azure App Service** for server-side rendering, persistent APIs, and runtime backend control.

---

## Live Event Walkthrough (4 Steps From Localhost to Cloud)

### Step 1 — Establish the Localhost Baseline
Requires Node.js 20 LTS or newer.

```bash
# 1. Run default local server on port 8080
npm start
```

Open `http://localhost:8080` and point out:
- **Fallback App Title:** Displays `Local Dev Server` because `WEBSITE_SITE_NAME` is unset.
- **Fallback Region:** Displays `Local Machine` because `REGION_NAME` is unset.
- **Dynamic Server Rendering:** Clicking **Refresh Telemetry** increments `Server Uptime` and updates `Live Server Time (UTC)`.
- **Stdout Request Log:** Terminal prints `[ISO-timestamp] GET /` on every browser refresh.

*(Optional: Simulate Azure env vars locally)*

```bash
PORT=3000 \
WEBSITE_SITE_NAME="demo-node-inspector" \
REGION_NAME="Japan East" \
WELCOME_BANNER="Hello from local preview!" \
npm start
```

### Step 2 — Deploy to Azure App Service (Linux)
Sign in with `az login`, then provision a Linux Node 22 LTS Web App in **Japan East** and ship via Zip Deploy (`--sku B1`, or `--sku F1` for Free tier):

```bash
RESOURCE_GROUP="rg-node-inspector-demo"
PLAN_NAME="plan-node-inspector-demo"
APP_NAME="azure-node-inspector-$RANDOM"
LOCATION="japaneast"

# 1. Create resource group and Linux App Service plan
az group create --name "$RESOURCE_GROUP" --location "$LOCATION"
az appservice plan create --name "$PLAN_NAME" \
  --resource-group "$RESOURCE_GROUP" --is-linux --sku B1

# 2. Create the Web App on Node 22 LTS (or use "NODE:20-lts")
az webapp create --resource-group "$RESOURCE_GROUP" \
  --plan "$PLAN_NAME" --name "$APP_NAME" --runtime "NODE:22-lts"

# 3. Zip Deploy (no node_modules or npm install required)
zip -q app.zip package.json index.js
az webapp deploy --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" --src-path app.zip --type zip
rm -f app.zip
```

Open `https://<APP_NAME>.azurewebsites.net` and point out what changed **without editing a single line of code**:
- **Live HTTPS Endpoint:** Instant `*.azurewebsites.net` domain with managed TLS.
- **Auto-Detected App Name:** Title updates automatically from `WEBSITE_SITE_NAME`.
- **Auto-Detected Region:** Region switches to **Japan East** via `REGION_NAME`.
- **Linux Container OS:** Platform & Architecture shows `linux (x64)` listening on Azure's injected `PORT`.

### Step 3 — Zero-Rebuild Runtime Config Update
Update `WELCOME_BANNER` live via Azure Environment Variables:

- **Option A — Azure Portal UI:** Open your Web App → **Settings → Environment variables** → **App settings** → **+ Add** → Name: `WELCOME_BANNER`, Value: `"Hello from our Live Azure Workshop!"` → **Apply** → **Confirm**.
- **Option B — Single Azure CLI Command:**

```bash
az webapp config appsettings set \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --settings WELCOME_BANNER="Live update from Azure!"
```

Click **Refresh Telemetry** onstage and point out two things:
1. **Instant Banner Change:** Zero code edits, zero Git commits, zero rebuilds.
2. **Uptime Reset (~0s):** Proves Azure gracefully recycled the container with the new setting.

### Step 4 — Audience Moment: Real-Time Log Stream
Enable container `stdout` logging once, then tail live traffic:

```bash
# Enable container stdout logging
az webapp log config \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --docker-container-logging filesystem

# Stream live HTTP hits in terminal (or Portal → Monitoring → Log stream)
az webapp log tail \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME"
```

Drop `https://<APP_NAME>.azurewebsites.net` into the Google Meet chat and invite attendees to open it and click **Refresh Telemetry**. Every visitor streams a live `stdout` line:

```text
[2026-12-18T11:35:19.123Z] GET /
```

---

## Environment Variables Reference

| Variable | Source | Default |
| --- | --- | --- |
| `PORT` | Injected automatically by Azure App Service | `8080` |
| `WEBSITE_SITE_NAME` | Injected automatically by Azure App Service | `Local Dev Server` |
| `REGION_NAME` | Injected automatically by Azure App Service | `Local Machine` |
| `WELCOME_BANNER` | Custom workshop message (App Setting) | `Welcome to our Azure App Service Live Demo!` |

## Post-Demo Cleanup

Delete the resource group after the workshop to preserve credits (add `--no-wait` to run in the background):

```bash
az group delete --name "$RESOURCE_GROUP" --yes
```

## Workshop & Student Resources

- **Official Microsoft Learn Module:** [Host a web application with Azure App Service](https://learn.microsoft.com/en-us/training/modules/host-a-web-app-with-azure-app-service/)
- **Workshop Demo Repository:** [github.com/penOnFire/sampleTest](https://github.com/penOnFire/sampleTest)
- **GitHub Student Developer Pack:** [education.github.com/pack](https://education.github.com/pack)
- **Azure for Students ($100 free credits):** [azure.microsoft.com/en-us/free/students](https://azure.microsoft.com/en-us/free/students)
