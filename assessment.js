// Assessment and Certification System for BICSL Platform

class AssessmentSystem {
    constructor() {
        this.currentAssessment = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.startTime = null;
        this.currentUserId = 'demo-user';
        this.questionBank = [];
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.loadQuestionBank();
    }

    loadQuestionBank() {
        // Comprehensive question bank for BICSL certification
        this.questionBank = {
            'intro-infection-control': [
                {
                    question: "What is the most important factor in preventing healthcare-associated infections?",
                    options: ["Hand hygiene", "Environmental cleaning", "PPE use", "Patient isolation"],
                    correct: 0,
                    explanation: "Hand hygiene is the single most important measure to prevent transmission of infectious agents in healthcare settings."
                },
                {
                    question: "Which of the following breaks the chain of infection?",
                    options: ["Proper hand hygiene", "Using PPE correctly", "Environmental cleaning", "All of the above"],
                    correct: 3,
                    explanation: "All infection control measures work together to break different links in the chain of infection."
                },
                {
                    question: "Healthcare-associated infections (HAIs) are:",
                    options: ["Infections present at admission", "Infections acquired during healthcare delivery", "Community-acquired infections", "Genetic disorders"],
                    correct: 1,
                    explanation: "HAIs are infections that patients acquire during the course of receiving healthcare treatment."
                }
            ],
            'hand-hygiene': [
                {
                    question: "According to WHO, how many moments exist for hand hygiene?",
                    options: ["3", "4", "5", "6"],
                    correct: 2,
                    explanation: "The WHO identifies 5 critical moments for hand hygiene in healthcare settings."
                },
                {
                    question: "When should you use soap and water instead of alcohol-based hand rub?",
                    options: ["When hands are visibly soiled", "After caring for C. diff patients", "Before eating", "All of the above"],
                    correct: 3,
                    explanation: "Soap and water should be used when hands are visibly soiled, after C. diff exposure, and before eating."
                },
                {
                    question: "The minimum time for effective alcohol-based hand rub is:",
                    options: ["15 seconds", "20 seconds", "30 seconds", "1 minute"],
                    correct: 1,
                    explanation: "Alcohol-based hand rub should be applied for 20-30 seconds until hands are completely dry."
                }
            ],
            'ppe-basics': [
                {
                    question: "What is the correct sequence for donning PPE?",
                    options: ["Gloves, gown, mask, goggles", "Gown, mask, goggles, gloves", "Mask, gloves, gown, goggles", "Goggles, mask, gown, gloves"],
                    correct: 1,
                    explanation: "The correct donning sequence is: gown, mask/respirator, goggles/face shield, then gloves."
                },
                {
                    question: "When should gloves be changed?",
                    options: ["Between different procedures on the same patient", "When moving from contaminated to clean body sites", "When torn or punctured", "All of the above"],
                    correct: 3,
                    explanation: "Gloves should be changed in all these situations to prevent cross-contamination."
                },
                {
                    question: "N95 respirators are required for:",
                    options: ["Standard precautions", "Contact precautions", "Droplet precautions", "Airborne precautions"],
                    correct: 3,
                    explanation: "N95 respirators are specifically required for airborne precautions to filter small particles."
                }
            ],
            'cleaning-disinfection': [
                {
                    question: "What is the hierarchy of environmental decontamination?",
                    options: ["Sterilization → Disinfection → Cleaning", "Cleaning → Disinfection → Sterilization", "Disinfection → Cleaning → Sterilization", "All are equal"],
                    correct: 1,
                    explanation: "The hierarchy starts with cleaning (removes debris), then disinfection (kills pathogens), then sterilization if needed."
                },
                {
                    question: "High-touch surfaces should be cleaned:",
                    options: ["Once daily", "Once per shift", "Multiple times per day", "Once weekly"],
                    correct: 2,
                    explanation: "High-touch surfaces require frequent cleaning throughout the day as they pose higher contamination risk."
                }
            ],
            'isolation-precautions': [
                {
                    question: "Contact precautions are used for:",
                    options: ["Influenza", "Tuberculosis", "MRSA", "Measles"],
                    correct: 2,
                    explanation: "MRSA requires contact precautions as it spreads through direct contact or contaminated surfaces."
                },
                {
                    question: "Which precautions require a negative pressure room?",
                    options: ["Standard precautions", "Contact precautions", "Droplet precautions", "Airborne precautions"],
                    correct: 3,
                    explanation: "Airborne precautions require negative pressure rooms to prevent airborne pathogens from escaping."
                }
            ],
            'bloodborne-safety': [
                {
                    question: "What should you do immediately after a needlestick injury?",
                    options: ["Apply antiseptic", "Wash with soap and water", "Report to supervisor", "Both B and C"],
                    correct: 3,
                    explanation: "After needlestick injury, immediately wash the area and report for post-exposure evaluation and prophylaxis."
                },
                {
                    question: "Which bloodborne pathogen has the highest transmission risk from needlestick?",
                    options: ["HIV", "Hepatitis B", "Hepatitis C", "All are equal"],
                    correct: 1,
                    explanation: "Hepatitis B has the highest transmission risk from occupational needlestick injuries."
                }
            ]
        };
    }

