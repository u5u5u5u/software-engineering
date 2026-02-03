// -----------------------------------------------------------------
//  App Logic
// -----------------------------------------------------------------
let currentQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = {};

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const currentNumEl = document.getElementById("current-question-num");
const typeBadge = document.getElementById("question-type-badge");
const questionInstruction = document.getElementById("question-instruction");
const scoreDisplay = document.getElementById("score-display");
const reviewList = document.getElementById("review-list");
const scoreMessage = document.getElementById("score-message");
const progressBar = document.getElementById("progress-bar");
const btnStart = document.getElementById("btn-start");
const btnSubmit = document.getElementById("btn-submit");
const btnRetry = document.getElementById("btn-retry");
const progressContainer = document.getElementById("progress-container");

// 配列シャッフル関数 (Fisher-Yates)
function shuffleArray(array) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

function scrollToTop() {
  document.getElementById("scroll-area").scrollTop = 0;
}

function startQuiz() {
  currentQuestionIndex = 0;
  userAnswers = {};

  // 全100問からランダムに10問抽出
  const shuffledPool = shuffleArray(questionPool);
  currentQuestions = shuffledPool.slice(0, 10);

  // 画面切り替え
  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  // ボタン制御
  btnStart.classList.add("hidden");
  btnSubmit.classList.remove("hidden");
  btnRetry.classList.add("hidden");
  progressContainer.classList.remove("hidden");

  renderQuestion();
  scrollToTop();
}

function renderQuestion() {
  const q = currentQuestions[currentQuestionIndex];

  // UI更新
  currentNumEl.textContent = currentQuestionIndex + 1;
  const progress = (currentQuestionIndex / 10) * 100;
  progressBar.style.width = `${progress}%`;

  if (q.type === "single") {
    typeBadge.textContent = "単一選択";
    typeBadge.className =
      "px-2 py-1 bg-blue-100 text-blue-700 rounded text-[10px] font-bold tracking-wide border border-blue-200";
    questionInstruction.innerHTML =
      '正しいものを<span class="font-bold text-blue-600">1つ</span>選んでください';
    btnSubmit.textContent = "回答する";
  } else {
    typeBadge.textContent = "複数選択";
    typeBadge.className =
      "px-2 py-1 bg-purple-100 text-purple-700 rounded text-[10px] font-bold tracking-wide border border-purple-200";
    questionInstruction.innerHTML =
      '正しいものを<span class="font-bold text-purple-600">すべて</span>選んでください';
    btnSubmit.textContent = "回答する";
  }

  questionText.innerHTML = q.text;
  optionsContainer.innerHTML = "";

  // 選択肢のシャッフル
  const indices = q.options.map((_, i) => i);
  const shuffledIndices = shuffleArray(indices);

  shuffledIndices.forEach((originalIndex) => {
    const optText = q.options[originalIndex];
    const inputType = q.type === "single" ? "radio" : "checkbox";
    const inputName = `question-${q.id}`;

    const label = document.createElement("label");
    label.className =
      "option-label flex items-start cursor-pointer group p-3 rounded-lg border border-gray-200 bg-white active:bg-blue-50 transition-all select-none";
    label.innerHTML = `
                <div class="flex items-center h-6 mr-3">
                    <input type="${inputType}" name="${inputName}" value="${originalIndex}" class="option-input w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500 rounded${inputType === "radio" ? "-full" : ""}">
                </div>
                <div class="text-slate-700 leading-snug flex-1 text-sm pt-0.5">
                    ${optText}
                </div>
            `;

    // 選択時のスタイル制御
    const input = label.querySelector("input");
    input.addEventListener("change", () => {
      if (inputType === "radio") {
        optionsContainer.querySelectorAll(".option-label").forEach((l) => {
          l.classList.remove("bg-blue-50", "border-blue-500");
        });
      }
      if (input.checked) {
        label.classList.add("bg-blue-50", "border-blue-500");
      } else {
        label.classList.remove("bg-blue-50", "border-blue-500");
      }
    });

    optionsContainer.appendChild(label);
  });
}

