/* OPEN STACK — site script (vanilla JS, no dependencies) */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "open-stack-theme";

  /* Keep the visitor's selected theme across page visits. */
  function getSavedTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      return t === "dark" || t === "light" ? t : null;
    } catch (e) {
      return null;
    }
  }
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute("content", theme === "light" ? "#ffffff" : "#070A14");
    }
    document.querySelectorAll("[data-theme-src-light][data-theme-src-dark]").forEach(function (image) {
      image.setAttribute("src", theme === "light" ? image.dataset.themeSrcLight : image.dataset.themeSrcDark);
    });
    document.querySelectorAll("[data-icon-light][data-icon-dark]").forEach(function (icon) {
      icon.setAttribute("src", theme === "light" ? icon.dataset.iconLight : icon.dataset.iconDark);
    });
    var themeButton = document.querySelector("[data-theme-toggle]");
    if (themeButton) {
      var nextTheme = theme === "light" ? "dark" : "light";
      themeButton.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
    }
  }
  applyTheme(getSavedTheme() || "dark");

  /* Primary navigation (collapses below 1024px) */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("primary-nav");
  var desktopQuery = window.matchMedia("(min-width: 64em)");

  function isNavOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }
  function setNavOpen(open) {
    if (!toggle || !nav) {
      return;
    }
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNavOpen(!isNavOpen());
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setNavOpen(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (!isNavOpen()) {
        return;
      }
      if (nav.contains(event.target) || toggle.contains(event.target)) {
        return;
      }
      setNavOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !isNavOpen()) {
        return;
      }
      setNavOpen(false);
      toggle.focus();
    });

    var onBreakpointChange = function (event) {
      if (event.matches) {
        setNavOpen(false);
      }
    };
    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", onBreakpointChange);
    } else {
      desktopQuery.addListener(onBreakpointChange);
    }
  }

  var themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      try {
        localStorage.setItem(THEME_KEY, nextTheme);
      } catch (e) {
        /* The switch still works for this page when storage is unavailable. */
      }
      applyTheme(nextTheme);
      if (toggle && nav) setNavOpen(false);
    });
  }

  /* Mobile services rail with a persistent selector and one details panel. */
  var servicesSection = document.querySelector(".services");
  var servicePicker = document.querySelector("[data-service-picker]");
  var serviceDetail = document.querySelector("[data-service-detail]");
  if (servicesSection && servicePicker && serviceDetail) {
    var serviceCards = Array.prototype.slice.call(
      servicesSection.querySelectorAll(".service-card")
    );

    function showServiceDetails(card, selectedButton) {
      servicePicker.querySelectorAll("button").forEach(function (button) {
        var selected = button === selectedButton;
        button.setAttribute("aria-pressed", String(selected));
        button.classList.toggle("is-selected", selected);
      });

      var title = card.querySelector("h3");
      var icon = card.querySelector(".service-card__icon");
      var paragraph = card.querySelector(".service-card__body p");
      var link = card.querySelector(".service-card__body a");
      var detailHeading = document.createElement("h3");
      detailHeading.className = "services__mobile-detail-title";
      detailHeading.id = "mobile-service-detail-title";
      detailHeading.textContent = title.textContent;
      var detailParagraph = paragraph.cloneNode(true);
      var detailLink = link.cloneNode(true);
      var detailIcon = icon.cloneNode(true);
      detailIcon.className = "services__mobile-detail-icon";
      var detailHeader = document.createElement("div");
      detailHeader.className = "services__mobile-detail-header";
      detailHeader.append(detailIcon, detailHeading);
      serviceDetail.replaceChildren(detailHeader, detailParagraph, detailLink);
      serviceDetail.setAttribute("aria-labelledby", detailHeading.id);
      serviceDetail.hidden = false;
    }

    serviceCards.forEach(function (card) {
      var title = card.querySelector("h3");
      var icon = card.querySelector(".service-card__icon");
      var button = document.createElement("button");
      button.className = "service-picker__button";
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-label", title.textContent + ": " + card.dataset.mobileSummary);

      var iconWrap = document.createElement("span");
      iconWrap.className = "service-picker__icon-wrap";
      var iconClone = icon.cloneNode(true);
      iconClone.className = "service-picker__icon";
      iconWrap.appendChild(iconClone);

      var titleClone = document.createElement("span");
      titleClone.className = "service-picker__title";
      titleClone.textContent = title.textContent;
      var summary = document.createElement("span");
      summary.className = "service-picker__summary";
      summary.textContent = card.dataset.mobileSummary;
      button.append(iconWrap, titleClone, summary);
      button.addEventListener("click", function () {
        showServiceDetails(card, button);
      });
      servicePicker.appendChild(button);
    });

    servicesSection.classList.add("has-mobile-picker");
  }

  /* Responsive Case Study accordion */
  var caseStudyCardsRoot = document.querySelector("[data-case-study-cards]");
  if (caseStudyCardsRoot) {
    var caseStudyCards = Array.prototype.slice.call(
      caseStudyCardsRoot.querySelectorAll("[data-case-study-card]")
    );
    var caseStudyHoverQuery = window.matchMedia(
      "(hover: hover) and (min-width: 48em)"
    );

    function openCaseStudyCard(selectedCard) {
      caseStudyCards.forEach(function (card) {
        var isOpen = card === selectedCard;
        card.classList.toggle("is-active", isOpen);
        card
          .querySelector(".case-study-card__button")
          .setAttribute("aria-expanded", String(isOpen));
      });
    }

    caseStudyCards.forEach(function (card) {
      var button = card.querySelector(".case-study-card__button");

      card.addEventListener("pointerenter", function (event) {
        if (caseStudyHoverQuery.matches && event.pointerType !== "touch") {
          openCaseStudyCard(card);
        }
      });

      card.addEventListener("click", function (event) {
        if (!event.target.closest("a")) {
          openCaseStudyCard(card);
        }
      });

      button.addEventListener("focus", function () {
        openCaseStudyCard(card);
      });
    });
  }

  /* Footer year */
  function setYear() {
    var el = document.querySelector("[data-year]");
    if (el) {
      el.textContent = String(new Date().getFullYear());
    }
  }
  setYear();
})();