    setupEventListeners() {
        // Quick Quiz buttons
        document.addEventListener('click', (e) => {
            if (e.target.textContent === 'Start Quiz') {
                this.startQuickQuiz();
            } else if (e.target.textContent === 'Take Exam') {
                this.startCertificationExam();
            }
        });
    }

    async startQuickQuiz() {
        const questions = this.generateQuickQuiz();
        await this.startAssessment('quick_quiz', null, questions);
    }

    async startModuleQuiz(moduleId) {
        const questions = this.questionBank[moduleId] || [];
        if (questions.length === 0) {
            alert('No quiz available for this module yet.');
            return;
        }
        await this.startAssessment('module_quiz', moduleId, questions);
    }

    async startCertificationExam() {
        // Check if all modules are completed
        if (!await this.canTakeCertificationExam()) {
            alert('Please complete all learning modules before taking the certification exam.');
            return;
        }

        const questions = this.generateCertificationExam();
        await this.startAssessment('certification_exam', null, questions);
    }

    async canTakeCertificationExam() {
        try {
            const response = await fetch(`tables/user_progress?search=${this.currentUserId}`);
            const data = await response.json();
            const progress = data.data || [];
            
            // Check if all modules are completed
            const requiredModules = ['intro-infection-control', 'hand-hygiene', 'ppe-basics', 'cleaning-disinfection', 'isolation-precautions', 'bloodborne-safety'];
            const completedModules = progress.filter(p => p.status === 'completed').map(p => p.module_id);
            
            return requiredModules.every(module => completedModules.includes(module));
        } catch (error) {
            console.error('Error checking module completion:', error);
            return false;
        }
    }

    generateQuickQuiz() {
        // Select random questions from different categories
        const allQuestions = [];
        Object.values(this.questionBank).forEach(questions => {
            allQuestions.push(...questions);
        });

        return this.shuffleArray(allQuestions).slice(0, 10);
    }

