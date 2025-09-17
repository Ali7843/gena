// AI Assistant for BICSL Learning Platform

class AIAssistant {
    constructor() {
        this.knowledgeBase = [];
        this.conversationHistory = [];
        this.isInitialized = false;
        this.init();
    }

    async init() {
        await this.loadKnowledgeBase();
        this.setupQuickResponses();
        this.isInitialized = true;
    }

    async loadKnowledgeBase() {
        try {
            const response = await fetch('tables/knowledge_base');
            const data = await response.json();
            this.knowledgeBase = data.data || [];
        } catch (error) {
            console.error('Error loading knowledge base for AI:', error);
            this.knowledgeBase = [];
        }
    }

    setupQuickResponses() {
        // Add quick response buttons to the AI modal
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const quickResponses = [
            { text: "How do I wash my hands properly?", category: "hand-hygiene" },
            { text: "When should I wear PPE?", category: "ppe" },
            { text: "What are isolation precautions?", category: "isolation" },
            { text: "How do I clean equipment?", category: "cleaning" },
            { text: "What badges can I earn?", category: "badges" }
        ];

        const quickResponsesContainer = document.createElement('div');
        quickResponsesContainer.className = 'mb-4 p-4 bg-gray-50 rounded-lg';
        quickResponsesContainer.innerHTML = `
            <p class="text-sm text-gray-600 mb-3">Quick questions:</p>
            <div class="flex flex-wrap gap-2">
                ${quickResponses.map(response => `
                    <button 
                        onclick="window.aiAssistant.handleQuickResponse('${response.text}')"
                        class="text-xs px-3 py-1 bg-white border border-gray-200 rounded-full hover:bg-gray-100 transition-colors"
                    >
                        ${response.text}
                    </button>
                `).join('')}
            </div>
        `;

        chatMessages.insertBefore(quickResponsesContainer, chatMessages.lastElementChild);
    }

