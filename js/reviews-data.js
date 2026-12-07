(function () {
  "use strict";
  var config = window.openStackReviewsConfig || {};
  var endpoint = String(config.endpoint || "").trim();
  var people = document.querySelector("[data-review-people]");
  var carousel = document.querySelector("[data-review-carousel]");
  if (!endpoint || !people || !carousel) return;

  var callbackName = "openStackApprovedReviews";
  var timeoutId = window.setTimeout(function () { delete window[callbackName]; }, 10000);
  window[callbackName] = function (reviews) {
    window.clearTimeout(timeoutId);
    delete window[callbackName];
    if (!Array.isArray(reviews) || !reviews.length) return;
    renderReviews(reviews);
  };
  var script = document.createElement("script");
  script.src = endpoint + (endpoint.indexOf("?") === -1 ? "?" : "&") + "callback=" + callbackName;
  script.onerror = function () { window.clearTimeout(timeoutId); delete window[callbackName]; };
  document.head.appendChild(script);

  function addText(parent, tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function renderReviews(reviews) {
    var cards = [];
    people.replaceChildren();
    carousel.replaceChildren();
    reviews.forEach(function (review, index) {
      var name = String(review.name || "Open Stack client");
      var rating = Math.max(0.5, Math.min(5, Number(review.rating) || 5));
      var initials = name.trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();

      var picker = document.createElement("button");
      picker.type = "button";
      picker.className = "reviews__person";
      picker.dataset.reviewIndex = String(index);
      picker.setAttribute("aria-label", "Show review from " + name);
      picker.setAttribute("aria-pressed", "false");
      addText(picker, "span", "", initials);
      people.appendChild(picker);

      var card = document.createElement("article");
      card.className = "review-card";
      card.dataset.reviewCard = "";
      card.dataset.reviewIndex = String(index);
      var meta = document.createElement("div");
      meta.className = "review-card__meta";
      addText(meta, "p", "review-card__category", "✳  Client review");
      var tags = document.createElement("div");
      tags.className = "review-card__tags";
      (Array.isArray(review.tags) ? review.tags : []).forEach(function (tag) { addText(tags, "span", "review-card__tag", tag); });
      meta.appendChild(tags);
      addText(meta, "span", "review-card__sample", "CLIENT REVIEW");

      var quote = document.createElement("div");
      quote.className = "review-card__quote";
      var person = document.createElement("div");
      person.className = "review-card__person";
      addText(person, "span", "review-card__avatar", initials);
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
      addText(copy, "h3", "review-card__heading", "“" + String(review.review || "") + "”");
      quote.appendChild(copy);
      card.append(meta, quote);
      carousel.appendChild(card);
      cards.push(card);
    });

    var title = document.querySelector("#reviews-title");
    var lead = document.querySelector(".reviews__lead");
    if (title) title.textContent = "Good work, told in their words.";
    if (lead) lead.textContent = "Experiences shared by clients who have worked with Open Stack.";

    var selected = 0;
    function show(index) {
      selected = (index + cards.length) % cards.length;
      cards.forEach(function (card, cardIndex) {
        var difference = (cardIndex - selected + cards.length) % cards.length;
        var previous = cards.length > 2 && difference === cards.length - 1;
        var active = difference === 0;
        var next = cards.length > 2 && difference === 1;
        card.hidden = !previous && !active && !next;
        card.classList.toggle("review-card--side", previous || next);
        card.classList.toggle("review-card--active", active);
        card.style.order = previous ? "0" : active ? "1" : "2";
        card.setAttribute("aria-hidden", String(!active));
      });
      people.querySelectorAll("[data-review-index]").forEach(function (button, buttonIndex) {
        var active = buttonIndex === selected;
        button.setAttribute("aria-pressed", String(active));
      });
    }
    people.querySelectorAll("[data-review-index]").forEach(function (button) {
      button.addEventListener("click", function () { show(Number(button.dataset.reviewIndex)); });
    });
    document.querySelectorAll("[data-review-direction]").forEach(function (button) {
      var replacement = button.cloneNode(true);
      button.replaceWith(replacement);
    });
    document.querySelectorAll("[data-review-direction]").forEach(function (button) {
      button.addEventListener("click", function () { show(selected + Number(button.dataset.reviewDirection)); });
    });
    show(0);
  }
}());
