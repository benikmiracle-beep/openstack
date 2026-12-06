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

  /* Continuously looping, accessible website process timeline. */
  var processTrack = document.querySelector("[data-process-track]");
  var processViewport = document.querySelector("[data-process-viewport]");
  if (processTrack && processViewport) {
    var processSteps = [
      ["Discovery & Consultation", "We start by understanding your business, goals, audience, and the purpose of your website. This gives us a clear picture of what you need and how we can help."],
      ["Requirements & Project Scope", "We agree on the website’s features, content needs, and project scope so everyone understands what we’re building before work begins."],
      ["Planning & Structure", "We organise your pages, content, and navigation into a clear, considered structure that makes your website easy to understand and use."],
      ["Creative Direction & Design", "We develop the visual direction for your website, from layout, colours, and typography to the overall look and feel."],
      ["Design Preview & Revisions", "You can explore an interactive website preview and share your feedback. We refine the design together until you’re happy with the direction."],
      ["Website Development", "Once you approve the design, we build your website and bring its visual elements, content, and required features together."],
      ["Testing & Quality Assurance", "We check your website across devices and browsers, test each feature, improve performance, and fix any issues before launch."],
      ["Launch & Handover", "We deploy your finished website, perform final checks, and hand it over, ready to support your business online."]
    ];
    var processButtons = [];
    var selectedProcessIndex = 0;
    var processAnimation = null;
    var processStepWidth = 0;
    var processSpeed = 50; // pixels per second
    var processNavigationRemaining = 0;
    var processPausedByUser = false;
    var processMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var processTitle = document.querySelector("[data-process-title]");
    var processDescription = document.querySelector("[data-process-description]");
    var processCount = document.querySelector("[data-process-count]");
    var processToggle = document.querySelector("[data-process-toggle]");

    function isProcessPaused() {
      return processPausedByUser || processMotionQuery.matches;
    }

    function refreshProcessAnimation() {
      if (isProcessPaused()) stopProcessAnimation();
      else startProcessAnimation();
    }

    function navigateProcess(direction) {
      updateProcessSelection(selectedProcessIndex + direction, false);
      if (processMotionQuery.matches || processPausedByUser) {
        var loopWidth = processStepWidth * processSteps.length;
        processViewport.scrollLeft = ((processViewport.scrollLeft + direction * processStepWidth) % loopWidth + loopWidth) % loopWidth;
      } else {
        processNavigationRemaining += direction * processStepWidth;
        refreshProcessAnimation();
      }
    }

    function updateProcessSelection(index, focus) {
      selectedProcessIndex = (index + processSteps.length) % processSteps.length;
      processTrack.querySelectorAll("[data-process-step]").forEach(function (button) {
        var selected = Number(button.dataset.processStep) === selectedProcessIndex;
        button.setAttribute("aria-pressed", String(selected));
        if (selected && focus && !button.classList.contains("process-card--copy")) button.focus();
      });
      processTitle.textContent = processSteps[selectedProcessIndex][0];
      processDescription.textContent = processSteps[selectedProcessIndex][1];
      processCount.textContent = String(selectedProcessIndex + 1).padStart(2, "0") + " / " + String(processSteps.length).padStart(2, "0");
      var detailCopy = document.querySelector(".process__detail-copy");
      if (detailCopy && !processMotionQuery.matches && typeof detailCopy.animate === "function") {
        detailCopy.animate(
          [
            { opacity: 0, transform: "translateY(7px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 240, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }
        );
      }
    }

    function createProcessCard(index, copy) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "process-card";
      button.dataset.processStep = String(index);
      button.setAttribute("aria-pressed", "false");
      if (copy) {
        button.classList.add("process-card--copy");
        button.tabIndex = -1;
        button.setAttribute("aria-hidden", "true");
      }
      var top = document.createElement("span");
      top.className = "process-card__top";
      var number = document.createElement("span");
      number.className = "process-card__number";
      number.textContent = "STEP " + String(index + 1).padStart(2, "0");
      var arrow = document.createElement("span");
      arrow.className = "process-card__arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = String(index + 1).padStart(2, "0");
      top.append(number, arrow);
      var title = document.createElement("span");
      title.className = "process-card__title";
      title.textContent = processSteps[index][0];
      var bottom = document.createElement("span");
      bottom.className = "process-card__bottom";
      bottom.textContent = "OPEN STEP";
      button.append(top, title, bottom);
      if (!copy) processButtons.push(button);
      return button;
    }

    processSteps.forEach(function (_, index) {
      processTrack.appendChild(createProcessCard(index, false));
    });
    processSteps.forEach(function (_, index) {
      processTrack.appendChild(createProcessCard(index, true));
    });
    processStepWidth = processButtons[0].offsetWidth + 14;
    processTrack.addEventListener("click", function (event) {
      var button = event.target.closest("[data-process-step]");
      if (button) {
        updateProcessSelection(Number(button.dataset.processStep), false);
      }
    });
    document.querySelectorAll("[data-process-direction]").forEach(function (button) {
      button.addEventListener("click", function () {
        navigateProcess(Number(button.dataset.processDirection));
      });
    });
    if (processToggle) {
      processToggle.addEventListener("click", function () {
        processPausedByUser = !processPausedByUser;
        var isPaused = processPausedByUser;
        processToggle.setAttribute("aria-pressed", String(isPaused));
        processToggle.setAttribute("aria-label", isPaused ? "Play automatic scrolling" : "Pause automatic scrolling");
        var toggleLabel = processToggle.querySelector("[data-process-toggle-label]");
        if (toggleLabel) toggleLabel.textContent = isPaused ? "Play automatic scrolling" : "Pause automatic scrolling";
        refreshProcessAnimation();
      });
    }
    
    processViewport.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        navigateProcess(event.key === "ArrowRight" ? 1 : -1);
      }
    });

    function startProcessAnimation() {
      if (isProcessPaused() || processAnimation) return;
      processStepWidth = processButtons[0].offsetWidth + 14;
      var lastTime = 0;
      function frame(time) {
        if (!processAnimation) return;
        if (lastTime) {
          var elapsed = Math.min(time - lastTime, 48);
          var automaticMovement = processPausedByUser ? 0 : elapsed * processSpeed / 1000;
          var manualMovement = Math.sign(processNavigationRemaining) * Math.min(Math.abs(processNavigationRemaining), elapsed * 1.15);
          processNavigationRemaining -= manualMovement;
          processViewport.scrollLeft += automaticMovement + manualMovement;
          if (processViewport.scrollLeft >= processStepWidth * processSteps.length) {
            processViewport.scrollLeft -= processStepWidth * processSteps.length;
          }
        }
        lastTime = time;
        processAnimation = window.requestAnimationFrame(frame);
      }
      processAnimation = window.requestAnimationFrame(frame);
    }
    function stopProcessAnimation() {
      if (processAnimation) window.cancelAnimationFrame(processAnimation);
      processAnimation = null;
    }
    processViewport.addEventListener("touchstart", stopProcessAnimation, { passive: true });
    processViewport.addEventListener("touchend", function () {
      window.setTimeout(startProcessAnimation, 1400);
    }, { passive: true });
    processViewport.addEventListener("touchcancel", startProcessAnimation, { passive: true });
    var processTouchStartX = null;
    processViewport.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch") processTouchStartX = event.clientX;
    }, { passive: true });
    processViewport.addEventListener("pointerup", function (event) {
      if (event.pointerType !== "touch" || processTouchStartX === null) return;
      var distance = event.clientX - processTouchStartX;
      processTouchStartX = null;
      if (Math.abs(distance) > 32) navigateProcess(distance < 0 ? 1 : -1);
    }, { passive: true });
    processMotionQuery.addEventListener("change", refreshProcessAnimation);
    window.addEventListener("resize", function () {
      processStepWidth = processButtons[0].offsetWidth + 14;
    });
    updateProcessSelection(0, false);
    refreshProcessAnimation();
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

  /* Clearly labeled sample testimonials for the Reviews carousel. */
  var reviewPeople = document.querySelector("[data-review-people]");
  var reviewCarousel = document.querySelector("[data-review-carousel]");
  if (reviewPeople && reviewCarousel) {
    var reviewCards = Array.prototype.slice.call(reviewCarousel.querySelectorAll("[data-review-card]"));
    var selectedReview = 0;

    function showReview(index) {
      selectedReview = (index + reviewCards.length) % reviewCards.length;
      reviewCards.forEach(function (card) {
        var cardIndex = Number(card.dataset.reviewIndex);
        var difference = (cardIndex - selectedReview + reviewCards.length) % reviewCards.length;
        var previous = difference === reviewCards.length - 1;
        var active = difference === 0;
        var next = difference === 1;
        card.hidden = !previous && !active && !next;
        card.classList.toggle("review-card--side", previous || next);
        card.classList.toggle("review-card--active", active);
        card.style.order = previous ? "0" : active ? "1" : "2";
        card.setAttribute("aria-hidden", String(!active));
        if (active) card.setAttribute("aria-current", "true");
        else card.removeAttribute("aria-current");
      });
      reviewPeople.querySelectorAll("[data-review-index]").forEach(function (button, buttonIndex) {
        var selected = buttonIndex === selectedReview;
        button.setAttribute("aria-pressed", String(selected));
        if (selected) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }

    reviewPeople.querySelectorAll("[data-review-index]").forEach(function (button) {
      button.addEventListener("click", function () {
        showReview(Number(button.dataset.reviewIndex));
      });
    });

    document.querySelectorAll("[data-review-direction]").forEach(function (button) {
      button.addEventListener("click", function () {
        showReview(selectedReview + Number(button.dataset.reviewDirection));
      });
    });
    showReview(0);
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
