let quizData = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;
let userAnswers = []; // Array to store what the user picked

// DOM Elements
const fileInput = document.getElementById("file-input");
const uploadSection = document.getElementById("upload-section");
const quizSection = document.getElementById("quiz-section");
const resultSection = document.getElementById("result-section");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const nextBtn = document.getElementById("next-btn");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");
const backBtn = document.getElementById("back-btn");
resultSection.style.display = "none";

// 1. Handle File Upload
fileInput.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
        try {
            quizData = JSON.parse(event.target.result);
            if (!Array.isArray(quizData) || quizData.length === 0)
                throw new Error();
            startQuiz();
        } catch (err) {
            document.getElementById("file-error").innerText =
                "Invalid JSON file. Please check the format.";
        }
    };
    reader.readAsText(file);
});

// 2. Start Quiz Logic
function startQuiz() {
    uploadSection.style.display = "none";
    quizSection.style.display = "block";
    showQuestion();
}

// 3. Display Question
function showQuestion() {
    const currentQuestion = quizData[currentQuestionIndex];

    // Update UI
    questionText.innerText = currentQuestion.question;
    optionsContainer.innerHTML = "";

    // Manage Button States
    backBtn.disabled = currentQuestionIndex === 0;
    nextBtn.innerText =
        currentQuestionIndex === quizData.length - 1
            ? "Finish"
            : "Next Question";
    nextBtn.disabled = userAnswers[currentQuestionIndex] === undefined;

    currentQuestion.options.forEach((option) => {
        const button = document.createElement("button");
        button.innerText = option;

        // If user already answered this (from going back), highlight it
        if (userAnswers[currentQuestionIndex] === option) {
            button.classList.add("selected");
        }

        button.onclick = () => {
            userAnswers[currentQuestionIndex] = option; // Save answer
            selectOption(button, option);
        };
        optionsContainer.appendChild(button);
    });

    updateProgress();
}

// 4. Handle Option Selection
function selectOption(button, option) {
    // Visual feedback
    Array.from(optionsContainer.children).forEach((btn) =>
        btn.classList.remove("selected"),
    );
    button.classList.add("selected");

    selectedAnswer = option;
    nextBtn.disabled = false;
}

// 5. Handle Next Button / Submission

backBtn.onclick = () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion();
    }
};

nextBtn.onclick = () => {
    if (currentQuestionIndex < quizData.length - 1) {
        currentQuestionIndex++;
        showQuestion();
    } else {
        showResult();
    }
};

// 6. Show Final Score
function showResult() {
    quizSection.style.display = "none";
    resultSection.style.display = "block";

    let finalScore = 0;
    const summaryContainer = document.getElementById("quiz-summary");
    summaryContainer.innerHTML = "<h3>Review Your Answers:</h3>";

    quizData.forEach((item, index) => {
        const isCorrect = userAnswers[index] === item.answer;
        if (isCorrect) finalScore++;

        const summaryItem = document.createElement("div");
        summaryItem.className = `summary-item ${isCorrect ? "correct" : "wrong"}`;
        summaryItem.innerHTML = `
            <p><strong>Q${index + 1}: ${item.question}</strong></p>
            <p>Your Answer: ${userAnswers[index] || "Skipped"} ${isCorrect ? "✅" : "❌"}</p>
            ${!isCorrect ? `<p class="correct-hint">Correct Answer: ${item.answer}</p>` : ""}
            <hr>
        `;
        summaryContainer.appendChild(summaryItem);
    });

    document.getElementById("score-display").innerText =
        `${finalScore} / ${quizData.length}`;
}
// New Function to toggle UI
function showInput(method) {
    document.getElementById("paste-wrapper").style.display =
        method === "paste" ? "block" : "none";
}

function updateProgress() {
    // Logic: (Current index / Total length) * 100
    const progressPercent =
        ((currentQuestionIndex + 1) / quizData.length) * 100;

    progressBar.style.width = `${progressPercent}%`;
    progressText.innerText = `Question ${currentQuestionIndex + 1} of ${quizData.length}`;
}

// Logic for the Paste Button
document
    .getElementById("load-pasted-json")
    .addEventListener("click", function () {
        const rawData = document.getElementById("json-paste").value;
        try {
            quizData = JSON.parse(rawData);
            if (!Array.isArray(quizData) || quizData.length === 0)
                throw new Error("Empty or invalid array");
            startQuiz();
        } catch (err) {
            document.getElementById("file-error").innerText =
                "Invalid JSON format. Check your brackets and commas.";
        }
    });
