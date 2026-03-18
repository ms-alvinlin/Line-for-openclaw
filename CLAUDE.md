# LINE 智能客服系統 - Claude Code 指引

## 專案概覽

LINE Messaging API 智能客服後台，結合多種 LLM（大型語言模型）自動回覆、RAG 知識庫、管理後台。
詳細架構見 [docs/architecture.md](docs/architecture.md)。

---

## 技術棧

| 層級 | 技術 |
|------|------|
| **前端** | React 18、Vite 5、Tailwind CSS 3、Axios |
| **後端** | Node.js 18+、Express 4 |
| **資料庫** | PostgreSQL 14+、Knex.js（ORM + Migration）|
| **身份驗證** | JWT（7 天效期）、bcryptjs |
| **加密** | AES-256-GCM（Node.js crypto 模組）|
| **LLM 供應商** | Claude（Anthropic）、OpenAI、Gemini、自訂相容端點 |
| **RAG** | Google Gemini File Search API |
| **LINE 整合** | @line/bot-sdk（Messaging API）|
| **檔案上傳** | Multer + 本地儲存 |
| **日誌** | Winston |
| **安全性** | Helmet、CORS、express-rate-limit |
| **部署** | Cloudflare Tunnel（固定子網域）|

---

## 開發指令

```bash
# 後端（port 3000）
cd server && npm run dev          # nodemon 開發模式
cd server && npm run migrate      # 執行 Knex migration

# 前端（port 5173）
cd client && npm run dev          # Vite 開發模式
cd client && npm run build        # 生產建置

# 根目錄一次啟動前後端（需安裝 concurrently）
npm run dev
```

---

## 專案目錄結構

```
LineOpenclawClaude/
├── server/                          # Node.js + Express 後端
│   ├── src/
│   │   ├── index.js                 # Express 入口（port 3000）
│   │   ├── config/
│   │   │   ├── db.js                # Knex PostgreSQL 連線
│   │   │   ├── encryption.js        # AES-256-GCM 加解密工具
│   │   │   └── logger.js            # Winston 日誌
│   │   ├── routes/                  # API 路由定義
│   │   ├── controllers/             # 業務邏輯
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT 驗證中介層
│   │   │   ├── errorHandler.js      # 全域錯誤處理
│   │   │   └── loginRateLimit.js    # 登入速率限制
│   │   ├── services/
│   │   │   ├── settings.service.js  # DB 優先設定（60 秒快取）
│   │   │   ├── line.service.js      # LINE API 整合 + 訊息處理主邏輯
│   │   │   ├── rag.service.js       # Google File Search RAG
│   │   │   ├── rateLimit.service.js # 每位 LINE 用戶速率限制
│   │   │   ├── scheduler.service.js # 排程規則判斷
│   │   │   └── llm/
│   │   │       ├── factory.js           # LLM 供應商路由器
│   │   │       ├── claude.provider.js   # Anthropic Claude
│   │   │       ├── openai.provider.js   # OpenAI + Gemini
│   │   │       └── custom.provider.js   # 自訂 OpenAI 相容端點
│   │   └── migrations/              # Knex DB Migration 腳本
│   ├── uploads/
│   │   ├── media/                   # LINE 用戶上傳的媒體檔案
│   │   └── knowledge/               # RAG 用 PDF 知識庫
│   ├── package.json
│   ├── knexfile.js
│   └── .env.example
├── client/                          # React 18 + Vite 前端
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx                  # 路由 + AuthProvider
│   │   ├── pages/                   # 各頁面元件
│   │   ├── components/
│   │   │   └── Layout.jsx           # 側邊欄導覽
│   │   ├── services/
│   │   │   └── api.js               # Axios + JWT 攔截器
│   │   └── hooks/
│   │       └── useAuth.jsx          # Auth Context
│   ├── package.json
│   ├── vite.config.js               # Vite + API Proxy
│   └── dist/                        # 生產建置輸出
├── docs/                            # 技術文件
│   ├── architecture.md
│   ├── database.md
│   ├── setup.md
│   ├── api.md
│   ├── troubleshooting.md
│   └── todo.md
├── package.json                     # 根目錄腳本
└── README.md
```

---

## 功能清單

