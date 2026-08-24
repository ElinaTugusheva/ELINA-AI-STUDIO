(() => {
  const data = window.SITE_DATA || {};
  const root = document.documentElement;
  const themeKey = "elina-theme";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Continuous orbit marquee ---------- */
  initOrbitMarquee();

  function initOrbitMarquee() {
    const path = document.getElementById("portrait-orbit-path");
    const textPath = document.querySelector("[data-orbit-text]");
    if (!path || !textPath) return;

    const unit = "AI · WEB · BOT · IDEA · ";
    const speed = 32;
    let lap = 0;
    let offset = 0;
    let raf = 0;
    let last = 0;

    const build = () => {
      const pathLen = path.getTotalLength();
      if (!pathLen) return 0;

      let filled = unit;
      textPath.textContent = filled;

      let guard = 0;
      while (textPath.getComputedTextLength() < pathLen + 8 && guard < 40) {
        filled += unit;
        textPath.textContent = filled;
        guard += 1;
      }

      const oneLap = textPath.getComputedTextLength();
      if (!oneLap) return 0;

      // Две одинаковые ленты подряд — сдвиг на одну длину без разрыва и пустот
      textPath.textContent = filled + filled;
      textPath.setAttribute("startOffset", "0");
      return oneLap;
    };

    const tick = (now) => {
      if (!lap) {
        raf = 0;
        return;
      }

      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      offset = (offset + speed * dt) % lap;
      textPath.setAttribute("startOffset", String(-offset));
      raf = requestAnimationFrame(tick);
    };

    const run = () => {
      lap = build();
      offset = 0;
      last = 0;

      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }

      if (!lap || reduceMotion) {
        textPath.setAttribute("startOffset", "0");
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run).catch(run);
    } else {
      run();
    }

    window.addEventListener(
      "resize",
      (() => {
        let timer = 0;
        return () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(run, 180);
        };
      })()
    );
  }

  /* ---------- Theme ---------- */
  const storedTheme = localStorage.getItem(themeKey);
  const initialTheme = storedTheme === "light" ? "light" : "dark";
  root.setAttribute("data-theme", initialTheme);
  syncThemeMeta(initialTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem(themeKey, next);
      syncThemeMeta(next);
    });
  });

  function syncThemeMeta(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#0b0f12" : "#E8EEF2";
  }

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      menuToggle.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
      mobileNav.hidden = open;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Открыть меню");
        mobileNav.hidden = true;
      });
    });
  }

  /* ---------- Hero photo fallback ---------- */
  const portrait = document.querySelector("[data-portrait]") || document.querySelector(".portrait");
  const heroPhoto = document.getElementById("hero-photo");

  if (portrait && heroPhoto) {
    const markMissing = () => portrait.classList.add("no-photo");
    const markReady = () => portrait.classList.remove("no-photo");

    if (heroPhoto.complete) {
      if (heroPhoto.naturalWidth === 0) markMissing();
      else markReady();
    }

    heroPhoto.addEventListener("error", markMissing);
    heroPhoto.addEventListener("load", markReady);
  }

  /* ---------- Hero word rotator ---------- */
  const rotator = document.querySelector("[data-rotator]");
  if (rotator) {
    const words = Array.from(rotator.querySelectorAll(".hero__rotator-word"));
    let index = words.findIndex((word) => word.classList.contains("is-active"));
    if (index < 0) index = 0;

    if (words.length > 1 && !reduceMotion) {
      window.setInterval(() => {
        const current = words[index];
        index = (index + 1) % words.length;
        const next = words[index];

        current.classList.remove("is-active");
        current.classList.add("is-exit");
        next.classList.add("is-active");

        window.setTimeout(() => current.classList.remove("is-exit"), 700);
      }, 2800);
    }
  }

  /* ---------- Portrait cursor parallax ---------- */
  if (portrait && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const render = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      portrait.style.setProperty("--px", currentX.toFixed(3));
      portrait.style.setProperty("--py", currentY.toFixed(3));

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };

    const onMove = (event) => {
      const rect = portrait.getBoundingClientRect();
      const pad = 140;
      const near =
        event.clientX >= rect.left - pad &&
        event.clientX <= rect.right + pad &&
        event.clientY >= rect.top - pad &&
        event.clientY <= rect.bottom + pad;

      if (!near) {
        targetX = 0;
        targetY = 0;
      } else {
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        targetX = Math.max(-1, Math.min(1, x * 1.2));
        targetY = Math.max(-1, Math.min(1, y * 1.2));
      }

      if (!raf) raf = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
  }

  /* ---------- Soft hero atmosphere parallax ---------- */
  const heroAtmosphere = document.querySelector(".hero__atmosphere");
  if (heroAtmosphere && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let heroRaf = 0;
    let hx = 0;
    let hy = 0;
    let cx = 0;
    let cy = 0;

    const renderHero = () => {
      cx += (hx - cx) * 0.06;
      cy += (hy - cy) * 0.06;
      heroAtmosphere.style.setProperty("--hx", cx.toFixed(3));
      heroAtmosphere.style.setProperty("--hy", cy.toFixed(3));
      if (Math.abs(hx - cx) > 0.001 || Math.abs(hy - cy) > 0.001) {
        heroRaf = requestAnimationFrame(renderHero);
      } else {
        heroRaf = 0;
      }
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        hx = (event.clientX / window.innerWidth - 0.5) * 1.2;
        hy = (event.clientY / window.innerHeight - 0.5) * 1.2;
        if (!heroRaf) heroRaf = requestAnimationFrame(renderHero);
      },
      { passive: true }
    );
  }

  /* ---------- Logo easter egg ---------- */
  const logo = document.querySelector(".logo");
  if (logo) {
    let taps = 0;
    let resetTimer = 0;
    let modeTimer = 0;
    let toast = document.querySelector(".ai-mode-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "ai-mode-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.textContent = "AI MODE ACTIVATED";
      document.body.appendChild(toast);
    }

    logo.addEventListener("click", () => {
      taps += 1;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        taps = 0;
      }, 1600);

      if (taps < 5) return;
      taps = 0;
      document.body.classList.add("ai-mode");
      toast.classList.add("is-on");
      window.clearTimeout(modeTimer);
      modeTimer = window.setTimeout(() => {
        document.body.classList.remove("ai-mode");
        toast.classList.remove("is-on");
      }, 3200);
    });
  }

  /* ---------- Contacts ---------- */
  const contactsRoot = document.querySelector("[data-contacts]");
  if (contactsRoot && Array.isArray(data.contacts)) {
    const contactIcons = {
      phone: "phone",
      telegram: "send",
      email: "mail",
      vk: "share-2",
    };

    contactsRoot.innerHTML = data.contacts
      .filter((item) => item && item.href && item.name)
      .map((item) => {
        const icon = contactIcons[item.id] || "link";
        return `
        <a class="contact reveal" href="${escapeAttr(item.href)}" ${externalAttrs(item.href)}>
          <span class="contact__icon" aria-hidden="true"><i data-lucide="${icon}"></i></span>
          <span class="contact__name">${escapeHtml(item.name)}</span>
          <span class="contact__label">${escapeHtml(item.label || item.href)}</span>
          <span class="contact__hint">${escapeHtml(item.hint || "")}</span>
        </a>`;
      })
      .join("");
  }

  /* ---------- Projects ---------- */
  const projectsRoot = document.querySelector("[data-projects]");
  if (projectsRoot && Array.isArray(data.projects)) {
    projectsRoot.innerHTML = data.projects
      .map((project, index) => {
        const title = escapeHtml(project.title || `Проект ${index + 1}`);
        const description = escapeHtml(project.description || "");
        const url = escapeAttr(project.url || "#");
        const image = escapeAttr(project.image || "");
        const alt = escapeAttr(project.imageAlt || title);

        return `
          <article class="project reveal">
            <div class="project__media">
              <img src="${image}" alt="${alt}" data-project-image />
              <div class="project__placeholder">Изображение проекта</div>
            </div>
            <div class="project__body">
              <h3>${title}</h3>
              <p>${description}</p>
              <a class="btn btn--ghost" href="${url}" ${externalAttrs(project.url || "")}>
                Посмотреть проект
              </a>
            </div>
          </article>`;
      })
      .join("");

    projectsRoot.querySelectorAll("[data-project-image]").forEach((img) => {
      const placeholder = img.parentElement.querySelector(".project__placeholder");
      const fail = () => {
        img.style.display = "none";
        if (placeholder) placeholder.classList.add("is-on");
      };
      img.addEventListener("error", fail);
      if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail();
    });
  }

  /* ---------- CTA write link ---------- */
  document.querySelectorAll("[data-write-link]").forEach((link) => {
    if (data.writeHref) {
      link.setAttribute("href", data.writeHref);
      if (!data.writeHref.startsWith("#") && !data.writeHref.startsWith("mailto:")) {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    }
  });

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ---------- Idea → project flow ---------- */
  const flow = document.querySelector("[data-flow]");
  if (flow) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      flow.classList.add("is-on");
    } else {
      const flowObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              flow.classList.add("is-on");
              flowObserver.unobserve(flow);
            }
          });
        },
        { threshold: 0.28, rootMargin: "0px 0px -10% 0px" }
      );
      flowObserver.observe(flow);
    }
  }

  /* ---------- Mini quiz ---------- */
  const quiz = document.querySelector("[data-quiz]");
  if (quiz) {
    const answers = { need: null, audience: null };
    const panels = {
      need: quiz.querySelector('[data-quiz-step="need"]'),
      audience: quiz.querySelector('[data-quiz-step="audience"]'),
      result: quiz.querySelector('[data-quiz-step="result"]'),
    };
    const meta = quiz.querySelector("[data-quiz-meta]");
    const bar = quiz.querySelector("[data-quiz-bar]");
    const summary = quiz.querySelector("[data-quiz-summary]");
    const discuss = quiz.querySelector("[data-quiz-discuss]");
    const restart = quiz.querySelector("[data-quiz-restart]");

    const showStep = (step) => {
      Object.entries(panels).forEach(([key, panel]) => {
        if (!panel) return;
        const active = key === step;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });

      if (step === "need") {
        if (meta) meta.textContent = "Вопрос 1 из 2";
        if (bar) bar.style.width = "50%";
      } else if (step === "audience") {
        if (meta) meta.textContent = "Вопрос 2 из 2";
        if (bar) bar.style.width = "100%";
      } else {
        if (meta) meta.textContent = "Результат";
        if (bar) bar.style.width = "100%";
      }
    };

    const buildSummary = () => {
      const need = answers.need?.label || "digital-решение";
      const audience = answers.audience?.label || "вашу задачу";
      return `Отлично: ориентируемся на «${need}» для направления «${audience}». Давайте обсудим детали и соберём сильный запуск.`;
    };

    const buildDiscussHref = (baseHref) => {
      const href = baseHref || data.writeHref || "https://t.me/your_username";
      const need = answers.need?.label || "";
      const audience = answers.audience?.label || "";
      const text = `Здравствуйте! Прошла квиз на сайте. Нужен проект: ${need}. Для кого: ${audience}. Хочу обсудить.`;

      try {
        const url = new URL(href);
        if (url.hostname.includes("t.me")) {
          url.searchParams.set("text", text);
          return url.toString();
        }
      } catch {
        /* keep original */
      }
      return href;
    };

    const finishQuiz = () => {
      if (summary) summary.textContent = buildSummary();
      if (discuss) {
        const nextHref = buildDiscussHref(discuss.getAttribute("href"));
        discuss.setAttribute("href", nextHref);
        if (!nextHref.startsWith("#") && !nextHref.startsWith("mailto:")) {
          discuss.setAttribute("target", "_blank");
          discuss.setAttribute("rel", "noopener noreferrer");
        }
      }
      showStep("result");
    };

    quiz.querySelectorAll("[data-quiz-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-quiz-choice");
        const value = btn.getAttribute("data-value");
        const label = btn.getAttribute("data-label") || value;

        if (!key) return;

        answers[key] = { value, label };

        quiz
          .querySelectorAll(`[data-quiz-choice="${key}"]`)
          .forEach((item) => item.classList.remove("is-selected"));
        btn.classList.add("is-selected");

        window.setTimeout(() => {
          if (key === "need") showStep("audience");
          else if (key === "audience") finishQuiz();
        }, reduceMotion ? 0 : 220);
      });
    });

    if (restart) {
      restart.addEventListener("click", () => {
        answers.need = null;
        answers.audience = null;
        quiz.querySelectorAll(".quiz__option.is-selected").forEach((item) => {
          item.classList.remove("is-selected");
        });
        showStep("need");
      });
    }

    showStep("need");
  }

  /* ---------- Helpers ---------- */
  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replaceAll("'", "&#39;");
  }

  function externalAttrs(href) {
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return "";
    }
    return 'target="_blank" rel="noopener noreferrer"';
  }

  /* ---------- Lucide icons ---------- */
  function refreshIcons() {
    const api = window.lucide;
    if (!api || typeof api.createIcons !== "function") return false;
    api.createIcons({
      attrs: {
        "stroke-width": "1.85",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
    });
    return true;
  }

  if (!refreshIcons()) {
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (refreshIcons() || attempts > 40) window.clearInterval(timer);
    }, 50);
  }

  window.refreshSiteIcons = refreshIcons;
})();
