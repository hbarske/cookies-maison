(() => {
  const WHATSAPP_NUMBER = "41799381168";
  const ORDER_EMAIL = "commandes@cookiesmaison.ch";

  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const form = document.getElementById("order-form");
  const status = document.getElementById("form-status");
  const year = document.getElementById("year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });
  }

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const portionLabel = (value) => {
    switch (value) {
      case "2":
        return "Sachet de 2";
      case "5":
        return "Sachet de 5";
      case "10":
        return "Sachet de 10";
      case "plus":
        return "Plus (à préciser)";
      default:
        return "Par pièce";
    }
  };

  const buildMessage = (data) => {
    const lines = [
      "Bonjour Cookies Maison,",
      "",
      "Je souhaite commander des cookies (Genève).",
      `Nom : ${data.name}`,
    ];

    if (data.phone) lines.push(`Téléphone : ${data.phone}`);

    lines.push(
      `Mode : ${data.mode === "livraison" ? "Livraison à Genève" : "Retrait à Genève"}`,
      `Portion : ${portionLabel(data.portion)}`,
      ""
    );

    const items = [];
    if (data.qty_chocolat > 0) items.push(`- Cookie Chocolat Intense : ${data.qty_chocolat}`);
    if (data.qty_avoine > 0) items.push(`- Cookie Avoine & Raisins : ${data.qty_avoine}`);
    if (data.qty_citron > 0) items.push(`- Cookie Agrume Citron : ${data.qty_citron}`);
    if (data.qty_orange > 0) items.push(`- Cookie Agrume Orange : ${data.qty_orange}`);

    if (items.length) {
      lines.push("Commande :", ...items);
    } else {
      lines.push("Quantités : à préciser ensemble.");
    }

    if (data.message) {
      lines.push("", `Message : ${data.message}`);
    }

    lines.push("", "Merci !");
    return lines.join("\n");
  };

  const readForm = (formEl) => {
    const fd = new FormData(formEl);
    return {
      name: String(fd.get("name") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      mode: String(fd.get("mode") || "retrait"),
      portion: String(fd.get("portion") || "piece"),
      message: String(fd.get("message") || "").trim(),
      qty_chocolat: Number(fd.get("qty_chocolat") || 0),
      qty_avoine: Number(fd.get("qty_avoine") || 0),
      qty_citron: Number(fd.get("qty_citron") || 0),
      qty_orange: Number(fd.get("qty_orange") || 0),
    };
  };

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const channel = event.submitter?.dataset?.channel || "whatsapp";
      const data = readForm(form);

      if (!data.name) {
        status.textContent = "Merci d’indiquer votre nom.";
        form.querySelector('[name="name"]')?.focus();
        return;
      }

      const total =
        data.qty_chocolat + data.qty_avoine + data.qty_citron + data.qty_orange;
      if (total <= 0) {
        status.textContent = "Ajoutez au moins un cookie à votre commande.";
        return;
      }

      const message = buildMessage(data);

      if (channel === "email") {
        const subject = encodeURIComponent("Commande cookies Cookies Maison");
        const body = encodeURIComponent(message);
        window.location.href = `mailto:${ORDER_EMAIL}?subject=${subject}&body=${body}`;
        status.textContent = "Ouverture de votre messagerie…";
        return;
      }

      const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(wa, "_blank", "noopener,noreferrer");
      status.textContent = "Ouverture de WhatsApp…";
    });
  }
})();
