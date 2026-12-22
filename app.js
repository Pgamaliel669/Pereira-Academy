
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

  const VALID_PAGES = ["home","courses","learning","progress","mentor","profile"];

  // NAVEGACIÓN (con rutas # para que el botón atrás funcione)
  function navigateTo(pageName, updateHash = true) {
    if (!VALID_PAGES.includes(pageName)) pageName = "home";
    if (updateHash && location.hash !== `#${pageName}`) {
      history.pushState({ page: pageName }, "", `#${pageName}`);
    }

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

  // PROGRESO REAL
  function renderProgress() {
    if (!window.PereiraProgress) return;
    const stats = window.PereiraProgress.stats();
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText("home-progress-number", `${stats.average}%`);
    setText("home-progress-count", `${stats.average} / 100`);
    setText(
      "home-progress-label",
      stats.active
        ? `${stats.active} curso(s) en marcha · ${stats.minutes} min de estudio`
        : "Comienza tu primera lección"
    );
    const fill = document.getElementById("home-progress-fill");
    if (fill) fill.style.width = `${stats.average}%`;
    setText("stat-active", stats.active);
    setText("stat-progress", `${stats.average}%`);
    setText("stat-minutes", stats.minutes);
    setText("stat-streak", stats.streak);

    const continueCard = document.getElementById("continue-card");
    if (continueCard) {
      const started = (window.PereiraCourses || [])
        .filter(course => stats.courses[course.id])
        .sort((a, b) => (stats.courses[b.id].lastAccess || "")
          .localeCompare(stats.courses[a.id].lastAccess || ""));
      const last = started[0];
      continueCard.innerHTML = last
        ? `<article class="academy-course-card">
             <div class="academy-course-info">
               <span class="academy-course-category">CONTINÚA DONDE IBAS</span>
               <h3>${last.title.replace(/[<>&"]/g, "")}</h3>
               <p>Avance manual: ${stats.courses[last.id].progress || 0}% · Racha: ${stats.streak} día(s)</p>
               <a class="academy-course-button" href="${stats.courses[last.id].lastUrl || last.externalUrl}" target="_blank" rel="noopener noreferrer">Seguir estudiando ↗</a>
             </div>
           </article>`
        : "";
    }

    const learning = document.getElementById("learning-list");
    if (learning) {
      const started = (window.PereiraCourses || []).filter(
        course => stats.courses[course.id]
      );
      learning.innerHTML = started.length
        ? started.map(course => {
            const record = stats.courses[course.id];
            const title = course.title.replace(/[<>&"]/g, "");
            return `<article class="academy-course-card">
              <div class="academy-course-info">
                <span class="academy-course-category">${course.provider}</span>
                <h3>${title}</h3>
                <p>Avance manual: ${record.progress || 0}% · Último acceso: ${new Date(record.lastAccess).toLocaleDateString("es-ES")}</p>
                <a class="academy-course-button" href="${record.lastUrl || course.externalUrl}" target="_blank" rel="noopener noreferrer">Continuar donde iba ↗</a>
              </div>
            </article>`;
          }).join("")
        : `<div class="empty-state">
             <div class="empty-icon">◈</div>
             <h2>Aún no tienes lecciones</h2>
             <p>Cuando empieces un curso aparecerá aquí con tu avance.</p>
           </div>`;
    }
  }

  document.addEventListener("pereira-progress-changed", renderProgress);

  const exportButton = document.getElementById("export-progress");
  if (exportButton) {
    exportButton.addEventListener("click", () => {
      const blob = new Blob([window.PereiraProgress.exportJSON()], {
        type: "application/json"
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "pereira-academy-progreso.json";
      link.click();
      URL.revokeObjectURL(link.href);
    });
  }

  const importInput = document.getElementById("import-progress");
  if (importInput) {
    importInput.addEventListener("change", async () => {
      const status = document.getElementById("backup-status");
      try {
        const text = await importInput.files[0].text();
        window.PereiraProgress.importJSON(text);
        if (status) status.textContent = "Copia importada correctamente.";
      } catch {
        if (status) status.textContent = "Ese archivo no es una copia válida.";
      }
    });
  }

  window.addEventListener("hashchange", () => {
    navigateTo(location.hash.replace("#", "") || "home", false);
  });
  window.addEventListener("popstate", () => {
    navigateTo(location.hash.replace("#", "") || "home", false);
  });

  // INICIAR APLICACIÓN (respeta la ruta si se abre con #cursos etc.)
  navigateTo(location.hash.replace("#", "") || "home", false);
  renderProgress();

  registerServiceWorker();

  console.log("PEREIRA ACADEMY iniciada correctamente.");

});
