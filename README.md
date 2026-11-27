# 北海道冬日之旅第二彈｜行程規劃

純靜態網頁（無需 build），資料與畫面分離。

## 專案結構

```
├── index.html          # 頁面骨架
├── css/style.css       # 樣式
├── js/
│   ├── app.js          # 載入資料、渲染、編輯互動
│   ├── map.js          # 每日地圖區塊
│   └── utils.js        # safe() / linkify()
├── data/trip.json      # ★ 行程與待辦資料（主要編輯這個）
└── .gitlab-ci.yml      # GitLab Pages 部署
```

## 編輯行程

直接改 `data/trip.json`：

- `todos[]`：`{ "text": "...", "note": "..." }`
- `days[]`：`date`, `week`, `title`, `mapPlaces`（地圖地點名稱陣列）, `events`
- `events[]` 每筆為 `[時間, 標題, 備註/連結]`

**改完 trip.json 後請把 `version` +1**。網頁上的編輯/勾選是存在各人瀏覽器的 localStorage，
`version` 變動時會自動捨棄舊的本機資料，改用 repo 內容。

網頁上的「匯出備份」會下載 `trip.json`，可直接覆蓋 `data/trip.json` 後 commit。

## 本機預覽

因為使用 `fetch` 與 ES modules，不能直接雙擊開檔，需起一個本機伺服器：

```bash
python3 -m http.server 8000
# 開啟 http://localhost:8000
```

## 部署（GitLab Pages）

推到 default branch 後，`.gitlab-ci.yml` 會自動發佈，網址在
Deploy → Pages 查看。
