document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const topAuthBtn = document.getElementById("topAuthBtn");
  const topWelcome = document.getElementById("topWelcome");
  const welcomeSubtitle = document.getElementById("welcomeSubtitle");
  const scrollProgress = document.getElementById("scrollProgress");
  const hero = document.querySelector(".hero");
  const heroContent = document.querySelector(".hero-content");
  const stickyNav = document.getElementById("stickyNav");
  const allNavLinks = document.querySelectorAll(".sticky-nav a");
  const sections = document.querySelectorAll("header[id], section[id], #commissions");
  const revealElements = document.querySelectorAll(".reveal");
  const tiltCards = document.querySelectorAll(".tilt-card");
  const canvas = document.getElementById("bg-particles");

  // 0. Dark Mode Toggle & Saved Preference
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    root.setAttribute("data-theme", "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", nextTheme);
      localStorage.setItem("theme", nextTheme);
    });
  }

  // Signed-In User Greeting ("Welcome (username)" in top-left) + Logout Button (top-right)
  const loggedInUser = localStorage.getItem("portfolioUser");
  if (loggedInUser) {
    if (welcomeSubtitle) welcomeSubtitle.hidden = true;

    if (topWelcome) {
      topWelcome.textContent = `Welcome ${loggedInUser}`;
      topWelcome.hidden = false;
    }

    if (topAuthBtn) {
      topAuthBtn.textContent = "LOGOUT";
      topAuthBtn.href = "#logout";
      topAuthBtn.title = `Signed in as ${loggedInUser} — Click to log out`;
      topAuthBtn.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.removeItem("portfolioUser");
        window.location.reload();
      });
    }
  } else {
    if (welcomeSubtitle) welcomeSubtitle.hidden = false;
    if (topWelcome) {
      topWelcome.textContent = "";
      topWelcome.hidden = true;
    }
  }

  // 1. Hero Entrance Animation
  if (heroContent) {
    heroContent.style.opacity = "0";
    heroContent.style.transform = "translateY(18px)";
    heroContent.style.transition = "opacity 0.9s ease-out, transform 0.9s ease-out";

    requestAnimationFrame(() => {
      heroContent.style.opacity = "1";
      heroContent.style.transform = "translateY(0)";
    });
  }

  // 2. Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el, index) => {
    el.style.transitionDelay = `${(index % 4) * 85}ms`;
    revealObserver.observe(el);
  });

  // 3. Throttled Scroll Effects: Sticky Nav Elevation, Parallax, Progress Bar & Active Link
  let scrollTicking = false;

  const updateScrollEffects = () => {
    const scrollY = window.scrollY;
    const heroHeight = hero ? hero.offsetHeight : 600;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }

    if (stickyNav) {
      stickyNav.classList.toggle("scrolled", scrollY > 40);
    }

    if (heroContent && scrollY < heroHeight) {
      const progress = scrollY / heroHeight;
      heroContent.style.transform = `translateY(${scrollY * 0.25}px)`;
      heroContent.style.opacity = `${Math.max(0, 1 - progress * 1.25)}`;
    }

    let currentId = "home";
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - 220) {
        currentId = sec.getAttribute("id");
      }
    });

    allNavLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        link.classList.toggle("active", href === `#${currentId}`);
      }
    });

    scrollTicking = false;
  };

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollEffects);
      scrollTicking = true;
    }
  }, { passive: true });

  // 4. Subtle 3D Pointer Tilt on Cards
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 7).toFixed(2);
      const rotateY = (x * 7).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // 5. Floating 4-Point Diamond & Dust Particles
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: width / 2, y: height / 2 };

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    document.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 4 + 2,
      speedY: -(Math.random() * 0.35 + 0.12),
      speedX: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.35 + 0.1,
      pulseSpeed: Math.random() * 0.02 + 0.005,
      phase: Math.random() * Math.PI * 2,
      isDiamond: Math.random() > 0.45
    }));

    function getParticleColor(alpha) {
      const isDark = root.getAttribute("data-theme") === "dark";
      return isDark
        ? `rgba(238, 242, 245, ${alpha})`
        : `rgba(11, 28, 38, ${alpha})`;
    }

    function drawDiamond(x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = getParticleColor(alpha);
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.4);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, size * 1.4);
      ctx.lineTo(-size, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.phase += p.pulseSpeed;

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120 && dist > 0) {
          p.x += (dx / dist) * 0.7;
          p.y += (dy / dist) * 0.7;
        }

        if (p.y < -20) p.y = height + 20;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const currentAlpha = p.opacity * (0.65 + 0.35 * Math.sin(p.phase));

        if (p.isDiamond) {
          drawDiamond(p.x, p.y, p.size, currentAlpha);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = getParticleColor(currentAlpha * 0.8);
          ctx.fill();
        }
      });

      requestAnimationFrame(animate);
    }

    animate();
  }

  // 6. Blur-to-Sharp Gallery Carousel & Lightbox Preview
  const slides = Array.from(document.querySelectorAll(".art-slide"));
  const prevArtBtn = document.getElementById("prevArtBtn");
  const nextArtBtn = document.getElementById("nextArtBtn");
  const galleryCounter = document.getElementById("galleryCounter");
  const galleryViewport = document.getElementById("galleryViewport");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxArtist = document.getElementById("lightboxArtist");
  const lightboxClose = document.getElementById("lightboxClose");

  let currentSlide = 0;

  function showSlide(nextIndex) {
    if (!slides.length) return;
    const total = slides.length;
    const targetIndex = (nextIndex + total) % total;
    if (targetIndex === currentSlide) return;

    const oldSlide = slides[currentSlide];
    const newSlide = slides[targetIndex];

    oldSlide.classList.remove("active");
    oldSlide.classList.add("leaving");
    setTimeout(() => {
      oldSlide.classList.remove("leaving");
    }, 750);

    newSlide.classList.remove("leaving");
    newSlide.classList.add("active");

    currentSlide = targetIndex;
    if (galleryCounter) {
      galleryCounter.textContent = `${currentSlide + 1} / ${total}`;
    }
  }

  if (prevArtBtn) {
    prevArtBtn.addEventListener("click", () => showSlide(currentSlide - 1));
  }

  if (nextArtBtn) {
    nextArtBtn.addEventListener("click", () => showSlide(currentSlide + 1));
  }

  // Touch swipe support for mobile
  let touchStartX = 0;
  if (galleryViewport) {
    galleryViewport.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    galleryViewport.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 40) {
        showSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
      }
    }, { passive: true });

    // Click active slide to open Lightbox
    galleryViewport.addEventListener("click", () => {
      const activeSlide = slides[currentSlide];
      if (!activeSlide || !lightbox) return;
      const img = activeSlide.querySelector("img");
      const title = activeSlide.querySelector("h4");
      const desc = activeSlide.querySelector("p");

      lightboxImg.src = img ? img.src : "";
      lightboxImg.alt = img ? img.alt : "";
      lightboxTitle.textContent = title ? title.textContent : "";
      lightboxArtist.textContent = desc ? desc.textContent : "";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  }

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Keyboard navigation for gallery & lightbox
  document.addEventListener("keydown", (e) => {
    if (lightbox && lightbox.classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    if (e.key === "ArrowLeft") showSlide(currentSlide - 1);
    if (e.key === "ArrowRight") showSlide(currentSlide + 1);
  });
});