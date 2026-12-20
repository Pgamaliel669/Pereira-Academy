
/* =========================================
   PEREIRA ACADEMY
   APPLICATION ENGINE
   Version 1.1.0
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const pages = document.querySelectorAll(".page");
  const navigationButtons = document.querySelectorAll(".nav-item");
  const featureButtons = document.querySelectorAll(".feature-card");
  const profileButton = document.querySelector(".profile-button");

  // NAVEGACIÓN
  function navigateTo(pageName) {

    const targetPage = document.getElementById(
      `${pageName}-page`
    );

    if (!targetPage) {
      console.warn("Página no encontrada:", pageName);
      return;
    }

    pages.forEach(page => {
      page.classList.remove("active");
    });

    targetPage.classList.add("active");

    navigationButtons.forEach(button => {

      const active = button.dataset.page === pageName;

      button.classList.toggle("active", active);

      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }

    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }

  // MENÚ INFERIOR
  navigationButtons.forEach(button => {

    button.addEventListener("click", () => {
      navigateTo(button.dataset.page);
    });

  });

  // ACCESOS RÁPIDOS
  featureButtons.forEach(button => {

    button.addEventListener("click", () => {
      navigateTo(button.dataset.page);
    });

  });

  // PERFIL
  if (profileButton) {

    profileButton.addEventListener("click", () => {
      navigateTo("profile");
    });

  }

  // API INTERNA
  window.PereiraAcademy = {
    navigateTo
  };

  // REGISTRO DEL SERVICE WORKER
  async function registerServiceWorker() {

    if (!("serviceWorker" in navigator)) {
      console.warn("Service Worker no compatible.");
      return;
    }

    if (!window.isSecureContext) {
      console.warn("Se necesita HTTPS para activar el Service Worker.");
      return;
    }

    try {

      const registration = await navigator.serviceWorker.register(
        "./service-worker.js"
      );

      console.log(
        "PEREIRA ACADEMY: Service Worker registrado.",
        registration.scope
      );

    } catch (error) {

      console.error(
        "Error registrando Service Worker:",
        error
      );

    }

  }

  // INICIAR APLICACIÓN
  navigateTo("home");

  registerServiceWorker();

  console.log("PEREIRA ACADEMY iniciada correctamente.");

});
