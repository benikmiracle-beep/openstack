(function () {
  "use strict";
  var year = document.querySelector("[data-year]");
  var list = document.querySelector("[data-reviews-list]");
  var status = document.querySelector("[data-reviews-status]");
  if (year) year.textContent = String(new Date().getFullYear());
  if (!list || !status) return;

  var endpoint = String((window.openStackReviewsConfig || {}).endpoint || "").trim();
  if (!endpoint) {
    status.textContent = "Reviews are not connected yet.";
    return;
  }

  var callbackName = "openStackAllReviews";
  var timeoutId = window.setTimeout(function () {
    delete window[callbackName];
    status.textContent = "Reviews are taking too long to load. Please try again.";
  }, 10000);
  window[callbackName] = function (reviews) {
    window.clearTimeout(timeoutId);
    delete window[callbackName];
    if (!Array.isArray(reviews) || !reviews.length) {
      status.textContent = "No published reviews yet.";
      return;
    }
    reviews.forEach(renderCard);
    if (reviews.length === 1) list.classList.add("is-single");
    status.textContent = "";
  };

  var script = document.createElement("script");
  script.src = endpoint + (endpoint.indexOf("?") === -1 ? "?" : "&") + "callback=" + callbackName;
  script.onerror = function () {
    window.clearTimeout(timeoutId);
    delete window[callbackName];
    status.textContent = "Reviews are temporarily unavailable.";
  };
  document.head.appendChild(script);

  function addText(parent, tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function safePhotoUrl(value) {
    try {
      var url = new URL(String(value || ""), window.location.href);
      return url.protocol === "https:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function renderCard(review) {
    var name = String(review.name || "Open Stack client");
    var rating = Math.max(.5, Math.min(5, Number(review.rating) || 5));
    var initials = name.trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
    var card = document.createElement("article");
    card.className = "review-card";

    var meta = document.createElement("div");
    meta.className = "review-card__meta";
    addText(meta, "p", "review-card__category", "Customers review");
    var tags = document.createElement("div");
    tags.className = "review-card__tags";
    (Array.isArray(review.tags) ? review.tags : []).forEach(function (tag) { addText(tags, "span", "review-card__tag", tag); });
    meta.appendChild(tags);

    var quote = document.createElement("div");
    quote.className = "review-card__quote";
    var person = document.createElement("div");
    person.className = "review-card__person";
    var photoUrl = safePhotoUrl(review.photoUrl);
    if (photoUrl) {
      var image = document.createElement("img");
      image.className = "review-card__avatar";
      image.src = photoUrl;
      image.alt = "Portrait of " + name;
      person.appendChild(image);
    } else {
      addText(person, "span", "review-card__avatar", initials);
    }
    var identity = document.createElement("div");
    addText(identity, "p", "review-card__name", name);
    if (review.business) addText(identity, "p", "review-card__role", String(review.business));
    person.appendChild(identity);
    quote.appendChild(person);

    var copy = document.createElement("div");
    var stars = "★".repeat(Math.floor(rating)) + (rating % 1 ? "½" : "");
    var ratingLine = addText(copy, "p", "review-card__rating", stars);
    ratingLine.setAttribute("aria-label", "Rated " + rating.toFixed(1) + " out of 5 stars");
    addText(ratingLine, "span", "", rating.toFixed(1));
    var headline = String(review.headline || "").trim();
    addText(copy, "h2", "review-card__heading" + (headline ? " review-card__heading--headline" : ""), headline || "“" + String(review.review || "") + "”");
    if (headline) addText(copy, "p", "review-card__body", String(review.review || ""));
    quote.appendChild(copy);
    card.append(meta, quote);
    list.appendChild(card);
  }
}());
