/* Shared site behaviors: progressive mobile menu, missing-image recovery, and repo link helper */
(function initSite() {
  "use strict";

  document.documentElement.classList.add("js-enhanced");

  function setupMobileNav() {
    var toggleBtn = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-primary-nav]");
    if (!toggleBtn || !nav) {
      return;
    }

    function setNavOpen(isOpen) {
      nav.classList.toggle("is-open", isOpen);
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.textContent = isOpen ? "Close" : "Menu";
    }

    toggleBtn.addEventListener("click", function onToggle() {
      var expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      setNavOpen(!expanded);
    });

    document.addEventListener("keydown", function onKeyDown(event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNavOpen(false);
        toggleBtn.focus();
      }
    });
  }

  function attachImageFallbacks() {
    var images = document.querySelectorAll("img");
    images.forEach(function handleImg(img) {
      function markBroken() {
        img.classList.add("is-broken-image");
        if (!img.getAttribute("alt")) {
          img.setAttribute("alt", "Image unavailable");
        }
      }

      img.addEventListener("error", markBroken);
      if (img.complete && img.naturalWidth === 0) {
        markBroken();
      }
    });
  }

  function applyRepositoryLinks(repositoryUrl, label) {
    var links = document.querySelectorAll("[data-repo-link]");
    var statusEl = document.querySelector("[data-repo-status]");
    var trimmed = typeof repositoryUrl === "string" ? repositoryUrl.trim() : "";
    var isLiveUrl = /^https?:\/\//i.test(trimmed);

    links.forEach(function updateLink(link) {
      if (isLiveUrl) {
        link.setAttribute("href", trimmed);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
        if (label) {
          link.setAttribute("aria-label", label);
        }
      }
    });

    if (statusEl && isLiveUrl) {
      statusEl.textContent = "Source code is linked directly to Fatima Karimova's public GitHub repository.";
    }
  }

  window.SiteUtils = {
    applyRepositoryLinks: applyRepositoryLinks
  };

  setupMobileNav();
  attachImageFallbacks();
})();
