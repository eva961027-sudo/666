# 客韻・Hakka Melody

使用 HTML5、CSS3 與原生 JavaScript 製作的純靜態網站。沒有前端框架、後端、資料庫或 API 金鑰需求。

## 本機執行

建議使用本機 HTTP 伺服器，因為瀏覽器通常不允許 `file://` 頁面讀取 JSON 資料。

1. 將專案資料夾下載或複製到電腦。
2. 在專案根目錄啟動簡易伺服器，例如使用 Python：

   ```bash
   python -m http.server 8000
   ```

3. 開啟 <http://localhost:8000>。

也可使用 VS Code 的 Live Server 等靜態檔案伺服器。網站字型會嘗試載入 Google Fonts；無網路時會使用系統字型。

## 客語詞彙資料

詞彙位於 `data/hakka-words.json`。每筆資料的格式如下：

```json
{
  "hanzi": "詞語",
  "romanization": "客語拼音",
  "english": "English translation",
  "mandarinPinyin": "漢語拼音",
  "zhuyin": "注音",
  "category": "分類",
  "dialect": "腔調",
  "system": "採用的客語拼音系統",
  "verification": "待核對 或 已核對"
}
```

目前所有客語讀音均為待核對佔位文字，沒有冒充成已確認的拼音。替換時請向熟悉該地腔調的母語者或可信的客語辭典核對，並同步更新 `dialect`、`system` 及 `verification`。`mandarinPinyin` 與 `zhuyin` 是漢語對照欄位，不代表客語讀音。

## Render Static Site 部署

1. 將此資料夾推送至 GitHub、GitLab 或 Bitbucket 儲存庫。
2. 在 Render Dashboard 選擇 **New + → Static Site**，連結該儲存庫。
3. 設定 **Root Directory** 為網站專案所在目錄（若儲存庫根目錄就是本專案則留空）。
4. **Build Command** 留空，**Publish Directory** 設為 `.`。
5. 建立 Static Site。Render 會提供部署網址；之後推送更新即可觸發重新部署。

網站不需建置步驟。請勿把 `data/` 移出網站根目錄，前端會從 `data/hakka-words.json` 載入詞彙資料。
