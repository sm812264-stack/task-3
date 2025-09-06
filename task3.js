(() => {
  const MAX_WRONG = 6;
  const WORDS = [
    {w: "سيف", hint: "اسمك يا سيف 😉"},
    {w: "مهندس", hint: "مفيش منو اتنين"},
    {w: "بشمهندس خالد", hint: "اجمد مهندس في الدنيا😂"},

  ];
  const wordDisplay = document.getElementById("wordDisplay");
  const keyboard = document.getElementById("keyboard");
  const remainingEl = document.getElementById("remaining");
  const messageEl = document.getElementById("message");
  const hintText = document.getElementById("hintText");
  const restartBtn = document.getElementById("restartBtn");
  const hintBtn = document.getElementById("hintBtn");
  const scoreEl = document.getElementById("score");
  const svgParts = [
    document.getElementById("rope"),
    document.getElementById("head"),
    document.getElementById("body"),
    document.getElementById("larm"),
    document.getElementById("rarm"),
    document.getElementById("lleg"),
    document.getElementById("rleg"),
  ];
  const faceX = document.getElementById("faceX");
  let answer = "";
  let normalizedAnswer = "";
  let revealed = [];
  let wrongCount = 0;
  let usedLetters = new Set();
  let score = 0;
  let currentHint = "";
  let hintUsed = false;
  function normalize(str) {
    return str.replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ|ئ/g, "ء").replace(/\s+/g, " ").trim().toLowerCase();
  }
  function pickWord() {
    const idx = Math.floor(Math.random() * WORDS.length);
    return WORDS[idx];
  }
  function renderWord() {
    const display = Array.from(normalizedAnswer).map((ch, i) => {
      if (ch === " ") return " ";
      return revealed[i] ? answer[i] : "_";
    });
    wordDisplay.textContent = display.join(" ");
  }
  function createKeyboard() {
    keyboard.innerHTML = "";
    const letters = ["ا","ب","ت","ث","ج","ح","خ","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ك","ل","م","ن","ه","و","ي"];
    letters.forEach(l => {
      const btn = document.createElement("button");
      btn.className = "letter-btn";
      btn.type = "button";
      btn.textContent = l;
      btn.dataset.letter = l;
      btn.addEventListener("click", () => handleGuess(l, btn));
      keyboard.appendChild(btn);
    });
  }
  function updateRemaining() {
    remainingEl.textContent = Math.max(0, MAX_WRONG - wrongCount);
  }
  function showMessage(text, tone = "info") {
    messageEl.textContent = text;
    if (tone === "error") messageEl.style.color = "#ff8b8b";
    else if (tone === "success") messageEl.style.color = "#9ef0d7";
    else messageEl.style.color = "";
  }
  function revealPart(index) {
    if (!svgParts[index]) return;
    svgParts[index].style.opacity = 1;
  }
  function resetSVG() {
    svgParts.forEach(el => { if (el) el.style.opacity = 0; });
    if (faceX) faceX.style.opacity = 0;
  }
  function handleGuess(letter, buttonEl) {
    if (!letter || usedLetters.has(letter)) return;
    usedLetters.add(letter);
    if (buttonEl) {
      buttonEl.classList.add("disabled");
      buttonEl.disabled = true;
    }
    let matched = false;
    for (let i = 0; i < normalizedAnswer.length; i++) {
      const na = normalizedAnswer[i];
      const nl = normalize(letter);
      if (na === nl) {
        revealed[i] = true;
        matched = true;
      }
    }
    if (matched) {
      renderWord();
      showMessage("صح! استمر.", "success");
      checkWin();
    } else {
      wrongCount++;
      if (wrongCount - 1 < svgParts.length) {
        revealPart(wrongCount - 1);
      }
      updateRemaining();
      showMessage("خطاء — حاول تاني", "error");
      checkLose();
    }
  }
  function checkWin() {
    const all = normalizedAnswer.split("").every((ch, i) => {
      if (ch === " ") return true;
      return revealed[i];
    });
    if (all) {
      score += Math.max(1, 10 - wrongCount);
      scoreEl.textContent = score;
      showMessage("مبروك! كسبت 🎉", "success");
      disableKeyboard();
    }
  }
  function checkLose() {
    if (wrongCount >= MAX_WRONG) {
      svgParts.forEach((p) => p && (p.style.opacity = 1));
      if (faceX) faceX.style.opacity = 1;
      showMessage("خسرت! الكلمة كانت: " + answer, "error");
      for (let i = 0; i < revealed.length; i++) revealed[i] = true;
      renderWord();
      disableKeyboard();
    }
  }
  function disableKeyboard() {
    document.querySelectorAll(".letter-btn").forEach(btn => {
      btn.disabled = true;
      btn.classList.add("disabled");
    });
  }
  function enableKeyboard() {
    document.querySelectorAll(".letter-btn").forEach(btn => {
      btn.disabled = false;
      btn.classList.remove("disabled");
    });
  }
  function startNewRound() {
    resetSVG();
    usedLetters = new Set();
    wrongCount = 0;
    updateRemaining();
    showMessage("خمن الكلمة بالحروف. حظًا سعيدًا!");
    const picked = pickWord();
    answer = picked.w;
    currentHint = picked.hint || "—";
    hintText.textContent = "—";
    normalizedAnswer = normalize(answer);
    revealed = Array.from(normalizedAnswer).map(ch => ch === " ");
    renderWord();
    enableKeyboard();
    createKeyboard();
    hintUsed = false;
  }
  hintBtn.addEventListener("click", () => {
    if (hintUsed) {
      showMessage("التلميح مستخدم بالفعل.");
      return;
    }
    hintUsed = true;
    hintText.textContent = currentHint;
    showMessage("ها هو التلميح — استخدمه بحكمة!");
  });
  restartBtn.addEventListener("click", () => {
    startNewRound();
  });
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    const char = key.length === 1 ? key : "";
    if (!char) return;
    const btns = Array.from(document.querySelectorAll(".letter-btn"));
    for (let btn of btns) {
      if (normalize(btn.textContent) === normalize(char)) {
        if (!btn.disabled) btn.click();
        return;
      }
    }
  });
  startNewRound();
})();
