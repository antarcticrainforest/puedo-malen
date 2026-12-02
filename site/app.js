"use strict";

const translations = {
  en: {
    tagline: "Make a picture before it magically disappears!",
    language: "Language", clearAfter: "Clear after", seconds: " sec",
    statusReady: "Pick a colour and start painting! The timer begins with your first mark.",
    statusPainting: "Keep painting! Your picture is on its way to a little adventure…",
    statusGone: "✨ Poof! Your picture disappeared. Paint a new one!",
    red: "Red", orange: "Orange", yellow: "Yellow", green: "Green", blue: "Blue", purple: "Purple", pink: "Pink", brown: "Brown",
    chooseColour: "Choose a colour", customColour: "Choose any colour", tool: "Tool", brush: "Brush", pencil: "Pencil", airbrush: "Airbrush", size: "Size", eraser: "Eraser", newPage: "New page",
    canvas: "Blank painting canvas", canvasArea: "Painting area", tools: "Painting tools", footer: "When the timer ends, the picture gently disappears and a fresh page is ready."
  },
  de: {
    tagline: "Male ein Bild, bevor es magisch verschwindet!",
    language: "Sprache", clearAfter: "Löschen nach", seconds: " Sek.",
    statusReady: "Such dir eine Farbe aus und male los! Der Timer startet mit deinem ersten Strich.",
    statusPainting: "Mal weiter! Dein Bild macht sich bald auf ein kleines Abenteuer …",
    statusGone: "✨ Puff! Dein Bild ist verschwunden. Mal ein neues!",
    red: "Rot", orange: "Orange", yellow: "Gelb", green: "Grün", blue: "Blau", purple: "Lila", pink: "Rosa", brown: "Braun",
    chooseColour: "Farbe auswählen", customColour: "Eigene Farbe auswählen", tool: "Werkzeug", brush: "Pinsel", pencil: "Bleistift", airbrush: "Sprühdose", size: "Größe", eraser: "Radierer", newPage: "Neues Blatt",
    canvas: "Leere Malfläche", canvasArea: "Malfläche", tools: "Malwerkzeuge", footer: "Wenn der Timer abläuft, verschwindet das Bild und ein neues Blatt wartet."
  },
  es: {
    tagline: "¡Haz un dibujo antes de que desaparezca por arte de magia!",
    language: "Idioma", clearAfter: "Borrar después de", seconds: " s",
    statusReady: "¡Elige un color y empieza a pintar! El temporizador empieza con tu primer trazo.",
    statusPainting: "¡Sigue pintando! Tu dibujo pronto se irá de aventura…",
    statusGone: "✨ ¡Puf! El dibujo desapareció. ¡Haz otro!",
    red: "Rojo", orange: "Naranja", yellow: "Amarillo", green: "Verde", blue: "Azul", purple: "Morado", pink: "Rosa", brown: "Marrón",
    chooseColour: "Elige un color", customColour: "Elige cualquier color", tool: "Herramienta", brush: "Pincel", pencil: "Lápiz", airbrush: "Aerógrafo", size: "Tamaño", eraser: "Borrador", newPage: "Hoja nueva",
    canvas: "Lienzo en blanco", canvasArea: "Zona para pintar", tools: "Herramientas de pintura", footer: "Cuando termina el tiempo, el dibujo desaparece y aparece una hoja nueva."
  }
};

const canvas = document.querySelector("#canvas");
const context = canvas.getContext("2d", { alpha: true });
const durationInput = document.querySelector("#duration");
const countdown = document.querySelector("#countdown");
const status = document.querySelector("#status");
const languageSelect = document.querySelector("#language");
const brushSize = document.querySelector("#brush-size");
const customColor = document.querySelector("#custom-color");
const eraserButton = document.querySelector("#eraser");
const paperColor = "#fffdf8";
let language = "en";
let color = "#ff5d73";
let drawing = false;
let erasing = false;
let selectedTool = "brush";
let timerEnd = 0;
let timerId = 0;
let brushWidth = Number(brushSize.value);