### 已完成功能（36 項）
- LINE Webhook 接收 + HMAC-SHA256 簽章驗證
- 多 LLM 自動回覆（Gemini / OpenAI / Claude / 自訂端點）
- RAG 知識庫（PDF 上傳 + Google File Search）
- 每位用戶 AI / 人工切換模式
- 訊息記錄 + CSV 匯出（含 BOM 支援 Excel UTF-8）
- 排程式服務時段（依星期幾 + 時間範圍）
- 管理員 JWT 登入 + bcrypt 密碼雜湊
- 系統設定 UI（API Key、LINE 憑證、LLM 參數）
- AES-256-GCM 加密敏感設定
- DB 優先設定模式（60 秒快取）
- Cloudflare Tunnel 整合（固定子網域）
- React SPA + Express 靜態檔案服務
- 六步驟初始設定精靈（含管理員帳號建立）
- IP 速率限制（登入 / 註冊）
- 每位 LINE 用戶 AI 回覆速率限制
- 密碼管理（首次登入強制更改）
- Dashboard 今日統計 + 7 天趨勢圖（Recharts）
- 全域 AI 開關
- LINE 訊息配額查詢
- Webhook 非同步處理（立即回 200，背景處理訊息）
- RAG File Search Store 自動建立（填入名稱自動對應 resource name）
- Webhook URL 可設定（`webhook_base_url`，不再寫死）
- 訊息紀錄頁「清除對話記憶」（支援單一用戶或全部）
- 帳號設定頁（修改 Email、名稱、密碼）

### 規劃中功能（4 項）
- 管理員在 UI 中手動回覆用戶
- WebSocket 即時更新
- 多管理員 + 角色權限系統
- Docker + CI/CD 部署

---

## 資料庫 Schema

### `users` — 管理員帳號
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | integer PK | 自動遞增 |
| email | varchar unique | 登入帳號 |
| password_hash | varchar | bcrypt 雜湊（salt 10）|
| name | varchar | 顯示名稱（可選）|
| requires_password_change | boolean | 預設 false，首次登入設為 true |
| created_at / updated_at | timestamp | |

預設帳號：`admin@example.com` / `admin123456`（首次登入需更改密碼）

---

### `line_users` — LINE 機器人用戶
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | integer PK | |
| line_user_id | varchar unique | LINE UID |
| display_name / picture_url | varchar | LINE 個人資料 |
| mode | enum | `ai`（預設）或 `manual` |
| is_active | boolean | 是否啟用（停用則不回覆）|
| note | text | 管理員備註 |
| first_message_at / last_message_at | timestamp | |

---

### `messages` — 所有對話記錄
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | integer PK | |
| line_user_id | varchar | LINE UID |
| direction | enum | `inbound`（用戶發送）/ `outbound`（機器人回覆）|
| message_type | enum | `text` / `image` / `video` / `audio` / `sticker` / `file` |
| content | text | 文字內容（可為 null）|
| media_url | varchar | 本地媒體路徑 |
| reply_source | enum | `ai` / `manual` / `system` |
| ai_model_used | varchar | 使用的 AI 模型名稱 |
| line_message_id | varchar | LINE 原始訊息 ID |
| created_at | timestamp | |

---

### `schedule_rules` — AI 服務時段規則
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | integer PK | |
| day_of_week | integer | 0（週日）～6（週六）|
| start_time / end_time | time | 開始 / 結束時間 |
| is_enabled | boolean | 是否啟用 |
| created_at | timestamp | |

> 無任何規則 = 全天候 24/7 服務

---

### `system_settings` — 系統設定鍵值表
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | integer PK | |
| key | varchar unique | 設定鍵名 |
| value | text | 設定值（敏感值為加密後字串）|
| description | text | 說明 |
| updated_at | timestamp | |

主要設定鍵：`global_ai_enabled`、`llm_provider`、`llm_api_key`（加密）、`llm_model`、`llm_system_prompt`、`line_channel_secret`（加密）、`line_channel_access_token`（加密）、`google_file_search_api_key`（加密）、`google_file_search_store_name`、`rate_limit_window_minutes`、`rate_limit_max_messages`

---

### `uploaded_files` — 知識庫文件
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | integer PK | |
| original_name | varchar | 原始檔名 |
| stored_path | varchar | 本地路徑 |
| file_size | integer | 位元組 |
| mime_type | varchar | MIME 類型 |
| google_file_id | varchar | Google File Search 文件 ID |
| status | enum | `processing` / `ready` / `error` |
| uploaded_by | integer FK | 上傳的管理員 ID |
| created_at | timestamp | |

