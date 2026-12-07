(function () {
  "use strict";
  var config = window.openStackReviewsConfig || {};
  var endpoint = String(config.endpoint || "").trim();
  var people = document.querySelector("[data-review-people]");
  var carousel = document.querySelector("[data-review-carousel]");
  if (!people || !carousel) return;
  var emptyMessage = document.querySelector("[data-review-empty]");
  var moreButton = document.querySelector("[data-review-more]");
  var reviewControls = document.querySelector(".reviews__controls");

  if (!endpoint) {
    if (emptyMessage) emptyMessage.textContent = "Client reviews will appear here once approved.";
    return;
  }
  var callbackName = "openStackApprovedReviews";
  var timeoutId = window.setTimeout(function () { delete window[callbackName]; }, 10000);
  window[callbackName] = function (reviews) {
    window.clearTimeout(timeoutId);
    delete window[callbackName];
    if (!Array.isArray(reviews)) return showLoadError();
    if (moreButton) moreButton.hidden = reviews.length === 0;
    var featuredReviews = reviews
      .filter(function (review) { return Number(review.rating) > 0; })
      .sort(function (first, second) {
        return Number(second.rating || 0) - Number(first.rating || 0);
      })
      .slice(0, 7);
    if (!featuredReviews.length) {
      if (emptyMessage) {
        emptyMessage.hidden = false;
        emptyMessage.textContent = reviews.length ? "No reviews are featured on the homepage yet." : "No approved client reviews yet.";
      }
      return;
    }
    renderReviews(featuredReviews, reviews.length);
  };
  var script = document.createElement("script");
  script.src = endpoint + (endpoint.indexOf("?") === -1 ? "?" : "&") + "callback=" + callbackName;
  script.onerror = function () { window.clearTimeout(timeoutId); delete window[callbackName]; showLoadError(); };
  document.head.appendChild(script);

  function addText(parent, tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function renderReviews(reviews, totalPublished) {
    var cards = [];
    people.replaceChildren();
    carousel.replaceChildren();
    reviews.forEach(function (review, index) {
      var name = String(review.name || "Open Stack client");
      var rating = Math.max(0.5, Math.min(5, Number(review.rating) || 5));
      var initials = name.trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
      var photoUrl = safePhotoUrl(review.photoUrl);

      var picker = document.createElement("button");
      picker.type = "button";
      picker.className = "reviews__person";
      var reviewIndex = index;
      picker.dataset.reviewIndex = String(reviewIndex);
      picker.setAttribute("aria-label", "Show review from " + name);
      picker.setAttribute("aria-pressed", "false");
      if (photoUrl) {
        var pickerImage = document.createElement("img");
        pickerImage.src = photoUrl;
        pickerImage.alt = "";
        pickerImage.setAttribute("aria-hidden", "true");
        picker.appendChild(pickerImage);
      } else {
        addText(picker, "span", "", initials);
      }
      people.appendChild(picker);

      var card = document.createElement("article");
      card.className = "review-card";
      card.dataset.reviewCard = "";
      card.dataset.reviewIndex = String(reviewIndex);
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
      if (photoUrl) {
        var portrait = document.createElement("img");
        portrait.className = "review-card__avatar";
        portrait.src = photoUrl;
        portrait.alt = "Portrait of " + name;
        person.appendChild(portrait);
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
      addText(copy, "h3", "review-card__heading" + (headline ? " review-card__heading--headline" : ""), headline || "“" + String(review.review || "") + "”");
      if (headline) addText(copy, "p", "review-card__body", String(review.review || ""));
      quote.appendChild(copy);
      card.append(meta, quote);
      carousel.appendChild(card);
      cards.push(card);
    });

    var title = document.querySelector("#reviews-title");
    var lead = document.querySelector(".reviews__lead");
    if (title) title.textContent = "Good work, told in their words.";
    if (lead) lead.textContent = "Read feedback shared by Open Stack clients.";
    if (emptyMessage) {
      emptyMessage.hidden = true;
    }
    carousel.hidden = false;
    people.hidden = cards.length < 2;
    if (reviewControls) reviewControls.hidden = cards.length < 2;
    if (moreButton) moreButton.hidden = totalPublished === 0;
    carousel.classList.toggle("reviews__carousel--few", cards.length <= 2);
    carousel.classList.toggle("reviews__carousel--single", cards.length === 1);

    var selected = 0;
    function showReview(index) {
      selected = (index + cards.length) % cards.length;
      cards.forEach(function (card, cardIndex) {
        var difference = (cardIndex - selected + cards.length) % cards.length;
        var previous = cards.length > 1 && difference === cards.length - 1;
        var active = difference === 0;
        var next = cards.length > 1 && difference === 1;
        card.hidden = !previous && !active && !next;
        card.classList.toggle("review-card--side", previous || next);
        card.classList.toggle("review-card--active", active);
        card.style.order = previous ? "0" : active ? "1" : "2";
        card.setAttribute("aria-hidden", String(!active));
      });
      people.querySelectorAll("[data-review-index]").forEach(function (button, buttonIndex) {
        var active = buttonIndex === selected;
        button.setAttribute("aria-pressed", String(active));
        if (active) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }
    people.querySelectorAll("[data-review-index]").forEach(function (button) {
      button.addEventListener("click", function () { showReview(Number(button.dataset.reviewIndex)); });
    });
    document.querySelectorAll("[data-review-direction]").forEach(function (button) {
      var replacement = button.cloneNode(true);
      button.replaceWith(replacement);
    });
    document.querySelectorAll("[data-review-direction]").forEach(function (button) {
      button.addEventListener("click", function () { showReview(selected + Number(button.dataset.reviewDirection)); });
    });
    showReview(0);

  }

  function showLoadError() {
    if (emptyMessage) {
      emptyMessage.hidden = false;
      emptyMessage.textContent = "Client reviews are temporarily unavailable.";
    }
    carousel.hidden = true;
    people.hidden = true;
    if (reviewControls) reviewControls.hidden = true;
  }

  function safePhotoUrl(value) {
    try {
      var url = new URL(String(value || ""), window.location.href);
      return url.protocol === "https:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }
}());