function tr(key) {
  return translations[language][key];
}

function detectLanguage() {
  const browserLanguages = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  for (const locale of browserLanguages) {
    const languageCode = locale.toLowerCase().split(/[-_]/, 1)[0];
    if (languageCode === "en" || languageCode === "de" || languageCode === "es") {
      return languageCode;
    }
  }

  return "en";
}

function applyLanguage() {
  language = languageSelect.value;
  document.documentElement.lang = language;
  document.querySelector("#tagline").textContent = tr("tagline");
  document.querySelector("#language-label").textContent = tr("language");
  languageSelect.setAttribute("aria-label", tr("language"));
  document.querySelector("#clear-after-label").textContent = tr("clearAfter");
  document.querySelector("#seconds-label").textContent = tr("seconds");
  document.querySelector("#tool-label").textContent = tr("tool");
  document.querySelector("#brush-label").textContent = tr("brush");
  document.querySelector("#pencil-label").textContent = tr("pencil");
  document.querySelector("#airbrush-label").textContent = tr("airbrush");
  document.querySelector("#size-label").textContent = tr("size");
  document.querySelector("#eraser-label").textContent = tr("eraser");
  document.querySelector("#new-page-label").textContent = tr("newPage");
  document.querySelector("#footer-note").textContent = tr("footer");
  document.querySelector(".palette").setAttribute("aria-label", tr("chooseColour"));
  document.querySelector(".canvas-wrap").setAttribute("aria-label", tr("canvasArea"));
  canvas.setAttribute("aria-label", tr("canvas"));
  document.querySelector(".toolbar").setAttribute("aria-label", tr("tools"));
  document.querySelectorAll(".swatch").forEach((swatch) => {
    swatch.setAttribute("aria-label", tr(swatch.dataset.colorKey));
  });
  customColor.setAttribute("aria-label", tr("customColour"));
  document.querySelectorAll(".tool-choice").forEach((button) => {
    button.setAttribute("aria-label", tr(button.dataset.tool));
  });
  status.textContent = timerId === 0 ? tr("statusReady") : tr("statusPainting");
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const oldCanvas = document.createElement("canvas");
  oldCanvas.width = canvas.width;
  oldCanvas.height = canvas.height;
  if (oldCanvas.width > 0 && oldCanvas.height > 0) {
    oldCanvas.getContext("2d").drawImage(canvas, 0, 0);
  }
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.fillStyle = paperColor;
  context.fillRect(0, 0, rect.width, rect.height);
  if (oldCanvas.width > 0 && oldCanvas.height > 0) {
    context.drawImage(oldCanvas, 0, 0, oldCanvas.width / dpr, oldCanvas.height / dpr, 0, 0, rect.width, rect.height);
  }
}

function secondsToRun() {
  const parsed = Number.parseInt(durationInput.value, 10);
  const seconds = Number.isFinite(parsed) ? Math.min(3600, Math.max(1, parsed)) : 30;
  durationInput.value = String(seconds);
  return seconds;
}

function clearCanvas() {
  if (timerId !== 0) window.clearInterval(timerId);
  timerId = 0;
  drawing = false;
  countdown.textContent = "";
  context.fillStyle = paperColor;
  context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  status.textContent = tr("statusReady");
}

function updateTimer() {
  const remaining = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
  countdown.textContent = `${remaining}${language === "de" ? "s" : "s"}`;
  if (remaining === 0) {
    window.clearInterval(timerId);
    timerId = 0;
    drawing = false;
    context.fillStyle = paperColor;
    context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    countdown.textContent = "";
    status.textContent = tr("statusGone");
  }
}

function startTimer() {
  if (timerId !== 0) return;
  timerEnd = Date.now() + secondsToRun() * 1000;
  status.textContent = tr("statusPainting");
  updateTimer();
  timerId = window.setInterval(updateTimer, 150);
}

function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function activeColor() {
  return erasing ? paperColor : color;
}