---

## 程式運作邏輯

### LINE 訊息處理流程

```mermaid
sequenceDiagram
    participant U as LINE 用戶
    participant L as LINE Platform
    participant W as Webhook (Express)
    participant S as line.service.js
    participant LLM as LLM Provider
    participant RAG as Google RAG

    U->>L: 傳送訊息
    L->>W: POST /api/webhook/line
    W->>W: 驗證 HMAC-SHA256 簽章
    W-->>L: 200 OK（立即回應）
    W->>S: handleMessageEvent()（非同步）
    S->>S: 下載媒體 / 更新用戶資料
    S->>S: 儲存 inbound 訊息
    S->>S: 檢查 AI 是否應回覆（4 條件）
    S->>S: 檢查速率限制
    S->>L: 顯示「輸入中...」動畫
    S->>S: 取得最近 20 則對話歷史
    S->>RAG: 搜尋相關知識庫內容
    RAG-->>S: 回傳相關文字段落
    S->>LLM: generateReply()（含歷史 + RAG 上下文）
    LLM-->>S: AI 回覆文字
    S->>L: 傳送回覆給用戶
    S->>S: 儲存 outbound 訊息
```

### AI 回覆判斷條件（4 項全需通過）

```mermaid
flowchart TD
    A[收到訊息] --> B{全域 AI 開關}
    B -->|關閉| Z[不回覆]
    B -->|開啟| C{排程時段}
    C -->|不在服務時間| Z
    C -->|在服務時間| D{用戶模式}
    D -->|manual 模式| Z
    D -->|ai 模式| E{用戶 is_active}
    E -->|false| Z
    E -->|true| F{速率限制}
    F -->|超過限制| G[回覆超量提示]
    F -->|未超過| H[呼叫 LLM 產生回覆]
```

### LLM 供應商路由

```mermaid
flowchart LR
    F[llm/factory.js] --> |provider=claude| C[claude.provider.js]
    F --> |provider=openai| O[openai.provider.js]
    F --> |provider=gemini| O
    F --> |provider=minimax| O
    F --> |provider=custom| CU[custom.provider.js]
    C --> A[Anthropic SDK]
    O --> OA[OpenAI SDK]
    CU --> OA
```

### 設定讀取優先順序

```mermaid
flowchart LR
    A[呼叫 getSetting] --> B{DB system_settings}
    B -->|有值| C[解密後回傳]
    B -->|無值| D{.env 環境變數}
    D -->|有值| E[回傳 env 值]
    D -->|無值| F[回傳 null]
```

---

## 安裝與啟動

### 前置需求
- Node.js 18+
- PostgreSQL 14+
- LINE Developers 帳號（取得 Channel Secret + Access Token）
- 至少一個 LLM API Key（Claude / OpenAI / Gemini）
- 公開 HTTPS URL（建議使用 Cloudflare Tunnel）

### 安裝步驟

```bash
# 1. 複製環境設定
cp server/.env.example server/.env

# 2. 編輯必要環境變數
# DATABASE_URL=postgresql://user:pass@localhost:5432/line_cs
# JWT_SECRET=<至少 32 字元的隨機字串>
# ENCRYPTION_KEY=<64 字元 hex（32 bytes）>

# 3. 安裝後端依賴
cd server && npm install

# 4. 執行資料庫 Migration
npm run migrate

# 5. 安裝前端依賴
cd ../client && npm install

# 6. 啟動後端（開發模式）
cd ../server && npm run dev

# 7. 啟動前端（開發模式）
cd ../client && npm run dev

# 8. 瀏覽器開啟 http://localhost:5173/setup
#    依照六步驟精靈完成初始設定
```

### ⚠️ 重要：Onboarding 流程（初次部署必讀）

Migration 只建立資料表，**不會預先建立管理員帳號**。初次部署必須透過 Setup 精靈完成初始化：

```
瀏覽器開啟 http://localhost:5173/setup
```

精靈共六步驟：

