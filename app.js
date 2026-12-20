
/* =========================================
   PEREIRA ACADEMY
   APPLICATION ENGINE
   Version 1.0
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS PRINCIPALES
  const pages = document.querySelectorAll(".page");
  const navigationButtons = document.querySelectorAll(".nav-item");
  const featureButtons = document.querySelectorAll(".feature-card");
  const profileButton = document.querySelector(".profile-button");

  // CAMBIAR DE PÁGINA
  function navigateTo(pageName) {

    const targetPage = document.getElementById(
      `${pageName}-page`
    );

    if (!targetPage) {
      console.warn(`Página no encontrada: ${pageName}`);
      return;
    }

    // Ocultar todas las páginas
    pages.forEach(page => {
      page.classList.remove("active");
    });

    // Mostrar página seleccionada
    targetPage.classList.add("active");

    // Actualizar navegación inferior
    navigationButtons.forEach(button => {
      const isActive = button.dataset.page === pageName;

      button.classList.toggle("active", isActive);

      if (isActive) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    // Volver arriba al cambiar de sección
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  }

  // NAVEGACIÓN INFERIOR
  navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

      const pageName = button.dataset.page;

      navigateTo(pageName);

    });

  });

  // ACCESOS RÁPIDOS DE INICIO
  featureButtons.forEach(button => {

    button.addEventListener("click", () => {

      const pageName = button.dataset.page;

      navigateTo(pageName);

    });

  });

  // ACCESO AL PERFIL
  if (profileButton) {

    profileButton.addEventListener("click", () => {
      navigateTo("profile");
    });

  }

  // EXPONER NAVEGACIÓN PARA FUTUROS MÓDULOS
  window.PereiraAcademy = {
    navigateTo
  };

  // INICIO DE LA APLICACIÓN
  navigateTo("home");

  console.log("PEREIRA ACADEMY iniciada correctamente.");

});