function drawDot(point) {
  const paint = activeColor();
  if (selectedTool === "airbrush" && !erasing) {
    sprayAt(point, brushWidth * 0.85);
    return;
  }
  context.beginPath();
  context.fillStyle = paint;
  const width = selectedTool === "pencil" && !erasing ? Math.max(1.5, brushWidth * 0.22) : brushWidth;
  context.arc(point.x, point.y, width / 2, 0, Math.PI * 2);
  context.fill();
}

function sprayAt(point, radius) {
  const paint = activeColor();
  const particleCount = Math.max(12, Math.round(radius * 1.25));
  context.save();
  context.fillStyle = paint;
  for (let index = 0; index < particleCount; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.sqrt(Math.random()) * radius;
    const x = point.x + Math.cos(angle) * distance;
    const y = point.y + Math.sin(angle) * distance;
    const particleSize = 0.7 + Math.random() * 1.8;
    context.globalAlpha = 0.12 + Math.random() * 0.18;
    context.beginPath();
    context.arc(x, y, particleSize, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawSegment(point) {
  const paint = activeColor();
  if (selectedTool === "airbrush" && !erasing) {
    const dx = point.x - previousPoint.x;
    const dy = point.y - previousPoint.y;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(distance / Math.max(3, brushWidth / 4)));
    for (let step = 1; step <= steps; step += 1) {
      const ratio = step / steps;
      sprayAt({ x: previousPoint.x + dx * ratio, y: previousPoint.y + dy * ratio }, brushWidth * 0.85);
    }
    previousPoint = point;
    return;
  }
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = paint;
  context.lineWidth = selectedTool === "pencil" && !erasing ? Math.max(1.5, brushWidth * 0.22) : brushWidth;
  context.globalAlpha = selectedTool === "pencil" && !erasing ? 0.82 : 1;
  context.beginPath();
  context.moveTo(previousPoint.x, previousPoint.y);
  context.lineTo(point.x, point.y);
  context.stroke();
  context.restore();
  previousPoint = point;
}

let previousPoint = { x: 0, y: 0 };
canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  drawing = true;
  canvas.setPointerCapture(event.pointerId);
  startTimer();
  previousPoint = pointFromEvent(event);
  drawDot(previousPoint);
});
canvas.addEventListener("pointermove", (event) => {
  if (!drawing) return;
  drawSegment(pointFromEvent(event));
});
function stopDrawing() { drawing = false; }
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

document.querySelectorAll(".swatch").forEach((button) => {
  button.addEventListener("click", () => {
    color = button.dataset.color;
    erasing = false;
    eraserButton.classList.remove("active");
    document.querySelectorAll(".swatch").forEach((swatch) => swatch.setAttribute("aria-pressed", String(swatch === button)));
    customColor.value = color;
  });
});
customColor.addEventListener("input", () => {
  color = customColor.value;
  erasing = false;
  eraserButton.classList.remove("active");
  document.querySelectorAll(".swatch").forEach((swatch) => swatch.setAttribute("aria-pressed", "false"));
});
document.querySelectorAll(".tool-choice").forEach((button) => {
  button.addEventListener("click", () => {
    selectedTool = button.dataset.tool;
    erasing = false;
    eraserButton.classList.remove("active");
    document.querySelectorAll(".tool-choice").forEach((choice) => {
      const selected = choice === button;
      choice.classList.toggle("selected", selected);
      choice.setAttribute("aria-pressed", String(selected));
    });
  });
});
brushSize.addEventListener("input", () => { brushWidth = Number(brushSize.value); });
eraserButton.addEventListener("click", () => {
  erasing = !erasing;
  eraserButton.classList.toggle("active", erasing);
});
document.querySelector("#clear").addEventListener("click", clearCanvas);
languageSelect.addEventListener("change", applyLanguage);
window.addEventListener("resize", resizeCanvas);
new ResizeObserver(resizeCanvas).observe(canvas);
languageSelect.value = detectLanguage();
applyLanguage();
resizeCanvas();