| 步驟 | 內容 | 說明 |
|------|------|------|
| Step 1 | 環境檢查 | 確認資料庫連線、.env 必填項是否齊全 |
| **Step 2** | **管理員帳號** | **填入自訂 Email 及密碼，系統建立首位管理員** |
| Step 3 | LINE 串接 | 填入 Channel Secret + Access Token，即時測試連線 |
| Step 4 | AI 模型 | 選擇 LLM 供應商，填入 API Key |
| Step 5 | RAG 知識庫 | 填入 Google AI API Key 及知識庫 Store 名稱（選填）|
| Step 6 | 完成 | 確認所有設定，進入管理後台 |

> **注意**：Step 2 是唯一建立管理員的入口。若跳過精靈直接使用系統，將無法登入。
> 若因特殊原因需要繞過精靈（如 CI/CD 自動化部署），可用以下指令手動建立管理員：
>
> ```bash
> cd server && node -e "
> const bcrypt = require('bcryptjs');
> const knex = require('./src/config/db.js');
> bcrypt.hash('your-password', 10).then(hash =>
>   knex('users').insert({ email: 'your@email.com', password_hash: hash, name: 'Admin', requires_password_change: false, created_at: new Date(), updated_at: new Date() })
>   .then(() => { console.log('Done'); knex.destroy(); })
> );
> "
> ```

### 帳號管理

登入後可在側邊欄底部點擊帳號名稱進入 **「帳號設定」**（`/account`）：

- **修改顯示名稱**：直接儲存，無需驗證
- **修改 Email**：需輸入目前密碼確認身份，並確保 Email 唯一
- **修改密碼**：需輸入目前密碼驗證

> 首次登入後若 `requires_password_change = true`，系統會強制跳轉至 `/change-password` 修改密碼後才能進入後台。

### 生產部署

```bash
# 建置前端
cd client && npm run build

# 後端會自動從 client/dist 服務靜態檔案
cd server && node src/index.js
```

### Cloudflare Tunnel 設定（推薦）

```bash
# 安裝 cloudflared
cloudflared tunnel login
cloudflared tunnel create line-bot

# 設定路由（config.yml）
# url: http://localhost:3000
# tunnel: <tunnel-id>

# LINE Webhook URL 格式：
# https://your-domain.com/api/webhook/line
```

---

## API 端點摘要

| 方法 | 路由 | 說明 | 需要認證 |
|------|------|------|----------|
| POST | `/api/auth/register` | 建立管理員帳號 | 否 |
| POST | `/api/auth/login` | 登入取得 JWT | 否 |
| GET | `/api/auth/me` | 取得目前用戶資訊 | 是 |
| GET | `/api/setup/status` | 檢查設定完整度 | 否 |
| POST | `/api/setup/initialize` | 批次儲存初始設定 | 是 |
| POST | `/api/webhook/line` | 接收 LINE 事件 | 否（簽章驗證）|
| GET | `/api/line-users` | 分頁用戶列表 | 是 |
| PATCH | `/api/line-users/:id/mode` | 切換 ai/manual 模式 | 是 |
| PATCH | `/api/line-users/:id/note` | 更新備註 | 是 |
| GET | `/api/messages` | 分頁訊息記錄 | 是 |
| GET | `/api/messages/export` | CSV 匯出 | 是 |
| GET | `/api/messages/dashboard` | Dashboard 統計 | 是 |
| GET | `/api/settings` | 所有設定（遮蔽加密值）| 是 |
| PATCH | `/api/settings/:key` | 更新單一設定 | 是 |
| GET | `/api/settings/llm/test` | 測試 LLM 連線 | 是 |
| GET | `/api/settings/line/test` | 取得 BOT 資訊 | 是 |
| GET | `/api/settings/line/quota` | 查詢訊息配額 | 是 |
| GET | `/api/schedules` | 排程規則列表 | 是 |
| POST | `/api/schedules` | 新增排程規則 | 是 |
| PATCH | `/api/schedules/:id` | 更新排程規則 | 是 |
| DELETE | `/api/schedules/:id` | 刪除排程規則 | 是 |
| GET | `/api/files` | 知識庫文件列表 | 是 |
| POST | `/api/files/upload` | 上傳 PDF | 是 |
| DELETE | `/api/files/:id` | 刪除 PDF | 是 |
| POST | `/api/files/test-query` | 測試 RAG + LLM | 是 |

---

## 關鍵約定