function submitAnswer() {
  const q = currentQuestions[currentQuestionIndex];
  const inputs = Array.from(
    document.querySelectorAll(`input[name="question-${q.id}"]:checked`),
  );

  if (inputs.length === 0) {
    // トースト通知（簡易的）
    const toast = document.createElement("div");
    toast.className =
      "fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-lg text-sm font-bold animate-pulse z-50 opacity-90";
    toast.innerHTML =
      '<i class="fas fa-exclamation-triangle mr-2 text-yellow-400"></i>回答を選択してください';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1500);
    return;
  }

  const selectedIndices = inputs.map((input) => parseInt(input.value));
  userAnswers[q.id] = selectedIndices;

  if (currentQuestionIndex < currentQuestions.length - 1) {
    currentQuestionIndex++;
    // フェードアニメーションリセット
    quizScreen.classList.remove("fade-in");
    void quizScreen.offsetWidth;
    quizScreen.classList.add("fade-in");
    renderQuestion();
    scrollToTop();
  } else {
    showResults();
  }
}

function showResults() {
  let score = 0;
  reviewList.innerHTML = "";

  currentQuestions.forEach((q, idx) => {
    const userSelected = userAnswers[q.id] || [];
    userSelected.sort((a, b) => a - b);
    const correctSorted = [...q.correct].sort((a, b) => a - b);

    const isCorrect =
      JSON.stringify(userSelected) === JSON.stringify(correctSorted);
    if (isCorrect) score++;

    const item = document.createElement("div");
    item.className = `p-4 rounded-xl border-l-4 shadow-sm bg-white text-sm ${isCorrect ? "border-green-500" : "border-red-500"}`;

    // 選択肢テキスト生成
    const getUserText = (indices) =>
      indices.length
        ? indices
            .map(
              (i) =>
                `<li class="ml-4 list-disc marker:text-gray-400">${q.options[i]}</li>`,
            )
            .join("")
        : '<span class="text-gray-400 italic">未回答</span>';
    const getCorrectText = (indices) =>
      indices
        .map(
          (i) =>
            `<li class="ml-4 list-disc marker:text-blue-400">${q.options[i]}</li>`,
        )
        .join("");

    const sourceBadge = q.source
      ? `<div class="mt-3 pt-2 border-t border-gray-100 text-right">
                    <span class="inline-flex items-center text-slate-400 text-[10px] bg-slate-50 px-2 py-1 rounded">
                        <i class="fas fa-book mr-1"></i>${q.source}
                    </span>
                </div>`
      : "";

    item.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <span class="text-slate-400 font-bold text-xs uppercase">Q${idx + 1}</span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-sm flex items-center ${isCorrect ? "bg-green-500" : "bg-red-500"}">
                        <i class="fas ${isCorrect ? "fa-check" : "fa-times"} mr-1"></i> ${isCorrect ? "正解" : "不正解"}
                    </span>
                </div>
                
                <p class="mb-3 font-bold text-slate-800 leading-snug">${q.text}</p>
                
                <div class="space-y-3 mb-4">
                    <div class="p-3 bg-gray-50 rounded border border-slate-100">
                        <span class="block font-bold mb-1 text-xs ${isCorrect ? "text-green-700" : "text-red-700"}">
                            あなたの回答
                        </span>
                        <ul class="space-y-1 text-slate-700 text-xs">${getUserText(userSelected)}</ul>
                    </div>
                    ${
                      !isCorrect
                        ? `
                    <div class="p-3 bg-blue-50 rounded border border-blue-100">
                        <span class="block font-bold mb-1 text-xs text-blue-700">
                            正解
                        </span>
                        <ul class="space-y-1 text-slate-700 text-xs">${getCorrectText(correctSorted)}</ul>
                    </div>`
                        : ""
                    }
                </div>

                <div class="text-xs text-slate-700 bg-yellow-50 p-3 rounded border border-yellow-100 explanation-content leading-relaxed">
                    <div class="flex items-center mb-1 text-yellow-800 font-bold uppercase tracking-wide text-[10px]">
                        <i class="fas fa-lightbulb mr-1 text-yellow-500"></i> 解説
                    </div>
                    ${q.explanation}
                    ${sourceBadge}
                </div>
            `;
    reviewList.appendChild(item);
  });

  scoreDisplay.textContent = score;

  if (score === 10) {
    scoreMessage.innerHTML = `<span class="text-green-600 font-bold">Perfect!! 全問正解です！</span>`;
  } else if (score >= 8) {
    scoreMessage.innerHTML = `<span class="text-blue-600 font-bold">Excellent! 合格圏内です。</span>`;
  } else {
    scoreMessage.innerHTML = `<span class="text-slate-500">復習して知識を定着させましょう。</span>`;
  }

  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
  btnStart.classList.add("hidden");
  btnSubmit.classList.add("hidden");
  btnRetry.classList.remove("hidden");
  progressContainer.classList.add("hidden");
  scrollToTop();
}
