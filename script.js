let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let startTime = null;
let timerInterval = null;

// Load questions from JSON
async function loadQuestions() {
    try {
        const response = await fetch('questions.json');
        const data = await response.json();
        questions = data.questions;
        console.log(`Loaded ${questions.length} questions`);
    } catch (error) {
        console.error('Error loading questions:', error);
        alert('שגיאה בטעינת השאלות. אנא רענן את הדף.');
    }
}

// Start the exam
function startExam() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('examScreen').style.display = 'block';
    startTime = new Date();
    startTimer();
    displayQuestion();
}

// Start timer
function startTimer() {
    timerInterval = setInterval(() => {
        const now = new Date();
        const diff = now - startTime;
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        document.getElementById('timer').textContent = 
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

// Display current question
function displayQuestion() {
    const question = questions[currentQuestionIndex];
    
    // Update question number and text
    document.getElementById('questionNumber').textContent = `שאלה ${currentQuestionIndex + 1} מתוך ${questions.length}`;
    document.getElementById('questionText').textContent = question.question;
    
    // Update progress bar
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    document.getElementById('progressFill').style.width = `${progress}%`;
    document.getElementById('progressText').textContent = `${currentQuestionIndex + 1} / ${questions.length}`;
    
    // Display options
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.textContent = option;
        optionDiv.onclick = () => selectAnswer(index);
        
        // If already answered, show the result
        if (userAnswers[currentQuestionIndex] !== undefined) {
            optionDiv.classList.add('disabled');
            if (index === question.correctAnswer) {
                optionDiv.classList.add('correct');
            } else if (index === userAnswers[currentQuestionIndex]) {
                optionDiv.classList.add('incorrect');
            }
        }
        
        optionsContainer.appendChild(optionDiv);
    });
    
    // Show/hide explanation
    const explanationDiv = document.getElementById('explanation');
    if (userAnswers[currentQuestionIndex] !== undefined) {
        explanationDiv.style.display = 'block';
        document.getElementById('explanationText').textContent = question.explanation;
        document.getElementById('nextBtn').disabled = false;
    } else {
        explanationDiv.style.display = 'none';
        document.getElementById('nextBtn').disabled = true;
    }
    
    // Update navigation buttons
    document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;
    
    // Show finish button on last question if answered
    if (currentQuestionIndex === questions.length - 1 && userAnswers[currentQuestionIndex] !== undefined) {
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('finishBtn').style.display = 'inline-block';
    } else {
        document.getElementById('nextBtn').style.display = 'inline-block';
        document.getElementById('finishBtn').style.display = 'none';
    }
}

// Select an answer
function selectAnswer(answerIndex) {
    if (userAnswers[currentQuestionIndex] !== undefined) {
        return; // Already answered
    }
    
    userAnswers[currentQuestionIndex] = answerIndex;
    displayQuestion();
}

// Go to previous question
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

// Go to next question
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    }
}

// Finish exam
function finishExam() {
    // Check if all questions are answered
    const unanswered = questions.length - userAnswers.filter(a => a !== undefined).length;
    if (unanswered > 0) {
        if (!confirm(`יש ${unanswered} שאלות שלא נענו. האם אתה בטוח שברצונך לסיים?`)) {
            return;
        }
    }
    
    clearInterval(timerInterval);
    calculateResults();
}

// Calculate and display results
function calculateResults() {
    let correctCount = 0;
    
    userAnswers.forEach((answer, index) => {
        if (answer === questions[index].correctAnswer) {
            correctCount++;
        }
    });
    
    const wrongCount = userAnswers.filter(a => a !== undefined).length - correctCount;
    const score = Math.round((correctCount / questions.length) * 100);
    
    // Calculate time
    const endTime = new Date();
    const totalTime = endTime - startTime;
    const hours = Math.floor(totalTime / 3600000);
    const minutes = Math.floor((totalTime % 3600000) / 60000);
    const seconds = Math.floor((totalTime % 60000) / 1000);
    const timeString = `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    // Display results
    document.getElementById('examScreen').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'block';
    
    document.getElementById('scoreValue').textContent = `${score}%`;
    document.getElementById('correctAnswers').textContent = correctCount;
    document.getElementById('wrongAnswers').textContent = wrongCount;
    document.getElementById('totalTime').textContent = timeString;
    
    // Evaluation
    let evaluation = '';
    if (score >= 90) {
        evaluation = 'מצוין! הידע שלך בטוקסיקולוגיה מעולה! 🎉';
    } else if (score >= 80) {
        evaluation = 'טוב מאוד! יש לך ידע טוב בטוקסיקולוגיה. 👍';
    } else if (score >= 70) {
        evaluation = 'לא רע! יש לך בסיס טוב, אבל יש מקום לשיפור. 📚';
    } else if (score >= 60) {
        evaluation = 'סביר. מומלץ לחזור על החומר ולנסות שוב. 📖';
    } else {
        evaluation = 'יש צורך בלימוד מעמיק יותר של החומר. אל תוותר! 💪';
    }
    
    document.getElementById('evaluation').textContent = evaluation;
}

// Review exam
function reviewExam() {
    currentQuestionIndex = 0;
    document.getElementById('resultsScreen').style.display = 'none';
    document.getElementById('examScreen').style.display = 'block';
    displayQuestion();
}

// Restart exam
function restartExam() {
    if (confirm('האם אתה בטוח שברצונך להתחיל מחדש? כל התשובות יימחקו.')) {
        currentQuestionIndex = 0;
        userAnswers = [];
        document.getElementById('resultsScreen').style.display = 'none';
        document.getElementById('welcomeScreen').style.display = 'block';
    }
}

// Load questions on page load
window.addEventListener('DOMContentLoaded', loadQuestions);