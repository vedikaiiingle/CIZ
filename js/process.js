// Web3Forms Configuration: Enter your Access Key here to receive email notifications.
// Obtain a free access key instantly at https://web3forms.com/
const WEB3FORMS_ACCESS_KEY = "a702ba0d-4b06-4b19-9de1-5be958209e7b";

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis Smooth Scroll only on desktop to allow native inertia scrolling on mobile
let lenis;
if (window.innerWidth >= 992) {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
    smoothWheel: true,
    wheelMultiplier: 1,
  });

  // Update ScrollTrigger on Lenis scroll events
  lenis.on('scroll', ScrollTrigger.update);

  // Connect Lenis to the GSAP ticker
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  // Disable lag smoothing to keep calculations tight
  gsap.ticker.lagSmoothing(0);

  // Expose lenis globally
  window.lenis = lenis;
}

// ==========================================
// Toast Notification Utility Function
// ==========================================
function showToast(title, message, type = "info") {
  let container = document.getElementById("ciz-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "ciz-toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `ciz-toast ${type}`;

  let iconHtml = "✦";
  if (type === "success") {
    iconHtml = '<i class="bi bi-check-circle-fill"></i>';
  } else if (type === "error") {
    iconHtml = '<i class="bi bi-exclamation-triangle-fill"></i>';
  } else if (type === "info") {
    iconHtml = '<span class="ciz-toast-spinner">✦</span>';
  }

  toast.innerHTML = `
    <div class="ciz-toast-icon">${iconHtml}</div>
    <div class="ciz-toast-content">
      <div class="ciz-toast-title">${title}</div>
      <div class="ciz-toast-message">${message}</div>
    </div>
    <button class="ciz-toast-close" aria-label="Close">&times;</button>
  `;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  const closeBtn = toast.querySelector(".ciz-toast-close");
  closeBtn.addEventListener("click", () => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 400);
  });

  if (type !== "info") {
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
      }
    }, 5000);
  }

  return toast;
}

// ==========================================
// Text Splitting Utilities (Monospace/Words/Letters wrapping)
// ==========================================
function splitTextIntoLetters(selector) {
  const elements = document.querySelectorAll(selector);
  elements.forEach(element => {
    if (!element.getAttribute("aria-label")) {
      element.setAttribute("aria-label", element.textContent.replace(/\s+/g, " ").trim());
    }
    splitElementNode(element, { index: 0 });
  });
}

function splitElementNode(node, state = { index: 0 }) {
  const children = Array.from(node.childNodes);

  children.forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) {
      // Normalize whitespace: collapse consecutive spaces/newlines without trimming edges to preserve spaces between tags
      const cleanText = child.textContent.replace(/\s+/g, " ");
      if (cleanText === " " || cleanText === "") {
        node.replaceChild(document.createTextNode(" "), child);
        return;
      }

      const fragment = document.createDocumentFragment();
      const words = cleanText.split(" ");

      words.forEach((wordText, wordIdx) => {
        if (wordText !== "") {
          const wordSpan = document.createElement("span");
          wordSpan.className = "split-word";
          wordSpan.style.display = "inline-block";
          wordSpan.style.whiteSpace = "nowrap";

          for (let i = 0; i < wordText.length; i++) {
            const char = wordText[i];
            const charSpan = document.createElement("span");
            charSpan.textContent = char;
            charSpan.className = "split-char";
            charSpan.style.display = "inline-block";
            charSpan.setAttribute("data-char", char);
            charSpan.style.setProperty("--char-index", state.index++);

            const maskSpan = document.createElement("span");
            maskSpan.className = "split-mask";
            maskSpan.style.display = "inline-block";
            maskSpan.style.overflow = "hidden";
            maskSpan.style.verticalAlign = "bottom";
            maskSpan.appendChild(charSpan);

            wordSpan.appendChild(maskSpan);
          }
          fragment.appendChild(wordSpan);
        }

        if (wordIdx < words.length - 1) {
          const spaceSpan = document.createElement("span");
          spaceSpan.innerHTML = "&nbsp;";
          spaceSpan.className = "split-space";
          spaceSpan.style.display = "inline-block";
          fragment.appendChild(spaceSpan);
        }
      });

      node.replaceChild(fragment, child);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      splitElementNode(child, state);
    }
  });
}

