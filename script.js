document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "554932231374";

  // 1. Dynamic footer year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Sticky header elevation on scroll
  const header = document.getElementById("header");
  const handleHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 24);
  };
  handleHeaderScroll();
  window.addEventListener("scroll", handleHeaderScroll, { passive: true });

  // 3. Mobile navigation drawer
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");

  if (mobileMenuBtn && mobileNav) {
    const closeMenu = () => {
      mobileMenuBtn.classList.remove("open");
      mobileNav.classList.remove("open");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      mobileNav.setAttribute("aria-hidden", "true");
    };

    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      mobileMenuBtn.classList.toggle("open", isOpen);
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
      mobileNav.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // 4. Scroll Reveal (staggered fade-up via IntersectionObserver)
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  // 5. Menu category filter + Jump-to-filter links from Services
  const filterButtons = document.querySelectorAll(".filter-btn");
  const menuCards = document.querySelectorAll(".menu-card");

  const applyFilter = (filter) => {
    filterButtons.forEach((b) => {
      const isActive = b.dataset.filter === filter;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });

    menuCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !matches);
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
  });

  document.querySelectorAll("[data-jump-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      applyFilter(link.dataset.jumpFilter);
    });
  });

  // 6. Interactive Order Builder (Encomendas com Valores -> WhatsApp)
  const orderState = new Map();
  const orderBar = document.getElementById("orderBar");
  const orderCountEl = document.getElementById("orderCount");
  const orderTotalEl = document.getElementById("orderTotal");
  const orderWhatsAppBtn = document.getElementById("orderWhatsAppBtn");
  const orderClearBtn = document.getElementById("orderClearBtn");

  const formatBRL = (value) =>
    value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const updateOrderUI = () => {
    let totalItems = 0;
    let totalPrice = 0;
    const lines = [];

    orderState.forEach((item) => {
      if (item.qty > 0) {
        const subtotal = item.qty * item.price;
        totalItems += item.qty;
        totalPrice += subtotal;
        lines.push(`• ${item.qty}x ${item.name} — ${formatBRL(subtotal)}`);
      }
    });

    const hasItems = totalItems > 0;
    if (orderBar) {
      orderBar.classList.toggle("visible", hasItems);
      orderBar.setAttribute("aria-hidden", String(!hasItems));
    }
    document.body.classList.toggle("has-order", hasItems);

    if (orderCountEl) {
      orderCountEl.textContent =
        totalItems === 1 ? "1 item" : `${totalItems} itens`;
    }
    if (orderTotalEl) {
      orderTotalEl.textContent = formatBRL(totalPrice);
    }

    if (orderWhatsAppBtn && hasItems) {
      const message = [
        "Olá, Pan Di Amore! Gostaria de fazer a seguinte encomenda:",
        "",
        ...lines,
        "",
        `*Total estimado: ${formatBRL(totalPrice)}*`,
        "",
        "Podem confirmar a disponibilidade e o horário de retirada?",
      ].join("\n");

      orderWhatsAppBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        message
      )}`;
    }
  };

  menuCards.forEach((card) => {
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = parseFloat(card.dataset.price || "0");

    const addBtn = card.querySelector(".add-item-btn");
    const minusBtn = card.querySelector(".qty-minus");
    const plusBtn = card.querySelector(".qty-plus");
    const qtyValueEl = card.querySelector(".qty-value");

    const setQty = (newQty) => {
      const qty = Math.max(0, newQty);
      if (qty === 0) {
        orderState.delete(id);
        card.classList.remove("selected");
      } else {
        orderState.set(id, { id, name, price, qty });
        card.classList.add("selected");
      }
      if (qtyValueEl) qtyValueEl.textContent = String(qty);
      updateOrderUI();
    };

    if (addBtn) addBtn.addEventListener("click", () => setQty(1));
    if (plusBtn) {
      plusBtn.addEventListener("click", () => {
        const current = orderState.get(id)?.qty || 0;
        setQty(current + 1);
      });
    }
    if (minusBtn) {
      minusBtn.addEventListener("click", () => {
        const current = orderState.get(id)?.qty || 0;
        setQty(current - 1);
      });
    }
  });

  if (orderClearBtn) {
    orderClearBtn.addEventListener("click", () => {
      orderState.clear();
      menuCards.forEach((card) => {
        card.classList.remove("selected");
        const qtyValueEl = card.querySelector(".qty-value");
        if (qtyValueEl) qtyValueEl.textContent = "0";
      });
      updateOrderUI();
    });
  }

  // 7. Horizontal Gallery Carousel Controls
  const carouselTrack = document.getElementById("carouselTrack");
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");

  if (carouselTrack && prevBtn && nextBtn) {
    const scrollAmount = () => Math.max(carouselTrack.clientWidth * 0.75, 280);

    prevBtn.addEventListener("click", () => {
      carouselTrack.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
    });

    nextBtn.addEventListener("click", () => {
      carouselTrack.scrollBy({ left: scrollAmount(), behavior: "smooth" });
    });
  }

  // 8. Lightbox Modal for Gallery Photos
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  const openLightbox = (src, alt, caption) => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || "";
    lightboxCaption.textContent = caption || alt || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".carousel-item").forEach((item) => {
    item.addEventListener("click", () => {
      const img = item.querySelector("img");
      if (!img) return;
      openLightbox(img.src, img.alt, item.dataset.caption);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });
});
