const slides = [...document.querySelectorAll(".slide")];
const previousButton = document.querySelector("#previousButton");
const nextButton = document.querySelector("#nextButton");
const slideCounter = document.querySelector("#slideCounter");
const progressBar = document.querySelector("#progressBar");
const overviewDialog = document.querySelector("#overviewDialog");
const sourcesDialog = document.querySelector("#sourcesDialog");
const overviewList = document.querySelector("#overviewList");
const sourceList = document.querySelector("#sourceList");
const sourcesSlideTitle = document.querySelector("#sourcesSlideTitle");

const sources = [
  ["Brief del proyecto final del curso.", "Entrevista estructurada y experiencia de rotación de Javier Flores, agosto de 2026."],
  ["MINSA. DS 008-2017-SA, Reglamento de Organización y Funciones, artículo 66.", "Entrevista estructurada: tamaño y organización aproximados observados."],
  ["Entrevista estructurada: espera de 1–2 días; 4–6 horas de limpieza por 8–10 estrategias; ausencia de analista dedicado."],
  ["Análisis local: INFORME.md, METODOS.md y comparacion_2026real.csv del proyecto depresión-tendencia-2026.", "MINSA. Reporte PP 0131 2025-I."],
  ["Sesión 2: introducción a Management 3.0.", "Sesión 3: roles de liderazgo y empoderamiento.", "Entrevista estructurada: diagnóstico del flujo."],
  ["Comparación regional 2026 del análisis local de depresión.", "Entrevista estructurada: coordinación con redes y asistencia técnica."],
  ["Sesión 3, p. 46: delegación y empoderamiento.", "Entrevista estructurada: autoridad regional y ranking propuesto."],
  ["Entrevista estructurada: alcance, duración y criterios de éxito.", "MINSA. Reporte PP 0131 2025-I."],
  ["Entrevista estructurada: Microsoft 365/Power BI y gobernanza propuesta.", "MINSA. Observatorio Nacional de Salud Mental y tableros REUNIS."],
  ["Lectura complementaria: Los estilos de liderazgo.", "Sesión 3: repertorio de estilos.", "Entrevista estructurada: riesgos de resistencia."],
  ["MINSA. Reporte PP 0131 2025-I.", "Documentos locales del análisis de tendencia de depresión."],
];

let current = 0;
let touchStartY = 0;
let touchStartX = 0;

function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

function updateUI(index) {
  current = clamp(index, 0, slides.length - 1);
  slideCounter.textContent = `${current + 1} / ${slides.length}`;
  progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
  previousButton.disabled = current === 0;
  nextButton.disabled = current === slides.length - 1;
  document.title = `${slides[current].dataset.title} — DSAME Ágil`;
}

function goTo(index, options = {}) {
  const next = clamp(index, 0, slides.length - 1);
  slides[next].scrollIntoView({ behavior: options.instant ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#slide-${next + 1}`);
  updateUI(next);
  if (options.focus) slides[next].focus({ preventScroll: true });
}

slides.forEach((slide, index) => {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) updateUI(index);
  }, { threshold: 0.58 });
  observer.observe(slide);

  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.innerHTML = `<small>${String(index + 1).padStart(2, "0")}</small>${slide.dataset.title}`;
  button.addEventListener("click", () => { overviewDialog.close(); goTo(index, { focus: true }); });
  item.append(button);
  overviewList.append(item);
});

function showSources() {
  sourcesSlideTitle.textContent = `${String(current + 1).padStart(2, "0")} · ${slides[current].dataset.title}`;
  sourceList.replaceChildren();
  sources[current].forEach((source) => {
    const item = document.createElement("li");
    item.textContent = source;
    sourceList.append(item);
  });
  sourcesDialog.showModal();
}

previousButton.addEventListener("click", () => goTo(current - 1, { focus: true }));
nextButton.addEventListener("click", () => goTo(current + 1, { focus: true }));
document.querySelector("#overviewButton").addEventListener("click", () => overviewDialog.showModal());
document.querySelector("#sourcesButton").addEventListener("click", showSources);
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => document.querySelector(`#${button.dataset.close}`).close()));

document.addEventListener("keydown", (event) => {
  if (overviewDialog.open || sourcesDialog.open) return;
  if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(event.key)) { event.preventDefault(); goTo(current + 1, { focus: true }); }
  if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) { event.preventDefault(); goTo(current - 1, { focus: true }); }
  if (event.key === "Home") { event.preventDefault(); goTo(0, { focus: true }); }
  if (event.key === "End") { event.preventDefault(); goTo(slides.length - 1, { focus: true }); }
  if (event.key.toLowerCase() === "o") overviewDialog.showModal();
  if (event.key.toLowerCase() === "s") showSources();
});

document.addEventListener("touchstart", (event) => {
  touchStartY = event.changedTouches[0].clientY;
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

document.addEventListener("touchend", (event) => {
  const deltaY = touchStartY - event.changedTouches[0].clientY;
  const deltaX = touchStartX - event.changedTouches[0].clientX;
  if (Math.abs(deltaY) > 65 && Math.abs(deltaY) > Math.abs(deltaX)) goTo(current + (deltaY > 0 ? 1 : -1));
}, { passive: true });

const initialMatch = location.hash.match(/slide-(\d+)/);
const initial = initialMatch ? clamp(Number(initialMatch[1]) - 1, 0, slides.length - 1) : 0;
updateUI(initial);
if (initial > 0) requestAnimationFrame(() => goTo(initial, { instant: true }));
