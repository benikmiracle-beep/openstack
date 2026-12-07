var REVIEWS_TAB = "Reviews";
var REVIEW_HEADERS = ["createdAt", "status", "rating", "name", "business", "review", "tags", "permission", "email"];

/** Run once from the Apps Script editor to create the review table. */
function setupReviewsSheet() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(REVIEWS_TAB) || spreadsheet.insertSheet(REVIEWS_TAB);
  if (sheet.getLastRow() === 0) sheet.appendRow(REVIEW_HEADERS);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, REVIEW_HEADERS.length).setFontWeight("bold");
  return "Reviews sheet is ready. Set status to APPROVED to publish a review.";
}

/** Publicly returns approved reviews only. Supports JSONP for static site hosting. */
function doGet(event) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REVIEWS_TAB);
  if (!sheet || sheet.getLastRow() < 2) return outputJsonp_(event, []);
  var values = sheet.getDataRange().getValues();
  var headers = values.shift();
  var rows = values.map(function (row) {
    var item = {};
    headers.forEach(function (header, index) { item[header] = row[index]; });
    return item;
  }).filter(function (item) {
    return String(item.status).toUpperCase() === "APPROVED" && item.permission === true;
  }).map(function (item) {
    return {
      rating: Number(item.rating),
      name: String(item.name || "Open Stack client"),
      business: String(item.business || ""),
      review: String(item.review || ""),
      tags: String(item.tags || "").split("|").filter(Boolean)
    };
  });
  return outputJsonp_(event, rows);
}

/** New submissions are saved as PENDING for manual approval in the sheet. */
function doPost(event) {
  var payload;
  try { payload = JSON.parse(event.postData.contents); }
  catch (error) { return jsonOutput_({ ok: false, error: "Invalid review data" }); }

  // Quietly discard basic bot submissions that fill the hidden website field.
  if (clean_(payload.website, 200)) return jsonOutput_({ ok: true });

  var rating = Number(payload.rating);
  var name = clean_(payload.name, 100);
  var review = clean_(payload.review, 1200);
  if (!name || !review || rating < 0.5 || rating > 5 || (rating * 2) % 1 !== 0) {
    return jsonOutput_({ ok: false, error: "Please provide a valid review, name, and half-star rating." });
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REVIEWS_TAB);
  if (!sheet) throw new Error("Run setupReviewsSheet() first.");
  var tags = Array.isArray(payload.tags) ? payload.tags.map(function (tag) { return clean_(tag, 80); }).filter(Boolean) : [];
  sheet.appendRow([
    new Date(), "PENDING", rating, name,
    clean_(payload.business, 120), review, tags.join("|"),
    payload.permission === true, clean_(payload.email, 160)
  ]);
  return jsonOutput_({ ok: true });
}

function outputJsonp_(event, data) {
  var json = JSON.stringify(data);
  var callback = event && event.parameter && event.parameter.callback;
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return jsonOutput_(data);
}

function jsonOutput_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(value, maxLength) {
  return String(value || "").replace(/[<>]/g, "").trim().slice(0, maxLength);
}