// ==========================================
// Section Animation ScrollTrigger Configurator
// ==========================================
function setupSectionScrollAnimation(triggerSelector, badgeSelector, headingSelector, paragraphSelector, extraElementsSelector = null, extraAnimationType = "slide") {
  const triggerEl = document.querySelector(triggerSelector);
  if (!triggerEl) return;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: triggerEl,
      start: "top 80%", // Animates when top of section reaches 80% height of viewport
      end: "bottom 20%", // Animates out when bottom of section passes 20% height of viewport
      toggleActions: "play none none reverse"
    }
  });

  const badge = badgeSelector ? document.querySelector(badgeSelector) : null;
  const headingChars = headingSelector ? document.querySelectorAll(`${headingSelector} .split-char`) : [];
  const paragraphChars = paragraphSelector ? document.querySelectorAll(`${paragraphSelector} .split-char`) : [];
  const extraElements = extraElementsSelector ? document.querySelectorAll(extraElementsSelector) : [];

  if (badge) {
    tl.fromTo(badge,
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" },
      0
    );
  }

  if (headingChars.length > 0) {
    tl.fromTo(headingChars,
      { yPercent: 100, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.012, ease: "power2.out" },
      badge ? 0.15 : 0
    );
  }

  if (paragraphChars.length > 0) {
    tl.fromTo(paragraphChars,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.008, ease: "sine.out" },
      badge ? 0.25 : 0.1
    );
  }

  if (extraElements.length > 0) {
    if (extraAnimationType === "flip") {
      tl.fromTo(extraElements,
        { rotationX: -90, transformPerspective: 1000, opacity: 0 },
        { rotationX: 0, opacity: 1, duration: 0.8, ease: "power2.out", stagger: 0.1 },
        badge ? 0.35 : 0.2
      );
    } else {
      tl.fromTo(extraElements,
        { y: 60, scale: 0.95, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08 },
        badge ? 0.35 : 0.2
      );
    }
  }
}

// ==========================================
// Stats Numerical Counter Up Configurator
// ==========================================
function setupStatsCounterAnimation() {
  const statNumbers = document.querySelectorAll(".stat-number");

  statNumbers.forEach(el => {
    const originalText = el.textContent.trim();
    // Parse the number, prefix, and suffix
    const match = originalText.match(/^([^0-9]*)([0-9]+)([^0-9]*)$/);
    if (!match) return;

    const prefix = match[1];
    const targetValue = parseInt(match[2], 10);
    const suffix = match[3];

    // Clear content and set start value
    el.textContent = prefix + "0" + suffix;

    const counterObj = { value: 0 };

    gsap.to(counterObj, {
      value: targetValue,
      duration: 2.0,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#stats",
        start: "top 85%", // Triggers when the top of the stats section reaches 85% of viewport
        toggleActions: "play none none reverse"
      },
      onUpdate: () => {
        el.textContent = prefix + Math.floor(counterObj.value) + suffix;
      },
      onComplete: () => {
        // Ensure exact final text is set at the end
        el.textContent = originalText;
      }
    });
  });
}

