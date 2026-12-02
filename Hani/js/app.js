/**
 * Main interactive application for Hoàng Thị Hường (Hani) Personal Website.
 * Loads CMS-managed JSON files from ./content/*.json (Decap CMS & Pages CMS compatible),
 * with automatic fallback for local file:// preview.
 */
(function () {
  const { escapeHtml, sanitizeUrl, parseVideoEmbed, render: renderMarkdown } = window.HaniMarkdown;

  const state = {
    settings: null,
    profile: null,
    projects: null,
    posts: null,
    services: null,
    activeProjectCategory: "Tất cả",
    activeBlogCategory: "Tất cả",
    blogSearchQuery: "",
    showAllProjects: false,
    showAllPosts: false,
    currentLang: "vi",
    currentModalHash: ""
  };

  // =========================================================================
  // Icons (inline crisp SVGs)
  // =========================================================================
  const ICONS = {
    strategy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    digital:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    management:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    arrowRight:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    chevronDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    play:
      '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mapPin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>'
  };

  // =========================================================================
  // Data Loader
  // =========================================================================
  async function loadJson(key, path) {
    try {
      const res = await fetch(path + "?v=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (err) {
      if (window.__HANI_FALLBACK__ && window.__HANI_FALLBACK__[key]) {
        return window.__HANI_FALLBACK__[key];
      }
      throw err;
    }
  }

  async function initData() {
    const [settings, profile, projects, posts, services] = await Promise.all([
      loadJson("settings", "content/settings.json"),
      loadJson("profile", "content/profile.json"),
      loadJson("projects", "content/projects.json"),
      loadJson("posts", "content/posts.json"),
      loadJson("services", "content/services.json")
    ]);
    state.settings = settings;
    state.profile = profile;
    state.projects = projects;
    state.posts = posts;
    state.services = services;
  }

  // =========================================================================
  // Helpers
  // =========================================================================
  function formatDateVi(dateStr) {
    if (!dateStr) return "";
    const parts = String(dateStr).split("-");
    if (parts.length === 3) {
      return parts[2] + "/" + parts[1] + "/" + parts[0];
    }
    return dateStr;
  }

  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function normalizePath(p) {
    if (!p) return "";
    return String(p).replace(/^\/+/, "");
  }

  // =========================================================================
  // Theme (Light / Dark Mode)
  // =========================================================================
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const sun = document.getElementById("themeIconSun");
    const moon = document.getElementById("themeIconMoon");
    if (sun && moon) {
      sun.style.display = theme === "dark" ? "block" : "none";
      moon.style.display = theme === "dark" ? "none" : "block";
    }
    try {
      localStorage.setItem("hani-theme", theme);
    } catch (e) {}
  }

  function setupThemeToggle() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        showToast(next === "dark" ? "Đã chuyển sang chế độ Tối" : "Đã chuyển sang chế độ Sáng");
      });
    }
  }

  // =========================================================================
  // Google Translate Toggle (VI <-> EN)
  // =========================================================================
  function getCookie(name) {
    const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return m ? decodeURIComponent(m[2]) : "";
  }

  function setGoogTransCookie(lang) {
    const value = lang === "en" ? "/vi/en" : "/vi/vi";
    document.cookie = "googtrans=" + value + ";path=/";
    try {
      const host = window.location.hostname;
      if (host && host !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
        document.cookie = "googtrans=" + value + ";domain=." + host + ";path=/";
      }
    } catch (e) {}
  }

  function updateLangButtonUI(lang) {
    state.currentLang = lang;
    const label = document.getElementById("langToggleLabel");
    if (label) {
      label.textContent = lang === "en" ? "VI" : "EN";
    }
  }

  function setupTranslateToggle() {
    const existing = getCookie("googtrans");
    updateLangButtonUI(existing.endsWith("/en") ? "en" : "vi");

    const btn = document.getElementById("langToggleBtn");
    if (!btn) return;

    if (state.settings && state.settings.enableGoogleTranslate === false) {
      btn.style.display = "none";
      return;
    }

    btn.addEventListener("click", () => {
      const targetLang = state.currentLang === "vi" ? "en" : "vi";
      setGoogTransCookie(targetLang);

      const combo = document.querySelector(".goog-te-combo");
      if (combo) {
        combo.value = targetLang;
        combo.dispatchEvent(new Event("change"));
        updateLangButtonUI(targetLang);
        showToast(targetLang === "en" ? "Translating to English via Google Translate..." : "Đã chuyển về Tiếng Việt");
      } else {
        updateLangButtonUI(targetLang);
        showToast(
          targetLang === "en"
            ? "Đang kích hoạt Google Dịch sang Tiếng Anh..."
            : "Đang tải lại trang Tiếng Việt..."
        );
        setTimeout(() => window.location.reload(), 450);
      }
    });
  }

  // =========================================================================
  // Render Sections
  // =========================================================================
  function renderSettingsAndHero() {
    const { settings, profile } = state;
    if (settings.metaTitle) document.title = settings.metaTitle;

    // CV Download buttons
    const cvHref = normalizePath(settings.cvFile || "assets/docs/Hoang-Thi-Huong-CV.pdf");
    const cvLabel = settings.cvButtonLabel || "Tải CV (PDF)";
    ["headerCvBtn", "mobileCvBtn", "heroCvBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.setAttribute("href", cvHref);
        const span = el.querySelector("span");
        if (span) span.textContent = cvLabel;
      }
    });

    // Hero copy
    document.getElementById("heroBadgeText").textContent = profile.availabilityBadge || "";
    document.getElementById("heroHeadline").textContent = profile.heroHeadline || settings.fullName;
    document.getElementById("heroRole").textContent = profile.heroRole || settings.tagline;
    document.getElementById("heroBio").textContent = profile.shortBio || "";

    const avatarEl = document.getElementById("heroAvatar");
    if (avatarEl && profile.avatar) {
      avatarEl.src = normalizePath(profile.avatar);
    }

    // Editable portrait tag badge
    const badgeBox = document.getElementById("portraitBadgeBox");
    const badgeTitleEl = document.getElementById("portraitBadgeTitle");
    const badgeSubEl = document.getElementById("portraitBadgeSubtitle");
    const badgeData = profile.portraitBadge || {
      title: "258% Doanh số",
      subtitle: "Best Sales Trainee · Team Lead"
    };
    if (badgeBox && badgeTitleEl && badgeSubEl) {
      const hasTitle = Boolean(String(badgeData.title || "").trim());
      const hasSub = Boolean(String(badgeData.subtitle || "").trim());
      if (!hasTitle && !hasSub) {
        badgeBox.style.display = "none";
      } else {
        badgeBox.style.display = "flex";
        badgeTitleEl.textContent = badgeData.title || "";
        badgeTitleEl.style.display = hasTitle ? "block" : "none";
        badgeSubEl.textContent = badgeData.subtitle || "";
        badgeSubEl.style.display = hasSub ? "block" : "none";
      }
    }

    // Hero Socials
    const c = settings.contact || {};
    const heroSocials = document.getElementById("heroSocials");
    const socialItems = [
      { href: c.linkedin, label: "LinkedIn", icon: ICONS.linkedin },
      { href: c.facebook, label: "Facebook", icon: ICONS.facebook },
      { href: c.youtube, label: "YouTube", icon: ICONS.youtube },
      { href: c.zaloUrl, label: "Zalo", icon: ICONS.phone }
    ].filter((s) => s.href);

    heroSocials.innerHTML = socialItems
      .map(
        (s) =>
          '<a class="social-pill notranslate" href="' +
          escapeHtml(sanitizeUrl(s.href)) +
          '" target="_blank" rel="noopener noreferrer">' +
          s.icon +
          "<span>" +
          escapeHtml(s.label) +
          "</span></a>"
      )
      .join("");

    // Metrics strip
    const metricsStrip = document.getElementById("metricsStrip");
    metricsStrip.innerHTML = (profile.highlights || [])
      .map(
        (m) =>
          '<div class="metric-card">' +
          '<div class="metric-card__value">' + escapeHtml(m.value) + "</div>" +
          '<div class="metric-card__label">' + escapeHtml(m.label) + "</div>" +
          "</div>"
      )
      .join("");

    // Brands strip
    const brandsList = document.getElementById("brandsList");
    brandsList.innerHTML = (profile.partnerBrands || [])
      .map((b) => '<span class="brand-chip notranslate">' + escapeHtml(b) + "</span>")
      .join("");

    // Footer note
    document.getElementById("footerNote").textContent = settings.footerNote || "";
  }

  function renderAboutAndResume() {
    const { profile } = state;

    document.getElementById("aboutLead").textContent = profile.aboutLead || "";
    document.getElementById("aboutParagraphs").innerHTML = (profile.aboutParagraphs || [])
      .map((p) => "<p>" + escapeHtml(p) + "</p>")
      .join("");

    // Education & Certifications
    document.getElementById("educationBlock").innerHTML = (profile.education || [])
      .map(
        (ed) =>
          '<div class="edu-item">' +
          '<div class="edu-item__school">' + escapeHtml(ed.school) + "</div>" +
          '<div class="edu-item__major">' + escapeHtml(ed.major) + " · " + escapeHtml(ed.period) + "</div>" +
          '<div class="edu-item__meta">' + escapeHtml(ed.highlight) + "</div>" +
          "</div>"
      )
      .join("");

    document.getElementById("certificationsBlock").innerHTML = (profile.certifications || [])
      .map(
        (cert) =>
          '<div class="cert-badge"><strong>' +
          escapeHtml(cert.name) +
          "</strong><span>" +
          escapeHtml(cert.issuer) +
          "</span></div>"
      )
      .join("");

    // Awards
    document.getElementById("awardsList").innerHTML = (profile.awards || [])
      .map((a) => "<li>" + escapeHtml(a) + "</li>")
      .join("");

    // Experience Timeline (collapsed by default; click to expand details)
    const timelineEl = document.getElementById("experienceTimeline");
    timelineEl.innerHTML = (profile.experiences || [])
      .map((exp, idx) => {
        const hasDetails = Boolean(exp.summary) || (exp.achievements && exp.achievements.length > 0);
        return (
          '<article class="timeline-item" data-exp-index="' +
          idx +
          '">' +
          '<div class="timeline-head">' +
          '<h4 class="timeline-role">' + escapeHtml(exp.role) + "</h4>" +
          '<span class="timeline-period">' + escapeHtml(exp.period) + "</span>" +
          "</div>" +
          '<div class="timeline-meta-row">' +
          '<div class="timeline-company">' +
          escapeHtml(exp.company) +
          (exp.type ? ' <span class="timeline-type">· ' + escapeHtml(exp.type) + "</span>" : "") +
          "</div>" +
          (hasDetails
            ? '<button type="button" class="timeline-toggle-btn" aria-expanded="false">' +
              "<span>Xem chi tiết</span>" +
              ICONS.chevronDown +
              "</button>"
            : "") +
          "</div>" +
          (hasDetails
            ? '<div class="timeline-details">' +
              (exp.summary ? '<p class="timeline-summary">' + escapeHtml(exp.summary) + "</p>" : "") +
              '<ul class="clean-list">' +
              (exp.achievements || []).map((item) => "<li>" + escapeHtml(item) + "</li>").join("") +
              "</ul>" +
              "</div>"
            : "") +
          "</article>"
        );
      })
      .join("");

    timelineEl.querySelectorAll(".timeline-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".timeline-item");
        if (!card) return;
        const expanded = card.classList.toggle("expanded");
        btn.setAttribute("aria-expanded", String(expanded));
        const label = btn.querySelector("span");
        if (label) label.textContent = expanded ? "Thu gọn" : "Xem chi tiết";
      });
    });

    // Skills
    document.getElementById("skillsGrid").innerHTML = (profile.skillGroups || [])
      .map(
        (group) =>
          '<div class="skill-card">' +
          '<div class="skill-card__head">' +
          '<div class="skill-card__icon">' + (ICONS[group.icon] || ICONS.strategy) + "</div>" +
          '<h4 class="skill-card__title">' + escapeHtml(group.category) + "</h4>" +
          "</div>" +
          '<div class="skill-pills">' +
          (group.skills || []).map((s) => '<span class="skill-pill">' + escapeHtml(s) + "</span>").join("") +
          "</div>" +
          "</div>"
      )
      .join("");
  }

  function renderProjectFilters() {
    const items = (state.projects && state.projects.items) || [];
    const declared = (state.projects && state.projects.categories) || [];
    const discovered = items.map((p) => p.category).filter(Boolean);
    const categories = ["Tất cả", ...Array.from(new Set([...declared, ...discovered]))];

    const container = document.getElementById("projectFilters");
    container.innerHTML = categories
      .map(
        (cat) =>
          '<button type="button" class="filter-pill' +
          (cat === state.activeProjectCategory ? " active" : "") +
          '" data-category="' +
          escapeHtml(cat) +
          '">' +
          escapeHtml(cat) +
          "</button>"
      )
      .join("");

    container.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeProjectCategory = btn.getAttribute("data-category");
        state.showAllProjects = false;
        renderProjectFilters();
        renderProjectsGrid();
      });
    });
  }

  function renderProjectsGrid() {
    const items = (state.projects && state.projects.items) || [];
    const filtered = (
      state.activeProjectCategory === "Tất cả"
        ? items
        : items.filter((p) => p.category === state.activeProjectCategory)
    )
      .slice()
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    const grid = document.getElementById("projectsGrid");
    const moreWrap = document.getElementById("projectsMoreWrap");
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">Chưa có dự án nào trong danh mục này.</div>';
      if (moreWrap) moreWrap.innerHTML = "";
      return;
    }

    const limit = 4;
    const visible = state.showAllProjects ? filtered : filtered.slice(0, limit);

    grid.innerHTML = visible
      .map(
        (p) =>
          '<article class="content-card" data-project-id="' +
          escapeHtml(p.id) +
          '" tabindex="0" role="button" aria-label="Xem chi tiết dự án ' +
          escapeHtml(p.title) +
          '">' +
          '<div class="content-card__media">' +
          '<img src="' + escapeHtml(normalizePath(p.thumbnail)) + '" alt="' + escapeHtml(p.title) + '" loading="lazy" />' +
          '<span class="media-badge">' + escapeHtml(p.category || "Dự án") + "</span>" +
          "</div>" +
          '<div class="content-card__body">' +
          '<div class="card-meta">' +
          "<span>" + escapeHtml(p.year || "") + "</span>" +
          '<span class="card-meta__dot"></span>' +
          "<span>" + escapeHtml(p.role || "") + "</span>" +
          "</div>" +
          '<h3 class="content-card__title">' + escapeHtml(p.title) + "</h3>" +
          '<p class="content-card__excerpt">' + escapeHtml(p.summary) + "</p>" +
          (p.metrics && p.metrics.length
            ? '<div class="metric-tags">' +
              p.metrics.map((m) => '<span class="metric-tag">' + escapeHtml(m) + "</span>").join("") +
              "</div>"
            : "") +
          '<span class="card-footer-link"><span>Xem Case Study</span>' + ICONS.arrowRight + "</span>" +
          "</div>" +
          "</article>"
      )
      .join("");

    if (moreWrap) {
      if (filtered.length > limit) {
        const remaining = filtered.length - limit;
        moreWrap.innerHTML =
          '<button type="button" id="projectsMoreBtn" class="btn btn-secondary">' +
          "<span>" +
          (state.showAllProjects ? "Thu gọn danh sách dự án" : "Xem thêm dự án (+" + remaining + ")") +
          "</span>" +
          ICONS.chevronDown +
          "</button>";
        const btn = document.getElementById("projectsMoreBtn");
        if (btn) {
          btn.addEventListener("click", () => {
            state.showAllProjects = !state.showAllProjects;
            renderProjectsGrid();
          });
        }
      } else {
        moreWrap.innerHTML = "";
      }
    }

    grid.querySelectorAll("[data-project-id]").forEach((card) => {
      const open = () => openProjectModal(card.getAttribute("data-project-id"));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderBlogFilters() {
    const items = (state.posts && state.posts.items) || [];
    const declared = (state.posts && state.posts.categories) || [];
    const discovered = items.map((p) => p.category).filter(Boolean);
    const categories = ["Tất cả", ...Array.from(new Set([...declared, ...discovered]))];

    const container = document.getElementById("blogFilters");
    container.innerHTML = categories
      .map(
        (cat) =>
          '<button type="button" class="filter-pill' +
          (cat === state.activeBlogCategory ? " active" : "") +
          '" data-category="' +
          escapeHtml(cat) +
          '">' +
          escapeHtml(cat) +
          "</button>"
      )
      .join("");

    container.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeBlogCategory = btn.getAttribute("data-category");
        state.showAllPosts = false;
        renderBlogFilters();
        renderBlogGrid();
      });
    });
  }

  function renderBlogGrid() {
    const items = ((state.posts && state.posts.items) || []).slice().sort((a, b) => {
      const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featDiff !== 0) return featDiff;
      return String(b.date || "").localeCompare(String(a.date || ""));
    });

    const query = state.blogSearchQuery.trim().toLowerCase();
    const filtered = items.filter((post) => {
      const catMatch = state.activeBlogCategory === "Tất cả" || post.category === state.activeBlogCategory;
      if (!catMatch) return false;
      if (!query) return true;
      const haystack = [post.title, post.excerpt, post.category, post.content].join(" ").toLowerCase();
      return haystack.includes(query);
    });

    const grid = document.getElementById("blogGrid");
    const moreWrap = document.getElementById("blogMoreWrap");
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">Không tìm thấy bài viết phù hợp. Thử từ khóa khác nhé!</div>';
      if (moreWrap) moreWrap.innerHTML = "";
      return;
    }

    const limit = 4;
    const isSearching = Boolean(query);
    const visible = isSearching || state.showAllPosts ? filtered : filtered.slice(0, limit);

    grid.innerHTML = visible
      .map(
        (post) =>
          '<article class="content-card" data-post-id="' +
          escapeHtml(post.id) +
          '" tabindex="0" role="button" aria-label="Đọc bài viết ' +
          escapeHtml(post.title) +
          '">' +
          '<div class="content-card__media">' +
          '<img src="' + escapeHtml(normalizePath(post.coverImage)) + '" alt="' + escapeHtml(post.title) + '" loading="lazy" />' +
          '<span class="media-badge">' + escapeHtml(post.category || "Blog") + "</span>" +
          (post.videoUrl
            ? '<span class="media-badge media-badge--video">' + ICONS.play + "<span>Có Video</span></span>"
            : "") +
          "</div>" +
          '<div class="content-card__body">' +
          '<div class="card-meta">' +
          "<span>" + escapeHtml(formatDateVi(post.date)) + "</span>" +
          '<span class="card-meta__dot"></span>' +
          "<span>" + escapeHtml(post.readTime || "5 phút đọc") + "</span>" +
          "</div>" +
          '<h3 class="content-card__title">' + escapeHtml(post.title) + "</h3>" +
          '<p class="content-card__excerpt">' + escapeHtml(post.excerpt) + "</p>" +
          '<span class="card-footer-link"><span>Đọc bài viết</span>' + ICONS.arrowRight + "</span>" +
          "</div>" +
          "</article>"
      )
      .join("");

    if (moreWrap) {
      if (!isSearching && filtered.length > limit) {
        const remaining = filtered.length - limit;
        moreWrap.innerHTML =
          '<button type="button" id="blogMoreBtn" class="btn btn-secondary">' +
          "<span>" +
          (state.showAllPosts ? "Thu gọn danh sách bài viết" : "Xem thêm bài viết (+" + remaining + ")") +
          "</span>" +
          ICONS.chevronDown +
          "</button>";
        const btn = document.getElementById("blogMoreBtn");
        if (btn) {
          btn.addEventListener("click", () => {
            state.showAllPosts = !state.showAllPosts;
            renderBlogGrid();
          });
        }
      } else {
        moreWrap.innerHTML = "";
      }
    }

    grid.querySelectorAll("[data-post-id]").forEach((card) => {
      const open = () => openPostModal(card.getAttribute("data-post-id"));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderServicesSection() {
    const show = Boolean(state.settings && state.settings.showServices);
    const section = document.getElementById("services");
    const desktopItem = document.getElementById("navServicesItem");
    const mobileItem = document.getElementById("mobileServicesItem");

    section.hidden = !show;
    desktopItem.hidden = !show;
    mobileItem.hidden = !show;

    if (!show || !state.services) return;

    document.getElementById("servicesTitle").textContent = state.services.sectionTitle || "Dịch vụ & Hợp tác";
    document.getElementById("servicesSubtitle").textContent = state.services.sectionSubtitle || "";

    const grid = document.getElementById("pricingGrid");
    grid.innerHTML = (state.services.packages || [])
      .map(
        (pkg, idx) =>
          '<article class="pricing-card' +
          (idx === 0 ? " pricing-card--featured" : "") +
          '">' +
          (pkg.badge ? '<span class="pricing-badge">' + escapeHtml(pkg.badge) + "</span>" : "") +
          '<h3 class="pricing-name">' + escapeHtml(pkg.name) + "</h3>" +
          '<div class="pricing-price">' +
          escapeHtml(pkg.price) +
          (pkg.unit ? " <span>" + escapeHtml(pkg.unit) + "</span>" : "") +
          "</div>" +
          '<p class="pricing-desc">' + escapeHtml(pkg.description) + "</p>" +
          '<ul class="pricing-features">' +
          (pkg.features || [])
            .map((f) => "<li>" + ICONS.check + "<span>" + escapeHtml(f) + "</span></li>")
            .join("") +
          "</ul>" +
          '<button type="button" class="btn ' +
          (idx === 0 ? "btn-primary" : "btn-secondary") +
          '" data-select-service="' +
          escapeHtml(pkg.name) +
          '" style="width:100%;">' +
          escapeHtml(pkg.ctaText || "Liên hệ tư vấn") +
          "</button>" +
          "</article>"
      )
      .join("");

    grid.querySelectorAll("[data-select-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pkgName = btn.getAttribute("data-select-service");
        const topic = document.getElementById("senderTopic");
        const msg = document.getElementById("senderMessage");
        if (topic) topic.value = "Hợp tác dự án & Tư vấn Marketing";
        if (msg) msg.value = "Chào Hani, mình quan tâm tới gói \"" + pkgName + "\". Rất mong nhận được tư vấn chi tiết hơn!";
        document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
        if (msg) setTimeout(() => msg.focus(), 400);
      });
    });
  }

  function renderContactSection() {
    const { settings } = state;
    const c = settings.contact || {};
    const formCfg = settings.contactForm || {};

    document.getElementById("contactHeading").textContent = formCfg.heading || "Kết nối & Hợp tác cùng Hani";
    document.getElementById("contactSubheading").textContent = formCfg.subheading || "";

    const telHref = "tel:" + String(c.phone || "").replace(/[^\d+]/g, "");
    document.getElementById("contactInfoList").innerHTML =
      '<a class="contact-item" href="mailto:' + escapeHtml(c.email) + '">' +
      '<div class="contact-item__icon">' + ICONS.mail + "</div>" +
      '<div><div class="contact-item__label">Email</div><div class="contact-item__val notranslate">' + escapeHtml(c.email) + "</div></div>" +
      "</a>" +
      '<a class="contact-item" href="' + escapeHtml(c.zaloUrl || telHref) + '" target="_blank" rel="noopener noreferrer">' +
      '<div class="contact-item__icon">' + ICONS.phone + "</div>" +
      '<div><div class="contact-item__label">Zalo / Điện thoại</div><div class="contact-item__val notranslate">' + escapeHtml(c.phone) + "</div></div>" +
      "</a>" +
      '<div class="contact-item">' +
      '<div class="contact-item__icon">' + ICONS.mapPin + "</div>" +
      '<div><div class="contact-item__label">Địa điểm</div><div class="contact-item__val">' + escapeHtml(c.location) + "</div></div>" +
      "</div>";

    const socials = [
      { href: c.linkedin, label: "LinkedIn", icon: ICONS.linkedin },
      { href: c.facebook, label: "Facebook", icon: ICONS.facebook },
      { href: c.youtube, label: "YouTube @tanpofamily", icon: ICONS.youtube }
    ].filter((s) => s.href);

    document.getElementById("contactSocials").innerHTML = socials
      .map(
        (s) =>
          '<a class="contact-social-btn notranslate" href="' +
          escapeHtml(sanitizeUrl(s.href)) +
          '" target="_blank" rel="noopener noreferrer">' +
          s.icon +
          "<span>" + escapeHtml(s.label) + "</span></a>"
      )
      .join("");
  }

  // =========================================================================
  // Detail Modal (Projects & Blog Reader)
  // =========================================================================
  function openModal(label, htmlContent, hashPath) {
    const modal = document.getElementById("detailModal");
    document.getElementById("modalTypeLabel").textContent = label;
    document.getElementById("modalBody").innerHTML = htmlContent;
    state.currentModalHash = hashPath;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (hashPath && window.location.hash !== hashPath) {
      history.replaceState(null, "", hashPath);
    }
  }

  function closeModal() {
    const modal = document.getElementById("detailModal");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    // Clear modal content to stop playing videos
    document.getElementById("modalBody").innerHTML = "";
    if (window.location.hash.startsWith("#project/") || window.location.hash.startsWith("#post/")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function openProjectModal(projectId) {
    const items = (state.projects && state.projects.items) || [];
    const p = items.find((item) => item.id === projectId);
    if (!p) return;

    const gallery = Array.isArray(p.gallery) && p.gallery.length ? p.gallery : [p.thumbnail];
    const galleryHtml =
      gallery.length > 1
        ? '<div class="modal-gallery">' +
          gallery
            .map(
              (img, idx) =>
                '<button type="button" class="modal-gallery__thumb' +
                (idx === 0 ? " active" : "") +
                '" data-gallery-src="' +
                escapeHtml(normalizePath(img)) +
                '" aria-label="Xem ảnh ' +
                (idx + 1) +
                '"><img src="' +
                escapeHtml(normalizePath(img)) +
                '" alt="" /></button>'
            )
            .join("") +
          "</div>"
        : "";

    const bodyHtml =
      '<div class="card-meta" style="margin-bottom:8px;">' +
      '<span class="metric-tag">' + escapeHtml(p.category || "Dự án") + "</span>" +
      "<span>" + escapeHtml(p.year || "") + "</span>" +
      '<span class="card-meta__dot"></span>' +
      "<span>" + escapeHtml(p.role || "") + "</span>" +
      "</div>" +
      '<h2 class="modal-title">' + escapeHtml(p.title) + "</h2>" +
      (p.metrics && p.metrics.length
        ? '<div class="metric-tags" style="margin-top:12px;">' +
          p.metrics.map((m) => '<span class="metric-tag">' + escapeHtml(m) + "</span>").join("") +
          "</div>"
        : "") +
      '<img id="modalMainImage" class="modal-hero-img" src="' +
      escapeHtml(normalizePath(gallery[0])) +
      '" alt="' +
      escapeHtml(p.title) +
      '" />' +
      galleryHtml +
      '<div class="prose">' + renderMarkdown(p.content || p.summary) + "</div>" +
      '<div class="modal-footer-cta">' +
      (p.externalLink
        ? '<a href="' +
          escapeHtml(sanitizeUrl(p.externalLink)) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">' +
          "<span>" + escapeHtml(p.externalLinkLabel || "Xem tài liệu dự án") + "</span>" +
          ICONS.external +
          "</a>"
        : "<span></span>") +
      '<a href="#contact" class="btn btn-secondary btn-sm" id="modalContactShortcut">Trao đổi về dự án này</a>' +
      "</div>";

    openModal("Dự án · " + (p.category || "Portfolio"), bodyHtml, "#project/" + encodeURIComponent(p.id));

    // Bind gallery switcher
    document.querySelectorAll("[data-gallery-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mainImg = document.getElementById("modalMainImage");
        if (mainImg) mainImg.src = btn.getAttribute("data-gallery-src");
        document.querySelectorAll(".modal-gallery__thumb").forEach((t) => t.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    const shortcut = document.getElementById("modalContactShortcut");
    if (shortcut) {
      shortcut.addEventListener("click", () => {
        closeModal();
        const msg = document.getElementById("senderMessage");
        if (msg && !msg.value) {
          msg.value = 'Chào Hani, mình rất ấn tượng với dự án "' + p.title + '" và muốn trao đổi thêm!';
        }
      });
    }
  }

  function openPostModal(postId) {
    const items = (state.posts && state.posts.items) || [];
    const post = items.find((item) => item.id === postId);
    if (!post) return;

    const videoHtml = post.videoUrl ? parseVideoEmbed(post.videoUrl) : "";
    const heroImgHtml =
      post.coverImage && !videoHtml
        ? '<img class="modal-hero-img" src="' +
          escapeHtml(normalizePath(post.coverImage)) +
          '" alt="' +
          escapeHtml(post.title) +
          '" />'
        : "";

    const bodyHtml =
      '<div class="card-meta" style="margin-bottom:8px;">' +
      '<span class="metric-tag">' + escapeHtml(post.category || "Blog") + "</span>" +
      "<span>" + escapeHtml(formatDateVi(post.date)) + "</span>" +
      '<span class="card-meta__dot"></span>' +
      "<span>" + escapeHtml(post.readTime || "5 phút đọc") + "</span>" +
      "</div>" +
      '<h2 class="modal-title">' + escapeHtml(post.title) + "</h2>" +
      videoHtml +
      heroImgHtml +
      '<div class="prose">' + renderMarkdown(post.content || post.excerpt) + "</div>" +
      '<div class="modal-footer-cta">' +
      '<span style="font-size:0.88rem;color:var(--text-muted);">Viết bởi <strong>' +
      escapeHtml(state.settings.fullName || "Hoàng Thị Hường (Hani)") +
      "</strong></span>" +
      '<a href="#contact" class="btn btn-secondary btn-sm" id="modalPostDiscuss">Gửi câu hỏi cho Hani</a>' +
      "</div>";

    openModal("Blog · " + (post.category || "Bài viết"), bodyHtml, "#post/" + encodeURIComponent(post.id));

    const discuss = document.getElementById("modalPostDiscuss");
    if (discuss) {
      discuss.addEventListener("click", () => {
        closeModal();
        const topic = document.getElementById("senderTopic");
        const msg = document.getElementById("senderMessage");
        if (topic) topic.value = "Trao đổi kiến thức & Kế hoạch kiếm tiền";
        if (msg && !msg.value) {
          msg.value = 'Chào Hani, mình vừa đọc bài "' + post.title + '" và muốn trao đổi thêm...';
        }
      });
    }
  }

  function setupModalEvents() {
    const modal = document.getElementById("detailModal");
    document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    });

    document.getElementById("modalShareBtn").addEventListener("click", async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast("Đã sao chép đường dẫn bài viết!");
      } catch (err) {
        showToast("Link: " + url);
      }
    });
  }

  function handleDeepLink() {
    const hash = decodeURIComponent(window.location.hash || "");
    if (hash.startsWith("#project/")) {
      openProjectModal(hash.replace("#project/", ""));
    } else if (hash.startsWith("#post/")) {
      openPostModal(hash.replace("#post/", ""));
    } else if (/^#(home|about|projects|blog|services|contact)$/.test(hash)) {
      const target = document.querySelector(hash);
      if (target && !target.hidden) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto" }));
      }
    }
  }

  // =========================================================================
  // Contact Form (Sends directly to huonghoang.marcom@gmail.com)
  // =========================================================================
  function setupContactForm() {
    const form = document.getElementById("contactForm");
    const statusBox = document.getElementById("contactFormStatus");
    const submitBtn = document.getElementById("contactSubmitBtn");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusBox.className = "form-status";
      statusBox.textContent = "";

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const phone = form.phone.value.trim();
      const topic = form.topic.value;
      const message = form.message.value.trim();
      const honey = form._honey.value;

      if (honey) return; // Bot trap

      if (!name || !email || !message) {
        statusBox.className = "form-status show form-status--error";
        statusBox.textContent = "Vui lòng điền đầy đủ Họ tên, Email và Lời nhắn của bạn.";
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusBox.className = "form-status show form-status--error";
        statusBox.textContent = "Địa chỉ email chưa đúng định dạng. Vui lòng kiểm tra lại.";
        return;
      }

      const formCfg = (state.settings && state.settings.contactForm) || {};
      const targetEmail = (state.settings && state.settings.contact && state.settings.contact.email) || "huonghoang.marcom@gmail.com";
      const endpoint = formCfg.endpoint || ("https://formsubmit.co/ajax/" + targetEmail);

      submitBtn.disabled = true;
      const origHtml = submitBtn.innerHTML;
      submitBtn.textContent = "Đang gửi thông báo về email...";

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name: name,
            email: email,
            phone: phone || "Không cung cấp",
            topic: topic,
            message: message,
            _subject: "[Website Hani] " + topic + " — từ " + name,
            _template: "table",
            _captcha: "false"
          })
        });

        if (!res.ok) throw new Error("Network response error");

        form.reset();
        statusBox.className = "form-status show form-status--success";
        statusBox.textContent =
          formCfg.successMessage ||
          "Cảm ơn bạn đã gửi lời nhắn! Thông báo đã được gửi trực tiếp về email của Hani.";
        showToast("Gửi tin nhắn thành công!");
      } catch (err) {
        const mailtoBody =
          "Họ tên: " + name + "\nEmail: " + email + "\nSĐT/Zalo: " + (phone || "-") + "\nChủ đề: " + topic + "\n\nNội dung:\n" + message;
        const mailtoHref =
          "mailto:" +
          encodeURIComponent(targetEmail) +
          "?subject=" +
          encodeURIComponent("[Website Hani] " + topic) +
          "&body=" +
          encodeURIComponent(mailtoBody);

        statusBox.className = "form-status show form-status--error";
        statusBox.innerHTML =
          "Hiện không thể gửi tự động (có thể do trình duyệt đang ở chế độ ngoại tuyến). Bạn có thể " +
          '<a href="' +
          mailtoHref +
          '" style="font-weight:700;text-decoration:underline;">bấm vào đây để gửi thẳng qua ứng dụng Email</a> tới <strong>' +
          escapeHtml(targetEmail) +
          "</strong>.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
      }
    });
  }

  // =========================================================================
  // Navigation & Mobile Drawer
  // =========================================================================
  function setupNavigation() {
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");

    mobileBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      drawer.setAttribute("aria-hidden", String(!open));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        drawer.setAttribute("aria-hidden", "true");
      });
    });

    // ScrollSpy
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll("#desktopNav a"));

    const onScroll = () => {
      const scrollPos = window.scrollY + 140;
      let activeId = "home";
      for (const sec of sections) {
        if (!sec.hidden && sec.offsetTop <= scrollPos) {
          activeId = sec.id;
        }
      }
      navLinks.forEach((a) => {
        const isMatch = a.getAttribute("href") === "#" + activeId;
        a.classList.toggle("active", isMatch);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function setupBlogSearch() {
    const input = document.getElementById("blogSearchInput");
    if (!input) return;
    input.addEventListener("input", (e) => {
      state.blogSearchQuery = e.target.value || "";
      renderBlogGrid();
    });
  }

  // =========================================================================
  // Boot
  // =========================================================================
  async function boot() {
    setupThemeToggle();
    setupNavigation();
    setupModalEvents();
    setupBlogSearch();

    try {
      await initData();
      renderSettingsAndHero();
      renderAboutAndResume();
      renderProjectFilters();
      renderProjectsGrid();
      renderBlogFilters();
      renderBlogGrid();
      renderServicesSection();
      renderContactSection();
      setupTranslateToggle();
      setupContactForm();
      handleDeepLink();
      window.addEventListener("hashchange", handleDeepLink);
    } catch (err) {
      console.error("Failed to initialize site data:", err);
      showToast("Không thể tải dữ liệu nội dung. Vui lòng kiểm tra thư mục content/.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