- **設定優先順序**：DB（system_settings）→ .env 環境變數
- **敏感欄位**：API Key、LINE 憑證使用 AES-256-GCM 加密存入 DB
- **LLM Provider**：gemini / openai / custom 共用 openai.provider.js，claude 用獨立 provider
- **前端 Proxy**：`/api` 請求自動轉發到 `http://localhost:3000`
- **Webhook 非同步**：Webhook 端點立即回 200，訊息處理在背景非同步執行
- **RAG 中文檔名**：上傳前複製到 /tmp 使用 ASCII 檔名，避免 Google API 錯誤
- **快取失效**：每次透過 API 更新設定後自動清除 settings.service.js 快取

---

## 安全性

### 加密設定
- 格式：`<iv_hex>:<authTag_hex>:<ciphertext_hex>`（12 bytes IV + 16 bytes auth tag）
- 加密的鍵名：`llm_api_key`、`google_file_search_api_key`、`line_channel_secret`、`line_channel_access_token`

### 速率限制
- 登入：每 IP 15 分鐘內最多 10 次
- 註冊：每 IP 1 小時內最多 3 次
- LINE 用戶 AI 回覆：可設定（預設 5 分鐘內 10 則）

### 環境變數安全
- `JWT_SECRET`：**必須更改**，系統啟動時若使用預設值會拒絕啟動
- `ENCRYPTION_KEY`：64 字元 hex，**必須備份**，遺失則無法解密已儲存的設定

---

## 多國語系支援

目前**不包含**正式的 i18n 多國語系框架（無 i18next / react-intl 等）。

- 前端 UI 文字目前**混用繁體中文與英文**（以中文為主）
- 後端 API 回應訊息為英文
- 系統提示（system prompt）可在設定頁面自由輸入任何語言
- LINE 用戶顯示名稱支援任意 Unicode（含中文、日文等）
- RAG 搜尋支援中文內容，但上傳時需處理中文檔名（自動轉換）

---

## 可擴充 / 可移除選項

### 後端可擴充項目
| 項目 | 說明 |
|------|------|
| 新增 LLM 供應商 | 在 `server/src/services/llm/` 新增 provider 檔案，並在 `factory.js` 加入路由 |
| 新增 Webhook 事件類型 | 在 `webhook.controller.js` 的 `handleWebhook()` 增加事件處理邏輯 |
| 新增設定鍵 | 在 `system_settings` 表插入新鍵，並在 `settings.service.js` 的加密鍵列表中視需要加入 |
| 更換 RAG 服務 | 替換 `rag.service.js`，保持 `searchContext()` 介面不變即可 |
| 新增 Migration | 在 `server/src/migrations/` 新增 Knex migration 檔案 |

### 後端可移除項目
| 項目 | 說明 |
|------|------|
| RAG 服務 | 移除 `rag.service.js`，在 `line.service.js` 跳過 RAG 搜尋步驟 |
| 速率限制 | 移除 `rateLimit.service.js`，在 `line.service.js` 跳過速率限制檢查 |
| 排程服務 | 移除 `scheduler.service.js`，在 `shouldAIReply()` 視為永遠在服務時間內 |
| 媒體下載 | 在 `handleMessageEvent()` 跳過 `downloadMedia()` |

### 前端可擴充項目
| 項目 | 說明 |
|------|------|
| 新增頁面 | 在 `client/src/pages/` 新增元件，並在 `App.jsx` 加入路由 |
| 新增側邊欄連結 | 修改 `Layout.jsx` |
| 即時更新 | 在 `api.js` 加入 WebSocket / SSE 連線邏輯 |
| 手動回覆 | 需同時新增後端 API 端點與前端 UI 元件 |

### 前端可移除項目
| 項目 | 說明 |
|------|------|
| Dashboard 頁面 | 移除 `Dashboard.jsx` 及對應路由，不影響核心功能 |
| Knowledge 頁面 | 移除 `Knowledge.jsx`，需同時停用後端 RAG 服務 |
| Schedules 頁面 | 移除 `Schedules.jsx`，後端排程服務維持 24/7 運作 |

---

## 應用場景

1. **中小企業 LINE 客服自動化**：自動回答常見問題，減少人工成本
2. **知識庫問答機器人**：上傳產品手冊 / FAQ PDF，AI 依內容回覆用戶
3. **人機協作客服**：預設 AI 自動回覆，特殊案例切換人工模式
4. **限時服務機器人**：設定服務時段，非營業時間不回覆或回覆說明
5. **多 LLM 實驗平台**：可自由切換 Claude / OpenAI / Gemini / 自訂模型，比較回覆品質
6. **企業內部 AI 助手**：透過 LINE 群組提供員工 AI 查詢服務

