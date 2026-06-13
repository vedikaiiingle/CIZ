// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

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