    generateCertificationExam() {
        // Comprehensive exam with questions from all modules
        const examQuestions = [];
        
        Object.entries(this.questionBank).forEach(([moduleId, questions]) => {
            // Take all questions from each module
            examQuestions.push(...questions);
        });

        // Add additional challenging questions
        examQuestions.push(
            {
                question: "A patient with suspected tuberculosis should be placed in which type of isolation?",
                options: ["Contact precautions", "Droplet precautions", "Airborne precautions", "Standard precautions only"],
                correct: 2,
                explanation: "Tuberculosis requires airborne precautions with N95 respirators and negative pressure rooms."
            },
            {
                question: "What is the minimum alcohol concentration effective for hand antisepsis?",
                options: ["60%", "70%", "80%", "90%"],
                correct: 0,
                explanation: "Alcohol-based hand sanitizers should contain at least 60% alcohol to be effective."
            },
            {
                question: "Which statement about standard precautions is correct?",
                options: ["Only used for infectious patients", "Applied to all patients", "Only for blood-borne pathogens", "Replaced by transmission-based precautions"],
                correct: 1,
                explanation: "Standard precautions should be applied to all patients, regardless of their diagnosis or infection status."
            }
        );

        return this.shuffleArray(examQuestions).slice(0, 50);
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    async startAssessment(type, moduleId, questions) {
        this.currentAssessment = {
            type: type,
            moduleId: moduleId,
            questions: questions,
            totalQuestions: questions.length,
            timeLimit: type === 'certification_exam' ? 60 : type === 'module_quiz' ? 20 : 15 // minutes
        };

        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.startTime = Date.now();

        this.showAssessmentModal();
        this.renderQuestion();
    }

    showAssessmentModal() {
        // Create assessment modal if it doesn't exist
        let modal = document.getElementById('assessment-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'assessment-modal';
            modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50';
            modal.innerHTML = `
                <div class="flex items-center justify-center min-h-screen p-4">
                    <div class="bg-white rounded-xl shadow-xl w-full max-w-3xl">
                        <div id="assessment-header" class="p-6 border-b border-gray-200">
                            <!-- Header content -->
                        </div>
                        <div id="assessment-content" class="p-6">
                            <!-- Question content -->
                        </div>
                        <div id="assessment-footer" class="p-6 border-t border-gray-200">
                            <!-- Footer content -->
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        modal.classList.remove('hidden');
        this.renderAssessmentHeader();
    }

    renderAssessmentHeader() {
        const header = document.getElementById('assessment-header');
        const assessment = this.currentAssessment;
        
        const typeNames = {
            'quick_quiz': 'Quick Knowledge Check',
            'module_quiz': 'Module Quiz',
            'certification_exam': 'BICSL Certification Exam'
        };

        header.innerHTML = `
            <div class="flex items-center justify-between">
                <div>
                    <h2 class="text-2xl font-bold text-gray-900">${typeNames[assessment.type]}</h2>
                    <p class="text-gray-600">${assessment.totalQuestions} questions • ${assessment.timeLimit} minutes</p>
                </div>
                <div class="text-right">
                    <div class="text-sm text-gray-600">Question ${this.currentQuestionIndex + 1} of ${assessment.totalQuestions}</div>
                    <div class="text-lg font-semibold text-primary" id="assessment-timer">${assessment.timeLimit}:00</div>
                </div>
            </div>
            <div class="mt-4 bg-gray-200 rounded-full h-2">
                <div class="bg-primary h-2 rounded-full transition-all" style="width: ${((this.currentQuestionIndex + 1) / assessment.totalQuestions) * 100}%"></div>
            </div>
        `;

        this.startTimer();
    }

    startTimer() {
        const timerElement = document.getElementById('assessment-timer');
        const endTime = this.startTime + (this.currentAssessment.timeLimit * 60 * 1000);

        const updateTimer = () => {
            const remaining = endTime - Date.now();
            if (remaining <= 0) {
                this.submitAssessment(true); // Auto-submit when time expires
                return;
            }

            const minutes = Math.floor(remaining / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);
            timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

            // Warning colors
            if (remaining < 300000) { // Last 5 minutes
                timerElement.className = 'text-lg font-semibold text-red-600';
            } else if (remaining < 600000) { // Last 10 minutes
                timerElement.className = 'text-lg font-semibold text-yellow-600';
            }
        };

        this.timerInterval = setInterval(updateTimer, 1000);
        updateTimer();
    }

    renderQuestion() {
        const content = document.getElementById('assessment-content');
        const question = this.currentAssessment.questions[this.currentQuestionIndex];

        content.innerHTML = `
            <div class="mb-6">
                <h3 class="text-xl font-semibold text-gray-900 mb-4">
                    ${question.question}
                </h3>
                
                <div class="space-y-3">
                    ${question.options.map((option, index) => `
                        <label class="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                            <input type="radio" name="question-answer" value="${index}" class="w-5 h-5 text-primary">
                            <span class="flex-1 text-gray-700">${option}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `;

        this.renderFooter();
    }

    renderFooter() {
        const footer = document.getElementById('assessment-footer');
        const isLastQuestion = this.currentQuestionIndex === this.currentAssessment.totalQuestions - 1;

        footer.innerHTML = `
            <div class="flex justify-between items-center">
                <button 
                    onclick="window.assessmentSystem.previousQuestion()"
                    class="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors ${this.currentQuestionIndex === 0 ? 'invisible' : ''}"
                >
                    <i class="fas fa-arrow-left mr-2"></i>Previous
                </button>
                
                <div class="text-sm text-gray-500">
                    ${this.userAnswers.length} of ${this.currentAssessment.totalQuestions} answered
                </div>
                
                <button 
                    onclick="window.assessmentSystem.${isLastQuestion ? 'submitAssessment()' : 'nextQuestion()'}"
                    class="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                    ${isLastQuestion ? 'Submit Assessment' : 'Next'} <i class="fas fa-arrow-right ml-2"></i>
                </button>
            </div>
        `;
    }

    nextQuestion() {
        this.saveCurrentAnswer();
        
        if (this.currentQuestionIndex < this.currentAssessment.totalQuestions - 1) {
            this.currentQuestionIndex++;
            this.renderQuestion();
            this.renderAssessmentHeader();
        }
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.renderQuestion();
            this.renderAssessmentHeader();
        }
    }

    saveCurrentAnswer() {
        const selectedAnswer = document.querySelector('input[name="question-answer"]:checked');
        if (selectedAnswer) {
            this.userAnswers[this.currentQuestionIndex] = parseInt(selectedAnswer.value);
        }
    }

    async submitAssessment(timeExpired = false) {
        this.saveCurrentAnswer();

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        const results = this.calculateResults();
        await this.saveResults(results, timeExpired);
        this.showResults(results, timeExpired);
    }

    calculateResults() {
        const questions = this.currentAssessment.questions;
        let correctAnswers = 0;
        const detailedResults = [];

        questions.forEach((question, index) => {
            const userAnswer = this.userAnswers[index];
            const isCorrect = userAnswer === question.correct;
            
            if (isCorrect) correctAnswers++;

            detailedResults.push({
                question: question.question,
                userAnswer: userAnswer !== undefined ? question.options[userAnswer] : 'No answer',
                correctAnswer: question.options[question.correct],
                isCorrect: isCorrect,
                explanation: question.explanation
            });
        });

        const score = Math.round((correctAnswers / questions.length) * 100);
        const passed = score >= 80;
        const timeTaken = Math.round((Date.now() - this.startTime) / 60000); // minutes

        return {
            score,
            correctAnswers,
            totalQuestions: questions.length,
            passed,
            timeTaken,
            detailedResults
        };
    }

    async saveResults(results, timeExpired) {
        try {
            const assessmentData = {
                user_id: this.currentUserId,
                assessment_type: this.currentAssessment.type,
                module_id: this.currentAssessment.moduleId || '',
                score: results.score,
                total_questions: results.totalQuestions,
                correct_answers: results.correctAnswers,
                time_taken: results.timeTaken,
                started_at: new Date(this.startTime).toISOString(),
                completed_at: new Date().toISOString(),
                passed: results.passed,
                answers: JSON.stringify(this.userAnswers)
            };

            await fetch('tables/assessments', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(assessmentData)
            });

            // Update module progress if this was a module quiz
            if (this.currentAssessment.moduleId && window.learningModules) {
                await window.learningModules.updateProgress(this.currentAssessment.moduleId, {
                    quiz_attempts: 1, // Would increment existing attempts in production
                    best_score: results.score
                });
            }

            // Check for badge achievements
            if (window.badgeSystem) {
                window.badgeSystem.checkQuizScore(results.score, this.currentAssessment.moduleId);
                
                if (this.currentAssessment.type === 'certification_exam') {
                    window.badgeSystem.checkCertificationExam(results.score);
                }
            }

        } catch (error) {
            console.error('Error saving assessment results:', error);
        }
    }

    showResults(results, timeExpired) {
        const modal = document.getElementById('assessment-modal');
        
        modal.innerHTML = `
            <div class="flex items-center justify-center min-h-screen p-4">
                <div class="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                    <div class="p-8">
                        <div class="text-center mb-8">
                            <div class="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${results.passed ? 'bg-green-100' : 'bg-red-100'}">
                                <i class="fas fa-${results.passed ? 'check' : 'times'} text-3xl ${results.passed ? 'text-green-600' : 'text-red-600'}"></i>
                            </div>
                            
                            <h2 class="text-3xl font-bold text-gray-900 mb-2">
                                ${results.passed ? 'Congratulations!' : 'Assessment Complete'}
                            </h2>
                            
                            <p class="text-lg text-gray-600 mb-4">
                                ${timeExpired ? 'Time expired. ' : ''}You scored ${results.score}% on your assessment
                            </p>
                            
                            ${results.passed ? 
                                `<div class="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                    <i class="fas fa-medal mr-2"></i>Passed with ${results.score}%
                                </div>` :
                                `<div class="inline-flex items-center px-4 py-2 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                                    <i class="fas fa-redo mr-2"></i>Try again - Need 80% to pass
                                </div>`
                            }
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div class="bg-gray-50 rounded-lg p-6 text-center">
                                <div class="text-3xl font-bold text-primary mb-2">${results.score}%</div>
                                <div class="text-sm text-gray-600">Final Score</div>
                            </div>
                            <div class="bg-gray-50 rounded-lg p-6 text-center">
                                <div class="text-3xl font-bold text-primary mb-2">${results.correctAnswers}/${results.totalQuestions}</div>
                                <div class="text-sm text-gray-600">Correct Answers</div>
                            </div>
                            <div class="bg-gray-50 rounded-lg p-6 text-center">
                                <div class="text-3xl font-bold text-primary mb-2">${results.timeTaken} min</div>
                                <div class="text-sm text-gray-600">Time Taken</div>
                            </div>
                        </div>

                        <div class="mb-8">
                            <h3 class="text-xl font-semibold text-gray-900 mb-4">Detailed Results</h3>
                            <div class="space-y-4 max-h-60 overflow-y-auto">
                                ${results.detailedResults.map((result, index) => `
                                    <div class="border border-gray-200 rounded-lg p-4">
                                        <div class="flex items-start space-x-3 mb-3">
                                            <div class="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${result.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}">
                                                <i class="fas fa-${result.isCorrect ? 'check' : 'times'} text-sm"></i>
                                            </div>
                                            <div class="flex-1">
                                                <p class="font-medium text-gray-900">${index + 1}. ${result.question}</p>
                                            </div>
                                        </div>
                                        <div class="ml-9 space-y-1 text-sm">
                                            <div class="text-gray-600">Your answer: <span class="${result.isCorrect ? 'text-green-600' : 'text-red-600'}">${result.userAnswer}</span></div>
                                            ${!result.isCorrect ? `<div class="text-gray-600">Correct answer: <span class="text-green-600">${result.correctAnswer}</span></div>` : ''}
                                            <div class="text-gray-500 italic">${result.explanation}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <div class="flex justify-center space-x-4">
                            <button 
                                onclick="window.assessmentSystem.closeAssessment()"
                                class="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            >
                                Close
                            </button>
                            ${!results.passed && this.currentAssessment.type !== 'certification_exam' ? `
                                <button 
                                    onclick="window.assessmentSystem.retakeAssessment()"
                                    class="px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
                                >
                                    Retake Assessment
                                </button>
                            ` : ''}
                            ${results.passed && this.currentAssessment.type === 'certification_exam' ? `
                                <button 
                                    onclick="window.assessmentSystem.downloadCertificate()"
                                    class="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    <i class="fas fa-download mr-2"></i>Download Certificate
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    closeAssessment() {
        const modal = document.getElementById('assessment-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.currentAssessment = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
    }

    retakeAssessment() {
        if (this.currentAssessment.type === 'module_quiz') {
            this.startModuleQuiz(this.currentAssessment.moduleId);
        } else if (this.currentAssessment.type === 'quick_quiz') {
            this.startQuickQuiz();
        }
    }

    downloadCertificate() {
        // Generate and download BICSL certificate
        alert('Certificate download would be implemented here. This would generate a PDF certificate with the user\'s name, score, and completion date.');
    }
}

// Initialize assessment system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.assessmentSystem = new AssessmentSystem();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AssessmentSystem;
}