---

## 故障排除快速參考

詳見 [docs/troubleshooting.md](docs/troubleshooting.md)。

| 問題 | 快速解法 |
|------|---------|
| Webhook 驗證失敗 | 確認 `line_channel_secret` 與 LINE 後台一致；確認 raw body 未被 JSON 解析器處理 |
| 排程時段不作用 | 檢查伺服器時區，確認 `schedule_rules` 表有資料且 `is_enabled=true` |
| RAG 中文檔名錯誤 | 系統已自動處理，若仍出錯請確認 `/tmp` 目錄有寫入權限 |
| LLM 無回覆 | 先用「測試 LLM 連線」確認 API Key 正確；確認 `global_ai_enabled=true` |
| CSV 匯出亂碼 | 使用 Excel「資料 > 從文字/CSV 匯入」並選擇 UTF-8，或確認匯出含 BOM |
| 速率限制誤觸 | 調整 `rate_limit_window_minutes` 與 `rate_limit_max_messages` 設定 |

---

## 本機部署實際執行紀錄（2026-03-18）

### 環境資訊
- OS：Fedora 42（Linux 6.15.3）
- Node.js：v22.22.0（dnf install nodejs）
- PostgreSQL：17.5（已預先安裝並運行）
- 部署主機：alvinlin@localhost

### 步驟一：建立 PostgreSQL 資料庫
以 postgres superuser 執行：
```sql
CREATE DATABASE line_cs OWNER alvinlin;
GRANT ALL PRIVILEGES ON DATABASE line_cs TO alvinlin;
```

### 步驟二：建立 server/.env
```bash
cp server/.env.example server/.env
```
重要設定：
- `DATABASE_URL=postgresql://alvinlin@localhost/line_cs?host=/tmp`（Unix socket，peer auth，不需密碼）
- `JWT_SECRET`：以 `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"` 產生
- `ENCRYPTION_KEY`：以 `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` 產生

### 步驟三：安裝依賴並執行 Migration
```bash
cd server && npm install
npm run migrate          # 執行 7 個 migrations
cd ../client && npm install
```

### 步驟四：建立預設管理員帳號（Migration 未包含 seed）
```bash
cd server && node -e "
const bcrypt = require('bcryptjs');
const knex = require('./src/config/db.js');
async function seed() {
  const hash = await bcrypt.hash('admin123456', 10);
  await knex('users').insert({
    email: 'admin@example.com',
    password_hash: hash,
    name: 'Admin',
    requires_password_change: true,
    created_at: new Date(),
    updated_at: new Date()
  });
  console.log('Admin user created.');
  await knex.destroy();
}
seed().catch(e => { console.error(e); process.exit(1); });
"
```

### 步驟五：程式碼修正

**修正1：openai.provider.js — max_tokens 過小導致回覆截斷**
- 檔案：`server/src/services/llm/openai.provider.js:30`
- 將 `max_tokens: 1024` 改為 `max_tokens: 8192`

**修正2：Settings.jsx — Webhook URL 寫死為舊網域**
- 檔案：`client/src/pages/Settings.jsx:144`
- 將 `https://line-bot.openclaw-gb.com` 全部替換為 `https://linebot.jacquesblog.com`
- 共三處：`productionWebhookUrl`、LineTutorial 說明文字（×2）

### 步驟六：設定 Cloudflare Tunnel
```bash
# 下載 cloudflared
curl -Lo ~/.ngrok/cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x ~/.ngrok/cloudflared

# 登入並建立 tunnel
~/.ngrok/cloudflared tunnel login
~/.ngrok/cloudflared tunnel create line-bot
# Tunnel ID: e2c6af1a-3748-424b-846e-faead38a2ac3

# 設定 DNS CNAME
~/.ngrok/cloudflared tunnel route dns line-bot linebot.jacquesblog.com
```

`~/.cloudflared/config.yml` 內容：
```yaml
tunnel: e2c6af1a-3748-424b-846e-faead38a2ac3
credentials-file: /home/alvinlin/.cloudflared/e2c6af1a-3748-424b-846e-faead38a2ac3.json

ingress:
  - hostname: linebot.jacquesblog.com
    service: http://localhost:3000
  - service: http_status:404
```

