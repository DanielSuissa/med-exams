// Load questions from JSON file
let questions = [];
let currentQuestion = 0;
let userAnswers = [];
let score = 0;

// DOM Elements
const startScreen = document.getElementById('start-screen');
const examScreen = document.getElementById('exam-screen');
const resultsScreen = document.getElementById('results-screen');
const startBtn = document.getElementById('start-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const questionNumber = document.getElementById('question-number');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const explanation = document.getElementById('explanation');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const currentScore = document.getElementById('current-score');

// Fisher-Yates shuffle algorithm
function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// Shuffle options while tracking correct answer
function shuffleOptions(question) {
    const correctOption = question.options[question.correctAnswer];
    const shuffledOptions = shuffleArray(question.options);
    const newCorrectIndex = shuffledOptions.indexOf(correctOption);
    
    return {
        ...question,
        options: shuffledOptions,
        correctAnswer: newCorrectIndex
    };
}

// Load questions from JSON
fetch('questions.json')
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        questions = data.questions.map(q => shuffleOptions(q));
        console.log(`Loaded ${questions.length} questions with shuffled options`);
    })
    .catch(error => {
        console.error('Error loading questions:', error);
        alert('שגיאה בטעינת השאלות. אנא רענן את הדף.');
    });

// Start exam
startBtn.addEventListener('click', () => {
    if (questions.length === 0) {
        alert('השאלות עדיין נטענות, אנא המתן...');
        return;
    }
    startScreen.classList.remove('active');
    examScreen.classList.add('active');
    userAnswers = new Array(questions.length).fill(null);
    currentQuestion = 0;
    score = 0;
    displayQuestion();
});

// Display current question
function displayQuestion() {
    const question = questions[currentQuestion];
    
    // Update question number and text
    questionNumber.textContent = `שאלה ${currentQuestion + 1}`;
    questionText.textContent = question.question;
    
    // Update progress
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${currentQuestion + 1}/${questions.length}`;
    
    // Update score display
    const answeredQuestions = userAnswers.filter(a => a !== null).length;
    currentScore.textContent = `ניקוד: ${score}/${answeredQuestions}`;
    
    // Clear and populate options
    optionsContainer.innerHTML = '';
    explanation.classList.remove('show');
    explanation.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.textContent = option;
        
        // If user already answered this question
        if (userAnswers[currentQuestion] !== null) {
            optionDiv.style.cursor = 'default';
            if (index === userAnswers[currentQuestion]) {
                optionDiv.classList.add('selected');
            }
            if (index === question.correctAnswer) {
                optionDiv.classList.add('correct');
            } else if (index === userAnswers[currentQuestion]) {
                optionDiv.classList.add('wrong');
            }
            showExplanation(question);
        } else {
            // Allow selection
            optionDiv.addEventListener('click', () => selectAnswer(index));
        }
        
        optionsContainer.appendChild(optionDiv);
    });
    
    // Update navigation buttons
    prevBtn.disabled = currentQuestion === 0;
    nextBtn.disabled = userAnswers[currentQuestion] === null;
    
    if (currentQuestion === questions.length - 1 && userAnswers[currentQuestion] !== null) {
        nextBtn.textContent = 'סיים מבחן';
    } else {
        nextBtn.textContent = 'שאלה הבאה';
    }
}

// Select answer
function selectAnswer(selectedIndex) {
    const question = questions[currentQuestion];
    
    // Save user answer
    userAnswers[currentQuestion] = selectedIndex;
    
    // Update score
    if (selectedIndex === question.correctAnswer) {
        score++;
    }
    
    // Update UI - get fresh reference to options
    const options = Array.from(optionsContainer.querySelectorAll('.option'));
    options.forEach((option, index) => {
        option.style.cursor = 'default';
        option.style.pointerEvents = 'none'; // Disable further clicks
        
        if (index === selectedIndex) {
            option.classList.add('selected');
        }
        if (index === question.correctAnswer) {
            option.classList.add('correct');
        } else if (index === selectedIndex) {
            option.classList.add('wrong');
        }
    });
    
    // Show explanation
    showExplanation(question);
    
    // Enable next button
    nextBtn.disabled = false;
    
    // Update score display
    const answeredQuestions = userAnswers.filter(a => a !== null).length;
    currentScore.textContent = `ניקוד: ${score}/${answeredQuestions}`;
}

// Show explanation
function showExplanation(question) {
    explanation.innerHTML = `<strong>הסבר:</strong> ${question.explanation}`;
    explanation.classList.add('show');
}

// Previous question
prevBtn.addEventListener('click', () => {
    if (currentQuestion > 0) {
        currentQuestion--;
        displayQuestion();
    }
});

// Next question or finish
nextBtn.addEventListener('click', () => {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        displayQuestion();
    } else {
        showResults();
    }
});

// Show results
function showResults() {
    examScreen.classList.remove('active');
    resultsScreen.classList.add('active');
    
    const percentage = Math.round((score / questions.length) * 100);
    const correctCount = score;
    const wrongCount = questions.length - score;
    
    document.getElementById('final-score').textContent = score;
    document.getElementById('percentage').textContent = `${percentage}%`;
    document.getElementById('correct-count').textContent = correctCount;
    document.getElementById('wrong-count').textContent = wrongCount;
    
    // Evaluation
    let evaluation = '';
    if (percentage >= 90) {
        evaluation = '🌟 מצוין! ידע מעולה בטוקסיקולוגיה!';
    } else if (percentage >= 80) {
        evaluation = '👏 טוב מאוד! ידע טוב בטוקסיקולוגיה';
    } else if (percentage >= 70) {
        evaluation = '👍 טוב! יש בסיס טוב, אך כדאי לחזור על החומר';
    } else if (percentage >= 60) {
        evaluation = '📚 בסדר. מומלץ ללמוד את החומר שוב';
    } else {
        evaluation = '📖 יש מקום לשיפור. מומלץ ללמוד את החומר לעומק';
    }
    
    document.getElementById('evaluation').textContent = evaluation;
}

// Restart exam
restartBtn.addEventListener('click', () => {
    resultsScreen.classList.remove('active');
    startScreen.classList.add('active');
    currentQuestion = 0;
    userAnswers = [];
    score = 0;
});