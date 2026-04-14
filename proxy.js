#!/usr/bin/env node

const express = require("express");
const axios = require("axios");
const fs = require("fs");
const os = require("os");
const path = require("path");

// ---- config path (global) ----
const CONFIG_FILE = path.join(os.homedir(), ".llm-proxy.json");

function loadConfig() {
  if (!fs.existsSync(CONFIG_FILE)) return {};
  return JSON.parse(fs.readFileSync(CONFIG_FILE));
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2));
}

let config = loadConfig();

// ---- CLI args ----
const args = process.argv.slice(2);

function getArg(name) {
  const index = args.indexOf(name);
  return index !== -1 ? args[index + 1] : null;
}

const change = args.includes("--change");
const newModel = getArg("--model");
const newKey = getArg("--key");
const newProvider = getArg("--provider");
const lmstudioUrl = getArg("--lmstudio");

// ---- defaults ----
if (!config.provider) config.provider = "nvidia";
if (!config.lmstudio_url) config.lmstudio_url = "http://192.168.0.194:1234/v1";

// ---- handle config ----
if (change || newModel || newKey || newProvider || lmstudioUrl || !config.model) {
  if (newModel) config.model = newModel;
  if (newKey) config.api_key = newKey;
  if (newProvider) config.provider = newProvider;
  if (lmstudioUrl) config.lmstudio_url = lmstudioUrl;

  if (!config.model && config.provider === "nvidia") {
    const readline = require("readline").createInterface({
      input: process.stdin,
      output: process.stdout
    });

    readline.question("Model: ", (model) => {
      readline.question("API Key: ", (key) => {
        config.model = model;
        config.api_key = key;
        saveConfig(config);
        readline.close();
        startServer();
      });
    });
  } else {
    saveConfig(config);
    startServer();
  }
} else {
  startServer();
}

// ---- server ----
function startServer() {
  const app = express();
  app.use(express.json());

  app.post("/v1/chat/completions", async (req, res) => {
    try {
      const body = req.body;

      let url;
      let headers = {
        "Content-Type": "application/json"
      };

      // ---- route based on provider ----
if (config.provider === "nvidia") {
  const baseURL = "https://integrate.api.nvidia.com/v1";

  url = `${baseURL}/chat/completions`;

  headers.Authorization = `Bearer ${config.api_key}`;

  body.model = config.model;
  body.temperature = body.temperature ?? 0.15;
  body.top_p = body.top_p ?? 0.95;
  body.max_tokens = body.max_tokens ?? 8192;
}

      if (config.provider === "lmstudio") {
        url = `${config.lmstudio_url}/chat/completions`;
        // LM Studio doesn't need API key
      }

      const response = await axios({
        method: "post",
        url,
        headers,
        data: body,
        responseType: "stream"
      });

      response.data.pipe(res);
    } catch (err) {
  console.error("❌ ERROR:");

  if (err.response) {
    // Try to extract safe data
    try {
      let data = err.response.data;

      // If it's a stream, convert to string
      if (typeof data.pipe === "function") {
        let chunks = [];
        data.on("data", chunk => chunks.push(chunk));
        data.on("end", () => {
          const text = Buffer.concat(chunks).toString();
          console.error(text);
          res.status(500).send(text);
        });
        return;
      }

      console.error(data);
      return res.status(500).send(typeof data === "object" ? JSON.stringify(data) : data);

    } catch (e) {
      console.error("Fallback error:", e);
    }
  }

  // fallback
  console.error(err.message);
  res.status(500).send(err.message);
}
  });

  // ---- runtime switch ----
  app.post("/switch", (req, res) => {
    const { model, api_key, provider, lmstudio_url } = req.body;

    if (model) config.model = model;
    if (api_key) config.api_key = api_key;
    if (provider) config.provider = provider;
    if (lmstudio_url) config.lmstudio_url = lmstudio_url;

    saveConfig(config);

    res.json({ status: "updated", config });
  });

  app.listen(6979, () => {
    console.log(" LLM Proxy running on http://localhost:6979");
    console.log(" Provider:", config.provider);

    if (config.provider === "nvidia") {
      console.log(" Model:", config.model);
    }

    if (config.provider === "lmstudio") {
      console.log(" LM Studio:", config.lmstudio_url);
    }
  });
}