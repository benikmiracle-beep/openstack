var REVIEWS_TAB = "Reviews";
var REVIEW_HEADERS = ["createdAt", "status", "rating", "name", "business", "headline", "review", "tags", "permission", "email", "photoUrl", "featured"];

/** Run once from the Apps Script editor to create the review table. */
function setupReviewsSheet() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(REVIEWS_TAB) || spreadsheet.insertSheet(REVIEWS_TAB);
  if (sheet.getLastRow() === 0) sheet.appendRow(REVIEW_HEADERS);
  else ensureReviewHeaders_(sheet);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, REVIEW_HEADERS.length).setFontWeight("bold");
  return "Reviews sheet is ready. Set status to APPROVED to publish a review.";
}

/** Run once to authorize Drive storage for optional client profile photos. */
function authorizeReviewPhotos() {
  getReviewPhotoFolder_();
  return "Review photo storage is ready.";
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
      headline: String(item.headline || ""),
      review: String(item.review || ""),
      tags: String(item.tags || "").split("|").filter(Boolean),
      photoUrl: safePhotoUrl_(item.photoUrl),
      featured: item.featured === true
    };
  });
  return outputJsonp_(event, rows);
}

/** New submissions are saved as PENDING for manual approval in the sheet. */
function doPost(event) {
  var payload;
  try { payload = JSON.parse(event.postData.contents); }
  catch (error) { return jsonOutput_({ ok: false, error: "Invalid review data" }); }

  var rating = Number(payload.rating);
  var name = clean_(payload.name, 100);
  var headline = clean_(payload.headline, 100);
  var review = clean_(payload.review, 1200);
  if (!name || !headline || !review || rating < 0.5 || rating > 5 || (rating * 2) % 1 !== 0) {
    return jsonOutput_({ ok: false, error: "Please provide a headline, review, name, and half-star rating." });
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REVIEWS_TAB);
  if (!sheet) throw new Error("Run setupReviewsSheet() first.");
  ensureReviewHeaders_(sheet);
  var tags = Array.isArray(payload.tags) ? payload.tags.map(function (tag) { return clean_(tag, 80); }).filter(Boolean) : [];
  var photoUrl = safePhotoUrl_(payload.photoUrl);
  if (payload.permission === true && payload.photoData) photoUrl = saveReviewPhoto_(payload.photoData);
  var rowData = {
    createdAt: new Date(), status: "PENDING", rating: rating, name: name,
    business: clean_(payload.business, 120), headline: headline, review: review,
    tags: tags.join("|"), permission: payload.permission === true,
    featured: false,
    email: clean_(payload.email, 160), photoUrl: photoUrl
  };
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  sheet.appendRow(headers.map(function (header) { return rowData[header] === undefined ? "" : rowData[header]; }));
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

function ensureReviewHeaders_(sheet) {
  var lastColumn = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  ["headline", "photoUrl", "featured"].forEach(function (requiredHeader) {
    if (headers.indexOf(requiredHeader) === -1) {
      lastColumn += 1;
      sheet.getRange(1, lastColumn).setValue(requiredHeader).setFontWeight("bold");
      headers.push(requiredHeader);
    }
  });
}

function safePhotoUrl_(value) {
  var url = clean_(value, 500);
  return /^https:\/\//i.test(url) ? url : "";
}

function saveReviewPhoto_(dataUrl) {
  var match = String(dataUrl || "").match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match || match[2].length > 1000000) throw new Error("Photo must be a JPG, PNG or WebP image under 1 MB after processing.");
  var mimeType = "image/" + match[1];
  var bytes = Utilities.base64Decode(match[2]);
  var blob = Utilities.newBlob(bytes, mimeType, "open-stack-review-photo.jpg");
  var file = getReviewPhotoFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return "https://drive.google.com/thumbnail?id=" + file.getId() + "&sz=w400";
}

function getReviewPhotoFolder_() {
  var folderName = "Open Stack Review Photos";
  var folders = DriveApp.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
}
