/* Category filtering and JSON text synchronization for the Projects page */
(function initProjectsPage() {
  "use strict";

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll("[data-project-card]"));
  var statusEl = document.querySelector("[data-filter-status]");

  if (!projectCards.length) {
    return;
  }

  function applyFilter(category) {
    var visibleCount = 0;

    projectCards.forEach(function toggleCard(card) {
      var cardCategory = card.getAttribute("data-category");
      var shouldShow = category === "all" || cardCategory === category;
      card.hidden = !shouldShow;
      if (shouldShow) {
        visibleCount += 1;
      }
    });

    filterButtons.forEach(function updateButton(btn) {
      var isSelected = btn.getAttribute("data-filter") === category;
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    if (statusEl) {
      var label = category === "all" ? "all categories" : category;
      statusEl.textContent =
        "Showing " + visibleCount + " of " + projectCards.length + " projects (" + label + ").";
    }
  }

  filterButtons.forEach(function bindFilter(btn) {
    btn.addEventListener("click", function onFilterClick() {
      applyFilter(btn.getAttribute("data-filter") || "all");
    });
  });

  /* Hydrate editable project copy from data/profile.json if modified by Fatima */
  function syncProjectsFromJson(data) {
    if (!data || !Array.isArray(data.projects)) {
      return;
    }

    data.projects.forEach(function updateCard(project) {
      var article = document.getElementById(project.id);
      if (!article) {
        return;
      }

      var titleEl = article.querySelector("[data-project-title]");
      var summaryEl = article.querySelector("[data-project-summary]");
      var challengeEl = article.querySelector("[data-project-challenge]");
      var outcomeEl = article.querySelector("[data-project-outcome]");
      var imgEl = article.querySelector("[data-project-image]");

      if (titleEl && project.title) {
        titleEl.textContent = project.title;
      }
      if (summaryEl && project.summary) {
        summaryEl.textContent = project.summary;
      }
      if (challengeEl && project.challenge) {
        challengeEl.textContent = project.challenge;
      }
      if (outcomeEl && project.outcome) {
        outcomeEl.textContent = project.outcome;
      }
      if (imgEl && project.image) {
        imgEl.setAttribute("src", project.image);
        if (project.imageAlt) {
          imgEl.setAttribute("alt", project.imageAlt);
        }
      }
    });
  }

  document.addEventListener("profile:loaded", function onProfileLoaded(event) {
    syncProjectsFromJson(event.detail);
  });

  if (window.ProfileDataPromise && typeof window.ProfileDataPromise.then === "function") {
    window.ProfileDataPromise.then(syncProjectsFromJson);
  }
})();
