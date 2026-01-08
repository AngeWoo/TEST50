# 問卷回饋系統 - 部署說明

## 📁 檔案說明

| 檔案 | 說明 |
|------|------|
| `index.html` | 前端問卷填寫頁面 |
| `stats.html` | 統計結果檢視頁面 |
| `google-apps-script.js` | Google Apps Script 後端程式碼 |

---

## 🚀 部署步驟

### 步驟一：設定 Google Sheets 後端

1. **建立 Google Sheets**
   - 前往 [Google Sheets](https://sheets.google.com)
   - 建立新的空白試算表
   - 為試算表命名（例如：「問卷回饋資料」）

2. **開啟 Apps Script 編輯器**
   - 在試算表中，點選上方選單 `擴充功能` → `Apps Script`
   - 這會開啟 Apps Script 編輯器

3. **貼上後端程式碼**
   - 刪除編輯器中的預設程式碼
   - 複製 `google-apps-script.js` 的全部內容
   - 貼上到編輯器中
   - 按 `Ctrl + S` 儲存

4. **部署為網頁應用程式**
   - 點選右上角的 `部署` → `新增部署作業`
   - 在「選取類型」點選齒輪圖示 ⚙️，選擇 `網頁應用程式`
   - 設定以下選項：
     - **說明**：問卷回饋系統 API
     - **執行身分**：我 (your email)
     - **誰可以存取**：所有人
   - 點選 `部署`

5. **取得 API URL**
   - 部署成功後，會顯示「網頁應用程式網址」
   - **複製這個網址**，稍後需要貼到前端 HTML 中
   - 網址格式類似：`https://script.google.com/macros/s/AKfy...xyz/exec`

6. **授權應用程式**（首次部署時）
   - 點選 `授權存取`
   - 選擇您的 Google 帳戶
   - 點選 `進階` → `前往 (專案名稱)（不安全）`
   - 點選 `允許`

---

### 步驟二：設定前端 HTML

1. **修改 index.html**
   - 開啟 `index.html`
   - 找到這一行（約在第 170 行）：
     ```javascript
     const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL';
     ```
   - 將 `YOUR_GOOGLE_APPS_SCRIPT_URL` 替換成您剛才複製的網址

2. **修改 stats.html**
   - 開啟 `stats.html`
   - 找到這一行（約在第 240 行）：
     ```javascript
     const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL';
     ```
   - 同樣替換成您的 Apps Script 網址

---

### 步驟三：部署到 GitHub Pages

1. **建立 GitHub Repository**
   - 前往 [GitHub](https://github.com)
   - 點選右上角 `+` → `New repository`
   - 輸入 Repository 名稱（例如：`survey-feedback`）
   - 選擇 `Public`
   - 點選 `Create repository`

2. **上傳檔案**
   - 在新建的 Repository 頁面
   - 點選 `uploading an existing file`
   - 將 `index.html` 和 `stats.html` 拖曳上傳
   - 填寫 Commit 訊息，點選 `Commit changes`

3. **啟用 GitHub Pages**
   - 進入 Repository 的 `Settings`
   - 左側選單點選 `Pages`
   - 在 Source 區塊：
     - 選擇 `Deploy from a branch`
     - Branch 選擇 `main`
     - 資料夾選擇 `/ (root)`
   - 點選 `Save`

4. **取得網站網址**
   - 等待約 1-2 分鐘
   - 重新整理 Pages 設定頁面
   - 會看到：「Your site is live at `https://您的帳號.github.io/survey-feedback/`」
   - 這就是您的問卷網址！

---

## 🔗 網址說明

部署完成後，您會有以下網址：

| 用途 | 網址 |
|------|------|
| 填寫問卷 | `https://您的帳號.github.io/survey-feedback/index.html` |
| 查看統計 | `https://您的帳號.github.io/survey-feedback/stats.html` |
| Google Sheets | 您建立的試算表（存放原始資料）|

---

## ⚠️ 注意事項

### 關於 Windows 登入帳號

基於瀏覽器安全性限制，網頁無法直接取得用戶的 Windows 登入帳號。本系統採用以下替代方案：
- 用戶首次使用時輸入自己的帳號/姓名
- 使用 localStorage 記住用戶，下次自動填入
- 用戶可隨時修改帳號

### CORS 說明

- 前端使用 `mode: 'no-cors'` 提交資料
- 這是 GitHub Pages 到 Google Apps Script 的標準做法
- 提交後無法取得回應，但資料會正常寫入

### 更新部署

如果您修改了 Google Apps Script 程式碼：
1. 儲存變更
2. 點選 `部署` → `管理部署作業`
3. 點選右上角鉛筆圖示 ✏️
4. 版本選擇 `建立新版本`
5. 點選 `部署`

**注意：URL 不會改變，無需更新前端**

---

## 📊 Google Sheets 資料結構

系統會自動建立工作表「問卷回覆」，包含以下欄位：

| 欄位 | 說明 |
|------|------|
| A - 時間戳記 | 提交時間 |
| B - 用戶帳號 | 填寫者帳號/姓名 |
| C - 問題1 | 第一題回答 |
| D - 問題2 | 第二題回答 |
| E - 問題3 | 第三題回答 |

---

## 🛠️ 自訂修改

### 修改問題內容

在 `index.html` 中找到 `question-group` 區塊，修改 `<label>` 內的文字：

```html
<div class="question-group">
    <label>
        <span class="q-number">1</span>
        您的新問題內容
    </label>
    <textarea id="q1" ...></textarea>
</div>
```

同時記得更新 `stats.html` 中對應的問題標題。

### 增加問題數量

1. 在 `index.html` 新增 question-group
2. 在 `stats.html` 新增對應的 question-section
3. 修改 `google-apps-script.js` 中的欄位處理

---

## ❓ 常見問題

**Q: 提交後沒有資料？**
- 檢查 SCRIPT_URL 是否正確
- 確認 Apps Script 已正確部署
- 查看瀏覽器 Console 是否有錯誤

**Q: 統計頁面顯示錯誤？**
- 確認 SCRIPT_URL 與提交頁面相同
- 確認 Apps Script 的「誰可以存取」設為「所有人」

**Q: 如何清除測試資料？**
- 直接在 Google Sheets 中刪除資料列
- 保留第一列（標題列）即可

---

如有其他問題，歡迎詢問！