    handleQuickResponse(question) {
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.value = question;
            if (window.bicsLearningPlatform) {
                window.bicsLearningPlatform.sendChatMessage();
            }
        }
    }

    generateResponse(userMessage) {
        this.conversationHistory.push({ role: 'user', message: userMessage });

        const response = this.processMessage(userMessage);
        this.conversationHistory.push({ role: 'assistant', message: response });

        return response;
    }

    processMessage(message) {
        const normalizedMessage = message.toLowerCase();
        
        // Check for specific topics and provide detailed responses
        if (this.isHandHygieneQuery(normalizedMessage)) {
            return this.getHandHygieneResponse(normalizedMessage);
        }
        
        if (this.isPPEQuery(normalizedMessage)) {
            return this.getPPEResponse(normalizedMessage);
        }
        
        if (this.isIsolationQuery(normalizedMessage)) {
            return this.getIsolationResponse(normalizedMessage);
        }
        
        if (this.isCleaningQuery(normalizedMessage)) {
            return this.getCleaningResponse(normalizedMessage);
        }
        
        if (this.isBadgeQuery(normalizedMessage)) {
            return this.getBadgeResponse(normalizedMessage);
        }
        
        if (this.isProgressQuery(normalizedMessage)) {
            return this.getProgressResponse(normalizedMessage);
        }

        if (this.isGeneralInfectionControlQuery(normalizedMessage)) {
            return this.getGeneralInfectionControlResponse(normalizedMessage);
        }

        // Search knowledge base for relevant content
        const relevantArticles = this.searchKnowledgeBase(normalizedMessage);
        if (relevantArticles.length > 0) {
            return this.generateKnowledgeBaseResponse(relevantArticles);
        }

        return this.getDefaultResponse(normalizedMessage);
    }

    isHandHygieneQuery(message) {
        const handHygieneKeywords = ['hand', 'wash', 'sanitize', 'hygiene', 'alcohol', 'soap', 'rub', 'clean hands'];
        return handHygieneKeywords.some(keyword => message.includes(keyword));
    }

    getHandHygieneResponse(message) {
        if (message.includes('when') || message.includes('moment')) {
            return "The WHO identifies 5 key moments for hand hygiene:<br><br>" +
                   "1️⃣ <strong>Before touching a patient</strong><br>" +
                   "2️⃣ <strong>Before clean/aseptic procedures</strong><br>" +
                   "3️⃣ <strong>After body fluid exposure risk</strong><br>" +
                   "4️⃣ <strong>After touching a patient</strong><br>" +
                   "5️⃣ <strong>After touching patient surroundings</strong><br><br>" +
                   "Remember: hand hygiene is the single most important measure to prevent infections!";
        }
        
        if (message.includes('how') || message.includes('technique') || message.includes('steps')) {
            return "Here's the proper hand washing technique:<br><br>" +
                   "<strong>Alcohol-based Hand Rub (20-30 seconds):</strong><br>" +
                   "• Apply product to palm of one hand<br>" +
                   "• Rub hands together covering all surfaces<br>" +
                   "• Continue until hands are completely dry<br><br>" +
                   "<strong>Soap and Water (40-60 seconds):</strong><br>" +
                   "• Wet hands with water<br>" +
                   "• Apply enough soap to cover all hand surfaces<br>" +
                   "• Rub hands palm to palm, then back of hands<br>" +
                   "• Interlace fingers and clean fingertips<br>" +
                   "• Rinse thoroughly and dry with clean towel";
        }

        return "Hand hygiene is crucial! Use alcohol-based hand rub for routine decontamination, and soap and water when hands are visibly soiled or after caring for patients with C. diff. Would you like to know about the WHO 5 Moments or proper technique?";
    }

    isPPEQuery(message) {
        const ppeKeywords = ['ppe', 'glove', 'gown', 'mask', 'goggle', 'shield', 'protective', 'equipment', 'n95', 'respirator'];
        return ppeKeywords.some(keyword => message.includes(keyword));
    }

    getPPEResponse(message) {
        if (message.includes('when') || message.includes('use')) {
            return "PPE selection depends on transmission risk:<br><br>" +
                   "<strong>Standard Precautions:</strong> Gloves when contact with body fluids expected<br>" +
                   "<strong>Contact Precautions:</strong> Gloves + Gown<br>" +
                   "<strong>Droplet Precautions:</strong> Surgical mask + Eye protection + Gloves + Gown<br>" +
                   "<strong>Airborne Precautions:</strong> N95 respirator + Eye protection + Gloves + Gown<br><br>" +
                   "Always assess the risk before selecting PPE!";
        }
        
        if (message.includes('don') || message.includes('put on') || message.includes('wear')) {
            return "Proper donning sequence:<br>" +
                   "1️⃣ <strong>Gown</strong> - Tie at neck and waist<br>" +
                   "2️⃣ <strong>Mask/Respirator</strong> - Secure straps<br>" +
                   "3️⃣ <strong>Goggles/Face Shield</strong> - Position over eyes<br>" +
                   "4️⃣ <strong>Gloves</strong> - Extend over gown cuffs<br><br>" +
                   "Remember: perform hand hygiene before donning!";
        }
        
        if (message.includes('doff') || message.includes('remove') || message.includes('take off')) {
            return "Proper doffing sequence (most contaminated first):<br>" +
                   "1️⃣ <strong>Gloves</strong> - Remove without touching outer surface<br>" +
                   "2️⃣ <strong>Goggles/Face Shield</strong> - Handle by headband<br>" +
                   "3️⃣ <strong>Gown</strong> - Untie and roll inward<br>" +
                   "4️⃣ <strong>Mask/Respirator</strong> - Remove by elastic straps<br><br>" +
                   "Perform hand hygiene after each removal!";
        }

        return "Personal Protective Equipment (PPE) creates a barrier against infectious agents. The key is selecting the right PPE based on transmission risk and following proper donning/doffing procedures. What specific aspect of PPE would you like to know about?";
    }

    isIsolationQuery(message) {
        const isolationKeywords = ['isolation', 'precaution', 'contact', 'droplet', 'airborne', 'transmission'];
        return isolationKeywords.some(keyword => message.includes(keyword));
    }

    getIsolationResponse(message) {
        if (message.includes('contact')) {
            return "<strong>Contact Precautions</strong> prevent transmission via direct/indirect contact:<br><br>" +
                   "• Used for: MRSA, VRE, C. diff, wound infections<br>" +
                   "• PPE: Gloves + Gown<br>" +
                   "• Patient placement: Private room preferred<br>" +
                   "• Equipment: Dedicated or properly cleaned<br><br>" +
                   "Don PPE before entering room, remove before leaving!";
        }
        
        if (message.includes('droplet')) {
            return "<strong>Droplet Precautions</strong> prevent large droplet transmission:<br><br>" +
                   "• Used for: Influenza, pertussis, pneumonia<br>" +
                   "• PPE: Surgical mask + Eye protection + Gloves + Gown<br>" +
                   "• Patient placement: Private room or cohort<br>" +
                   "• Distance: Maintain 3+ feet from patient<br><br>" +
                   "Droplets don't stay airborne long - they fall within 3 feet!";
        }
        
        if (message.includes('airborne')) {
            return "<strong>Airborne Precautions</strong> prevent small particle transmission:<br><br>" +
                   "• Used for: Tuberculosis, measles, chickenpox<br>" +
                   "• PPE: N95 respirator + Eye protection + Gloves + Gown<br>" +
                   "• Patient placement: Negative pressure room<br>" +
                   "• Special considerations: Fit-tested N95 required<br><br>" +
                   "These pathogens can remain suspended in air for hours!";
        }

        return "Isolation precautions prevent transmission of infectious diseases. There are three types of transmission-based precautions: Contact, Droplet, and Airborne. Standard precautions should always be used with ALL patients. Which type would you like to learn about?";
    }

    isCleaningQuery(message) {
        const cleaningKeywords = ['clean', 'disinfect', 'sterilize', 'surface', 'equipment', 'environment', 'spill'];
        return cleaningKeywords.some(keyword => message.includes(keyword));
    }

    getCleaningResponse(message) {
        if (message.includes('surface') || message.includes('environment')) {
            return "Environmental cleaning follows a hierarchy:<br><br>" +
                   "<strong>1. Cleaning</strong> - Removes dirt and organic matter<br>" +
                   "<strong>2. Disinfection</strong> - Kills most pathogens<br>" +
                   "<strong>3. Sterilization</strong> - Eliminates all microorganisms<br><br>" +
                   "<strong>High-touch surfaces</strong> (bed rails, door handles, call buttons) need frequent cleaning. Always clean before disinfecting for maximum effectiveness!";
        }
        
        if (message.includes('spill')) {
            return "Blood/body fluid spill management:<br><br>" +
                   "1️⃣ <strong>Protect yourself</strong> - Don appropriate PPE<br>" +
                   "2️⃣ <strong>Contain the spill</strong> - Use absorbent material<br>" +
                   "3️⃣ <strong>Clean the area</strong> - Remove visible contamination<br>" +
                   "4️⃣ <strong>Disinfect</strong> - Use appropriate disinfectant<br>" +
                   "5️⃣ <strong>Dispose properly</strong> - Follow waste management protocols<br><br>" +
                   "Large spills (>10mL) may need bleach solution!";
        }

        return "Proper cleaning and disinfection maintain a safe healthcare environment. Remember: clean first, then disinfect. Different surfaces and situations require different approaches. What specific cleaning situation would you like to know about?";
    }

    isBadgeQuery(message) {
        const badgeKeywords = ['badge', 'achievement', 'earn', 'unlock', 'progress', 'point', 'reward'];
        return badgeKeywords.some(keyword => message.includes(keyword));
    }

    getBadgeResponse(message) {
        const badges = [
            "🎓 <strong>First Steps</strong> - Complete your first learning module (50 points)",
            "📚 <strong>Knowledge Seeker</strong> - Access knowledge base 10 times (75 points)",
            "🏆 <strong>Quiz Master</strong> - Score 100% on any module quiz (100 points)",
            "🛡️ <strong>Infection Control Basics</strong> - Complete all basic modules (150 points)",
            "🧤 <strong>Safety Champion</strong> - Complete hand hygiene and PPE modules (125 points)",
            "🎖️ <strong>Assessment Ace</strong> - Pass 5 consecutive assessments (200 points)",
            "📜 <strong>BICSL Certified</strong> - Pass certification exam with 80%+ (500 points)",
            "🚀 <strong>Speed Learner</strong> - Complete module in under 15 minutes (75 points)"
        ];

        return "Here are the badges you can earn:<br><br>" + badges.join('<br>') + 
               "<br><br>Keep learning and practicing to unlock these achievements! Each badge awards points that track your overall progress. Which badge are you working toward?";
    }

    isProgressQuery(message) {
        const progressKeywords = ['progress', 'status', 'complete', 'finish', 'how far', 'percentage'];
        return progressKeywords.some(keyword => message.includes(keyword));
    }

    getProgressResponse(message) {
        // This would integrate with actual user progress data
        return "To check your progress:<br><br>" +
               "📊 <strong>Dashboard</strong> - View overall completion percentage<br>" +
               "📚 <strong>Learning Modules</strong> - See individual module progress<br>" +
               "🏆 <strong>Badges</strong> - Track achievement progress<br>" +
               "📋 <strong>Assessment</strong> - Review quiz scores and certificates<br><br>" +
               "Your progress is automatically saved as you complete activities. Keep going - you're doing great!";
    }

    isGeneralInfectionControlQuery(message) {
        const generalKeywords = ['infection', 'control', 'prevention', 'chain', 'transmission', 'pathogen', 'disease'];
        return generalKeywords.some(keyword => message.includes(keyword));
    }

    getGeneralInfectionControlResponse(message) {
        if (message.includes('chain')) {
            return "The <strong>Chain of Infection</strong> has 6 links:<br><br>" +
                   "1️⃣ <strong>Infectious Agent</strong> - Pathogen causing disease<br>" +
                   "2️⃣ <strong>Reservoir</strong> - Where pathogen lives/multiplies<br>" +
                   "3️⃣ <strong>Portal of Exit</strong> - How pathogen leaves reservoir<br>" +
                   "4️⃣ <strong>Mode of Transmission</strong> - How pathogen travels<br>" +
                   "5️⃣ <strong>Portal of Entry</strong> - How pathogen enters new host<br>" +
                   "6️⃣ <strong>Susceptible Host</strong> - Person who can become infected<br><br>" +
                   "Break ANY link to prevent infection!";
        }

        return "Infection control prevents the spread of infectious diseases in healthcare settings. It's based on understanding how infections transmit and implementing barriers to break the chain of infection. The key principles are hand hygiene, appropriate PPE use, safe practices, and environmental controls.";
    }

    searchKnowledgeBase(query) {
        if (!this.knowledgeBase.length) return [];

        const queryWords = query.split(' ').filter(word => word.length > 3);
        
        return this.knowledgeBase.filter(article => {
            const searchText = `${article.title} ${article.content} ${article.tags?.join(' ') || ''}`.toLowerCase();
            return queryWords.some(word => searchText.includes(word));
        }).slice(0, 2); // Limit to top 2 relevant articles
    }

    generateKnowledgeBaseResponse(articles) {
        let response = "I found some relevant information in our knowledge base:<br><br>";
        
        articles.forEach(article => {
            const excerpt = this.extractExcerpt(article.content, 100);
            response += `<strong>${article.title}</strong><br>${excerpt}...<br><br>`;
        });

        response += "Visit the Knowledge Base section to read the full articles and explore more resources!";
        return response;
    }

    extractExcerpt(html, maxLength) {
        const div = document.createElement('div');
        div.innerHTML = html;
        const text = div.textContent || div.innerText || '';
        return text.length > maxLength ? text.substring(0, maxLength) : text;
    }

    getDefaultResponse(message) {
        const defaultResponses = [
            "I'm here to help with infection control questions! You can ask me about hand hygiene, PPE, isolation precautions, cleaning procedures, or anything related to your BICSL training.",
            "That's an interesting question! For the most comprehensive information, I recommend checking our Knowledge Base or reviewing the relevant learning modules. Is there a specific infection control topic you'd like to focus on?",
            "I specialize in infection control and BICSL training topics. Try asking about hand washing techniques, when to wear PPE, types of isolation precautions, or how to earn badges!",
            "Great question! While I focus on infection control topics, I can help you navigate the learning platform, understand module content, or clarify training concepts. What would you like to learn about?"
        ];
        
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    // Quiz generation functionality
    generateQuiz(moduleId, questionCount = 5) {
        // This would integrate with the assessment system
        const sampleQuestions = [
            {
                question: "What is the most important measure to prevent healthcare-associated infections?",
                options: ["Hand hygiene", "Wearing gloves", "Using masks", "Environmental cleaning"],
                correct: 0,
                explanation: "Hand hygiene is the single most important measure to prevent the transmission of infectious agents."
            },
            {
                question: "How many moments for hand hygiene does the WHO identify?",
                options: ["3", "4", "5", "6"],
                correct: 2,
                explanation: "The WHO identifies 5 key moments for hand hygiene in healthcare settings."
            },
            {
                question: "What type of precautions should be used with ALL patients?",
                options: ["Contact precautions", "Standard precautions", "Droplet precautions", "Airborne precautions"],
                correct: 1,
                explanation: "Standard precautions should be used with all patients, regardless of their infection status."
            }
        ];

        return sampleQuestions.slice(0, questionCount);
    }

    // Study recommendations based on progress
    getStudyRecommendations(userProgress) {
        const recommendations = [];
        
        if (!userProgress.handHygieneCompleted) {
            recommendations.push("Focus on the Hand Hygiene module - it's fundamental to infection control!");
        }
        
        if (userProgress.overallProgress < 25) {
            recommendations.push("Start with the Introduction to Infection Control module to build your foundation.");
        }
        
        if (userProgress.quizScores.some(score => score < 80)) {
            recommendations.push("Review modules where you scored below 80% - repetition reinforces learning!");
        }

        return recommendations;
    }
}

// Initialize AI Assistant when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.aiAssistant = new AIAssistant();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIAssistant;
}