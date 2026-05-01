(function () {
  "use strict";

  var header = document.getElementById("siteHeader");
  var menuToggle = document.getElementById("menuToggle");
  var mobileNav = document.getElementById("mobileNav");
  var megaParents = document.querySelectorAll(".has-mega");

  function setHeaderScrolled() {
    if (!header) return;
    var y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle("is-scrolled", y > 24);
  }

  setHeaderScrolled();
  window.addEventListener("scroll", setHeaderScrolled, { passive: true });

  function closeMobileMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "메뉴 열기");
  }

  function openMobileMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "메뉴 닫기");
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var open = menuToggle.getAttribute("aria-expanded") === "true";
      if (open) closeMobileMenu();
      else openMobileMenu();
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileMenu();
    });
  }

  function updateMegaOpenState() {
    if (!header) return;
    var mq = window.matchMedia("(min-width: 1024px)");
    if (!mq.matches) {
      header.classList.remove("is-mega-open");
      return;
    }
    var anyOpen = Array.prototype.some.call(megaParents, function (el) {
      return el.matches(":hover") || el.contains(document.activeElement);
    });
    header.classList.toggle("is-mega-open", anyOpen);
  }

  megaParents.forEach(function (parent) {
    parent.addEventListener("mouseenter", updateMegaOpenState);
    parent.addEventListener("mouseleave", function () {
      requestAnimationFrame(updateMegaOpenState);
    });
    parent.addEventListener("focusin", updateMegaOpenState);
    parent.addEventListener("focusout", function () {
      requestAnimationFrame(updateMegaOpenState);
    });
  });

  window.addEventListener("resize", updateMegaOpenState);

  var heroEl = document.querySelector(".hero-swiper");
  if (heroEl && typeof Swiper !== "undefined") {
    new Swiper(".hero-swiper", {
      loop: true,
      speed: 900,
      effect: "fade",
      fadeEffect: { crossFade: true },
      autoplay: {
        delay: 5200,
        disableOnInteraction: false,
      },
      pagination: {
        el: ".hero-pagination",
        clickable: true,
      },
      navigation: {
        nextEl: ".hero-next",
        prevEl: ".hero-prev",
      },
    });
  }

  var familySelect = document.getElementById("familySite");
  if (familySelect) {
    familySelect.addEventListener("change", function () {
      var v = familySelect.value;
      if (v) window.location.href = v;
    });
  }
})();
