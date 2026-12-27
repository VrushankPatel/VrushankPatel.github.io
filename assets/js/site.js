(function () {
  const root = document.documentElement;
  const themeKey = "vrushank-theme";

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    root.dataset.theme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", next === "dark" ? "#070b10" : "#f6f7f9");
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.textContent = next === "light" ? "☾" : "☀";
      const label = next === "light" ? "Switch to dark mode" : "Switch to light mode";
      btn.title = label;
      btn.setAttribute("aria-label", label);
    });
  }

  try {
    applyTheme(localStorage.getItem(themeKey) || "light");
  } catch (e) {
    applyTheme("light");
  }

  function closeMenu() {
    const nav = document.querySelector("[data-nav]");
    const menuButton = document.querySelector("[data-menu-toggle]");
    if (nav) nav.classList.remove("open");
    if (menuButton) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    }
  }

  document.addEventListener("click", function (event) {
    const themeButton = event.target.closest("[data-theme-toggle]");
    if (themeButton) {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem(themeKey, next);
      } catch (e) {}
      applyTheme(next);
      return;
    }

    const menuButton = event.target.closest("[data-menu-toggle]");
    if (menuButton) {
      const nav = document.querySelector("[data-nav]");
      const open = Boolean(nav && nav.classList.toggle("open"));
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      return;
    }

    if (event.target.closest("[data-nav-link]")) {
      closeMenu();
      return;
    }

    const copyBtn = event.target.closest("[data-copy-email]");
    if (copyBtn) {
      const email = copyBtn.dataset.copyEmail;
      const original = copyBtn.dataset.label || copyBtn.textContent;
      copyBtn.dataset.label = original;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.textContent = "Email copied ✓";
          setTimeout(function () {
            copyBtn.textContent = original;
          }, 2000);
        }).catch(function () {
          window.location.href = "mailto:" + email;
        });
      } else {
        window.location.href = "mailto:" + email;
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  function wireSearch(id, selector, emptyId) {
    const input = document.getElementById(id);
    if (!input) return;
    const items = [...document.querySelectorAll(selector)];
    const empty = document.getElementById(emptyId);
    input.addEventListener("input", function () {
      const q = input.value.trim().toLowerCase();
      let count = 0;
      items.forEach(function (item) {
        const hay = (item.dataset.search || "") + " " + item.textContent;
        const visible = !q || hay.toLowerCase().includes(q);
        item.hidden = !visible;
        if (visible) count++;
      });
      if (empty) empty.style.display = count ? "none" : "block";
    });
  }

  function wireBlogList() {
    const list = document.getElementById("blogList");
    if (!list) return;
    const items = [...list.querySelectorAll(".post")];
    const input = document.getElementById("blogSearch");
    const empty = document.getElementById("blogEmpty");
    const controls = document.getElementById("blogControls");
    const status = document.getElementById("blogStatus");
    const loadMoreBtn = document.getElementById("blogLoadMore");
    const pageSize = 3;
    let visibleCount = pageSize;

    function render() {
      const q = input ? input.value.trim().toLowerCase() : "";
      if (q) {
        let count = 0;
        items.forEach(function (item) {
          const hay = (item.dataset.search || "") + " " + item.textContent;
          const visible = hay.toLowerCase().includes(q);
          item.hidden = !visible;
          if (visible) count++;
        });
        if (empty) empty.style.display = count ? "none" : "block";
        if (controls) controls.hidden = count === 0;
        if (status) {
          status.textContent = count + " matching " + (count === 1 ? "post" : "posts");
        }
        if (loadMoreBtn) loadMoreBtn.hidden = true;
      } else {
        const shown = Math.min(visibleCount, items.length);
        const remaining = items.length - shown;
        items.forEach(function (item, idx) {
          item.hidden = idx >= shown;
        });
        if (empty) empty.style.display = "none";
        if (controls) controls.hidden = items.length === 0;
        if (status) {
          status.textContent = "Showing " + shown + " of " + items.length + " posts";
        }
        if (loadMoreBtn) {
          loadMoreBtn.hidden = remaining <= 0;
          if (remaining > 0) {
            loadMoreBtn.textContent = "Load more (" + remaining + " remaining)";
          }
        }
      }
    }

    if (input) input.addEventListener("input", render);
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", function () {
        visibleCount += pageSize;
        render();
      });
    }
    render();
  }

  function wireScrollSpy() {
    const sections = [...document.querySelectorAll("main section[id]")];
    const links = [...document.querySelectorAll('.nav-link[href^="#"]')];
    if (!sections.length || !links.length || !("IntersectionObserver" in window)) return;

    const map = new Map();
    links.forEach(function (link) {
      map.set(link.getAttribute("href").slice(1), link);
    });

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("active"); });
        const active = map.get(entry.target.id);
        if (active) active.classList.add("active");
      });
    }, { rootMargin: "-25% 0px -60% 0px" });

    sections.forEach(function (s) { observer.observe(s); });
  }

  function wireExperienceCounter() {
    const startYear = 2019;
    const startMonth = 11; // December (0-indexed)
    const now = new Date();
    const totalMonths = Math.max(0, (now.getFullYear() - startYear) * 12 + (now.getMonth() - startMonth));
    const years = Math.floor(totalMonths / 12);
    const hasRemainder = totalMonths % 12 > 0;
    const shortLabel = years + (hasRemainder ? "+ yrs" : " yrs");
    const longLabel = years + (hasRemainder ? "+ years" : " years");

    document.querySelectorAll("[data-exp-short]").forEach(function (el) {
      el.textContent = shortLabel;
    });
    document.querySelectorAll("[data-exp-text]").forEach(function (el) {
      el.textContent = longLabel;
    });
  }

  wireExperienceCounter();
  wireSearch("projectSearch", ".project", "projectEmpty");
  wireBlogList();
  wireScrollSpy();
})();
