# 緣路山旮旯（Far Far Away HK）

日系動漫賽璐璐風格香港戀愛模擬響應式網頁遊戲，支援手機、平板與電腦瀏覽器，並可直接部署於 **GitHub Pages**。

## 專案檔案結構
- `index.html`：遊戲主入口頁面
- `css/style.css`：日系動漫賽璐璐 UI 與響應式排版
- `js/data.js`：香港真實座標、12 種職業屬性、3 位女主角劇情與交通路線資料
- `js/audio.js`：Web Audio API 日系輕音樂與互動音效合成器
- `js/map.js`：Leaflet + ArcGIS 香港互動地圖與交通路線動畫
- `js/game.js`：106 日（11月1日至翌年2月14日）遊戲時鐘、短訊、約會、存檔系統
- `assets/`：日系動漫封面與三位女主角立繪插畫

## GitHub Pages 部署步驟
1. 解壓縮本資料夾，將所有檔案上傳至你的 GitHub Repository 根目錄。
2. 進入 Repository 的 **Settings → Pages**。
3. 在 **Source** 選擇 `Deploy from a branch`，分支選擇 `main` 及 `/ (root)`，按 **Save**。
4. 等待約 1–2 分鐘即可透過 `https://<你的帳號>.github.io/<repo名稱>/` 在手機或電腦遊玩。
