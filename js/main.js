/* ==========================================================================
   Salim Ali & Mirfa — Wedding Invitation Interactions
   ========================================================================== */

(function () {
  "use strict";

  const WEDDING_TARGET_ISO = "2026-12-29T11:00:00+05:30";

  const envelopeOverlay = document.getElementById("envelope-overlay");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const skipEnvelopeBtn = document.getElementById("skip-envelope-btn");
  const reopenEnvelopeBtn = document.getElementById("reopen-envelope-btn");
  const heroSection = document.getElementById("hero");
  const addCalendarBtn = document.getElementById("add-calendar-btn");
  const toastEl = document.getElementById("toast");
  const bgMusic = document.getElementById("bg-music");

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  let isOpened = false;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     1. Toast Helper
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     2. Background Song & Envelope Open / Reopen Flow
     ------------------------------------------------------------------------ */
  function startMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.85;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  function stopMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    bgMusic.currentTime = 0;
  }

  document.addEventListener("visibilitychange", () => {
    if (!bgMusic || !isOpened) return;
    if (document.hidden) {
      bgMusic.pause();
    } else {
      startMusic();
    }
  });

  function openInvitation() {
    if (isOpened) return;
    isOpened = true;
    startMusic();

    envelopeOverlay.classList.add("is-opening");
    document.body.classList.remove("envelope-locked");
    window.scrollTo({ top: 0, behavior: "instant" });

    // Staggered reveal of Hero Arch text just like the reference recording
    setTimeout(() => {
      heroSection.classList.add("is-revealed");
    }, 320);
  }

  function reopenEnvelope() {
    isOpened = false;
    stopMusic();
    window.scrollTo({ top: 0, behavior: "smooth" });
    heroSection.classList.remove("is-revealed");
    envelopeOverlay.classList.remove("is-opening");
    document.body.classList.add("envelope-locked");
  }

  waxSealBtn?.addEventListener("click", openInvitation);
  skipEnvelopeBtn?.addEventListener("click", openInvitation);
  reopenEnvelopeBtn?.addEventListener("click", reopenEnvelope);

  /* ------------------------------------------------------------------------
     4. Floating Gold Dust Particles
     ------------------------------------------------------------------------ */
  function initParticlesCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    const count = canvas.id === "envelope-particles" ? 38 : 32;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnParticle(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + Math.random() * 20,
        r: 0.7 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.14 + Math.random() * 0.34),
        alpha: 0.18 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      };
    }

    resize();
    particles = Array.from({ length: count }, () => spawnParticle(true));

    window.addEventListener("resize", resize);

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.025;

        if (p.y < -12 || p.x < -12 || p.x > width + 12) {
          particles[i] = spawnParticle(false);
          continue;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 200, 134, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  document.querySelectorAll("canvas.particles-canvas, canvas.section-particles").forEach(initParticlesCanvas);

  /* ------------------------------------------------------------------------
     5. Scroll Reveal & Active Navbar Tracking
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal-item");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => revealObs.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     6. Live Countdown (Target: 29 Dec 2026 11:00 AM IST)
     ------------------------------------------------------------------------ */
  const targetMs = new Date(WEDDING_TARGET_ISO).getTime();

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetMs - now);

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMinutes) cdMinutes.textContent = pad2(minutes);
    if (cdSeconds) cdSeconds.textContent = pad2(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     7. Add to Calendar (.ics Download)
     ------------------------------------------------------------------------ */
  addCalendarBtn?.addEventListener("click", () => {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Salim Ali & Mirfa//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:salim-ali-mirfa-20261229@wedding",
      "DTSTAMP:20261221T080000Z",
      "DTSTART:20261229T053000Z",
      "DTEND:20261229T093000Z",
      "SUMMARY:Wedding Ceremony — Salim Ali & Mirfa",
      "DESCRIPTION:With the blessings of Almighty Allah, we invite you to the wedding ceremony of Salim Ali & Mirfa.",
      "LOCATION:Hayath Auditorium, Cherumukk, Malappuram, Kerala 676306",
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Salim-Ali-Mirfa-Wedding.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast("Calendar invite saved — 29 Dec 2026");
  });
})();
