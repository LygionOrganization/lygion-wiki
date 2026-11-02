(function () {
  "use strict";

  var script = document.currentScript;

  if (!script) {
    return;
  }

  var siteRoot = new URL("../", script.src);
  var currentUrl = new URL(window.location.href);
  var currentPath = currentUrl.pathname.replace(/\/index\.html$/, "/");
  var rootPath = siteRoot.pathname.replace(/\/index\.html$/, "/");
  var storageKey = "lygion-wiki-language:" + rootPath;

  function isLanguage(value) {
    return value === "zh" || value === "en";
  }

  function rememberLanguage(language) {
    ["sessionStorage", "localStorage"].forEach(function (name) {
      try {
        window[name].setItem(storageKey, language);
      } catch (_) {
        // URL intent still makes a manual switch work with storage disabled.
      }
    });
  }

  function savedLanguage() {
    var stores = ["sessionStorage", "localStorage"];
    for (var i = 0; i < stores.length; i += 1) {
      try {
        var value = window[stores[i]].getItem(storageKey);
        if (isLanguage(value)) {
          return value;
        }
      } catch (_) {
        // Private browsing or site policy can deny storage access.
      }
    }
    return null;
  }

  function languageTarget(link) {
    var language = link.getAttribute("hreflang");
    if (!isLanguage(language)) {
      return null;
    }
    var target = new URL(link.href, currentUrl);
    if (target.origin !== siteRoot.origin || !target.pathname.startsWith(rootPath)) {
      return null;
    }
    target.searchParams.set("lang", language);
    return {language: language, url: target};
  }

  // Mark links for keyboard activation and opening in a new tab, including
  // when storage is unavailable. Leave head alternate/canonical URLs intact.
  document.querySelectorAll("a.md-select__link[hreflang]").forEach(function (link) {
    var target = languageTarget(link);
    if (target) {
      link.href = target.url.href;
    }
  });

  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest && event.target.closest("a.md-select__link[hreflang]");
    var target = link && languageTarget(link);
    if (!target) {
      return;
    }
    link.href = target.url.href;
    rememberLanguage(target.language);
    // Material's body click handler remaps language links through a sitemap
    // and can discard query parameters. Use the already translated link and
    // keep native navigation (including modifier clicks) instead.
    event.stopPropagation();
  }, true);

  var explicitLanguage = currentUrl.searchParams.get("lang");
  if (isLanguage(explicitLanguage)) {
    rememberLanguage(explicitLanguage);
    var englishRoot = rootPath + "en/";
    var currentLanguage = currentPath.startsWith(englishRoot) ? "en" : "zh";
    if (currentLanguage !== explicitLanguage) {
      var relativePath = currentPath.slice(currentLanguage === "en" ? englishRoot.length : rootPath.length);
      var destination = new URL((explicitLanguage === "en" ? "en/" : "") + relativePath, siteRoot);
      destination.search = currentUrl.search;
      destination.hash = currentUrl.hash;
      // Keep lang until the destination handles it, even if storage is blocked.
      window.location.replace(destination.href);
      return;
    }
    currentUrl.searchParams.delete("lang");
    try {
      window.history.replaceState(window.history.state, "", currentUrl.href);
    } catch (_) {
      // Keeping the explicit language marker is safe if history is unavailable.
    }
    return;
  }

  // Browser detection only applies at the neutral site entry. Deep links to
  // Chinese and English pages retain the language encoded by their URL.
  if (currentPath !== rootPath) {
    return;
  }

  var browserLanguage = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
  var isSimplifiedChinese =
    browserLanguage === "zh-cn" ||
    browserLanguage === "zh-sg" ||
    browserLanguage.startsWith("zh-hans");

  var preferredLanguage = savedLanguage() || (isSimplifiedChinese ? "zh" : "en");
  if (preferredLanguage === "en") {
    var englishEntry = new URL("en/", siteRoot);
    englishEntry.search = currentUrl.search;
    englishEntry.hash = currentUrl.hash;
    window.location.replace(englishEntry.href);
  }
})();
