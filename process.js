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

  // Split button texts for hover animation
  splitTextIntoLetters(".btn-contact");
  splitTextIntoLetters(".btn-hero-primary");
  splitTextIntoLetters(".btn-hero-secondary");
  splitTextIntoLetters(".btn-view-project");
  splitTextIntoLetters(".btn-submit-contact");

  const isDesktop = window.innerWidth >= 992;

  if (isDesktop) {
    // Set initial invisible states immediately on load to prevent any flash of content
    gsap.set("#custom-glass-nav", { y: -400, opacity: 0 });
    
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
    gsap.set([".contact-card-glass", ".cta-feature-item"], { y: 60, scale: 0.95, opacity: 0 });

    // Setup ScrollTrigger animations for all other sections
    setupSectionScrollAnimation("#services", "#services-badge", "#services-heading", "#services-paragraph", ".services-large-card");
    setupSectionScrollAnimation("#process", "#process-badge", "#process-heading", "#process-paragraph");
    setupSectionScrollAnimation("#industries", "#industries-badge", "#industries-heading", "#industries-paragraph", ".industry-card", "flip");
    setupSectionScrollAnimation("#portfolio", "#portfolio-badge", ".portfolio-section-title", null, ".portfolio-large-card");
    setupSectionScrollAnimation("#about", "#about .badge-glassmorphism", "#about h2.leading-tight", "#about .text-secondary.fs-5", ".contact-card-glass, .cta-feature-item");

    // Setup stats counter animation
    setupStatsCounterAnimation();

    // Sort and refresh triggers to sync everything correctly
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  const preloader = document.getElementById("preloader");
  const percentText = document.querySelector(".preloader-percent");
  const progressBar = document.querySelector(".preloader-line");
  const letters = document.querySelectorAll(".preloader-brand .letter");
  const preloaderIcon = document.querySelector(".preloader-icon");
  const preloaderCard = document.querySelector(".glassmorphism-preloader");

  // Create preloader timeline
  const loadTl = gsap.timeline({
    onComplete: () => {
      // Remove preloader from view and interaction
      if (preloader) {
        preloader.style.display = "none";
      }
      document.body.classList.remove("loading");
      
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

  // 4. Interpolate progress value and bar width
  const counterVal = { value: 0 };
  loadTl.to(counterVal, {
    value: 100,
    duration: 2.0,
    ease: "power2.out",
    onUpdate: () => {
      const current = Math.round(counterVal.value);
      if (percentText) percentText.textContent = `${current}%`;
      if (progressBar) progressBar.style.width = `${current}%`;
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
    ease: "power3.inOut"
  }, "-=0.2");

  // Handle smooth scrolling for all anchor links using Lenis (replaces CSS smooth scrolling which glitches ScrollTrigger)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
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

mm.add("(min-width: 992px)", () => {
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

mm.add("(max-width: 991.98px)", () => {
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
    item.addEventListener("click", function() {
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

