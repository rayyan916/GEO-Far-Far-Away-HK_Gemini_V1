# 緣路山旮旯（Far Far Away HK）v2

日系動漫賽璐璐風格香港戀愛模擬響應式網頁遊戲，針對手機、平板與電腦進行單畫面緊湊排版優化，並可直接部署於 **GitHub Pages**。

## 專案檔案結構
- `index.html`：遊戲主入口頁面（可收合香港地圖與次要資訊抽屜）
- `css/style.css`：日系動漫賽璐璐 UI 與單畫面響應式排版
- `js/data.js`：香港真實座標、12 種職業與專屬突發工作事件、5 種下班／休假增值活動、3 位女主角 5 種表情立繪、各 10 個約會地點及 4 大節日限定約會
- `js/sms_data.js`：每位女生 30 個獨立日常短訊主題（共 90 個）＋ 聖誕／除夕／元旦／農曆新年特別短訊與相片回覆
- `js/audio.js`：Web Audio API 日系輕音樂與互動音效合成器
- `js/map.js`：Leaflet + ArcGIS 香港互動地圖與交通路線動畫
- `js/game.js`：106 日（11月1日至翌年2月14日）遊戲引擎與 3 槽存檔系統
- `assets/`：日系動漫封面、三位女主角 15 張表情立繪、4 張香港節日相片與 4 張專屬結局 CG 插畫

## GitHub Pages 部署步驟
1. 解壓縮本資料夾，將所有檔案上傳至你的 GitHub Repository 根目錄。
2. 進入 Repository 的 **Settings → Pages**，選擇 `main` 分支及 `/ (root)` 後按 **Save** 即可遊玩。
