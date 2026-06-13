// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// ==========================================
// Text Splitting Utilities (Monospace/Words/Letters wrapping)
// ==========================================
function splitTextIntoLetters(selector) {
  const elements = document.querySelectorAll(selector);
  elements.forEach(element => {
    splitElementNode(element);
  });
}

function splitElementNode(node) {
  const children = Array.from(node.childNodes);
  
  children.forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) {
      // Normalize whitespace: collapse consecutive spaces/newlines and trim edges
      const cleanText = child.textContent.replace(/\s+/g, " ").trim();
      if (cleanText === "") return;
      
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
      splitElementNode(child);
    }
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

  // Set initial invisible states immediately on load to prevent any flash of content
  gsap.set("#custom-glass-nav", { y: -400, opacity: 0 });
  gsap.set("#hero-badge", { scale: 0.8, opacity: 0 });
  gsap.set("#hero-heading", { y: 0, opacity: 1 });
  gsap.set("#hero-heading .split-char", { yPercent: 100 });
  gsap.set("#hero-paragraph", { y: 0, opacity: 1 });
  gsap.set("#hero-paragraph .split-char", { y: 40, color: "#00FF66", opacity: 0 });
  gsap.set("#hero-actions .btn", { y: 25, opacity: 0 });

  // Setup ScrollTrigger for non-hero main headings
  const otherHeadings = [
    "#services-heading",
    "#process-heading",
    "#industries-heading",
    ".portfolio-section-title",
    "#about h2.leading-tight"
  ];

  otherHeadings.forEach(selector => {
    const el = document.querySelector(selector);
    if (!el) return;

    // Set initial state of letters to hidden/translated down
    gsap.set(el.querySelectorAll(".split-char"), { yPercent: 100 });
    gsap.set(el, { opacity: 1, y: 0 }); // ensure parent matches visibility

    gsap.to(el.querySelectorAll(".split-char"), {
      scrollTrigger: {
        trigger: el,
        start: "top bottom-=80px",
        toggleActions: "play none none none"
      },
      yPercent: 0,
      duration: 0.85,
      stagger: 0.015,
      ease: "power3.out",
      clearProps: "transform"
    });
  });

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
      
      // Play page entry animation
      playEntryAnimation();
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
});

function playEntryAnimation() {
  const entryTl = gsap.timeline({
    onComplete: () => {
      // Refresh ScrollTrigger to ensure correct offsets after layout rendering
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
    duration: 0.85,
    stagger: 0.015,
    ease: "power2.out",
    clearProps: "transform"
  });

  // 4. Slide up paragraph letters with color fade (sine.out stagger)
  entryTl.to("#hero-paragraph .split-char", {
    y: 0,
    color: "#8c8c9e",
    opacity: 1,
    duration: 0.6,
    stagger: { each: 0.012, from: "start" },
    ease: "sine.out",
    clearProps: "transform,color"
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
  // Desktop Setup: Set initial states without y offset
  gsap.set(".process-card:not(:first-child)", { opacity: 0, y: 0, pointerEvents: "none" });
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
      scrub: 0.5,            // Smooth animation scrub
      invalidateOnRefresh: true, // Recalculate on window resize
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

    // Fade out previous card (stay in place, y: 0)
    tl.to(prevCard, {
      opacity: 0,
      y: 0,
      pointerEvents: "none",
      duration: 1
    }, labelName);

    // Fade in next card (stay in place, y: 0)
    tl.to(nextCard, {
      opacity: 1,
      y: 0,
      pointerEvents: "auto",
      duration: 1
    }, labelName);

    // Fade in next timeline nav (previous visited ones are left untouched so they stay active!)
    tl.to(nextTimeline, { opacity: 1, duration: 0.5 }, labelName);
    tl.to(nextTimeline.querySelector(".timeline-number"), { color: "#b080ff", duration: 0.5 }, labelName);
    tl.to(nextTimeline.querySelector(".timeline-label"), { color: "#ffffff", duration: 0.5 }, labelName);
    tl.to(nextTimeline.querySelector(".timeline-dot"), { 
      backgroundColor: "#b080ff", 
      boxShadow: "0 0 8px #b080ff, 0 0 15px rgba(176, 128, 255, 0.6)", 
      duration: 0.5 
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

