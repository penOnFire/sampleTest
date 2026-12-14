# azure-node-inspector

A lightweight, single-file, zero-dependency Node.js telemetry dashboard designed for live deployment demos on **Azure App Service (Linux, Node 20/22 LTS)**.

Built using only Node.js built-in modules (`http` and `os`).

## Run Locally

Requires Node.js 20 LTS or newer.

```bash
npm start
```

Open `http://localhost:8080`. To test custom environment variables locally:

```bash
PORT=3000 \
WEBSITE_SITE_NAME="demo-node-inspector" \
REGION_NAME="Southeast Asia" \
WELCOME_BANNER="Hello from local preview!" \
npm start
```

## Deploy to Azure App Service (Linux)

Prerequisites: [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) signed in via `az login`.

```bash
# Set names for your demo (APP_NAME must be globally unique)
RESOURCE_GROUP="rg-node-inspector-demo"
PLAN_NAME="plan-node-inspector-demo"
APP_NAME="azure-node-inspector-$RANDOM"
LOCATION="eastus"

# 1. Create a resource group and Linux App Service plan
az group create --name "$RESOURCE_GROUP" --location "$LOCATION"
az appservice plan create \
  --name "$PLAN_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --is-linux \
  --sku B1

# 2. Create the Web App on Node 22 LTS (or use "NODE:20-lts")
az webapp create \
  --resource-group "$RESOURCE_GROUP" \
  --plan "$PLAN_NAME" \
  --name "$APP_NAME" \
  --runtime "NODE:22-lts"

# 3. Package and deploy via Zip Deploy (no npm install required)
zip -q /tmp/azure-node-inspector.zip package.json index.js
az webapp deploy \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --src-path /tmp/azure-node-inspector.zip \
  --type zip
rm -f /tmp/azure-node-inspector.zip
```

Visit your live site at `https://<APP_NAME>.azurewebsites.net`.

## Live Workshop Demo Steps

### 1. Update the Banner Live via Environment Variables

**Azure Portal:** Open your Web App → **Settings → Environment variables** → **App settings** → **+ Add**, set Name to `WELCOME_BANNER` and Value to your custom message, then click **Apply** and **Confirm**.

**Azure CLI:**

```bash
az webapp config appsettings set \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --settings WELCOME_BANNER="Live update from Azure Environment Variables!"
```

Click **Refresh Telemetry** on the dashboard to show the updated banner and reset container uptime.

### 2. Stream Live Request Logs (Azure Log Stream)

Enable container stdout logging once, then stream live traffic:

```bash
az webapp log config \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" \
  --docker-container-logging filesystem

az webapp log tail \
  --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME"
```

You can also view the same live stream in the Azure Portal under **Monitoring → Log stream**. Each page visit or click on **Refresh Telemetry** prints a line to `stdout`:

```text
[2026-12-14T10:35:19.123Z] GET /
```

## Environment Variables

| Variable | Source | Default |
| --- | --- | --- |
| `PORT` | Set automatically by Azure App Service | `8080` |
| `WEBSITE_SITE_NAME` | Set automatically by Azure App Service | `Local Dev Server` |
| `REGION_NAME` | Set automatically by Azure App Service | `Local Machine` |
| `WELCOME_BANNER` | Optional custom workshop message | `Welcome to our Azure App Service Live Demo!` |

## Cleanup

```bash
az group delete --name "$RESOURCE_GROUP" --yes --no-wait
```
