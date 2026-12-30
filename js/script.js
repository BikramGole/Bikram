/* Core interactions for the single Cosmic Drift identity. */
(() => {
  "use strict";

  const page = document.body.dataset.page || "home";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const main = $("main");

  window.__SENTRY_DSN__ = window.__SENTRY_DSN__ || "https://1db90a8daa20c20cbf2d937d9194a4d2@o4511632499343360.ingest.de.sentry.io/4511640996806736";
  window.__initSentry = () => {
    try {
      if (window.Sentry && !window.__SENTRY_READY__) {
        window.__SENTRY_READY__ = true;
        window.Sentry.init({ dsn: window.__SENTRY_DSN__ });
      }
    } catch {}
  };
  window.__initSentry();

  const activeNavLinks = $$(`[data-nav="${page}"]`);
  activeNavLinks.forEach(activeNav => {
    activeNav.classList.add("active");
    activeNav.setAttribute("aria-current", "page");
  });

  const header = $(".site-header");
  const menuButton = $(".hamburger");
  const closeMenu = () => {
    if (!header || !menuButton) return;
    header.classList.remove("menu-open");
    menuButton.classList.remove("active");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open section menu");
    document.body.classList.remove("nav-open");
  };
  if (header && menuButton) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close section menu" : "Open section menu");
      menuButton.classList.toggle("active", open);
      header.classList.toggle("menu-open", open);
      document.body.classList.toggle("nav-open", open);
    });
    $$("nav a", header).forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("click", event => {
      if (header.classList.contains("menu-open") && !header.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)");
  if (finePointer) {
    const cursorRoot = document.documentElement;
    const cursorInteractiveSelector = 'a,button,input,select,textarea,label,summary,[role="button"],[role="link"],[tabindex]:not([tabindex="-1"]),.btn,.egg-btn,.spotlight-btn';
    let customCursor = null;
    let cursorFrame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let hasCursorPosition = false;
    let cursorEnabled = false;
    let previousShakeX = 0;
    let previousShakeTime = 0;
    let shakeDirection = 0;
    let shakeChanges = [];
    let shakeTimer = 0;

    const applyCursorPosition = () => {
      if (customCursor) customCursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
    };
    const settleCursor = () => {
      if (!customCursor) { cursorFrame = 0; return; }
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      if (Math.abs(dx) < .08 && Math.abs(dy) < .08) {
        currentX = targetX;
        currentY = targetY;
        applyCursorPosition();
        cursorFrame = 0;
        return;
      }
      currentX += dx * .38;
      currentY += dy * .38;
      applyCursorPosition();
      cursorFrame = window.requestAnimationFrame(settleCursor);
    };
    const triggerCursorShake = () => {
      if (!customCursor) return;
      customCursor.classList.add("is-shaking");
      window.clearTimeout(shakeTimer);
      shakeTimer = window.setTimeout(() => customCursor?.classList.remove("is-shaking"), 850);
    };
    const noteCursorShake = x => {
      const now = performance.now();
      if (!previousShakeTime) {
        previousShakeX = x;
        previousShakeTime = now;
        return;
      }
      const gap = now - previousShakeTime;
      if (gap < 35) return;
      if (gap > 300) {
        previousShakeX = x;
        previousShakeTime = now;
        shakeDirection = 0;
        shakeChanges = [];
        return;
      }
      const dx = x - previousShakeX;
      if (Math.abs(dx) >= 10) {
        const direction = dx > 0 ? 1 : -1;
        if (shakeDirection && direction !== shakeDirection) {
          shakeChanges.push(now);
          shakeChanges = shakeChanges.filter(time => now - time <= 650);
          if (shakeChanges.length >= 4) {
            triggerCursorShake();
            shakeChanges = [];
            shakeDirection = 0;
          } else shakeDirection = direction;
        } else shakeDirection = direction;
      }
      previousShakeX = x;
      previousShakeTime = now;
    };
    const onCursorMove = event => {
      if (!customCursor) return;
      targetX = event.clientX;
      targetY = event.clientY;
      noteCursorShake(event.clientX);
      if (!hasCursorPosition || reducedMotion) {
        currentX = targetX;
        currentY = targetY;
        applyCursorPosition();
      } else if (!cursorFrame) cursorFrame = window.requestAnimationFrame(settleCursor);
      hasCursorPosition = true;
      if (cursorRoot.classList.contains("has-custom-cursor")) customCursor.classList.add("is-ready");
    };
    const onCursorOver = event => {
      const target = event.target;
      customCursor?.classList.toggle("is-interactive", Boolean(target?.closest?.(cursorInteractiveSelector)));
    };
    const onCursorDown = () => customCursor?.classList.add("is-pressed");
    const onCursorUp = () => customCursor?.classList.remove("is-pressed");
    const onCursorLeave = () => {
      customCursor?.classList.remove("is-ready", "is-interactive", "is-pressed", "is-shaking");
      hasCursorPosition = false;
      window.clearTimeout(shakeTimer);
      shakeTimer = 0;
      previousShakeTime = 0;
      shakeDirection = 0;
      shakeChanges = [];
    };
    const disableCustomCursor = () => {
      if (!cursorEnabled) return;
      cursorEnabled = false;
      cursorRoot.classList.remove("has-custom-cursor");
      window.clearTimeout(shakeTimer);
      shakeTimer = 0;
      if (cursorFrame) window.cancelAnimationFrame(cursorFrame);
      cursorFrame = 0;
      document.removeEventListener("mousemove", onCursorMove);
      document.removeEventListener("mouseover", onCursorOver);
      document.removeEventListener("mousedown", onCursorDown);
      document.removeEventListener("mouseup", onCursorUp);
      document.documentElement.removeEventListener("mouseleave", onCursorLeave);
      customCursor?.remove();
      customCursor = null;
      hasCursorPosition = false;
      previousShakeTime = 0;
      shakeDirection = 0;
      shakeChanges = [];
    };
    const enableCustomCursor = () => {
      if (cursorEnabled || !finePointer.matches || !document.body) return;
      cursorEnabled = true;
      customCursor = document.createElement("div");
      customCursor.className = "custom-cursor";
      customCursor.setAttribute("aria-hidden", "true");
      const image = document.createElement("img");
      image.className = "custom-cursor-img";
      image.alt = "";
      image.width = 54;
      image.height = 54;
      image.decoding = "async";
      image.draggable = false;
      image.onerror = () => {
        if (image.src.endsWith("custommouse.png")) {
          disableCustomCursor();
          return;
        }
        image.src = "assets/cursor/custommouse.png";
      };
      image.onload = () => {
        if (!cursorEnabled) return;
        cursorRoot.classList.add("has-custom-cursor");
        if (hasCursorPosition) customCursor?.classList.add("is-ready");
      };
      image.src = "assets/cursor/custommouse.webp";
      customCursor.appendChild(image);
      document.body.appendChild(customCursor);
      window.__setCustomCursorLayer = layer => {
        if (customCursor) (layer || document.body).appendChild(customCursor);
      };
      document.addEventListener("mousemove", onCursorMove, { passive: true });
      document.addEventListener("mouseover", onCursorOver, { passive: true });
      document.addEventListener("mousedown", onCursorDown, { passive: true });
      document.addEventListener("mouseup", onCursorUp, { passive: true });
      document.documentElement.addEventListener("mouseleave", onCursorLeave);
    };

    if (finePointer.matches) enableCustomCursor();
    const onPointerPreferenceChange = () => finePointer.matches ? enableCustomCursor() : disableCustomCursor();
    if (finePointer.addEventListener) finePointer.addEventListener("change", onPointerPreferenceChange);
    else finePointer.addListener?.(onPointerPreferenceChange);
  }

  const projectDialog = $("#project-detail-dialog");
  if (projectDialog?.showModal) {
    const detailTitle = $("#project-detail-title", projectDialog);
    const detailKicker = $("#project-detail-kicker", projectDialog);
    const detailDescription = $("#project-detail-description", projectDialog);
    const detailImage = $("#project-detail-image", projectDialog);
    const detailTech = $("#project-detail-tech", projectDialog);
    const detailActions = $("#project-detail-actions", projectDialog);
    let lastProjectTrigger = null;

    $$(".project-preview-trigger").forEach(trigger => {
      trigger.addEventListener("click", () => {
        const card = trigger.closest("[data-project]");
        const title = $("h3", card);
        const image = $("img", trigger);
        const description = [...card.children].find(element =>
          element.tagName === "P" && !element.classList.contains("project-type")
        );
        if (!title || !image || !description) return;

        lastProjectTrigger = trigger;
        detailTitle.textContent = title.textContent.trim();
        detailKicker.textContent = $(".project-type", card)?.textContent.trim() || "SELECTED PROJECT";
        detailDescription.textContent = description.textContent.trim();
        detailImage.src = image.currentSrc || image.src;
        detailImage.alt = image.alt;

        detailTech.replaceChildren(...$$(".project-tech li", card).map(item => {
          const chip = document.createElement("li");
          chip.textContent = item.textContent.trim();
          return chip;
        }));
        detailTech.hidden = !detailTech.childElementCount;

        detailActions.replaceChildren(...$$("a.spotlight-btn", card).map(link => {
          const action = document.createElement("a");
          action.className = "spotlight-btn";
          action.href = link.href;
          action.target = "_blank";
          action.rel = "noopener noreferrer";
          action.textContent = link.textContent.trim().replace(/\s+/g, " ");
          return action;
        }));
        projectDialog.showModal();
        window.__setCustomCursorLayer?.(projectDialog);
      });
    });

    $(".project-detail-close", projectDialog)?.addEventListener("click", () => projectDialog.close());
    projectDialog.addEventListener("click", event => {
      if (event.target === projectDialog) projectDialog.close();
    });
    projectDialog.addEventListener("close", () => {
      window.__setCustomCursorLayer?.(document.body);
      lastProjectTrigger?.focus({ preventScroll: true });
    });
  }

  const multiverse = $("#multiverse");
  if (multiverse) {
    const universes = [
      { name: "Bikram Gole", description: "The builder behind this signal.", src: "assets/portraits/Bikram.webp", alt: "Bikram Gole in a blue cosmic portrait", glow: "rgba(76, 139, 224, .24)" },
      { name: "Albert Einstein", description: "Thought experiments made visible.", src: "assets/portraits/Eiinstein.webp", alt: "Bikram imagined as Albert Einstein", glow: "rgba(160, 168, 195, .2)" },
      { name: "Elon Musk", description: "Ambition meeting engineering at scale.", src: "assets/portraits/Elonmusk.webp", alt: "Bikram imagined as Elon Musk", glow: "rgba(196, 150, 86, .2)" },
      { name: "Goku", description: "Always training for the next horizon.", src: "assets/portraits/Goku.webp", alt: "Bikram as Goku in a cosmic scene", glow: "rgba(214, 105, 76, .2)" },
      { name: "Neo", description: "A path through the Matrix.", src: "assets/portraits/Neo.webp", alt: "Bikram as Neo in a green digital world", glow: "rgba(64, 166, 128, .18)" },
      { name: "Napoleon", description: "A strategist from another age.", src: "assets/portraits/Nepolean.webp", alt: "Bikram imagined as Napoleon", glow: "rgba(177, 113, 78, .2)" },
      { name: "Isaac Newton", description: "Gravity, motion, and first principles.", src: "assets/portraits/Newton.webp", alt: "Bikram imagined as Isaac Newton", glow: "rgba(145, 122, 94, .19)" },
      { name: "Steve Jobs", description: "A focus on craft and technology.", src: "assets/portraits/Stevejobs.webp", alt: "Bikram imagined as Steve Jobs", glow: "rgba(144, 151, 171, .2)" },
      { name: "Alexander the Great", description: "Mapping the edge of the known world.", src: "assets/portraits/AlexanderTheGreat.webp", alt: "Bikram imagined as Alexander the Great in armor", glow: "rgba(196, 146, 74, .22)" },
      { name: "Batman", description: "The night shift, with a stricter moral code.", src: "assets/portraits/Batman.webp", alt: "Bikram as Batman in dark armor", glow: "rgba(91, 119, 164, .2)" },
      { name: "Buddha", description: "Stillness beneath the noise.", src: "assets/portraits/Buddha.webp", alt: "Bikram as Buddha meditating beneath a tree", glow: "rgba(222, 163, 74, .22)" },
      { name: "The $67 Bill", description: "Currency from a universe that hasn't been minted yet.", src: "assets/portraits/Dollar.webp", alt: "Bikram featured on a fictional sixty-seven dollar bill", glow: "rgba(102, 151, 104, .2)" },
      { name: "Iron Man", description: "Engineering a way out, one suit at a time.", src: "assets/portraits/Ironman.webp", alt: "Bikram as Iron Man with a glowing repulsor", glow: "rgba(214, 92, 68, .22)" },
      { name: "Itachi Uchiha", description: "Strength measured in sacrifice.", src: "assets/portraits/Itachi.webp", alt: "Bikram as Itachi Uchiha beneath a red moon", glow: "rgba(176, 64, 82, .22)" },
      { name: "Kakashi Hatake", description: "Calm hands, sharp instincts, one visible eye.", src: "assets/portraits/Kakashi.webp", alt: "Bikram as Kakashi Hatake with a leaf village headband", glow: "rgba(111, 139, 172, .2)" },
      { name: "Minecraft", description: "Building worlds one block at a time.", src: "assets/portraits/Minecraft.webp", alt: "Bikram as a Minecraft character in a block-built city", glow: "rgba(105, 154, 222, .2)" },
      { name: "Sun Wukong", description: "A restless legend with a staff and a crown.", src: "assets/portraits/Wukong.webp", alt: "Bikram as Sun Wukong holding his staff", glow: "rgba(205, 155, 80, .22)" },
      { name: "Light Yagami", description: "A sharp mind with a dangerous amount of certainty.", src: "assets/portraits/LightYagami.webp", alt: "Bikram as Light Yagami laughing in a dark suit", glow: "rgba(148, 120, 94, .18)" },
      { name: "Satoru Gojo", description: "Limitless energy, playful confidence.", src: "assets/portraits/Gojo.webp", alt: "Bikram as Satoru Gojo with white hair and blue energy", glow: "rgba(82, 146, 255, .26)" }
    ];
    const stage = $("#multiverse-stage");
    const imageA = $("#multiverse-image-a");
    const imageB = $("#multiverse-image-b");
    const name = $("#multiverse-name");
    const description = $("#multiverse-description");
    const identity = $("#multiverse-identity");
    const selector = $("#multiverse-selector");
    const thumbnails = $$("[data-universe]", selector);
    const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let currentIndex = 0;
    let activeImage = imageA;
    let incomingImage = imageB;
    let autoTimer = 0;
    let animationTimer = 0;
    let identityTimer = 0;
    let loadToken = 0;
    let pausedByPointer = false;
    let pausedByFocus = false;
    let stoppedByManualSelection = false;

    const clearAutoTimer = () => {
      window.clearTimeout(autoTimer);
      autoTimer = 0;
    };
    const scheduleAutoAdvance = () => {
      clearAutoTimer();
      if (reducedMotionPreference.matches || pausedByPointer || pausedByFocus || stoppedByManualSelection) return;
      autoTimer = window.setTimeout(() => {
        showUniverse(currentIndex + 1, false);
        scheduleAutoAdvance();
      }, 9000);
    };
    const updateUniverseControls = index => {
      thumbnails.forEach((thumbnail, thumbnailIndex) => {
        const selected = thumbnailIndex === index;
        thumbnail.classList.toggle("is-active", selected);
        thumbnail.setAttribute("aria-pressed", String(selected));
      });
    };
    const showUniverse = (requestedIndex, manualSelection) => {
      if (manualSelection) {
        stoppedByManualSelection = true;
        clearAutoTimer();
      }
      const index = (requestedIndex + universes.length) % universes.length;
      if (index === currentIndex) return;
      const universe = universes[index];
      const requestToken = ++loadToken;
      let hasRevealed = false;
      incomingImage.alt = universe.alt;
      incomingImage.removeAttribute("aria-hidden");
      incomingImage.classList.remove("is-visible");

      const revealUniverse = () => {
        if (hasRevealed || requestToken !== loadToken) return;
        hasRevealed = true;
        currentIndex = index;
        stage.style.setProperty("--universe-glow", universe.glow);
        stage.classList.remove("is-changing");
        void stage.offsetWidth;
        stage.classList.add("is-changing");
        incomingImage.classList.add("is-visible");
        activeImage.classList.remove("is-visible");
        activeImage.alt = "";
        activeImage.setAttribute("aria-hidden", "true");
        const previousImage = activeImage;
        activeImage = incomingImage;
        incomingImage = previousImage;
        updateUniverseControls(index);

        identity.classList.add("is-changing");
        window.clearTimeout(identityTimer);
        identityTimer = window.setTimeout(() => {
          name.textContent = universe.name;
          description.textContent = universe.description;
          identity.classList.remove("is-changing");
        }, reducedMotionPreference.matches ? 0 : 120);
        window.clearTimeout(animationTimer);
        animationTimer = window.setTimeout(() => stage.classList.remove("is-changing"), 850);

        const activeThumbnail = thumbnails[index];
        if (activeThumbnail && selector.scrollWidth > selector.clientWidth) {
          const maxScroll = selector.scrollWidth - selector.clientWidth;
          const targetLeft = activeThumbnail.offsetLeft - selector.offsetLeft - (selector.clientWidth - activeThumbnail.clientWidth) / 2;
          selector.scrollTo({
            left: Math.max(0, Math.min(targetLeft, maxScroll)),
            behavior: reducedMotionPreference.matches ? "auto" : "smooth"
          });
        }
      };

      incomingImage.onload = revealUniverse;
      incomingImage.onerror = () => {
        if (requestToken === loadToken) incomingImage.alt = "Portrait could not be loaded";
      };
      incomingImage.src = universe.src;
      if (incomingImage.complete && incomingImage.naturalWidth) revealUniverse();
    };

    thumbnails.forEach(thumbnail => {
      thumbnail.addEventListener("click", () => showUniverse(Number(thumbnail.dataset.universe), true));
    });
    $("#multiverse-previous")?.addEventListener("click", () => showUniverse(currentIndex - 1, true));
    $("#multiverse-next")?.addEventListener("click", () => showUniverse(currentIndex + 1, true));
    multiverse.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showUniverse(currentIndex + (event.key === "ArrowRight" ? 1 : -1), true);
      }
    });
    multiverse.addEventListener("mouseenter", () => { pausedByPointer = true; clearAutoTimer(); });
    multiverse.addEventListener("mouseleave", () => { pausedByPointer = false; scheduleAutoAdvance(); });
    multiverse.addEventListener("focusin", () => { pausedByFocus = true; clearAutoTimer(); });
    multiverse.addEventListener("focusout", event => {
      if (multiverse.contains(event.relatedTarget)) return;
      pausedByFocus = false;
      scheduleAutoAdvance();
    });
    reducedMotionPreference.addEventListener?.("change", () => scheduleAutoAdvance());
    window.addEventListener("pagehide", () => {
      clearAutoTimer();
      window.clearTimeout(animationTimer);
      window.clearTimeout(identityTimer);
      loadToken += 1;
    }, { once: true });
    scheduleAutoAdvance();
  }

  if (page === "home" && header && "IntersectionObserver" in window) {
    const sectionLinks = $$('[data-section]');
    const sectionMap = new Map();
    sectionLinks.forEach(link => {
      const id = link.dataset.section;
      const section = id ? document.getElementById(id) : null;
      if (section) sectionMap.set(id, section);
    });
    const sections = [...sectionMap].map(([id, section]) => ({ id, section }));
    const setActiveSection = id => {
      sectionLinks.forEach(link => {
        if (!sectionMap.has(link.dataset.section)) return;
        const isCurrent = link.dataset.section === id;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", link.dataset.nav === page ? "page" : "location");
        else link.removeAttribute("aria-current");
      });
    };
    let requestedSectionId = sectionMap.has(window.location.hash.slice(1)) ? window.location.hash.slice(1) : null;
    if (requestedSectionId) setActiveSection(requestedSectionId);
    window.addEventListener("hashchange", () => {
      const destination = window.location.hash.slice(1);
      if (!sectionMap.has(destination)) return;
      requestedSectionId = destination;
      setActiveSection(destination);
    });
    window.addEventListener("wheel", () => { requestedSectionId = null; }, { passive: true });
    window.addEventListener("touchstart", () => { requestedSectionId = null; }, { passive: true });
    const sectionObserver = new IntersectionObserver(() => {
      const marker = window.innerHeight * .34;
      const current = sections.find(item => {
        const rect = item.section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom > marker;
      });
      if (!current) return;
      let activeId = current.id;
      if (requestedSectionId) {
        const requested = sections.find(item => item.id === requestedSectionId);
        const rect = requested?.section.getBoundingClientRect();
        if (rect && rect.top <= marker && rect.bottom > marker) requestedSectionId = null;
        else activeId = requestedSectionId;
      }
      setActiveSection(activeId);
    }, { rootMargin: "-20% 0px -60% 0px", threshold: 0 });
    sections.forEach(item => sectionObserver.observe(item.section));
  }

  const sectionRail = $(".section-rail");
  if (sectionRail && "IntersectionObserver" in window) {
    const hero = $("#hero-zone");
    const siteFooter = $(".site-footer");
    let heroVisible = page === "home" && Boolean(hero);
    let footerVisible = false;
    const updateSectionRail = () => {
      const showAfterHero = page !== "home" || !heroVisible;
      if (showAfterHero && !footerVisible) sectionRail.classList.add("is-rail-visible");
      else sectionRail.classList.remove("is-rail-visible");
      sectionRail.classList.toggle("is-rail-hidden", footerVisible);
    };
    if (page === "home" && hero) {
      const heroObserver = new IntersectionObserver(entries => {
        heroVisible = entries.some(entry => entry.isIntersecting);
        updateSectionRail();
      }, { threshold: 0 });
      heroObserver.observe(hero);
    }
    if (siteFooter) {
      const footerObserver = new IntersectionObserver(entries => {
        footerVisible = entries.some(entry => entry.isIntersecting);
        updateSectionRail();
      }, { threshold: 0 });
      footerObserver.observe(siteFooter);
    }
    updateSectionRail();
  }

  const progress = $(".scroll-progress-bar");
  const backToTop = $("#back-to-top");
  const updateScrollChrome = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) document.documentElement.style.setProperty("--scroll-progress", `${max > 0 ? window.scrollY / max * 100 : 0}%`);
    if (backToTop) backToTop.classList.toggle("show", window.scrollY > 520);
  };
  window.addEventListener("scroll", updateScrollChrome, { passive: true });
  window.addEventListener("resize", updateScrollChrome, { passive: true });
  updateScrollChrome();
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.06 });
    $$(".reveal").forEach(section => revealObserver.observe(section));
  }

  const canvas = $("#starfield");
  const context = canvas?.getContext("2d", { alpha: true });
  let stars = [];
  let animationFrame = 0;
  const resizeStarfield = () => {
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.max(28, Math.min(110, Math.round(window.innerWidth * window.innerHeight / 14500)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: .35 + Math.random() * 1.05,
      alpha: .25 + Math.random() * .56,
      drift: .025 + Math.random() * .08
    }));
  };
  const drawStarfield = () => {
    if (!canvas || !context || document.hidden) return;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const star of stars) {
      star.y += star.drift;
      if (star.y > window.innerHeight + 2) star.y = -2;
      context.beginPath();
      context.fillStyle = `rgba(195, 214, 255, ${star.alpha})`;
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    }
    animationFrame = requestAnimationFrame(drawStarfield);
  };
  resizeStarfield();
  if (!reducedMotion) animationFrame = requestAnimationFrame(drawStarfield);
  window.addEventListener("resize", resizeStarfield, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && animationFrame) cancelAnimationFrame(animationFrame);
    else if (!reducedMotion && !animationFrame) animationFrame = requestAnimationFrame(drawStarfield);
  });

  const quotes = [
    "Build something useful. Then make it feel right.",
    "Curiosity is a better compass than certainty.",
    "Small systems can make a big difference.",
    "Signal over noise. Craft over spectacle.",
    "The terminal is a good place to begin again."
  ];
  let pulseCount = 0;
  const pulseState = $("#ops-pulse-state");
  const lastSignal = $("#ops-last-event");
  const signalCount = $("#signal-count");
  const quoteOutput = $("#quote-output");
  const nextQuote = () => quotes[Math.floor(Math.random() * quotes.length)];
  const launchPulse = () => {
    pulseCount += 1;
    if (signalCount) signalCount.textContent = String(pulseCount);
    if (pulseState) pulseState.textContent = pulseCount < 5 ? "Warming" : pulseCount < 10 ? "Charged" : "Steady";
    if (lastSignal) lastSignal.textContent = `Pulse ${pulseCount} launched`;
    quoteOutput && (quoteOutput.textContent = `Signal ${String(pulseCount).padStart(2, "0")} · ${nextQuote()}`);
    const hero = $("#hero-zone");
    hero?.classList.remove("pulse-hit");
    requestAnimationFrame(() => hero?.classList.add("pulse-hit"));
    window.setTimeout(() => hero?.classList.remove("pulse-hit"), 520);
  };
  $("#launch-btn")?.addEventListener("click", launchPulse);
  $("#console-launch-btn")?.addEventListener("click", launchPulse);
  $("#quote-btn")?.addEventListener("click", () => {
    if (quoteOutput) quoteOutput.textContent = `“${nextQuote()}”`;
    if (lastSignal) lastSignal.textContent = "Insight dropped";
  });

  const quizQuestions = [
    { q: "Which system is part of Bikram’s daily setup?", a: ["Windows + WSL", "Arch + Hyprland", "macOS", "Ubuntu Studio"], correct: 1 },
    { q: "Where is Bikram based?", a: ["Pokhara", "Lalitpur", "Kathmandu, Nepal", "Bhaktapur"], correct: 2 },
    { q: "What is Ytdaily built to do?", a: ["Track expenses", "Watch channels and download videos", "Host a blog", "Manage a game server"], correct: 1 },
    { q: "What is KinaHub?", a: ["An AI assisted local marketplace", "A music player", "A Linux distro", "A photo editor"], correct: 0 },
    { q: "What is SuperCode?", a: ["A mobile game", "A collaborative browser IDE", "A search engine", "A video platform"], correct: 1 },
    { q: "What is Bikram working toward?", a: ["AI engineering", "Film editing", "Architecture", "Sports science"], correct: 0 },
    { q: "Which language is listed in the current toolkit?", a: ["Python", "Swift only", "Lua only", "Ruby only"], correct: 0 },
    { q: "What does the Aura Farmer identity center on?", a: ["Collecting gear", "Building, learning, and positive energy", "Travel blogging", "Competitive gaming"], correct: 1 },
    { q: "Which desktop environment does Bikram use?", a: ["GNOME", "KDE Plasma", "Hyprland", "Cinnamon"], correct: 2 },
    { q: "Which project focuses on a collaborative coding space?", a: ["Ytdaily", "KinaHub", "SuperCode", "RepoPulse"], correct: 2 }
  ];
  const quizQuestion = $("#quiz-question");
  const quizProgress = $("#quiz-progress");
  const quizOptions = $("#quiz-options");
  const quizStart = $("#quiz-start");
  const quizReset = $("#quiz-reset");
  const quizScore = $("#quiz-score");
  let quizRun = [];
  let quizIndex = 0;
  let quizPoints = 0;
  const resetQuiz = () => {
    quizRun = [...quizQuestions].sort(() => Math.random() - .5);
    quizIndex = 0;
    quizPoints = 0;
    if (quizQuestion) quizQuestion.textContent = "Hit start and prove your Neo-level awareness.";
    if (quizProgress) quizProgress.textContent = `Ready to start · ${quizQuestions.length} questions`;
    if (quizOptions) quizOptions.replaceChildren();
    if (quizScore) quizScore.textContent = "Score: 0/0";
  };
  const showQuizQuestion = () => {
    const question = quizRun[quizIndex];
    if (!question || !quizOptions) return;
    if (quizProgress) quizProgress.textContent = `Question ${quizIndex + 1} of ${quizRun.length}`;
    if (quizQuestion) quizQuestion.textContent = question.q;
    if (quizScore) quizScore.textContent = `Score: ${quizPoints}/${quizRun.length}`;
    quizOptions.replaceChildren();
    question.a.forEach((answer, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.textContent = answer;
      button.addEventListener("click", () => {
        if (button.disabled) return;
        const correct = index === question.correct;
        if (correct) quizPoints++;
        $$(".quiz-option", quizOptions).forEach((option, optionIndex) => {
          option.disabled = true;
          if (optionIndex === question.correct) option.classList.add("answer");
          else if (option === button && !correct) option.classList.add("bad");
        });
        if (correct) button.classList.add("good");
        window.setTimeout(() => {
          quizIndex++;
          if (quizIndex >= quizRun.length) {
            if (quizProgress) quizProgress.textContent = "Quiz complete";
            if (quizQuestion) quizQuestion.textContent = quizPoints >= 8 ? "Elite run. You know the Aura Farmer lore." : quizPoints >= 5 ? "Solid run. You know the signal." : "Run it again and learn the orbit.";
            if (quizScore) quizScore.textContent = `Final score: ${quizPoints}/${quizRun.length}`;
            quizOptions.replaceChildren();
          } else showQuizQuestion();
        }, 650);
      });
      quizOptions.append(button);
    });
  };
  if (quizQuestion && quizOptions && quizStart) {
    quizStart.addEventListener("click", () => {
      if (!quizRun.length) quizRun = [...quizQuestions].sort(() => Math.random() - .5);
      quizIndex = 0;
      quizPoints = 0;
      showQuizQuestion();
    });
    quizReset?.addEventListener("click", resetQuiz);
    resetQuiz();
  }

  const terminalForm = $("#mini-terminal-form");
  const terminalInput = $("#mini-terminal-input");
  const terminalOutput = $("#mini-terminal-output");
  const terminalScreen = $(".mini-terminal-screen");
  const commands = ["help", "whoami", "mission", "status", "stack", "location", "goal", "motto", "books", "movies", "games", "anime", "culture", "projects", "repo", "now", "launch", "insight", "quiz", "home", "about", "contact", "github", "ls", "pwd", "uname", "date", "time", "pulse", "echo", "clear"];
  const history = [];
  let historyIndex = 0;
  let draft = "";
  const terminalLine = (text, tone = "") => {
    if (!terminalOutput) return;
    const line = document.createElement("p");
    line.className = `terminal-line${tone ? ` ${tone}` : ""}`;
    line.textContent = text;
    terminalOutput.append(line);
    terminalScreen && (terminalScreen.scrollTop = terminalScreen.scrollHeight);
  };
  const clearTerminal = () => terminalOutput?.replaceChildren();
  const scrollToSection = id => {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };
  const goTo = target => {
    if (document.getElementById(target)) scrollToSection(target);
    else window.location.href = `index.html${target ? `#${target}` : ""}`;
  };
  const runCommand = raw => {
    const [command, ...args] = raw.trim().split(/\s+/);
    if (!command) return;
    const cmd = command.toLowerCase();
    const arg = args.join(" ");
    terminalLine(`neo@aura:~$ ${raw}`, "terminal-command");
    const output = {
      help: () => terminalLine("help · whoami · mission · status · stack · projects · culture · repo <name> · contact · clear"),
      whoami: () => terminalLine("Bikram Gole · Aura Farmer · Kathmandu, Nepal"),
      mission: () => terminalLine("Learning AI engineering by building useful tools and open source projects."),
      status: () => terminalLine(`Signal room online · ${pulseCount} pulses launched`),
      stack: () => terminalLine("Python · C++ · JavaScript · React · TypeScript · Django · PostgreSQL · Linux"),
      skills: () => terminalLine("Python · C++ · JavaScript · Linux · open source · AI tools"),
      location: () => terminalLine("Kathmandu · Nepal"),
      goal: () => terminalLine("Working toward AI engineering."),
      motto: () => terminalLine("Build, debate, improve."),
      books: () => terminalLine("1984 · Can't Hurt Me · Elon Musk · All Tomorrows · I Have No Mouth and I Must Scream"),
      movies: () => terminalLine("The Matrix · The Monkey King · Robot · 2.0 · The Real Jackpot · Nayak · Ready Player One · Squid Game · The BFG"),
      games: () => terminalLine("Black Myth: Wukong · Minecraft · Detroit: Become Human · God of War"),
      anime: () => terminalLine("Death Note · Monster · Psycho-Pass · The 7 Deadly Sins · Attack on Titan · Naruto · My Hero Academia · Classroom of the Elite"),
      culture: () => { terminalLine("Opening the culture archive."); scrollToSection("culture-brain"); },
      projects: () => { terminalLine("SuperCode · KinaHub · Ytdaily · more in the project archive."); goTo("project-spotlight"); },
      now: () => terminalLine("Current focus: useful AI, terminal UX, and sharper project storytelling."),
      launch: () => { launchPulse(); terminalLine("Pulse launched."); },
      insight: () => { $("#quote-btn")?.click(); terminalLine("New insight dropped."); },
      quiz: () => { scrollToSection("persona-quiz"); quizStart?.click(); terminalLine("Quiz started."); },
      home: () => { goTo("hero-zone"); terminalLine("Back to the opening signal."); },
      about: () => { window.location.href = "about.html"; },
      contact: () => { window.location.href = "contact.html"; },
      github: () => { window.open("https://github.com/BikramGole", "_blank", "noopener,noreferrer"); terminalLine("Opened GitHub profile."); },
      ls: () => terminalLine("hero-zone  project-spotlight  about-orbit  ai-constellation  culture-brain  neo-terminal  persona-quiz  github-live"),
      pwd: () => terminalLine("/home/neo/aura-site"),
      uname: () => terminalLine("Arch Linux + Hyprland"),
      date: () => terminalLine(new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "Asia/Kathmandu" }).format(new Date())),
      time: () => terminalLine(new Intl.DateTimeFormat("en", { timeStyle: "medium", timeZone: "Asia/Kathmandu" }).format(new Date())),
      pulse: () => terminalLine(`Current pulse count: ${pulseCount}`),
      clear: clearTerminal
    };
    if (cmd === "echo") return terminalLine(arg);
    if (cmd === "repo") {
      const repos = {
        ytdaily: "https://github.com/BikramGole/Ytdaily",
        supercode: "https://github.com/BikramGole/SuperCode",
        kinahub: "https://github.com/BikramGole/KinaHub",
        cava: "https://github.com/BikramGole/hyprland-cava-underlay"
      };
      const url = repos[(args[0] || "").toLowerCase()];
      if (url) { window.open(url, "_blank", "noopener,noreferrer"); terminalLine(`Opened ${args[0]}.`); }
      else terminalLine("Use: repo ytdaily | supercode | kinahub | cava", "terminal-warn");
      return;
    }
    if (output[cmd]) output[cmd]();
    else terminalLine(`Unknown command: ${cmd}. Try help.`, "terminal-warn");
  };
  if (terminalForm && terminalInput && terminalOutput) {
    terminalLine("Neo shell ready · type help for commands.");
    terminalLine("↑/↓ history · Tab autocomplete · Ctrl+L clear.");
    terminalForm.addEventListener("submit", event => {
      event.preventDefault();
      const value = terminalInput.value || "";
      terminalInput.value = "";
      if (value.trim()) {
        history.push(value.trim());
        historyIndex = history.length;
        draft = "";
        runCommand(value);
      }
      terminalInput.focus();
    });
    terminalInput.addEventListener("keydown", event => {
      if (event.key === "ArrowUp" && history.length) {
        event.preventDefault();
        if (historyIndex === history.length) draft = terminalInput.value;
        historyIndex = Math.max(0, historyIndex - 1);
        terminalInput.value = history[historyIndex] || "";
      } else if (event.key === "ArrowDown" && history.length) {
        event.preventDefault();
        historyIndex = Math.min(history.length, historyIndex + 1);
        terminalInput.value = historyIndex === history.length ? draft : history[historyIndex] || "";
      } else if (event.key === "Tab") {
        event.preventDefault();
        const current = terminalInput.value.trim().toLowerCase();
        const matches = commands.filter(item => item.startsWith(current));
        if (matches.length) terminalInput.value = matches[0];
      } else if (event.ctrlKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        clearTerminal();
      }
    });
    terminalScreen?.addEventListener("click", () => terminalInput.focus());
  }

  const heroName = $("#hero-name");
  const speak = $("#name-speak");
  if (heroName && speak) {
    speak.classList.add("ready");
    speak.addEventListener("click", () => {
      const voice = new Audio("assets/audio/bikramgole.wav");
      voice.play().catch(() => {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(new SpeechSynthesisUtterance("Bikram Gole"));
        }
      });
    });
  }

  const repoGrid = $("#repo-grid");
  const repoToggle = $("#repo-toggle");
  const repoMeta = $("#repo-meta-line");
  const repoOverview = $("#repo-overview");
  let repositories = [];
  let repoVisible = 6;
  const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const relativeDate = value => {
    const days = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 86400000));
    return days === 0 ? "Updated today" : days === 1 ? "Updated yesterday" : `Updated ${days} days ago`;
  };
  const renderRepos = () => {
    if (!repoGrid) return;
    const visible = repositories.slice(0, repoVisible);
    repoGrid.innerHTML = visible.map(repo => `<article class="repo-card"><h3><a href="${safe(repo.html_url)}" target="_blank" rel="noopener noreferrer">${safe(repo.name)}</a></h3><p>${safe(repo.description || "No description yet.")}</p><div class="repo-chip-row"><span class="repo-chip">${safe(repo.language || "Code")}</span><span class="repo-chip">${Number(repo.stargazers_count) || 0} ★</span><span class="repo-chip">${repo.fork ? "Fork" : "Source"}</span></div><p class="repo-meta">${safe(relativeDate(repo.updated_at))}</p></article>`).join("");
    const languages = {};
    const stars = repositories.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0);
    repositories.forEach(repo => { if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1; });
    const topLanguages = Object.entries(languages).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([language]) => language);
    const total = $("#repo-total-stat");
    const starTotal = $("#repo-star-stat");
    const topStack = $("#repo-top-stat");
    const freshest = $("#repo-fresh-stat");
    if (total) total.textContent = String(repositories.length);
    if (starTotal) starTotal.textContent = String(stars);
    if (topStack) topStack.textContent = topLanguages.join(" / ") || "Mixed";
    if (freshest) freshest.textContent = repositories[0]?.name || "Unknown";
    if (repoOverview) repoOverview.hidden = !repositories.length;
    if (repoMeta) repoMeta.textContent = repositories.length ? `Showing ${visible.length} of ${repositories.length} public repositories` : "No public repositories found.";
    if (repoToggle) {
      repoToggle.hidden = repositories.length <= 6;
      repoToggle.textContent = repoVisible < repositories.length ? "Show more repositories" : "Show fewer repositories";
      repoToggle.setAttribute("aria-expanded", String(repoVisible >= repositories.length));
    }
  };
  repoToggle?.addEventListener("click", () => {
    repoVisible = repoVisible < repositories.length ? Math.min(repoVisible + 6, repositories.length) : 6;
    renderRepos();
  });
  const loadRepos = async () => {
    if (!repoGrid) return;
    repoGrid.setAttribute("aria-busy", "true");
    repoGrid.innerHTML = Array.from({ length: 3 }, () => '<div class="repo-skeleton" aria-hidden="true"><span></span><span></span><span></span></div>').join("");
    try {
      const response = await fetch("https://api.github.com/users/BikramGole/repos?sort=updated&per_page=100");
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const data = await response.json();
      repositories = Array.isArray(data) ? data : [];
      repoVisible = Math.min(6, repositories.length);
      renderRepos();
    } catch {
      const selected = $$(".featured-project").map(card => ({
        name: $("h3", card)?.textContent.trim() || "",
        url: $("a[href*='github.com/']", card)?.href || "",
        description: $("p:not(.project-type)", card)?.textContent.trim() || ""
      })).filter(repo => repo.name && repo.url);
      repoGrid.innerHTML = selected.length
        ? selected.map(repo => `<article class="repo-card"><h3><a href="${safe(repo.url)}" target="_blank" rel="noopener noreferrer">${safe(repo.name)}</a></h3><p>${safe(repo.description)}</p><p class="repo-meta">Selected public project</p></article>`).join("")
        : '<div class="repo-fallback"><a href="https://github.com/BikramGole" target="_blank" rel="noopener noreferrer">Open GitHub profile ↗</a></div>';
      repoMeta && (repoMeta.textContent = selected.length ? "Live API unavailable · selected public repositories shown." : "Live repository data unavailable.");
      repoOverview && (repoOverview.hidden = true);
      repoToggle && (repoToggle.hidden = true);
    } finally {
      repoGrid.removeAttribute("aria-busy");
    }
  };
  if (repoGrid) loadRepos();

  const contributionRoot = $("#contribution-graph");
  const loadContributions = async () => {
    if (!contributionRoot) return;
    try {
      const response = await fetch("https://github-contributions-api.jogruber.de/v4/BikramGole?y=last");
      if (!response.ok) throw new Error("Contribution service unavailable");
      const result = await response.json();
      const days = Array.isArray(result.contributions) ? result.contributions : [];
      if (!days.length) throw new Error("No contribution calendar returned");
      const weeks = [];
      let week = Array(7).fill(null);
      days.forEach(day => {
        const weekday = new Date(`${day.date}T00:00:00`).getDay();
        week[weekday] = day;
        if (weekday === 6) {
          weeks.push(week);
          week = Array(7).fill(null);
        }
      });
      if (week.some(Boolean)) weeks.push(week);
      const total = days.reduce((sum, day) => sum + (Number(day.count) || 0), 0);
      const monthLabels = [];
      weeks.forEach((week, index) => {
        const date = week.find(Boolean)?.date;
        if (date) {
          const label = new Date(`${date}T00:00:00`).toLocaleString("en", { month: "short" });
          if (!monthLabels.length || monthLabels.at(-1).label !== label) monthLabels.push({ label, index });
        }
      });
      if (monthLabels.length > 1 && monthLabels[1].index - monthLabels[0].index < 2) monthLabels.shift();
      contributionRoot.innerHTML = `<div class="cg-header"><p>${total.toLocaleString()} contributions in the last year</p><div class="cg-legend"><span>Less</span>${[0,1,2,3,4].map(level => `<i class="cg-cell l${level}"></i>`).join("")}<span>More</span></div></div><div class="cg-scroll"><div class="cg-calendar" style="--cg-week-count:${weeks.length}"><div class="cg-months">${monthLabels.map(item => `<span style="grid-column:${item.index + 1}">${item.label}</span>`).join("")}</div><div class="cg-graph-row"><div aria-hidden="true" class="cg-weekdays"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div class="cg-weeks">${weeks.map(week => `<div class="cg-week">${week.map(day => { if (!day) return '<span aria-hidden="true" class="cg-cell cg-empty"></span>'; const count = Number(day.count) || 0; const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4; const date = safe(day.date || ""); return `<span class="cg-cell l${level}" title="${count} contributions on ${date}" aria-label="${count} contributions on ${date}"></span>`; }).join("")}</div>`).join("")}</div></div></div></div>`;
      const resizeGraph = () => {
        const width = Math.max(840, contributionRoot.querySelector(".cg-scroll")?.clientWidth || 840);
        const cell = Math.max(11, Math.min(20, (width - 44 - (weeks.length - 1) * 4) / weeks.length));
        contributionRoot.style.setProperty("--cg-cell", `${cell}px`);
      };
      resizeGraph();
      if ("ResizeObserver" in window) new ResizeObserver(resizeGraph).observe(contributionRoot);
    } catch {
      contributionRoot.innerHTML = '<p class="contrib-error">Could not load contribution history. <a href="https://github.com/BikramGole" target="_blank" rel="noopener noreferrer">View activity on GitHub ↗</a></p>';
    }
  };
  if (contributionRoot) loadContributions();

  const playlist = Array.isArray(window.__playlist) ? window.__playlist : [];
  const audio = $("#bg-music");
  const overlay = $("#music-overlay");
  const art = $("#mo-art");
  const title = $("#mo-title");
  const artist = $("#mo-artist");
  const trackNumber = $("#mo-track-num");
  const playButton = $("#mo-play");
  const progressBar = $("#mo-bar");
  const progressWrap = $("#mo-bar-wrap");
  const visualCanvas = $("#mo-vis");
  const visualContext = visualCanvas?.getContext("2d");
  let trackIndex = 0;
  let shuffled = false;
  let repeating = false;
  let lastVolume = .8;
  let visualAudioContext = null;
  let visualAnalyser = null;
  let visualSource = null;
  let visualData = null;
  let visualFrame = 0;
  let visualPhase = 0;
  const resizeVisualizer = () => {
    if (!visualCanvas || !visualContext) return;
    const bounds = visualCanvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(bounds.width * ratio));
    const height = Math.max(1, Math.round(bounds.height * ratio));
    if (visualCanvas.width !== width || visualCanvas.height !== height) {
      visualCanvas.width = width;
      visualCanvas.height = height;
    }
  };
  const connectVisualizer = () => {
    if (!audio || visualAnalyser || !visualCanvas) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      visualAudioContext = new AudioContextClass();
      visualSource = visualAudioContext.createMediaElementSource(audio);
      visualAnalyser = visualAudioContext.createAnalyser();
      visualAnalyser.fftSize = 256;
      visualAnalyser.smoothingTimeConstant = .82;
      visualData = new Uint8Array(visualAnalyser.frequencyBinCount);
      visualSource.connect(visualAnalyser);
      visualAnalyser.connect(visualAudioContext.destination);
      visualAudioContext.resume().catch(() => {});
    } catch {
      visualAudioContext = null;
      visualAnalyser = null;
    }
  };
  const drawVisualizer = () => {
    if (!visualCanvas || !visualContext || !overlay?.classList.contains("open") || document.hidden) {
      visualFrame = 0;
      return;
    }
    resizeVisualizer();
    const width = visualCanvas.width;
    const height = visualCanvas.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const middle = height * .52;
    const playing = Boolean(audio && !audio.paused);
    if (visualAnalyser && visualData && playing) visualAnalyser.getByteFrequencyData(visualData);
    visualPhase += playing ? .045 : .012;
    visualContext.clearRect(0, 0, width, height);
    const colors = ["#9c91ed", "#83e3e6", "#d7e2ff"];
    for (let line = 0; line < colors.length; line += 1) {
      visualContext.beginPath();
      for (let index = 0; index <= 56; index += 1) {
        const x = index / 56 * width;
        const bin = visualData ? visualData[Math.min(visualData.length - 1, Math.floor(index / 56 * visualData.length))] / 255 : 0;
        const idle = Math.sin(index * .31 + visualPhase * (line + 1)) * 4;
        const wave = (idle + bin * height * .32 * Math.sin(index * .23 + visualPhase * 2 + line)) * (line === 0 ? 1 : .65);
        const y = middle + wave + (line - 1) * height * .07;
        if (index === 0) visualContext.moveTo(x, y);
        else visualContext.lineTo(x, y);
      }
      visualContext.strokeStyle = colors[line];
      visualContext.lineWidth = Math.max(1, 1.5 * ratio);
      visualContext.globalAlpha = line === 1 ? .88 : .5;
      visualContext.stroke();
    }
    visualContext.globalAlpha = 1;
    visualFrame = requestAnimationFrame(drawVisualizer);
  };
  const startVisualizer = () => {
    resizeVisualizer();
    if (!visualFrame) visualFrame = requestAnimationFrame(drawVisualizer);
  };
  const setTrack = index => {
    if (!audio || !playlist.length) return;
    trackIndex = (index + playlist.length) % playlist.length;
    const track = playlist[trackIndex];
    audio.src = track.src;
    audio.load();
    if (art) { art.src = track.cover || ""; art.alt = `${track.title} cover`; }
    if (title) title.textContent = track.title;
    if (artist) artist.textContent = track.artist;
    if (trackNumber) trackNumber.textContent = `TRACK ${String(trackIndex + 1).padStart(2, "0")} / ${String(playlist.length).padStart(2, "0")}`;
    $$(".mo-playlist-item").forEach((item, itemIndex) => item.classList.toggle("active", itemIndex === trackIndex));
  };
  const formatTime = seconds => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, "0")}`;
  const syncPlayButton = () => {
    if (!playButton || !audio) return;
    const playing = !audio.paused;
    playButton.setAttribute("aria-label", playing ? "Pause track" : "Play track");
    playButton.innerHTML = playing ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    $("#mo-vinyl")?.classList.toggle("playing", playing);
  };
  const playTrack = () => audio?.play().then(syncPlayButton).catch(() => syncPlayButton());
  const renderPlaylist = () => {
    const list = $("#mo-playlist");
    if (!list) return;
    list.innerHTML = playlist.map((track, index) => `<li><button class="mo-playlist-item${index === trackIndex ? " active" : ""}" type="button" data-track="${index}"><span>${String(index + 1).padStart(2, "0")}</span><span>${safe(track.title)}</span><small>${safe(track.artist)}</small></button></li>`).join("");
    $$(".mo-playlist-item", list).forEach(button => button.addEventListener("click", () => { setTrack(Number(button.dataset.track)); playTrack(); }));
  };
  const openPlayer = () => {
    if (!overlay) return;
    closeMenu();
    if (!audio?.src && playlist.length) setTrack(trackIndex);
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("music-open");
    startVisualizer();
    $("#mo-play")?.focus();
  };
  const closePlayer = () => {
    overlay?.classList.remove("open");
    overlay?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("music-open");
    $("#nav-music-btn")?.focus();
  };
  $("#nav-music-btn")?.addEventListener("click", openPlayer);
  $("#mo-close")?.addEventListener("click", closePlayer);
  $("#mo-backdrop")?.addEventListener("click", closePlayer);
  playButton?.addEventListener("click", () => audio?.paused ? playTrack() : audio.pause());
  $("#mo-next")?.addEventListener("click", () => { setTrack(shuffled ? Math.floor(Math.random() * playlist.length) : trackIndex + 1); playTrack(); });
  $("#mo-prev")?.addEventListener("click", () => { setTrack(trackIndex - 1); playTrack(); });
  $("#mo-shuffle")?.addEventListener("click", event => { shuffled = !shuffled; event.currentTarget.classList.toggle("active", shuffled); event.currentTarget.setAttribute("aria-pressed", String(shuffled)); });
  $("#mo-repeat")?.addEventListener("click", event => { repeating = !repeating; event.currentTarget.classList.toggle("active", repeating); event.currentTarget.setAttribute("aria-pressed", String(repeating)); });
  $("#mo-playlist-toggle")?.addEventListener("click", event => {
    const list = $("#mo-playlist-panel");
    const open = list?.classList.toggle("open");
    event.currentTarget.setAttribute("aria-expanded", String(Boolean(open)));
  });
  $("#mo-volume")?.addEventListener("input", event => {
    if (!audio) return;
    audio.volume = Number(event.currentTarget.value) / 100;
    if (audio.volume > 0) lastVolume = audio.volume;
    $("#mo-vol-pct") && ($("#mo-vol-pct").textContent = `${event.currentTarget.value}%`);
  });
  $("#mo-mute-btn")?.addEventListener("click", () => {
    if (!audio) return;
    audio.volume = audio.volume > 0 ? 0 : lastVolume;
    const slider = $("#mo-volume");
    if (slider) slider.value = String(Math.round(audio.volume * 100));
    $("#mo-vol-pct") && ($("#mo-vol-pct").textContent = `${Math.round(audio.volume * 100)}%`);
  });
  audio?.addEventListener("timeupdate", () => {
    const percent = audio.duration ? audio.currentTime / audio.duration * 100 : 0;
    if (progressBar) progressBar.style.width = `${percent}%`;
    progressWrap?.setAttribute("aria-valuenow", String(Math.round(percent)));
    $("#mo-current") && ($("#mo-current").textContent = formatTime(audio.currentTime));
    $("#mo-duration") && ($("#mo-duration").textContent = formatTime(audio.duration));
  });
  audio?.addEventListener("play", () => { syncPlayButton(); connectVisualizer(); startVisualizer(); });
  audio?.addEventListener("pause", syncPlayButton);
  audio?.addEventListener("ended", () => repeating ? playTrack() : (setTrack(trackIndex + 1), playTrack()));
  progressWrap?.addEventListener("click", event => {
    if (!audio?.duration) return;
    const rect = progressWrap.getBoundingClientRect();
    audio.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * audio.duration;
  });
  renderPlaylist();
  playlist.length && setTrack(0);
  window.addEventListener("resize", resizeVisualizer, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && overlay?.classList.contains("open")) startVisualizer();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") { closeMenu(); closePlayer(); closePalette(); }
    if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) { event.preventDefault(); openPalette(); }
    if (overlay?.classList.contains("open")) {
      const focused = document.activeElement;
      const editing = ["INPUT", "TEXTAREA", "SELECT"].includes(focused?.tagName) || focused?.isContentEditable;
      if (!editing) {
        const key = event.key.toLowerCase();
        const slider = $("#mo-volume");
        const setVolume = value => {
          if (!slider) return;
          slider.value = String(Math.max(0, Math.min(100, value)));
          slider.dispatchEvent(new Event("input", { bubbles: true }));
        };
        if (key === "m") { event.preventDefault(); $("#mo-mute-btn")?.click(); }
        else if (event.key === "ArrowUp") { event.preventDefault(); setVolume(Number(slider?.value || 0) + 5); }
        else if (event.key === "ArrowDown") { event.preventDefault(); setVolume(Number(slider?.value || 0) - 5); }
        else if (key === "s") { event.preventDefault(); $("#mo-shuffle")?.click(); }
        else if (key === "r") { event.preventDefault(); $("#mo-repeat")?.click(); }
        else if (key === "n") { event.preventDefault(); $("#mo-next")?.click(); }
        else if (key === "p") { event.preventDefault(); $("#mo-prev")?.click(); }
        else if (event.key === "ArrowLeft" || key === "j") {
          if (audio && Number.isFinite(audio.duration)) { event.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 5); }
        } else if (event.key === "ArrowRight" || key === "l") {
          if (audio && Number.isFinite(audio.duration)) { event.preventDefault(); audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); }
        }
      }
    }
    if (overlay?.classList.contains("open") && event.code === "Space" && !["INPUT", "TEXTAREA", "BUTTON"].includes(document.activeElement?.tagName)) {
      event.preventDefault();
      audio?.paused ? playTrack() : audio?.pause();
    }
  });

  const palette = $("#command-palette") || (() => {
    const node = document.createElement("div");
    node.id = "command-palette";
    node.className = "command-palette";
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = '<button class="command-backdrop" type="button" aria-label="Close command panel"></button><section class="command-shell" role="dialog" aria-modal="true" aria-labelledby="command-title"><div class="command-head"><div><span class="command-mark">N</span><h2 id="command-title">Jump to a signal</h2></div><button class="command-close" type="button" aria-label="Close command panel">Esc</button></div><label class="sr-only" for="command-input">Search the site</label><input id="command-input" type="search" placeholder="Search sections and actions" autocomplete="off"><div id="command-results" class="command-results" role="listbox"></div><p class="command-hint">Move with ↑ ↓ · Enter to open · Ctrl / ⌘ K to close</p></section>';
    document.body.append(node);
    return node;
  })();
  const paletteInput = $("#command-input", palette);
  const paletteResults = $("#command-results", palette);
  const actions = [
    { label: "Selected projects", detail: "Open the work section", target: "project-spotlight" },
    { label: "Culture archive", detail: "Browse books, movies, games, and anime", target: "culture-brain", path: "lab.html" },
    { label: "Neo Terminal", detail: "Try a command", target: "neo-terminal", path: "lab.html" },
    { label: "Personal quiz", detail: "Test your Aura Farmer knowledge", target: "persona-quiz", path: "lab.html", run: () => quizStart?.click() },
    { label: "GitHub profile", detail: "Open Bikram’s repositories", url: "https://github.com/BikramGole" },
    { label: "About Bikram", detail: "Read the longer introduction", page: "about.html" },
    { label: "Contact", detail: "Open the contact page", page: "contact.html" },
    { label: "Play music", detail: "Open Aura Audio", run: openPlayer }
  ];
  let selectedAction = 0;
  const renderActions = query => {
    if (!paletteResults) return;
    const normalized = query.trim().toLowerCase();
    const matches = actions.filter(action => `${action.label} ${action.detail}`.toLowerCase().includes(normalized));
    paletteResults.innerHTML = matches.map((action, index) => `<button class="command-result${index === 0 ? " active" : ""}" role="option" aria-selected="${index === 0}" type="button" data-action="${actions.indexOf(action)}"><span>${safe(action.label)}</span><small>${safe(action.detail)}</small><b aria-hidden="true">↵</b></button>`).join("") || '<p class="command-empty">No matching action.</p>';
    selectedAction = 0;
    $$(".command-result", paletteResults).forEach(button => button.addEventListener("click", () => runAction(actions[Number(button.dataset.action)])));
  };
  function openPalette() {
    palette.classList.add("open");
    palette.setAttribute("aria-hidden", "false");
    renderActions("");
    paletteInput?.focus();
  }
  function closePalette() {
    palette?.classList.remove("open");
    palette?.setAttribute("aria-hidden", "true");
  }
  function runAction(action) {
    if (!action) return;
    closePalette();
    if (action.url) window.open(action.url, "_blank", "noopener,noreferrer");
    else if (action.page) window.location.href = action.page;
    else if (action.target) {
      const target = document.getElementById(action.target);
      if (target) {
        scrollToSection(action.target);
        action.run?.();
        if (action.target === "neo-terminal") window.setTimeout(() => terminalInput?.focus(), 350);
      } else window.location.href = `${action.path || "index.html"}#${action.target}`;
    } else action.run?.();
  }
  $(".command-backdrop", palette)?.addEventListener("click", closePalette);
  $(".command-close", palette)?.addEventListener("click", closePalette);
  $("#palette-open")?.addEventListener("click", openPalette);
  paletteInput?.addEventListener("input", () => renderActions(paletteInput.value));
  paletteInput?.addEventListener("keydown", event => {
    const resultButtons = $$(".command-result", paletteResults);
    if (event.key === "ArrowDown" && resultButtons.length) {
      event.preventDefault();
      selectedAction = (selectedAction + 1) % resultButtons.length;
      resultButtons.forEach((button, index) => { button.classList.toggle("active", index === selectedAction); button.setAttribute("aria-selected", String(index === selectedAction)); });
    } else if (event.key === "ArrowUp" && resultButtons.length) {
      event.preventDefault();
      selectedAction = (selectedAction - 1 + resultButtons.length) % resultButtons.length;
      resultButtons.forEach((button, index) => { button.classList.toggle("active", index === selectedAction); button.setAttribute("aria-selected", String(index === selectedAction)); });
    } else if (event.key === "Enter") {
      event.preventDefault();
      resultButtons[selectedAction]?.click();
    }
  });
  renderActions("");

  const footerLine = $("#page-footer-line");
  if (footerLine?.dataset.text) footerLine.textContent = footerLine.dataset.text;
})();
