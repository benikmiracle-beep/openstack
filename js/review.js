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
  var photoInput = document.querySelector("#client-photo");
  var photoName = document.querySelector("[data-photo-name]");
  var photoPreview = document.querySelector("[data-photo-preview]");
  var submitButton = form && form.querySelector('[type="submit"]');
  var submitLabel = form && form.querySelector("[data-submit-label]");
  var submitSpinner = form && form.querySelector("[data-submit-spinner]");
  var submitArrow = form && form.querySelector("[data-submit-arrow]");
  var isSubmitting = false;

  function setSubmitting(loading) {
    isSubmitting = loading;
    if (submitButton) {
      submitButton.disabled = loading;
      submitButton.setAttribute("aria-busy", String(loading));
    }
    if (submitLabel) submitLabel.textContent = loading ? "Sending…" : "Send your review";
    if (submitSpinner) submitSpinner.hidden = !loading;
    if (submitArrow) submitArrow.hidden = loading;
  }

  if (photoInput) {
    photoInput.addEventListener("change", function () {
      var file = photoInput.files && photoInput.files[0];
      if (!file) {
        if (photoName) photoName.textContent = "Choose a profile photo";
        if (photoPreview) photoPreview.hidden = true;
        return;
      }
      if (photoName) photoName.textContent = file.name;
      if (photoPreview) {
        photoPreview.src = URL.createObjectURL(file);
        photoPreview.hidden = false;
      }
    });
  }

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
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (isSubmitting || !form.reportValidity()) return;
      setSubmitting(true);
      if (status) status.textContent = "Preparing your review…";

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
        headline: String(data.get("headline") || "").trim(),
        photoUrl: String(data.get("photoUrl") || "").trim(),
        photoData: "",
        permission: Boolean(data.get("permission")),
        review: String(data.get("review") || "").trim()
      };
      var photoFile = photoInput && photoInput.files ? photoInput.files[0] : null;
      if (photoFile) {
        if (photoFile.size > 5 * 1024 * 1024) {
          if (status) status.textContent = "Please choose an image smaller than 5 MB.";
          setSubmitting(false);
          return;
        }
        if (!["image/jpeg", "image/png", "image/webp"].includes(photoFile.type)) {
          if (status) status.textContent = "Please choose a JPG, PNG or WebP image.";
          setSubmitting(false);
          return;
        }
        try {
          payload.photoData = await preparePhoto(photoFile);
        } catch (error) {
          if (status) status.textContent = "We couldn't read that photo. Please try another image.";
          setSubmitting(false);
          return;
        }
      }
      var endpoint = window.openStackReviewsConfig && window.openStackReviewsConfig.endpoint;
      if (endpoint) {
        if (status) status.textContent = "Sending your review…";
        fetch(endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
          .then(function () {
            if (status) status.textContent = "Thank you. Your review has been submitted for approval.";
            form.reset();
            if (counter) counter.textContent = "0";
            if (otherHighlight) otherHighlight.hidden = true;
            if (photoName) photoName.textContent = "Choose a profile photo";
            if (photoPreview) { photoPreview.removeAttribute("src"); photoPreview.hidden = true; }
            updateRating();
          })
          .catch(function () {
            if (status) status.textContent = "We couldn't submit your review. Please try again or email openstackofficial@gmail.com.";
          })
          .finally(function () { setSubmitting(false); });
        return;
      }

      var body = [
        "Rating: " + rating.toFixed(1) + "/5",
        "Highlights: " + (tags.length ? tags.join(", ") : "Not selected"),
        "Name: " + payload.name,
        "Business: " + (payload.business || "Not provided"),
        "Email: " + (payload.email || "Not provided"),
        "Photo: " + (photoFile ? "Selected; attach it to your email before sending" : "Not provided"),
        "Headline: " + payload.headline,
        "Permission to share: " + (payload.permission ? "Yes" : "No"),
        "",
        "Review:",
        payload.review
      ].join("\n");
      if (status) status.textContent = "Opening your email app…";
      window.location.href = "mailto:openstackofficial@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      window.setTimeout(function () { setSubmitting(false); }, 2500);
    });
  }

  function preparePhoto(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function () {
        var image = new Image();
        image.onerror = reject;
        image.onload = function () {
          var maxSide = 640;
          var scale = Math.min(1, maxSide / Math.max(image.width, image.height));
          var canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          var context = canvas.getContext("2d");
          if (!context) { reject(new Error("Canvas unavailable")); return; }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(function (blob) {
            if (!blob) { reject(new Error("Image conversion failed")); return; }
            var encoded = new FileReader();
            encoded.onerror = reject;
            encoded.onload = function () { resolve(encoded.result); };
            encoded.readAsDataURL(blob);
          }, "image/jpeg", .78);
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
}());
