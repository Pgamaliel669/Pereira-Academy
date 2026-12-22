
/* =========================================
   PEREIRA ACADEMY
   COURSE ENGINE
   Version 1.0.0
========================================= */

window.CourseEngine = (() => {

  const courses = window.PereiraCourses || [];

  const containerId = "courses-list";

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function filtered() {
    const query = (document.getElementById("course-search")?.value || "")
      .toLowerCase().trim();
    const category = document.getElementById("course-category")?.value || "";
    const level = document.getElementById("course-level")?.value || "";
    const onlyFavorites = document.getElementById("course-favorites")?.checked;
    return courses.filter(course =>
      (!onlyFavorites || window.PereiraProgress?.isFavorite(course.id)) &&
      (!query || `${course.title} ${course.provider} ${course.category} ${course.description}`
        .toLowerCase().includes(query)) &&
      (!category || course.category === category) &&
      (!level || course.level === level)
    );
  }

  function render() {

    const container = document.getElementById(containerId);

    if (!container) return;

    const visible = filtered();
    const count = document.getElementById("courses-count");
    if (count) count.textContent = `${visible.length} curso(s) real(es) verificado(s)`;

    if (!visible.length) {
      container.innerHTML = "<p>Ningún curso coincide con ese filtro.</p>";
      return;
    }

    container.innerHTML = visible.map(course => `

      <article class="academy-course-card">

        <div class="academy-course-icon">⌘</div>

        <div class="academy-course-info">

          <span class="academy-course-category">
            ${escapeHTML(course.category)}
          </span>

          <h3>${escapeHTML(course.title)}</h3>

          <p>${escapeHTML(course.description)}</p>

          <div class="academy-course-meta">
            <span>${escapeHTML(course.level)}</span>
            <span>${escapeHTML(course.duration)}</span>
            <span>${escapeHTML(course.price)}</span>
            <span>${escapeHTML(course.provider)}</span>
          </div>

          <button
            class="academy-course-button"
            data-course-action="details"
            data-course-id="${escapeHTML(course.id)}">
            Ver curso →
          </button>

        </div>

      </article>

    `).join("");

  }

  function showDetails(courseId) {

    const course = courses.find(item => item.id === courseId);

    if (!course) return;

    const container = document.getElementById(containerId);

    if (!container) return;

    const modules = (course.modules || []).map((module, index) => `
      <li>${escapeHTML(module)}</li>
    `).join("");

    container.innerHTML = `

      <button
        class="academy-back-button"
        data-course-action="back">
        ← Volver a cursos
      </button>

      <article class="academy-course-detail">

        <span class="academy-course-category">
          ${escapeHTML(course.category)}
        </span>

        <h2>${escapeHTML(course.title)}</h2>

        <p>${escapeHTML(course.description)}</p>

        <div class="academy-course-meta">
          <span>${escapeHTML(course.level)}</span>
          <span>${escapeHTML(course.duration)}</span>
          <span>${escapeHTML(course.provider)}</span>
          <span>${escapeHTML(course.language)}</span>
          <span>${escapeHTML(course.price)}</span>
        </div>
        <p><strong>Certificado:</strong> ${escapeHTML(course.certificate || "No especificado por el proveedor")}</p>
        <p><strong>Verificado:</strong> ${escapeHTML(course.verifiedAt || "Pendiente de verificación")}</p>

        <h3>Contenido del curso</h3>

        ${modules
          ? `<ol class="academy-module-list">${modules}</ol>`
          : `<p>${escapeHTML(course.sourceNote || "Consulta el temario completo en la página oficial del proveedor.")}</p>`}

        <a
          class="academy-course-button"
          href="${escapeHTML(course.externalUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          data-course-start="${escapeHTML(course.id)}">
          ${window.PereiraProgress?.getCourse(course.id) ? "Continuar curso oficial ↗" : "Comenzar curso oficial ↗"}
        </a>

        <div class="progress-controls">
          <label>
            Mi avance manual: <strong data-progress-value>${window.PereiraProgress?.getCourse(course.id)?.progress || 0}%</strong>
            <input type="range" min="0" max="100" step="1"
              value="${window.PereiraProgress?.getCourse(course.id)?.progress || 0}"
              data-progress-range="${escapeHTML(course.id)}">
          </label>
          <div class="session-row">
            <button class="academy-course-button" data-session-minutes="10" data-course-id="${escapeHTML(course.id)}">+10 min</button>
            <button class="academy-course-button" data-session-minutes="30" data-course-id="${escapeHTML(course.id)}">+30 min de estudio</button>
          </div>
          <p class="progress-note">Avance manual guardado en este navegador. No se sincroniza automáticamente con el proveedor.</p>
        </div>

      </article>

    `;

  }

  function init() {

    const container = document.getElementById(containerId);

    if (!container) return;

    container.addEventListener("click", event => {

      const button = event.target.closest("[data-course-action]");

      if (!button) return;

      const favoriteButton = event.target.closest("[data-favorite]");
      if (favoriteButton) {
        window.PereiraProgress?.toggleFavorite(favoriteButton.dataset.favorite);
        render();
        return;
      }

      const startLink = event.target.closest("[data-course-start]");
      if (startLink) {
        const course = courses.find(item => item.id === startLink.dataset.courseStart);
        window.PereiraProgress?.startCourse(startLink.dataset.courseStart, course?.externalUrl);
        return;
      }

      const sessionButton = event.target.closest("[data-session-minutes]");
      if (sessionButton) {
        window.PereiraProgress?.startCourse(sessionButton.dataset.courseId);
        window.PereiraProgress?.addSession(
          sessionButton.dataset.courseId,
          sessionButton.dataset.sessionMinutes
        );
        sessionButton.textContent = "✓ Registrado";
        return;
      }

      const action = button.dataset.courseAction;

      if (action === "details") {
        showDetails(button.dataset.courseId);
      }

      if (action === "back") {
        render();
      }

    });

    container.addEventListener("input", event => {
      const range = event.target.closest("[data-progress-range]");
      if (!range) return;
      window.PereiraProgress?.startCourse(range.dataset.progressRange);
      window.PereiraProgress?.setProgress(range.dataset.progressRange, range.value);
      const label = container.querySelector("[data-progress-value]");
      if (label) label.textContent = `${range.value}%`;
    });

    const fillSelect = (id, values) => {
      const select = document.getElementById(id);
      if (!select) return;
      [...new Set(values)].sort().forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
      });
      select.addEventListener("change", render);
    };
    fillSelect("course-category", courses.map(c => c.category));
    fillSelect("course-level", courses.map(c => c.level));
    document.getElementById("course-search")
      ?.addEventListener("input", render);
    document.getElementById("course-favorites")
      ?.addEventListener("change", render);

    render();

  }

  return {
    init,
    render,
    showDetails
  };

})();

document.addEventListener("DOMContentLoaded", () => {
  window.CourseEngine.init();
});
