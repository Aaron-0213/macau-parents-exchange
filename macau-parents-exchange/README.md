# 澳門爸媽二手衫免費交流｜童話小衣櫥

澳門爸媽免費二手衫交流網站，Pinterest 瀑布流＋童話背景（粉紅→粉藍→奶黃天空、彩虹、城堡、月亮、白雲、星星、蝴蝶、山丘）。

**組合：GitHub Pages（免費放前端，公開）＋ Supabase 免費版（登入＋共用資料庫＋圖片儲存）**

呢個組合嘅好處：前端唔使錢、公開連結人人開到；後端用 Supabase 免費版，唔使自己租伺服器、唔使自己寫後端。

---

## 免費額度（2026 年 Supabase 免費版大概）

| 項目 | 免費額度 |
|---|---|
| Supabase Project | 免費版可開 2 個 project |
| 資料庫 | 500 MB |
| 圖片儲存 Storage | 1 GB |
| Auth 會員 | 50,000 個每月活躍用戶 |
| GitHub Pages | 公開 repo 免費，無限流量（合理使用） |

對一個澳門爸媽交流站嚟講，呢啲額度好夠用。將來真係爆咗，先至需要升級（Supabase Pro 約 US$25/月）。

> 如果唔接 Supabase 會點？網站照開到，仲有齊 12 件示範衫、搜尋、篩選、登入、刊登、收藏 — 但頁頂會清楚寫住「示範模式」，所有資料只保存在開緊嗰部機嘅瀏覽器，換電話、清瀏覽器資料就唔見，唔會同步俾其他爸媽。

---

## 一步步開通（約 20–30 分鐘）

### a) 去 supabase.com 開免費 project

