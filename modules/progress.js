/* =========================================
   PEREIRA ACADEMY
   PROGRESS STORE (local, manual)
   Version 1.0.0
   El progreso se guarda en este navegador.
   No hay sincronización automática con
   ningún proveedor: el avance es manual y
   así se etiqueta.
========================================= */

window.PereiraProgress = (() => {

  const KEY = "pereira-academy-progress-v1";

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { courses: {}, sessions: [], favorites: [] };
      const data = JSON.parse(raw);
      return {
        courses: data.courses || {},
        sessions: Array.isArray(data.sessions) ? data.sessions : [],
        favorites: Array.isArray(data.favorites) ? data.favorites : []
      };
    } catch {
      return { courses: {}, sessions: [], favorites: [] };
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
    document.dispatchEvent(new CustomEvent("pereira-progress-changed"));
  }

  function getCourse(courseId) {
    return load().courses[courseId] || null;
  }

  function startCourse(courseId, url) {
    const data = load();
    const now = new Date().toISOString();
    const existing = data.courses[courseId];
    data.courses[courseId] = {
      startedAt: existing?.startedAt || now,
      lastAccess: now,
      progress: existing?.progress || 0,
      lastUrl: url || existing?.lastUrl || ""
    };
    save(data);
    return data.courses[courseId];
  }

  function setProgress(courseId, percent) {
    const data = load();
    if (!data.courses[courseId]) return null;
    const value = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    data.courses[courseId].progress = value;
    data.courses[courseId].lastAccess = new Date().toISOString();
    save(data);
    return data.courses[courseId];
  }

  function addSession(courseId, minutes) {
    const data = load();
    const value = Math.max(1, Math.round(Number(minutes) || 0));
    data.sessions.push({
      courseId,
      minutes: value,
      date: new Date().toISOString()
    });
    if (data.courses[courseId]) {
      data.courses[courseId].lastAccess = new Date().toISOString();
    }
    save(data);
  }

  function stats() {
    const data = load();
    const courses = Object.values(data.courses);
    const active = courses.length;
    const average = active
      ? Math.round(courses.reduce((sum, c) => sum + (c.progress || 0), 0) / active)
      : 0;
    const minutes = data.sessions.reduce((sum, s) => sum + (s.minutes || 0), 0);

    const days = new Set(
      data.sessions.map(s => s.date.slice(0, 10))
    );
    let streak = 0;
    const cursor = new Date();
    // La racha cuenta desde hoy o desde ayer (un día de descanso no la rompe
    // hasta que pasa el día siguiente sin estudiar).
    if (!days.has(cursor.toISOString().slice(0, 10))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (days.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return { active, average, minutes, streak, courses: data.courses };
  }

  function exportJSON() {
    return JSON.stringify(
      { exportedAt: new Date().toISOString(), ...load() },
      null,
      2
    );
  }

  function importJSON(text) {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || !data.courses) {
      throw new Error("Archivo no válido");
    }
    save({
      courses: data.courses || {},
      sessions: Array.isArray(data.sessions) ? data.sessions : [],
      favorites: Array.isArray(data.favorites) ? data.favorites : []
    });
  }

  function toggleFavorite(courseId) {
    const data = load();
    const index = data.favorites.indexOf(courseId);
    if (index >= 0) data.favorites.splice(index, 1);
    else data.favorites.push(courseId);
    save(data);
    return data.favorites.includes(courseId);
  }

  function isFavorite(courseId) {
    return load().favorites.includes(courseId);
  }

  function favorites() {
    return load().favorites;
  }

  return { getCourse, startCourse, setProgress, addSession, stats, exportJSON, importJSON, toggleFavorite, isFavorite, favorites };

})();