// ==========================================
// Preloader & Landing Page Entry Timeline
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // Clear preloader bypass flag when clicking logo links to trigger loading animation on reload
  const logoLinks = document.querySelectorAll("#navbar-brand-logo, .footer-brand-logo");
  logoLinks.forEach(link => {
    link.addEventListener("click", () => {
      sessionStorage.removeItem("preloader_loaded");
    });
  });

  const isDesktop = window.innerWidth >= 992;

  if (isDesktop) {
    // Split headings text into letters before starting animations
    splitTextIntoLetters("#hero-heading");
    splitTextIntoLetters("#services-heading");
    splitTextIntoLetters("#process-heading");
    splitTextIntoLetters("#industries-heading");
    splitTextIntoLetters(".portfolio-section-title");
    splitTextIntoLetters("#about h2.leading-tight");
    splitTextIntoLetters("#hero-paragraph");

    // Split section paragraphs into letters as well
    splitTextIntoLetters("#services-paragraph");
    splitTextIntoLetters("#process-paragraph");
    splitTextIntoLetters("#industries-paragraph");
    splitTextIntoLetters("#about .text-secondary.fs-5");
    splitTextIntoLetters("#error-heading");
    splitTextIntoLetters("#error-paragraph");

    // Split button texts for hover animation
    splitTextIntoLetters(".btn-contact");
    splitTextIntoLetters(".btn-hero-primary");
    splitTextIntoLetters(".btn-hero-secondary");
    splitTextIntoLetters(".card-nav-cta-button");
    splitTextIntoLetters(".btn-view-project");
    splitTextIntoLetters(".btn-submit-contact");
    // Make split text containers visible (their characters are hidden individually by inline styles)
    const splitContainers = [
      "#hero-heading", "#services-heading", "#process-heading", "#industries-heading",
      ".portfolio-section-title", "#about h2.leading-tight", "#hero-paragraph",
      "#services-paragraph", "#process-paragraph", "#industries-paragraph", "#about .text-secondary.fs-5",
      "#error-heading", "#error-paragraph"
    ];
    gsap.set(splitContainers, { opacity: 1 });

    // Set initial invisible states immediately on load to prevent any flash of content
    gsap.set("#custom-glass-nav", { y: -400, opacity: 0 });
    gsap.set(".hero-bg-video", { opacity: 0 });

    // Hero section initial states
    gsap.set("#hero-badge", { scale: 0.8, opacity: 0 });
    gsap.set("#hero-heading .split-char", { yPercent: 100, opacity: 0 });
    gsap.set("#hero-paragraph .split-char", { y: 40, opacity: 0 });
    gsap.set("#hero-actions .btn", { y: 25, opacity: 0 });

    // Other sections initial states to prevent FOUC
    const badges = ["#services-badge", "#process-badge", "#industries-badge", "#portfolio-badge", "#about .badge-glassmorphism"];
    badges.forEach(sel => {
      const el = document.querySelector(sel);
      if (el) gsap.set(el, { scale: 0.8, opacity: 0 });
    });

    const headings = ["#services-heading", "#process-heading", "#industries-heading", ".portfolio-section-title", "#about h2.leading-tight"];
    headings.forEach(sel => {
      const el = document.querySelector(sel);
      if (el) gsap.set(el.querySelectorAll(".split-char"), { yPercent: 100, opacity: 0 });
    });

    const paragraphs = ["#services-paragraph", "#process-paragraph", "#industries-paragraph", "#about .text-secondary.fs-5"];
    paragraphs.forEach(sel => {
      const el = document.querySelector(sel);
      if (el) gsap.set(el.querySelectorAll(".split-char"), { y: 30, opacity: 0 });
    });

    // Cards and containers initial states to prevent FOUC
    gsap.set(".services-large-card", { y: 60, scale: 0.95, opacity: 0 });
    gsap.set(".industry-card", { rotationX: -90, transformPerspective: 1000, opacity: 0 });
    gsap.set(".portfolio-large-card", { y: 60, scale: 0.95, opacity: 0 });
    gsap.set(["#about .contact-card-glass", "#about .cta-feature-item"], { y: 60, scale: 0.95, opacity: 0 });

    // Contact page specific elements initial states
    if (document.querySelector("#contact-main")) {
      gsap.set(["#contact-main .contact-card-glass", ".contact-map-card"], { y: 60, scale: 0.95, opacity: 0 });
      gsap.set(".info-box-card", { y: 60, scale: 0.95, opacity: 0 });
    }

    // Portfolio page specific elements initial states
    if (document.querySelector("#portfolio-main")) {
      gsap.set(".filter-btn", { scale: 0.8, opacity: 0 });
      gsap.set(".portfolio-grid-card", { y: 60, scale: 0.95, opacity: 0 });
    }

    // FAQ page specific elements initial states
    if (document.querySelector("#faq-main")) {
      gsap.set(".faq-accordion-item", { y: 60, scale: 0.95, opacity: 0 });
      gsap.set(".info-box-card", { y: 60, scale: 0.95, opacity: 0 });
    }

    // 404 page specific elements initial states
    if (document.querySelector("#error-404-main")) {
      gsap.set("#error-404-main .contact-card-glass", { y: 60, scale: 0.95, opacity: 0 });
    }



    // Setup ScrollTrigger animations for all other sections
    setupSectionScrollAnimation("#services", "#services-badge", "#services-heading", "#services-paragraph", ".services-large-card");
    setupSectionScrollAnimation("#process", "#process-badge", "#process-heading", "#process-paragraph");
    setupSectionScrollAnimation("#industries", "#industries-badge", "#industries-heading", "#industries-paragraph", ".industry-card", "flip");
    setupSectionScrollAnimation("#portfolio", "#portfolio-badge", ".portfolio-section-title", null, ".portfolio-large-card");
    setupSectionScrollAnimation("#about", "#about .badge-glassmorphism", "#about h2.leading-tight", "#about .text-secondary.fs-5", "#about .contact-card-glass, #about .cta-feature-item");

    if (document.querySelector("#contact-main")) {
      setupSectionScrollAnimation("#contact-main", null, null, null, "#contact-main .contact-card-glass, .contact-map-card");
      setupSectionScrollAnimation(".info-boxes-section", null, null, null, ".info-box-card");
    }

    if (document.querySelector("#portfolio-main")) {
      gsap.fromTo(".filter-btn, .portfolio-grid-card", 
        { y: 60, scale: 0.95, opacity: 0 },
        { 
          y: 0, 
          scale: 1, 
          opacity: 1, 
          duration: 0.8, 
          ease: "power3.out", 
          stagger: 0.08,
          scrollTrigger: {
            trigger: "#portfolio-main",
            start: "top 85%",
            once: true
          }
        }
      );
    }

    if (document.querySelector("#faq-main")) {
      setupSectionScrollAnimation("#faq-main", null, null, null, ".faq-accordion-item");
      setupSectionScrollAnimation(".info-boxes-section", null, null, null, ".info-box-card");
    }

    if (document.querySelector("#error-404-main")) {
      setupSectionScrollAnimation("#error-404-main", "#error-badge", "#error-heading", "#error-paragraph", "#error-404-main .contact-card-glass");
    }



    // Setup stats counter animation
    setupStatsCounterAnimation();

    // Sort and refresh triggers to sync everything correctly
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  const preloader = document.getElementById("preloader");
  const percentText = document.querySelector(".preloader-percent");
  const progressBar = document.querySelector(".preloader-fill");
  const letters = document.querySelectorAll(".preloader-brand .letter");
  const preloaderIcon = document.querySelector(".preloader-icon");
  const preloaderCard = document.querySelector(".glassmorphism-preloader-circular");

  // Detect page refresh/reload on the homepage
  const isHomepage = window.location.pathname === "/" || window.location.pathname.endsWith("index.html") || window.location.pathname === "";
  const isReload = performance.getEntriesByType("navigation")[0]?.type === "reload";
  if (isHomepage && isReload) {
    sessionStorage.removeItem("preloader_loaded");
  }

  // If there is no preloader markup on the current page (e.g. subpages), bypass immediately
  if (!preloader) {
    sessionStorage.setItem("preloader_loaded", "true");
    document.body.classList.remove("loading");
    if (isDesktop) {
      playEntryAnimation();
    }
    return;
  }

  const hasVisited = sessionStorage.getItem("preloader_loaded");

  if (hasVisited) {
    preloader.style.display = "none";
    document.body.classList.remove("loading");

    // Play page entry animation only on desktop
    if (isDesktop) {
      playEntryAnimation();
    }
  } else {
    // Create preloader timeline
    const loadTl = gsap.timeline({
      onComplete: () => {
        // Remove preloader from view and interaction
        if (preloader) {
          preloader.style.display = "none";
        }
        document.body.classList.remove("loading");

        // Save visit to sessionStorage
        sessionStorage.setItem("preloader_loaded", "true");

        // Play page entry animation only on desktop
        if (isDesktop) {
          playEntryAnimation();
        }
      }
    });

    // 1. Initial configuration
    gsap.set(letters, { opacity: 0, y: 20 });

    // 2. Animate brand letters rising & fading in
    loadTl.to(letters, {
      opacity: 1,
      y: 0,
      stagger: 0.12,
      duration: 0.7,
      ease: "power2.out"
    });

    // 3. Rotate the star icon infinitely (standalone so it doesn't block timeline completion)
    gsap.to(preloaderIcon, {
      rotation: 360,
      duration: 2.2,
      ease: "power1.inOut",
      repeat: -1
    });

    // 4. Interpolate progress value and circle dashoffset
    const counterVal = { value: 0 };
    loadTl.to(counterVal, {
      value: 100,
      duration: 2.0,
      ease: "power2.out",
      onUpdate: () => {
        const current = Math.round(counterVal.value);
        if (percentText) percentText.textContent = `${current}%`;
        if (progressBar) {
          const circumference = 376.99;
          const offset = circumference - (current / 100) * circumference;
          progressBar.style.strokeDashoffset = offset;
        }
      }
    }, 0.1);

    // 5. Fade out preloader content
    loadTl.to([preloaderCard, ".preloader-bg-orbs"], {
      opacity: 0,
      y: -20,
      duration: 0.5,
      ease: "power2.in"
    });

    // 6. Slide overlay panel away upward
    loadTl.to(preloader, {
      yPercent: -100,
      duration: 0.75,
      ease: "power3.inOut",
      onStart: () => {
        document.body.classList.remove("loading");
      }
    }, "-=0.2");
  }

  // Handle smooth scrolling for all anchor links using Lenis (replaces CSS smooth scrolling which glitches ScrollTrigger)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();

        // Let's close Bootstrap offcanvas drawer on mobile if open
        const offcanvasEl = document.getElementById('navbarOffcanvas');
        if (offcanvasEl) {
          const offcanvasInstance = bootstrap.Offcanvas.getInstance(offcanvasEl);
          if (offcanvasInstance) {
            offcanvasInstance.hide();
          }
        }

        // Scroll using Lenis with navbar offset
        if (window.lenis) {
          window.lenis.scrollTo(targetEl, {
            offset: -90,
            duration: 1.2
          });
        } else {
          // Native smooth scroll fallback for mobile with navbar offset
          const navbarHeight = 90;
          const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({
            top: elementPosition - navbarHeight,
            behavior: "smooth"
          });
        }
      }
    });
  });
});

