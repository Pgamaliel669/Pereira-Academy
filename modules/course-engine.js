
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

  function render() {

    const container = document.getElementById(containerId);

    if (!container) return;

    if (!courses.length) {
      container.innerHTML = "<p>No hay cursos disponibles.</p>";
      return;
    }

    container.innerHTML = courses.map(course => `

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
        </div>

        <h3>Contenido del curso</h3>

        ${modules
          ? `<ol class="academy-module-list">${modules}</ol>`
          : `<p>${escapeHTML(course.sourceNote || "Consulta el temario completo en la página oficial del proveedor.")}</p>`}

        <a
          class="academy-course-button"
          href="${escapeHTML(course.externalUrl)}"
          target="_blank"
          rel="noopener noreferrer">
          Comenzar curso oficial ↗
        </a>

      </article>

    `;

  }

  function init() {

    const container = document.getElementById(containerId);

    if (!container) return;

    container.addEventListener("click", event => {

      const button = event.target.closest("[data-course-action]");

      if (!button) return;

      const action = button.dataset.courseAction;

      if (action === "details") {
        showDetails(button.dataset.courseId);
      }

      if (action === "back") {
        render();
      }

    });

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
