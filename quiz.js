// quiz.js
const questions = [
  {
    q: "Una onda con E0x = E0y y δ = +π/2 tiene polarización:",
    options: ["Lineal", "Circular dextrógira", "Circular levógira", "Elíptica"],
    answer: 1,
  },
  {
    q: "Si E0x = 0 y E0y ≠ 0, la polarización es:",
    options: ["Circular", "Elíptica", "Lineal vertical", "Indefinida"],
    answer: 2,
  },
  {
    q: "La relación axial de una onda circular perfecta es:",
    options: ["0", "1", "∞", "π/2"],
    answer: 1,
  },
  {
    q: "Para una onda lineal, la relación axial es:",
    options: ["1", "0", "∞", "Depende de la fase"],
    answer: 2,
  },
  {
    q: "¿Qué parámetro cambia si invertimos el sentido de giro de una circular?",
    options: [
      "Solo E0x",
      "El signo de δ",
      "La frecuencia",
      "Nada, es indiferente",
    ],
    answer: 1,
  },
  {
    q: "Un filtro polarizador a θ respecto a x transmite (Ley de Malus):",
    options: [
      "I = I0 cos θ",
      "I = I0 cos²θ",
      "I = I0 sin²θ",
      "I = I0/2",
    ],
    answer: 1,
  },
];

export function initQuiz() {
  const container = document.getElementById("quizContainer");
  if (!container) return;

  let score = 0;
  let answered = 0;

  questions.forEach((item, idx) => {
    const div = document.createElement("div");
    div.className = "quiz-item";
    div.innerHTML = `<p><strong>${idx + 1}. ${item.q}</strong></p>`;

    item.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.textContent = opt;
      btn.className = "quiz-option";
      btn.addEventListener("click", () => {
        if (div.dataset.answered) return;
        div.dataset.answered = "1";
        answered++;
        if (i === item.answer) {
          btn.style.background = "#2d6a4f";
          score++;
        } else {
          btn.style.background = "#9b2226";
          div.querySelectorAll(".quiz-option")[item.answer].style.background =
            "#2d6a4f";
        }
        if (answered === questions.length) {
          const p = document.createElement("p");
          p.innerHTML = `<strong>Puntaje: ${score}/${questions.length}</strong>`;
          container.appendChild(p);
        }
      });
      div.appendChild(btn);
    });

    container.appendChild(div);
  });
}