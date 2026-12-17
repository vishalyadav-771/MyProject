const questions = [
    { question: '2 + 2 =', options: ['3', '4', '5', '6'], answer: 1 },
    { question: 'What is the capital of India?', options: ['Delhi', 'Mumbai', 'Kolkata', 'Chennai'], answer: 0 },
    { question: '5 × 6 =', options: ['11', '30', '25', '20'], answer: 1 },
    { question: 'What is the national bird of India?', options: ['Peacock', 'Pigeon', 'Eagle', 'Crow'], answer: 0 }
];

const questionPanel = document.getElementById('question-panel');
const resultPanel = document.getElementById('result-panel');
const questionElement = document.getElementById('question');
const questionNumber = document.getElementById('question-number');
const questionTotal = document.getElementById('question-total');
const optionsElement = document.getElementById('options');
const feedbackElement = document.getElementById('feedback');
const progressElement = document.getElementById('progress');
const nextButton = document.getElementById('next');
const finalScore = document.getElementById('final-score');

let currentQuestion = 0;
let score = 0;
let hasAnswered = false;

questionTotal.textContent = String(questions.length);
progressElement.max = questions.length;

function showQuestion() {
    const question = questions[currentQuestion];
    questionElement.textContent = question.question;
    questionNumber.textContent = String(currentQuestion + 1);
    progressElement.value = currentQuestion;
    feedbackElement.textContent = '';
    nextButton.disabled = true;
    nextButton.textContent = currentQuestion === questions.length - 1 ? 'See your score' : 'Next question';
    hasAnswered = false;
    optionsElement.replaceChildren();

    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'option';
        button.textContent = option;
        button.addEventListener('click', () => selectAnswer(index));
        optionsElement.appendChild(button);
    });
}

function selectAnswer(selectedIndex) {
    if (hasAnswered) {
        return;
    }

    hasAnswered = true;
    const question = questions[currentQuestion];
    const isCorrect = selectedIndex === question.answer;
    if (isCorrect) {
        score++;
    }

    Array.from(optionsElement.children).forEach((button, index) => {
        button.disabled = true;
        if (index === question.answer) {
            button.classList.add('is-correct');
        } else if (index === selectedIndex) {
            button.classList.add('is-incorrect');
        }
    });

    feedbackElement.textContent = isCorrect
        ? 'Correct!'
        : `Not quite. The correct answer is ${question.options[question.answer]}.`;
    nextButton.disabled = false;
}

function showResults() {
    questionPanel.hidden = true;
    resultPanel.hidden = false;
    progressElement.value = questions.length;
    finalScore.textContent = `You scored ${score} out of ${questions.length}.`;
    document.getElementById('result-title').focus();
}

nextButton.addEventListener('click', () => {
    if (!hasAnswered) {
        return;
    }

    currentQuestion++;
    if (currentQuestion === questions.length) {
        showResults();
    } else {
        showQuestion();
    }
});

document.getElementById('restart').addEventListener('click', () => {
    currentQuestion = 0;
    score = 0;
    resultPanel.hidden = true;
    questionPanel.hidden = false;
    showQuestion();
    optionsElement.querySelector('button').focus();
});

document.getElementById('result-title').tabIndex = -1;
showQuestion();