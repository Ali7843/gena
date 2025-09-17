// Main JavaScript for BICSL Learning Platform

class BICSLPlatform {
    constructor() {
        this.currentSection = 'dashboard';
        this.progressChart = null;
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupMobileMenu();
        this.setupAIAssistant();
        this.setupKnowledgeBase();
        this.initProgressChart();
        this.showSection('dashboard');
        
        // Initialize other components when they're ready
        this.waitForComponents();
    }

    waitForComponents() {
        // Wait for badge system and learning modules to be ready
        const checkComponents = () => {
            if (window.badgeSystem && window.learningModules) {
                this.updateDashboard();
                clearInterval(componentCheck);
            }
        };
        
        const componentCheck = setInterval(checkComponents, 100);
        
        // Stop checking after 10 seconds
        setTimeout(() => clearInterval(componentCheck), 10000);
    }

    setupNavigation() {
        // Handle navigation clicks
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    const sectionId = href.substring(1);
                    this.showSection(sectionId);
                }
            });
        });

        // Handle start learning button
        document.addEventListener('click', (e) => {
            if (e.target.textContent === 'Start Learning') {
                e.preventDefault();
                this.showSection('modules');
            }
        });
    }

    setupMobileMenu() {
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('hidden');
            });
        }
    }

    setupAIAssistant() {
        const aiBtn = document.getElementById('ai-assistant-btn');
        const aiModal = document.getElementById('ai-modal');
        const closeBtn = document.getElementById('close-ai-modal');
        const chatInput = document.getElementById('chat-input');
        const sendBtn = document.getElementById('send-chat');

        if (aiBtn && aiModal) {
            aiBtn.addEventListener('click', () => {
                aiModal.classList.remove('hidden');
                chatInput?.focus();
            });
        }

        if (closeBtn && aiModal) {
            closeBtn.addEventListener('click', () => {
                aiModal.classList.add('hidden');
            });
        }

        if (sendBtn && chatInput) {
            sendBtn.addEventListener('click', () => this.sendChatMessage());
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendChatMessage();
                }
            });
        }

        // Close modal when clicking outside
        if (aiModal) {
            aiModal.addEventListener('click', (e) => {
                if (e.target === aiModal) {
                    aiModal.classList.add('hidden');
                }
            });
        }
    }

    sendChatMessage() {
        const chatInput = document.getElementById('chat-input');
        const chatMessages = document.getElementById('chat-messages');
        
        if (!chatInput || !chatMessages) return;

        const message = chatInput.value.trim();
        if (!message) return;

        // Add user message
        this.addChatMessage(message, 'user');
        chatInput.value = '';

        // Simulate AI response (in production, this would call a real AI service)
        setTimeout(() => {
            const response = this.generateAIResponse(message);
            this.addChatMessage(response, 'ai');
        }, 1000);
    }

    addChatMessage(message, sender) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const messageElement = document.createElement('div');
        messageElement.className = 'flex items-start space-x-3 chat-message';

        if (sender === 'user') {
            messageElement.innerHTML = `
                <div class="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <i class="fas fa-user text-white text-sm"></i>
                </div>
                <div class="user-message rounded-lg p-3 max-w-md ml-auto">
                    <p class="text-white">${message}</p>
                </div>
            `;
        } else {
            messageElement.innerHTML = `
                <div class="w-8 h-8 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                    <i class="fas fa-robot text-white text-sm"></i>
                </div>
                <div class="ai-message rounded-lg p-3 max-w-md">
                    <p class="text-gray-800">${message}</p>
                </div>
            `;
        }

        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    generateAIResponse(userMessage) {
        // Simple AI response simulation based on keywords
        const message = userMessage.toLowerCase();
        
        if (message.includes('hand') && message.includes('hygiene')) {
            return "Hand hygiene is crucial for infection prevention! Remember the WHO 5 Moments: before touching a patient, before clean procedures, after body fluid exposure, after touching a patient, and after touching patient surroundings. Would you like me to explain proper hand washing technique?";
        }
        
        if (message.includes('ppe') || message.includes('protective equipment')) {
            return "Personal Protective Equipment (PPE) includes gloves, gowns, masks, and eye protection. The key is selecting the right PPE for the situation and following proper donning and doffing procedures. Remember: gown first, then mask, then goggles, then gloves!";
        }
        
        if (message.includes('isolation') || message.includes('precaution')) {
            return "There are three types of transmission-based precautions: Contact (for infections spread by touch), Droplet (for respiratory infections), and Airborne (for diseases like TB). Standard precautions should always be used with all patients. Which type would you like to learn more about?";
        }
        
        if (message.includes('badge') || message.includes('achievement')) {
            return "Great question about badges! You can earn badges by completing modules, scoring well on quizzes, and accessing the knowledge base. Check your current progress in the Badges section. Keep learning to unlock more achievements!";
        }
        
        if (message.includes('quiz') || message.includes('test') || message.includes('assessment')) {
            return "Assessments help reinforce your learning! Each module has a quiz, and you can take the full BICSL certification exam once you complete all modules. Aim for 80% or higher to pass. Good luck!";
        }

        // Default responses
        const defaultResponses = [
            "That's an interesting question about infection control. Could you be more specific about which area you'd like to learn about - hand hygiene, PPE, isolation precautions, or cleaning procedures?",
            "I'm here to help with your BICSL training! You can ask me about any infection control topic, and I'll provide guidance based on the training materials.",
            "For detailed information, I recommend checking the Knowledge Base section. You can also review the specific learning modules related to your question.",
            "Remember that infection control is all about breaking the chain of infection. Which link in the chain would you like to focus on?"
        ];
        
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    setupKnowledgeBase() {
        const searchInput = document.getElementById('knowledge-search');
        const categorySelect = document.getElementById('knowledge-category');
        
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.searchKnowledgeBase();
            });
        }
        
        if (categorySelect) {
            categorySelect.addEventListener('change', () => {
                this.searchKnowledgeBase();
            });
        }

        // Load initial knowledge base content
        this.loadKnowledgeBase();
    }

    async loadKnowledgeBase() {
        try {
            const response = await fetch('tables/knowledge_base?sort=is_featured&limit=50');
            const data = await response.json();
            this.renderKnowledgeBase(data.data || []);
            
            // Track knowledge base access for badge
            if (window.badgeSystem) {
                window.badgeSystem.checkKnowledgeBaseAccess();
            }
        } catch (error) {
            console.error('Error loading knowledge base:', error);
        }
    }

    async searchKnowledgeBase() {
        const searchTerm = document.getElementById('knowledge-search')?.value || '';
        const category = document.getElementById('knowledge-category')?.value || '';
        
        try {
            let url = 'tables/knowledge_base?limit=50';
            if (searchTerm) {
                url += `&search=${encodeURIComponent(searchTerm)}`;
            }
            // Note: Category filtering would need to be implemented on the API side
            
            const response = await fetch(url);
            const data = await response.json();
            this.renderKnowledgeBase(data.data || []);
        } catch (error) {
            console.error('Error searching knowledge base:', error);
        }
    }

    renderKnowledgeBase(articles) {
        const content = document.getElementById('knowledge-content');
        if (!content) return;

        if (articles.length === 0) {
            content.innerHTML = `
                <div class="text-center py-12 text-gray-500">
                    <i class="fas fa-search text-4xl mb-4"></i>
                    <p class="text-lg">No articles found</p>
                    <p>Try adjusting your search terms or category filter</p>
                </div>
            `;
            return;
        }

        content.innerHTML = articles.map(article => `
            <div class="knowledge-card bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div class="flex items-start justify-between mb-3">
                    <div class="flex items-center space-x-3">
                        <span class="inline-block px-3 py-1 text-xs font-medium rounded-full ${
                            article.category === 'basics' ? 'bg-blue-100 text-blue-800' :
                            article.category === 'procedures' ? 'bg-green-100 text-green-800' :
                            article.category === 'equipment' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                        }">
                            ${article.category}
                        </span>
                        ${article.is_featured ? '<span class="inline-block px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">Featured</span>' : ''}
                    </div>
                    <span class="text-xs text-gray-500">${article.difficulty}</span>
                </div>
                
                <h3 class="text-xl font-semibold text-gray-900 mb-3">${article.title}</h3>
                
                <div class="prose prose-sm max-w-none text-gray-700 mb-4">
                    ${this.truncateHTML(article.content, 200)}
                </div>
                
                <div class="flex items-center justify-between">
                    <button 
                        onclick="window.bicsLearningPlatform.viewArticle('${article.id}')"
                        class="text-primary hover:text-blue-600 font-medium text-sm"
                    >
                        Read More <i class="fas fa-arrow-right ml-1"></i>
                    </button>
                    
                    <div class="flex items-center space-x-4 text-xs text-gray-500">
                        <span><i class="fas fa-eye mr-1"></i>${article.view_count}</span>
                        ${article.tags && article.tags.length > 0 ? `
                            <div class="flex space-x-1">
                                ${article.tags.slice(0, 2).map(tag => `
                                    <span class="px-2 py-1 bg-gray-100 rounded text-xs">${tag}</span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    }

    truncateHTML(html, maxLength) {
        const div = document.createElement('div');
        div.innerHTML = html;
        const text = div.textContent || div.innerText || '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    viewArticle(articleId) {
        alert(`Article viewer would be implemented here for article ID: ${articleId}`);
        // In production, this would open a detailed article view
    }

    initProgressChart() {
        const canvas = document.getElementById('progressChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Sample data - would be populated from user progress
        const data = {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Learning Progress',
                data: [10, 25, 45, 60],
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                fill: true,
                tension: 0.4
            }]
        };

        this.progressChart = new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section-content').forEach(section => {
            section.classList.add('hidden');
        });

        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.remove('hidden');
            this.currentSection = sectionId;
        }

        // Update navigation active state
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        document.querySelectorAll(`[href="#${sectionId}"]`).forEach(link => {
            link.classList.add('active');
        });

        // Load section-specific content
        this.loadSectionContent(sectionId);
    }

    loadSectionContent(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'modules':
                // Modules are loaded by the LearningModules class
                break;
            case 'badges':
                // Badges are loaded by the BadgeSystem class
                if (window.badgeSystem) {
                    window.badgeSystem.renderRecentAchievements();
                }
                break;
            case 'knowledge-base':
                this.loadKnowledgeBase();
                break;
            case 'assessment':
                this.loadAssessmentHistory();
                break;
        }
    }

    updateDashboard() {
        // Update progress from learning modules
        if (window.learningModules) {
            window.learningModules.updateDashboardProgress();
        }

        // Update recent achievements from badge system
        if (window.badgeSystem) {
            window.badgeSystem.renderRecentAchievements();
        }

        // Update progress chart with real data
        this.updateProgressChart();
    }

    updateProgressChart() {
        if (!this.progressChart || !window.learningModules) return;

        // Generate weekly progress data
        const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        const progress = [0, 15, 35, window.learningModules.getOverallProgress()];

        this.progressChart.data.datasets[0].data = progress;
        this.progressChart.update();
    }

    async loadAssessmentHistory() {
        const historyContainer = document.getElementById('assessment-history');
        if (!historyContainer) return;

        try {
            const response = await fetch(`tables/assessments?search=demo-user&sort=-completed_at&limit=5`);
            const data = await response.json();
            const assessments = data.data || [];

            if (assessments.length === 0) {
                historyContainer.innerHTML = `
                    <div class="text-center py-6 text-gray-500">
                        <i class="fas fa-clipboard-list text-2xl mb-2"></i>
                        <p class="text-sm">No assessments taken yet</p>
                    </div>
                `;
                return;
            }

            historyContainer.innerHTML = assessments.map(assessment => {
                const date = new Date(assessment.completed_at).toLocaleDateString();
                const passed = assessment.passed;
                
                return `
                    <div class="assessment-card ${passed ? 'assessment-passed' : 'assessment-failed'} p-3 rounded-lg">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="font-medium text-sm">${assessment.assessment_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                                <p class="text-xs text-gray-600">${date}</p>
                            </div>
                            <div class="text-right">
                                <p class="font-bold ${passed ? 'text-green-600' : 'text-red-600'}">${assessment.score}%</p>
                                <p class="text-xs">${assessment.correct_answers}/${assessment.total_questions}</p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (error) {
            console.error('Error loading assessment history:', error);
            historyContainer.innerHTML = '<div class="text-center py-6 text-red-500">Error loading assessment history</div>';
        }
    }
}

// Initialize the platform when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.bicsLearningPlatform = new BICSLPlatform();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BICSLPlatform;
}