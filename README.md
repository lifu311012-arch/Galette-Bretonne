# LIFU MEOW｜法式布列塔尼酥餅專門店 線上訂購網頁

這是一個可直接部署至 **GitHub Pages** 的靜態單頁訂購網站，包含品牌介紹、全系列布列塔尼酥餅選購、即時運費與免運試算，以及預留 Google Apps Script 串接欄位的訂購表單。

## 檔案結構
- `index.html`：完整網站主程式（HTML / CSS / JavaScript 單檔整合）
- `hero-cookie.jpg`：首頁主視覺圖片（手工厚烤‧鹽之花發酵奶油布列塔尼酥餅）
- `README.md`：部署與串接說明

## 上傳至 GitHub Pages 步驟
1. 解壓縮本 ZIP 檔，取得 `index.html`、`hero-cookie.jpg`、`README.md`。
2. 在 GitHub 建立一個新的公開（Public）Repository。
3. 點擊 **Add file → Upload files**，將解壓縮後的檔案全部拖曳上傳並按下 **Commit changes**。
4. 進入該 Repository 的 **Settings → Pages**：
   - **Source** 選擇 `Deploy from a branch`
   - **Branch** 選擇 `main`（資料夾選 `/ (root)`）後按 **Save**。
5. 等待約 1–2 分鐘，頁面頂端即會出現您的專屬網站網址。

## 後續串接 Google 試算表（選用）
打開 `index.html`，搜尋 `GAS_WEB_APP_URL`，將您部署好的 Google Apps Script Web App 網址貼入引號內即可自動將訂單寫入試算表；未填入時則預設提供一鍵複製明細傳送至 IG `@lifu_meow`。
