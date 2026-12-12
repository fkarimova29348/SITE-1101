/* Loads editable content from data/profile.json using relative paths (works at / and /SITE-1101/) */
(function initProfileLoader() {
  "use strict";

  function setText(selector, value) {
    if (typeof value !== "string" || !value.trim()) {
      return;
    }
    var elements = document.querySelectorAll(selector);
    elements.forEach(function apply(el) {
      el.textContent = value;
    });
  }

  function hydrateShared(data) {
    if (!data || !data.site) {
      return;
    }
    setText("[data-student-name]", data.site.studentName);
    setText("[data-site-tagline]", data.site.tagline);
    setText("[data-site-course]", data.site.course);

    if (window.SiteUtils && typeof window.SiteUtils.applyRepositoryLinks === "function") {
      window.SiteUtils.applyRepositoryLinks(data.site.repositoryUrl, data.site.repositoryLabel);
    }
  }

  function hydrateHome(data) {
    if (!data || !data.home) {
      return;
    }
    setText("[data-home-eyebrow]", data.home.eyebrow);
    setText("[data-home-headline]", data.home.headline);

    var introContainer = document.querySelector("[data-home-intro]");
    if (introContainer && Array.isArray(data.home.introLines) && data.home.introLines.length > 0) {
      introContainer.innerHTML = "";
      data.home.introLines.forEach(function renderLine(line) {
        var p = document.createElement("p");
        p.className = "hero-intro__line";
        p.textContent = line;
        introContainer.appendChild(p);
      });
    }

    var portraitImg = document.querySelector("[data-profile-photo]");
    if (portraitImg && data.home.profilePhoto && data.home.profilePhoto.src) {
      portraitImg.setAttribute("src", data.home.profilePhoto.src);
      if (data.home.profilePhoto.alt) {
        portraitImg.setAttribute("alt", data.home.profilePhoto.alt);
      }
    }
    if (data.home.profilePhoto && data.home.profilePhoto.caption) {
      setText("[data-profile-caption]", data.home.profilePhoto.caption);
    }
  }

  function hydrateProjectPreviews(data) {
    if (!data || !Array.isArray(data.projects)) {
      return;
    }

    data.projects.forEach(function updatePreview(project) {
      var cards = document.querySelectorAll('[data-project-sync="' + project.id + '"]');
      cards.forEach(function applyCard(card) {
        var titleEl = card.querySelector("[data-project-title]");
        var summaryEl = card.querySelector("[data-project-summary]");
        var imgEl = card.querySelector("[data-project-image]");

        if (titleEl && project.title) {
          titleEl.textContent = project.title;
        }
        if (summaryEl && project.summary) {
          summaryEl.textContent = project.summary;
        }
        if (imgEl && project.image) {
          imgEl.setAttribute("src", project.image);
          if (project.imageAlt) {
            imgEl.setAttribute("alt", project.imageAlt);
          }
        }
      });
    });
  }

  function hydrateAbout(data) {
    if (!data || !data.about) {
      return;
    }
    setText("[data-about-intro]", data.about.intro);
  }

  function loadProfileData() {
    if (typeof window.fetch !== "function") {
      return Promise.resolve(null);
    }

    return window
      .fetch("data/profile.json")
      .then(function onResponse(response) {
        if (!response.ok) {
          throw new Error("Could not load data/profile.json");
        }
        return response.json();
      })
      .then(function onData(data) {
        hydrateShared(data);
        hydrateHome(data);
        hydrateProjectPreviews(data);
        hydrateAbout(data);
        document.dispatchEvent(new CustomEvent("profile:loaded", { detail: data }));
        return data;
      })
      .catch(function onFallback() {
        // Static HTML already provides full content if JSON cannot be fetched (e.g. file:// mode).
        return null;
      });
  }

  window.ProfileDataPromise = loadProfileData();
})();