function playEntryAnimation() {
  const entryTl = gsap.timeline({
    onComplete: () => {
      // Sort and refresh ScrollTrigger to ensure correct offsets after layout rendering
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }
  });

  // 1. Drop navbar down from top with drop bounce effect (sped up)
  entryTl.to("#custom-glass-nav", {
    y: 0,
    opacity: 1,
    duration: 0.7,
    ease: "bounce.out"
  });

  // Fade in background video after navbar starts appearing
  entryTl.to(".hero-bg-video", {
    opacity: 0.28,
    duration: 1.5,
    ease: "power2.out"
  }, "-=0.35");

  // 2. Pop hero badge
  entryTl.to("#hero-badge", {
    scale: 1,
    opacity: 1,
    duration: 0.6,
    ease: "back.out(1.7)"
  });

  // 3. Slide up hero heading letters in a wave
  entryTl.to("#hero-heading .split-char", {
    yPercent: 0,
    opacity: 1,
    duration: 0.8,
    stagger: 0.012,
    ease: "power2.out",
    clearProps: "transform"
  });

  // 4. Slide up paragraph letters
  entryTl.to("#hero-paragraph .split-char", {
    y: 0,
    opacity: 1,
    duration: 0.6,
    stagger: 0.008,
    ease: "sine.out",
    clearProps: "transform"
  });

  // 5. Stagger buttons
  entryTl.to("#hero-actions .btn", {
    y: 0,
    opacity: 1,
    duration: 0.6,
    stagger: 0.15,
    ease: "power2.out"
  });
}



// Initialize matchMedia for responsive animations
let mm = gsap.matchMedia();

// Timeline items and cards selector
const timelineItems = gsap.utils.toArray(".timeline-item");
const processCards = gsap.utils.toArray(".process-card");