1. 開 [supabase.com](https://supabase.com)，撳 **Start your project**，用 GitHub 或 Google 登入（免費）。
2. 撳 **New project**，揀一個 Organisation（第一次會叫你開一個），填：
   - **Name**：例如 `macau-parents-exchange`
   - **Database Password**：自己設一個強密碼，記低佢（之後唔常用，但唔好唔見）。
   - **Region**：揀 **Singapore（新加坡）**，離澳門最近、最快。
3. 等 1–2 分鐘，project 開好。

### b) 在 SQL Editor 貼上 schema.sql，再貼 seed.sql

1. 入 project，左邊撳 **SQL Editor** → **New query**。
2. 開呢個 repo 嘅 `supabase/schema.sql`，成段複製貼入去，撳 **Run**。成功會見到 `Success. No rows returned`。
   - 呢段 SQL 會開 `profiles`、`items`、`favorites` 三張表，開 RLS（人人可讀物品、登入先可以刊登、只可以改刪自己嘅、收藏只屬於自己），仲會嘗試開 `item-images` bucket。
3. 再開一個 **New query**，貼入 `supabase/seed.sql`，撳 **Run**。
   - **注意：seed.sql 要先註冊一個帳戶先有用。** 佢會用你帳戶入面第一個註冊用戶做 12 件示範衫嘅物主。如果你未註冊過，會顯示提示而唔插入 — 咁就先去網站註冊一個帳戶，再重新執行一次 seed.sql。
   - 如果你唔想要示範衫，唔執行 seed.sql 都得，網站會由零開始。

### c) 在 Storage 開 item-images 公開 bucket

1. 左邊撳 **Storage** → **New bucket**。
2. **Name**：`item-images`（一定要呢個名，程式碼寫死咗）。
3. 剔 **Public bucket**（公開，咁其他人先睇到衫相），撳 **Create bucket**。
4. 如果 schema.sql 嗰陣已經成功開咗 bucket，呢步會話 bucket 已存在，唔使再開。
5. （可選）喺 **Storage → Policies** 睇下有冇 `item-images` 嘅公開讀取政策；schema.sql 已經幫你寫好，唔使人手再加。

### d) 複製 Project URL + anon key，填入 config.js

1. 左邊撳 **Settings（齒輪）→ API**。
2. 複製兩樣嘢：
   - **Project URL**：例如 `https://abcdefghijklm.supabase.co`
   - **anon public key**：好長嗰串 `eyJhbGciOi…`（**只用 anon key，千祈唔好用 service_role key**，嗰個係管理員匙，唔可以放喺前端）。
3. 開返呢個 repo，複製 `config.example.js` 做 `config.js`（如果已有，直接改佢），填入：
   ```js
   window.SUPABASE_CONFIG = {
     url: "https://你的project-ref.supabase.co",
     anonKey: "你的 anon public key"
   };
   ```
4. **唔好將填好咗嘅 `config.js` 推上公開 GitHub。** `.gitignore` 已經忽略咗佢。但係 GitHub Pages 部署要用到佢，點算？兩個做法，揀一個：
   - **簡單做法（啱啱開始）：** 直接將填好嘅 `config.js` 一齊推上 GitHub。anon key 本來就係公開得嘅（配合 RLS 先至安全），唔係密碼。呢個做法最簡單，部署即刻得。
   - **穩陣做法：** 用 GitHub Actions secret 喺部署嗰陣先產生 `config.js`（要改 `deploy.yml`，加一步寫檔）。如果你之後想咁做，話我知，我幫你改。

### e) 推上 GitHub，並在 Settings > Pages 選 GitHub Actions

1. 去 [github.com](https://github.com) 開一個新 repo，例如 `macau-parents-exchange`（Public，咁 GitHub Pages 先免費）。
2. 將呢個資料夾全部檔案推上去（第一次）：
   ```bash
   cd macau-parents-exchange
   git init
   git add .
   git commit -m "澳門爸媽二手衫免費交流第一版"
   git branch -M main
   git remote add origin https://github.com/你的用戶名/macau-parents-exchange.git
   git push -u origin main
   ```
   之後每次改完，`git add . && git commit -m "改咗啲嘢" && git push` 就會自動重新部署。
3. 去 repo 嘅 **Settings → Pages**，喺 **Build and deployment → Source** 揀 **GitHub Actions**（唔係 Deploy from a branch）。
4. 等 1–2 分鐘，Actions 跑完（綠剔），頁面頂部就會顯示公開連結。

### f) 得到公開連結

公開連結格式係：

```
https://<你的GitHub用戶名>.github.io/<repo名>/
```

例如用戶名係 `aaroncheong`，repo 係 `macau-parents-exchange`，連結就係：

```
https://aaroncheong.github.io/macau-parents-exchange/
```

將呢條連結發俾人就得，邊個開到，登入、刊登、收藏都會同步（因為已經接咗 Supabase）。

---

## 檔案一覽

| 檔案 | 用途 |
|---|---|
| `index.html` | 單頁前端：童話背景、瀑布流、搜尋、篩選、詳情、登入、刊登 |
| `app.js` | 全部程式邏輯：Supabase 連接、示範模式 fallback、收藏、刊登、上傳圖片 |
| `config.js` | Supabase 設定（填你嘅 URL + anon key；已喺 `.gitignore`） |
| `config.example.js` | 設定範本，唔填都得 |
| `supabase/schema.sql` | profiles / items / favorites 表＋RLS＋Storage 政策 |
| `supabase/seed.sql` | 12 件示範衫仔（半島／氹仔／路環，全部免費） |
| `.github/workflows/deploy.yml` | push 到 main 就自動部署去 GitHub Pages |
| `.gitignore` | 忽略已填嘅 `config.js` |

---

## 常見問題

**Q：未接 Supabase 嗰陣，登入係咪假嘅？**
A：係示範登入，頁頂會寫明。任何電郵＋密碼都入到，只係喺呢部機記住你。接通 Supabase 後就係真正註冊／登入。

**Q：上傳圖片失敗點算？**
A：程式會自動 fallback：Supabase 上傳失敗就用預設圖刊登，唔會成單刊登失敗；示範模式會將圖片轉做 data URL 存本地，相太大存唔到都會用預設圖。

**Q：有人刊登咗唔啱嘅嘢點算？**
A：而家版本冇管理員後台。你可以去 Supabase Dashboard → Table Editor → `items`，直接改 `status` 做其他值或者刪除嗰行。將來可以再加「檢舉」同管理員功能。

**Q：可唔可以改名、改色、加分類？**
A：可以。分類喺 `index.html` 同 `app.js` 嘅 `CATS` 入面改；顏色喺 `index.html` 頂部 `:root` 入面改；新增分類記得兩個地方一齊改。

**Q：Supabase 免費版會唔會突然停？**
A：免費 project 如果 7 日完全無人用過，Supabase 會自動暫停（pause），去 Dashboard 撳 Resume 就開返，資料唔會唔見。只要間唔中有人用，就唔會暫停。
