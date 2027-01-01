(function () {
  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var menuToggle = document.getElementById("menu-toggle");
  var navLinks = document.getElementById("nav-links");
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#060d16" : "#ffffff");
    }
  }

  var currentTheme = root.getAttribute("data-theme") || "light";
  applyTheme(currentTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(currentTheme);
      try {
        localStorage.setItem("frfr-theme", currentTheme);
      } catch (e) {
        /* storage unavailable */
      }
    });
  }

  function closeMenu() {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) closeMenu();
    });
  }

  var navLinkItems = navLinks ? Array.prototype.slice.call(navLinks.querySelectorAll(".nav-link")) : [];
  var sectionIds = ["top", "how", "about", "download"];
  var sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  if (navLinks) {
    var homeLink = navLinks.querySelector('a[href="#top"]');
    if (homeLink) {
      homeLink.addEventListener("click", function (event) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (history.replaceState) history.replaceState(null, "", "#top");
        closeMenu();
      });
    }
  }

  function setActiveLink(id) {
    navLinkItems.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveLink() {
    var navHeight = document.getElementById("navbar").offsetHeight;
    var current = sections[0] ? sections[0].id : "top";
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top - navHeight - 40 <= 0) {
        current = section.id;
      }
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    setActiveLink(current);
  }

  if (sections.length) {
    var scrollTicking = false;
    var onScroll = function () {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(function () {
        updateActiveLink();
        scrollTicking = false;
      });
    };
    updateActiveLink();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  var buttons = document.querySelectorAll(".btn");
  Array.prototype.forEach.call(buttons, function (btn) {
    var releaseTimer = null;

    function press() {
      clearTimeout(releaseTimer);
      btn.classList.add("is-pressed");
    }

    function release(delay) {
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(function () {
        btn.classList.remove("is-pressed");
      }, delay);
    }

    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", function () {
      release(150);
    });
    btn.addEventListener("pointercancel", function () {
      release(0);
    });
    btn.addEventListener("pointerleave", function () {
      release(0);
    });
  });

  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }
})();