mm.add("(min-width: 992px) and (orientation: landscape)", () => {
  // Services Section: Scroll-driven horizontal scroll
  const servicesTrack = document.querySelector(".services-track");
  const servicesContainer = document.querySelector(".services-scroll-container");
  if (servicesTrack && servicesContainer) {
    gsap.to(servicesTrack, {
      x: () => -(servicesTrack.scrollWidth - servicesContainer.clientWidth),
      ease: "none",
      scrollTrigger: {
        trigger: "#services",
        start: "top top",
        end: () => `+=${servicesTrack.scrollWidth - servicesContainer.clientWidth}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        preventOverlaps: true,
        fastScrollEnd: true
      }
    });
  }

  // Desktop Setup: Set initial states
  gsap.set(".process-card:not(:first-child)", { opacity: 0, y: 60, pointerEvents: "none" });
  gsap.set(".process-card:first-child", { opacity: 1, y: 0, pointerEvents: "auto" });

  // Initial timeline items state (except the first active one)
  gsap.set(".timeline-item:not(:first-child)", { opacity: 0.3 });
  gsap.set(".timeline-item:not(:first-child) .timeline-number", { color: "#ffffff" });
  gsap.set(".timeline-item:not(:first-child) .timeline-label", { color: "rgba(255, 255, 255, 0.7)" });
  gsap.set(".timeline-item:not(:first-child) .timeline-dot", { backgroundColor: "transparent", boxShadow: "none" });

  // First timeline item state (active)
  gsap.set(".timeline-item:first-child", { opacity: 1 });
  gsap.set(".timeline-item:first-child .timeline-number", { color: "#b080ff" });
  gsap.set(".timeline-item:first-child .timeline-label", { color: "#ffffff" });
  gsap.set(".timeline-item:first-child .timeline-dot", {
    backgroundColor: "#b080ff",
    boxShadow: "0 0 8px #b080ff, 0 0 15px rgba(176, 128, 255, 0.6)"
  });

  // Create ScrollTrigger timeline
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#process",
      start: "top top+=100", // Start pinning when process header is near the top
      end: "+=2000",         // Duration of pin in scroll pixels
      pin: true,             // Pin the entire process section
      scrub: true,           // Instant catch-up
      invalidateOnRefresh: true, // Recalculate on window resize
      preventOverlaps: true,
      fastScrollEnd: true
    }
  });

  // Build timeline transitions for step 1 to 4
  const totalSteps = processCards.length;

  // Transition steps
  for (let i = 1; i < totalSteps; i++) {
    const prevCard = processCards[i - 1];
    const nextCard = processCards[i];
    const nextTimeline = timelineItems[i];
    const labelName = `step-${i}`;

    // Slide up and fade out previous card
    tl.to(prevCard, {
      opacity: 0,
      y: -60,
      pointerEvents: "none",
      duration: 0.5
    }, labelName);

    // Slide up and fade in next card (slightly offset to overlap beautifully)
    tl.to(nextCard, {
      opacity: 1,
      y: 0,
      pointerEvents: "auto",
      duration: 0.8
    }, `${labelName}+=0.2`);

    // Fade in next timeline nav (previous visited ones are left untouched so they stay active!)
    tl.to(nextTimeline, { opacity: 1, duration: 0.4 }, labelName);
    tl.to(nextTimeline.querySelector(".timeline-number"), { color: "#b080ff", duration: 0.4 }, labelName);
    tl.to(nextTimeline.querySelector(".timeline-label"), { color: "#ffffff", duration: 0.4 }, labelName);
    tl.to(nextTimeline.querySelector(".timeline-dot"), {
      backgroundColor: "#b080ff",
      boxShadow: "0 0 8px #b080ff, 0 0 15px rgba(176, 128, 255, 0.6)",
      duration: 0.4
    }, labelName);
  }

  // Handle timeline item clicks for smooth navigation
  timelineItems.forEach((item, index) => {
    item.addEventListener("click", () => {
      const start = tl.scrollTrigger.start;
      const end = tl.scrollTrigger.end;
      const scrollRange = end - start;
      const scrollPos = start + (scrollRange / (totalSteps - 1)) * index + 5; // Add offset to guarantee trigger is hit

      window.scrollTo({
        top: scrollPos,
        behavior: "smooth"
      });
    });
  });


});

mm.add("(max-width: 991.98px), (orientation: portrait)", () => {
  // Mobile / Tablet: Clear any leftover desktop inline styles from GSAP
  gsap.set(".process-card", { clearProps: "all" });
  gsap.set(".timeline-item", { clearProps: "all" });
  gsap.set(".timeline-number", { clearProps: "all" });
  gsap.set(".timeline-label", { clearProps: "all" });
  gsap.set(".timeline-dot", { clearProps: "all" });

  // Simple active indicators using IntersectionObserver for mobile
  const mobileObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const step = entry.target.getAttribute("data-step");

        const currentStepNum = parseInt(step);
        timelineItems.forEach(item => {
          const itemStepNum = parseInt(item.getAttribute("data-step"));
          if (itemStepNum <= currentStepNum) {
            item.classList.add("active");
          } else {
            item.classList.remove("active");
          }
        });
      }
    });
  }, {
    root: null,
    rootMargin: "-20% 0px -60% 0px",
    threshold: 0.1
  });

  processCards.forEach(card => {
    mobileObserver.observe(card);
  });

  // Support mobile timeline navigation clicks
  timelineItems.forEach(item => {
    item.addEventListener("click", function () {
      const step = this.getAttribute("data-step");
      const targetCard = document.getElementById(`process-card-${step}`);
      if (targetCard) {
        targetCard.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }
    });
  });
});

// ==========================================
// Glass Navbar Scrolled Class Handler
// ==========================================
window.addEventListener("scroll", () => {
  const nav = document.getElementById("custom-glass-nav");
  if (nav) {
    if (window.scrollY > 40) {
      nav.classList.add("navbar-scrolled");
    } else {
      nav.classList.remove("navbar-scrolled");
    }
  }
});

// ==========================================
// Custom Liquid Cursor Follower JavaScript Setup
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // Only initialize cursor on desktop devices with hover support
  const isDesktopCursor = window.innerWidth >= 992 && window.matchMedia("(hover: hover)").matches;
  if (!isDesktopCursor) return;

  // Create cursor follower elements dynamically
  const follower = document.createElement("div");
  follower.className = "custom-cursor-follower";
  const dot = document.createElement("div");
  dot.className = "custom-cursor-dot";
  document.body.appendChild(follower);
  document.body.appendChild(dot);

  // Set initial invisible states
  gsap.set([follower, dot], { opacity: 0 });

  // Use quickSetter for maximum coordinates performance
  const setFollowerX = gsap.quickSetter(follower, "x", "px");
  const setFollowerY = gsap.quickSetter(follower, "y", "px");
  const setDotX = gsap.quickSetter(dot, "x", "px");
  const setDotY = gsap.quickSetter(dot, "y", "px");

  let mouse = { x: 0, y: 0 };
  let followerPos = { x: 0, y: 0 };
  let hasMoved = false;

  // Track position
  window.addEventListener("mousemove", (e) => {
    if (!hasMoved) {
      // Show cursor on first movement
      gsap.set([follower, dot], { opacity: 1 });
      followerPos.x = e.clientX;
      followerPos.y = e.clientY;
      hasMoved = true;
    }

    mouse.x = e.clientX;
    mouse.y = e.clientY;

    // Move inner dot instantly
    setDotX(mouse.x);
    setDotY(mouse.y);
  });

  // Smoothly interpolate the outer follower on every animation frame (avoiding expensive tweens on mousemove)
  gsap.ticker.add(() => {
    if (!hasMoved) return;

    // Linearly interpolate the follower position towards the mouse position
    // Delta ratio adjusts the interpolation speed based on device refresh rate (e.g. 60Hz vs 120Hz)
    const ease = 0.15;
    const dt = 1.0 - Math.pow(1.0 - ease, gsap.ticker.deltaRatio());
    
    followerPos.x += (mouse.x - followerPos.x) * dt;
    followerPos.y += (mouse.y - followerPos.y) * dt;

    setFollowerX(followerPos.x);
    setFollowerY(followerPos.y);
  });

  // Fade out cursor when mouse leaves the window, restore on return
  document.addEventListener("mouseleave", () => {
    gsap.to([follower, dot], { opacity: 0, duration: 0.2 });
  });

  document.addEventListener("mouseenter", () => {
    gsap.to([follower, dot], { opacity: 1, duration: 0.2 });
  });

  // Selectors for interactive hover elements to expand the cursor
  const hoverSelectors = "a, button, input[type='submit'], .filter-btn, .faq-accordion-header, .services-large-card, .industry-card, .portfolio-large-card, .portfolio-grid-card, .info-box-card, .contact-card-glass, .process-timeline .timeline-item";

  // Event-delegated listeners to scale cursor components on hover
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(hoverSelectors)) {
      follower.classList.add("hovering");
      dot.classList.add("hovering");
    }
  });

  document.addEventListener("mouseout", (e) => {
    if (!e.target.closest(hoverSelectors)) {
      follower.classList.remove("hovering");
      dot.classList.remove("hovering");
    }
  });

  // ==========================================
  // Web3Forms AJAX Form Submissions Handlers
  // ==========================================

  // 1. Contact / Inquiry Forms - FORMSPREE
const contactForms = document.querySelectorAll(".js-contact-form");

contactForms.forEach(form => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('[type="submit"]');
    let originalBtnContent = "";

    if (submitBtn) {
      originalBtnContent = submitBtn.innerHTML;
      submitBtn.innerHTML = '<span class="ciz-btn-spinner">✦</span> Sending...';
      submitBtn.disabled = true;
    }

    const formData = new FormData(form);
    const loadingToast = showToast("Sending...", "Forwarding your inquiry to our studio...", "info");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: formData,
        headers: {
          "Accept": "application/json"
        }
      });

      loadingToast.classList.remove("show");
      setTimeout(() => loadingToast.remove(), 400);

      if (submitBtn) {
        submitBtn.innerHTML = originalBtnContent;
        submitBtn.disabled = false;
      }

      if (response.ok) {
        showToast("Success!", "Thank you! Your message has been sent successfully.", "success");
        form.reset();
      } else {
        const data = await response.json();
        showToast("Failed to Send", data.errors?.[0]?.message || "Something went wrong. Please try again.", "error");
      }
    } catch (error) {
      loadingToast.classList.remove("show");
      setTimeout(() => loadingToast.remove(), 400);

      if (submitBtn) {
        submitBtn.innerHTML = originalBtnContent;
        submitBtn.disabled = false;
      }

      showToast("Error", "Network connection error. Please try again.", "error");
      console.error(error);
    }
  });
});

  // 1. Contact / Inquiry Forms
  // const contactForms = document.querySelectorAll(".js-contact-form");
  // contactForms.forEach(form => {
  //   form.addEventListener("submit", (e) => {
  //     e.preventDefault();

  //     if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
  //       showToast("Configuration Error", "Please configure your Web3Forms Access Key in process.js", "error");
  //       return;
  //     }

      // Save submit button content and disable it
      // const submitBtn = form.querySelector('[type="submit"]');
      // let originalBtnContent = "";
      // if (submitBtn) {
      //   originalBtnContent = submitBtn.innerHTML;
      //   submitBtn.innerHTML = '<span class="ciz-btn-spinner">✦</span> Sending...';
      //   submitBtn.disabled = true;
      // // }

      // const formData = new FormData(form);
      // formData.append("access_key", WEB3FORMS_ACCESS_KEY);

      // const isIndexPage = window.location.pathname.endsWith("index.html") || window.location.pathname.endsWith("/") || window.location.pathname === "";
      // const subject = form.querySelector('[name="subject"]')?.value || (isIndexPage ? "Start a Project - Homepage Inquiry" : "New Studio Inquiry");
      // formData.append("subject", subject);
      // formData.append("from_name", "CIZ Studio Client");

      // const loadingToast = showToast("Sending...", "Forwarding your inquiry to our studio...", "info");

      // fetch("https://api.web3forms.com/submit", {
      //   method: "POST",
      //   body: formData
      // })
      //   .then(async (response) => {
      //     loadingToast.classList.remove("show");
      //     setTimeout(() => loadingToast.remove(), 400);

      //     if (submitBtn) {
      //       submitBtn.innerHTML = originalBtnContent;
      //       submitBtn.disabled = false;
      //     }

        //   if (response.ok) {
        //     showToast("Success!", "Thank you! Your message has been sent successfully. Our team will contact you within 24 hours.", "success");
        //     form.reset();
        //   } else {
        //     const json = await response.json();
        //     showToast("Failed to Send", json.message || "Something went wrong. Please try again later.", "error");
        //   }
        // })
        // .catch((err) => {
        //   loadingToast.classList.remove("show");
        //   setTimeout(() => loadingToast.remove(), 400);

  //         if (submitBtn) {
  //           submitBtn.innerHTML = originalBtnContent;
  //           submitBtn.disabled = false;
  //         }

  //         showToast("Error", "Network connection error. Please check your connectivity and try again.", "error");
  //       });
  //   });
  // });

  // 2. Newsletter Subscription Forms
  const newsletterForms = document.querySelectorAll(".js-newsletter-form");
  newsletterForms.forEach(form => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
        showToast("Configuration Error", "Please configure your Web3Forms Access Key in process.js", "error");
        return;
      }

      // Save submit button content and disable it
      const submitBtn = form.querySelector('[type="submit"]');
      let originalBtnContent = "";
      if (submitBtn) {
        originalBtnContent = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm text-info" role="status" aria-hidden="true" style="width: 1rem; height: 1rem; border-width: 0.15em;"></span>';
        submitBtn.disabled = true;
      }

      const formData = new FormData(form);
      formData.append("access_key", WEB3FORMS_ACCESS_KEY);
      formData.append("subject", "New Newsletter Subscription");
      formData.append("from_name", "CIZ Studio Newsletter");
      formData.append("message", `New subscriber: ${formData.get("email")} has subscribed to the CIZ Studio newsletter.`);

      const loadingToast = showToast("Subscribing...", "Adding your email to our newsletter list...", "info");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      })
        .then(async (response) => {
          loadingToast.classList.remove("show");
          setTimeout(() => loadingToast.remove(), 400);

          if (submitBtn) {
            submitBtn.innerHTML = originalBtnContent;
            submitBtn.disabled = false;
          }

          if (response.ok) {
            showToast("Subscribed!", "Thank you for subscribing to CIZ Studio newsletter!", "success");
            form.reset();
          } else {
            const json = await response.json();
            showToast("Subscription Failed", json.message || "Something went wrong. Please try again later.", "error");
          }
        })
        .catch((err) => {
          loadingToast.classList.remove("show");
          setTimeout(() => loadingToast.remove(), 400);

          if (submitBtn) {
            submitBtn.innerHTML = originalBtnContent;
            submitBtn.disabled = false;
          }

          showToast("Error", "Network connection error. Please try again.", "error");
        });
    });
  });
});

// ==========================================
// Portfolio Carousel Cards Height Equalizer
// ==========================================
function equalizePortfolioLargeCards() {
  const cards = document.querySelectorAll('.portfolio-large-card');
  if (cards.length === 0) return;

  // 1. Reset heights to allow natural content height calculation
  cards.forEach(card => {
    card.style.height = 'auto';
    const row = card.querySelector('.row');
    if (row) {
      row.style.height = 'auto';
    }
    const content = card.querySelector('.portfolio-content-wrapper');
    if (content) {
      content.style.height = 'auto';
    }
  });

  // 2. Temporarily display all carousel items to measure their natural height.
  // In Bootstrap Carousel, inactive items are display: none, which gives offsetHeight = 0.
  const carouselItems = document.querySelectorAll('#portfolioCarousel .carousel-item');
  const originalStyles = [];

  carouselItems.forEach(item => {
    originalStyles.push({
      element: item,
      display: item.style.display,
      position: item.style.position,
      visibility: item.style.visibility,
      opacity: item.style.opacity
    });

    // Force visible for measurement without rendering on screen
    item.style.setProperty('display', 'block', 'important');
    item.style.position = 'absolute';
    item.style.visibility = 'hidden';
    item.style.opacity = '0';
  });

  // 3. Find the maximum height
  let maxHeight = 0;
  cards.forEach(card => {
    const height = card.offsetHeight;
    if (height > maxHeight) {
      maxHeight = height;
    }
  });

  // 4. Restore original styles
  originalStyles.forEach(style => {
    style.element.style.display = style.display;
    style.element.style.position = style.position;
    style.element.style.visibility = style.visibility;
    style.element.style.opacity = style.opacity;
  });

  // 5. Apply the maximum height to all cards
  const isDesktop = window.innerWidth >= 992;
  const baseMinHeight = isDesktop ? 400 : 0; // Maintain premium size on desktop
  const targetHeight = Math.max(maxHeight, baseMinHeight);

  cards.forEach(card => {
    card.style.height = targetHeight + 'px';
    const row = card.querySelector('.row');
    if (row) {
      row.style.height = '100%';
    }
    const content = card.querySelector('.portfolio-content-wrapper');
    if (content) {
      content.style.height = '100%';
    }
  });

  // 6. Refresh ScrollTrigger because changing card heights shifts content layout below it!
  if (window.ScrollTrigger) {
    ScrollTrigger.refresh();
  }
}

// Register event listeners
document.addEventListener('DOMContentLoaded', equalizePortfolioLargeCards);
window.addEventListener('load', equalizePortfolioLargeCards);
window.addEventListener('resize', equalizePortfolioLargeCards);

// ==========================================
// Enhanced Footer Dynamic Interactivity
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // 1. Ahmedabad, India Local Time Tracker (IST)
  function updateAhmedabadTime() {
    const timeElements = document.querySelectorAll(".js-footer-time");
    if (timeElements.length === 0) return;
    
    // Create formatter for Asia/Kolkata (Ahmedabad) timezone
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });
    
    const formatted = formatter.format(new Date());
    timeElements.forEach(el => {
      el.textContent = formatted + " IST";
    });
  }
  
  // Initial run and interval
  updateAhmedabadTime();
  setInterval(updateAhmedabadTime, 1000);

  // 2. Smooth Scroll to Top Button Action
  const scrollTopButtons = document.querySelectorAll(".js-scroll-top");
  scrollTopButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      // If Lenis is active globally as window.lenis or lenis, use it
      if (window.lenis) {
        window.lenis.scrollTo(0);
      } else if (typeof lenis !== 'undefined') {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }
    });
  });

  // 3. GSAP ScrollTrigger Animations for Footer
  if (window.gsap && window.ScrollTrigger) {
    // Stagger animation for the giant footer brand banner
    gsap.from(".footer-brand-showcase .text-fade", {
      scrollTrigger: {
        trigger: ".footer-wrapper",
        start: "top 95%",
        toggleActions: "play none none reverse"
      },
      opacity: 0,
      scale: 0.85,
      y: 40,
      stagger: 0.1,
      duration: 1,
      ease: "power3.out"
    });

    gsap.from(".footer-brand-showcase .text-main", {
      scrollTrigger: {
        trigger: ".footer-wrapper",
        start: "top 95%",
        toggleActions: "play none none reverse"
      },
      opacity: 0,
      scale: 0.7,
      duration: 1.2,
      ease: "elastic.out(1, 0.75)"
    });

    gsap.from(".footer-top .footer-col", {
      scrollTrigger: {
        trigger: ".footer-top",
        start: "top 90%",
        toggleActions: "play none none reverse"
      },
      opacity: 0,
      y: 50,
      stagger: 0.12,
      duration: 0.8,
      ease: "power2.out"
    });

    gsap.from(".footer-bottom", {
      scrollTrigger: {
        trigger: ".footer-bottom",
        start: "top 98%",
        toggleActions: "play none none reverse"
      },
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: "power2.out"
    });
  }
});

// Dynamic WhatsApp Float Button Insertion
document.addEventListener("DOMContentLoaded", () => {
  const waButton = document.createElement("a");
  waButton.href = "https://wa.me/919999999999?text=Hello%20CIZ%20Studio!%20I'd%20like%20to%20inquire%20about%20your%20services.";
  waButton.className = "whatsapp-float";
  waButton.target = "_blank";
  waButton.rel = "noopener noreferrer";
  waButton.setAttribute("aria-label", "Chat on WhatsApp");
  waButton.innerHTML = `
    <div class="whatsapp-tooltip">Chat with us</div>
    <i class="bi bi-whatsapp"></i>
  `;
  document.body.appendChild(waButton);
});


