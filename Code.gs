/**
 * LIFU MEOW｜法式布列塔尼酥餅專門店
 * Google Apps Script 自動收單寫入 Google 試算表
 *
 * 對應前端 index.html 表單欄位（name 屬性）：
 * - customer_name     訂購人姓名
 * - customer_phone    聯絡手機
 * - customer_ig       IG 帳號
 * - customer_email    電子信箱
 * - shipping_method   寄送方式（myship / cvs / home）
 * - shipping_address  取貨門市／地址
 * - order_items_text  訂購品項明細（純文字）
 * - order_items_json  訂購品項明細（JSON，作為備用解析來源）
 * - subtotal          商品小計
 * - shipping_fee      運費
 * - grand_total       訂單總金額
 * - order_note        備註需求
 *
 * 試算表欄位順序（A1～L1）：
 * 訂購時間 | 訂購人姓名 | 聯絡手機 | IG 帳號 | 電子信箱 | 寄送方式 | 取貨門市／地址 | 訂購品項明細 | 商品小計 | 運費 | 訂單總金額 | 備註需求
 */

const SHEET_HEADERS = [
  "訂購時間",
  "訂購人姓名",
  "聯絡手機",
  "IG 帳號",
  "電子信箱",
  "寄送方式",
  "取貨門市／地址",
  "訂購品項明細",
  "商品小計",
  "運費",
  "訂單總金額",
  "備註需求"
];

const SHIPPING_METHOD_MAP = {
  myship: "7-ELEVEN 常溫賣貨便",
  cvs: "常溫超商取貨",
  home: "常溫宅配到府"
};

/**
 * 處理前端 POST 訂單提交，將資料寫入目前作用中的工作表
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  let hasLock = false;

  try {
    lock.waitLock(10000);
    hasLock = true;

    const params = extractParams_(e);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // 若工作表完全空白，自動補上 A1～L1 標題列
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(SHEET_HEADERS);
    }

    const orderTime = Utilities.formatDate(
      new Date(),
      "Asia/Taipei",
      "yyyy/MM/dd HH:mm:ss"
    );

    const customerName = String(params.customer_name || "").trim();
    const rawPhone = String(params.customer_phone || "").trim();
    const customerPhone = rawPhone ? "'" + rawPhone : "";
    const customerIg = String(params.customer_ig || "").trim();
    const customerEmail = String(params.customer_email || "").trim();

    const shippingCode = String(params.shipping_method || "").trim();
    const shippingMethod = SHIPPING_METHOD_MAP[shippingCode] || shippingCode;
    const shippingAddress = String(params.shipping_address || "").trim();

    const orderItemsText = formatOrderItems_(
      params.order_items_text,
      params.order_items_json
    );

    const subtotal = toNumberOrZero_(params.subtotal);
    const shippingFee = toNumberOrZero_(params.shipping_fee);
    const grandTotal = toNumberOrZero_(params.grand_total);
    const orderNote = String(params.order_note || "").trim();

    const rowData = [
      orderTime,        // A: 訂購時間
      customerName,     // B: 訂購人姓名
      customerPhone,    // C: 聯絡手機（加上單引號保留開頭 0）
      customerIg,       // D: IG 帳號
      customerEmail,    // E: 電子信箱
      shippingMethod,   // F: 寄送方式（中文顯示）
      shippingAddress,  // G: 取貨門市／地址
      orderItemsText,   // H: 訂購品項明細
      subtotal,         // I: 商品小計
      shippingFee,      // J: 運費
      grandTotal,       // K: 訂單總金額
      orderNote         // L: 備註需求
    ];

    sheet.appendRow(rowData);

    return createJsonResponse_({
      status: "success",
      message: "訂單已成功寫入試算表",
      order_time: orderTime
    });
  } catch (error) {
    return createJsonResponse_({
      status: "error",
      message: error && error.message ? error.message : String(error)
    });
  } finally {
    if (hasLock) {
      lock.releaseLock();
    }
  }
}

/**
 * 供瀏覽器開啟 Web App 網址時確認部署狀態
 */
function doGet() {
  return createJsonResponse_({
    status: "ok",
    message: "LIFU MEOW 訂購收單服務運作中"
  });
}

/**
 * 取得 POST 傳入參數（優先讀取 FormData / URL-encoded 的 e.parameter，並相容 JSON body）
 */
function extractParams_(e) {
  if (e && e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (_) {
      return {};
    }
  }
  return {};
}

/**
 * 取得訂購品項明細：優先使用 order_items_text，若無則嘗試解析 order_items_json
 */
function formatOrderItems_(itemsText, itemsJson) {
  const text = String(itemsText || "").trim();
  if (text) {
    return text;
  }
  if (!itemsJson) {
    return "";
  }
  try {
    const items = JSON.parse(itemsJson);
    if (Array.isArray(items)) {
      return items
        .map(function (item) {
          return item.name + " x" + item.qty + " ($" + item.lineTotal + ")";
        })
        .join("\n");
    }
  } catch (_) {
    return String(itemsJson);
  }
  return "";
}

/**
 * 將金額字串轉為數值，方便試算表加總統計
 */
function toNumberOrZero_(value) {
  const num = Number(value);
  return isNaN(num) ? 0 : num;
}

/**
 * 建立 JSON 格式回傳物件
 */
function createJsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
