## 🧠 NVIDIAエンドポイントのCLIセットアップ方法

このプロキシでは、CLIを使って簡単にNVIDIAのモデルとAPIキーを設定できます。

---

### 🔹 初回セットアップ（対話形式）

以下のコマンドを実行します：

```bash
llm-proxy --change
```

その後、以下を入力します：

* **Model**（例）
  `mistralai/devstral-2-123b-instruct-2512`

* **API Key**（NVIDIAのキー）
  `sk-xxxxxxxx`

入力後、自動的に設定が保存され、プロキシが起動します。

---

### 🔹 コマンド一発で設定（おすすめ）

対話をスキップして、直接指定することもできます：

```bash
llm-proxy --provider nvidia \
  --model mistralai/devstral-2-123b-instruct-2512 \
  --key YOUR_API_KEY
```

---

### 🔹 通常起動

一度設定すれば、次回以降はこれだけでOK：

```bash
llm-proxy
```

👉 前回の設定（provider / model / APIキー）がそのまま使われます。

---

### 🔹 設定内容の保存場所

設定は以下に保存されます：

```
~/.llm-proxy.json
```

例：

```json
{
  "provider": "nvidia",
  "model": "mistralai/devstral-2-123b-instruct-2512",
  "api_key": "sk-xxxxx"
}
```

---

### ⚠️ 注意点

* NVIDIAを使う場合は **必ずAPIキーが必要**
* モデル名は正しいものを指定する必要があります
* APIキーを他人と共有しないでください

---

### 💡 よくあるミス

* ❌ モデル名が間違っている
* ❌ APIキーが無効
* ❌ プロキシを起動していない

---

これでCLIからNVIDIAエンドポイントを簡単にセットアップできます。
