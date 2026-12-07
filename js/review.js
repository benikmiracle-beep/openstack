(function () {
  "use strict";

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  var form = document.querySelector("[data-review-form]");
  var review = document.getElementById("review-text");
  var counter = document.querySelector("[data-count]");
  var hint = document.querySelector("[data-rating-hint]");
  var ratingInputs = document.querySelectorAll('input[name="rating"]');
  var ratingNumber = document.querySelector("[data-rating-number]");
  var status = document.querySelector("[data-status]");
  var otherTag = document.querySelector("[data-other-tag]");
  var otherHighlight = document.querySelector("[data-other-highlight]");

  if (otherTag && otherHighlight) {
    otherTag.addEventListener("change", function () {
      otherHighlight.hidden = !otherTag.checked;
      if (!otherTag.checked) {
        var customInput = otherHighlight.querySelector("input");
        if (customInput) customInput.value = "";
      }
    });
  }

  if (review && counter) {
    review.addEventListener("input", function () {
      counter.textContent = String(review.value.length);
    });
  }

  function updateRating() {
    var selected = document.querySelector('input[name="rating"]:checked');
    document.querySelectorAll("[data-star]").forEach(function (star, index) {
      var value = selected ? Number(selected.value) : 0;
      var position = index + 1;
      star.classList.toggle("is-full", value >= position);
      star.classList.toggle("is-half", value >= position - 0.5 && value < position);
    });
    if (ratingNumber) ratingNumber.textContent = selected ? Number(selected.value).toFixed(1) : "";
    if (hint && selected) {
      var value = Number(selected.value);
      hint.textContent = value.toFixed(1) + (value === 1 ? " star selected." : " stars selected.");
    } else if (hint) {
      hint.textContent = "Click the left half of a star for a half rating, or the right half for a full star.";
    }
  }
  ratingInputs.forEach(function (input) { input.addEventListener("change", updateRating); });
  updateRating();

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var rating = Number(data.get("rating"));
      var tags = data.getAll("tags").filter(function (tag) { return tag !== "Other"; });
      var customTag = String(data.get("otherHighlight") || "").trim();
      if (data.get("tags") && data.getAll("tags").indexOf("Other") !== -1 && customTag) tags.push(customTag);
      var subject = "Open Stack client review — " + data.get("name");
      var payload = {
        rating: rating,
        tags: tags,
        name: String(data.get("name") || "").trim(),
        business: String(data.get("business") || "").trim(),
        email: String(data.get("email") || "").trim(),
        website: String(data.get("website") || "").trim(),
        permission: Boolean(data.get("permission")),
        review: String(data.get("review") || "").trim()
      };
      var endpoint = window.openStackReviewsConfig && window.openStackReviewsConfig.endpoint;
      if (endpoint) {
        var submitButton = form.querySelector('[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        fetch(endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
          .then(function () {
            if (status) status.textContent = "Thank you. Your review has been submitted for approval.";
            form.reset();
            if (counter) counter.textContent = "0";
            if (otherHighlight) otherHighlight.hidden = true;
            updateRating();
          })
          .catch(function () {
            if (status) status.textContent = "We couldn't submit your review. Please try again or email openstackofficial@gmail.com.";
          })
          .finally(function () { if (submitButton) submitButton.disabled = false; });
        return;
      }

      var body = [
        "Rating: " + rating.toFixed(1) + "/5",
        "Highlights: " + (tags.length ? tags.join(", ") : "Not selected"),
        "Name: " + payload.name,
        "Business: " + (payload.business || "Not provided"),
        "Email: " + (payload.email || "Not provided"),
        "Permission to share: " + (payload.permission ? "Yes" : "No"),
        "",
        "Review:",
        payload.review
      ].join("\n");
      if (status) status.textContent = "Your email app will open with your review ready to send to Open Stack.";
      window.location.href = "mailto:openstackofficial@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
}());