### 步驟七：設定 cloudflared 開機自動啟動
```bash
# 建立 systemd user service
mkdir -p ~/.config/systemd/user
# 寫入 ~/.config/systemd/user/cloudflared.service（內容見下）

systemctl --user daemon-reload
systemctl --user enable cloudflared
systemctl --user start cloudflared
loginctl enable-linger alvinlin   # 登出後仍持續運行
```

`cloudflared.service` 內容：
```ini
[Unit]
Description=Cloudflare Tunnel
After=network-online.target

[Service]
ExecStart=/home/alvinlin/.ngrok/cloudflared tunnel run line-bot
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=default.target
```

### LLM 設定（管理後台 system_settings）
- `llm_provider`：`gemini`
- `llm_model`：`gemini-2.5-flash`（gemini-2.0-flash 免費額度為 0）
- `llm_api_key`：Google AI Studio 免費 API Key

### 對外 Webhook URL
```
https://linebot.jacquesblog.com/api/webhook/line
```

---

## 後續功能修改紀錄

### 修改A：RAG File Search Store 自動建立對應機制

**問題**：`google_assistant_id` 原為 OpenAI Assistant ID 欄位，被改用存 Google File Search Store resource name，但 UI 要求使用者手填 `fileSearchStores/xxx` 格式，且沒有自動建立邏輯。

**修改內容**：
1. 新增 Migration `20260318_01_add_rag_store_display_name.js`
   - 新增 `google_file_search_store_display_name` 設定鍵（使用者填入友善名稱）
2. `settings.controller.js`：攔截 `google_file_search_store_display_name` 儲存時
   - 呼叫 Google API 列出現有 stores，找到同名則直接使用
   - 找不到則自動建立新 store
   - 將 resource name（`fileSearchStores/xxx`）存入 `google_assistant_id`（系統管理）
3. `settings.service.js`：新增 `setSetting(key, value)` 函式
4. `rag.service.js`：移除 `ensureFileSearchStore`，直接使用 `google_assistant_id`（永遠是 resource name）
5. `Settings.jsx`：
   - 「File Search Store 名稱」輸入框改綁 `google_file_search_store_display_name`
   - 新增唯讀欄位顯示 `google_assistant_id`（系統自動填入）

**DB 設定對應**：
| key | 說明 | 範例值 |
|-----|------|--------|
| `google_file_search_store_display_name` | 使用者填的名稱 | `my-knowledge-base` |
| `google_assistant_id` | 系統解析的 resource name | `fileSearchStores/myknowledgebase-e82o1is5ks5g` |

---

### 修改B：Webhook URL 改為可設定

**問題**：Webhook URL 寫死在 `Settings.jsx`，換網域需改程式碼。

**修改內容**：
1. 新增 Migration `20260318_02_add_webhook_base_url.js`
   - 新增 `webhook_base_url` 設定鍵（例如 `https://linebot.jacquesblog.com`）
2. `Settings.jsx`：
   - 新增「對外網域」可編輯輸入欄位，儲存至 `webhook_base_url`
   - Webhook URL 改為唯讀自動合成：`{webhook_base_url}/api/webhook/line`
   - 移除 hardcode 的 `productionWebhookUrl` 和 `isLocalDev` 判斷邏輯
   - 教學說明文字改為動態顯示

---

### 修改C：訊息紀錄頁面新增「清除對話記憶」

**問題**：無法從 UI 清除用戶對話歷史，只能手動下 SQL。

**修改內容**：
1. `messages.controller.js`：新增 `clearMemory` 函式
   - `DELETE /api/messages/memory?line_user_id=xxx`：清除指定用戶
   - `DELETE /api/messages/memory`（不帶參數）：清除所有用戶
2. `messages.routes.js`：新增 `router.delete('/memory', clearMemory)`
3. `Messages.jsx`：
   - 新增「清除記憶」按鈕（紅色），位於頁面右上角
   - 若有選擇用戶：顯示「清除該用戶記憶」，僅刪除該用戶記錄
   - 若未選擇用戶：顯示「清除全部記憶」，刪除所有記錄
   - 執行前彈出確認對話框，顯示影響範圍

**API**：
```
DELETE /api/messages/memory                    # 清除所有用戶
DELETE /api/messages/memory?line_user_id=Uxx   # 清除指定用戶
回傳：{ deleted: <刪除筆數> }
```
