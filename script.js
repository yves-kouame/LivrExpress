document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-links a");

  const orderModal = document.getElementById("orderModal");
  const closeModalBtn = document.getElementById("closeModal");
  const modalTriggers = document.querySelectorAll("[data-open-modal]");
  const offerSelect = document.getElementById("offerSelect");
  const orderForm = document.getElementById("orderForm");
  const formFeedback = document.getElementById("formFeedback");
  const currentYearEl = document.getElementById("currentYear");

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // Ombre du header au défilement
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  // Menu mobile responsive
  const toggleMenu = (forceOpen) => {
    if (!menuToggle || !mainNav) return;
    const isOpen = typeof forceOpen === "boolean"
      ? forceOpen
      : !mainNav.classList.contains("open");

    mainNav.classList.toggle("open", isOpen);
    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  };

  if (menuToggle) {
    menuToggle.addEventListener("click", () => toggleMenu());
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMenu(false));
  });

  // Apparition fluide des sections au scroll
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  // Modale de commande
  const openModal = (selectedOffer) => {
    if (!orderModal) return;
    if (selectedOffer && offerSelect) {
      offerSelect.value = selectedOffer;
    }
    if (formFeedback) {
      formFeedback.textContent = "";
      formFeedback.className = "form-feedback";
    }
    orderModal.classList.add("open");
    orderModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    toggleMenu(false);

    const firstField = document.getElementById("pickupZone");
    if (firstField) {
      setTimeout(() => firstField.focus(), 120);
    }
  };

  const closeModal = () => {
    if (!orderModal) return;
    orderModal.classList.remove("open");
    orderModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  modalTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const offer = trigger.getAttribute("data-open-modal");
      openModal(offer);
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  if (orderModal) {
    orderModal.addEventListener("click", (event) => {
      if (event.target === orderModal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (orderModal && orderModal.classList.contains("open")) {
        closeModal();
      } else if (mainNav && mainNav.classList.contains("open")) {
        toggleMenu(false);
      }
    }
  });

  // Validation et soumission du formulaire de course
  if (orderForm && formFeedback) {
    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const pickup = document.getElementById("pickupZone").value.trim();
      const dropoff = document.getElementById("dropoffZone").value.trim();
      const phone = document.getElementById("customerPhone").value.trim();
      const offer = offerSelect ? offerSelect.value : "Standard Ville";

      if (!pickup || !dropoff) {
        formFeedback.textContent = "Veuillez sélectionner la commune de départ et celle d'arrivée.";
        formFeedback.className = "form-feedback error";
        return;
      }

      const digitsCount = phone.replace(/\D/g, "").length;
      if (digitsCount < 8) {
        formFeedback.textContent = "Veuillez saisir un numéro de téléphone valide (ex. +225 07 00 00 00 00).";
        formFeedback.className = "form-feedback error";
        return;
      }

      formFeedback.textContent =
        `Demande enregistrée (${offer}) : ${pickup} → ${dropoff}. Un coursier LivrExpress vous appelle au ${phone} sous 5 min.`;
      formFeedback.className = "form-feedback success";
      orderForm.reset();
      if (offerSelect) {
        offerSelect.value = offer;
      }
    });
  }
});
