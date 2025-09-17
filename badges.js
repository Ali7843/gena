// Badge System for BICSL Learning Platform

class BadgeSystem {
    constructor() {
        this.badges = [];
        this.userBadges = [];
        this.currentUserId = 'demo-user'; // In production, this would come from authentication
        this.init();
    }

    async init() {
        await this.loadBadges();
        await this.loadUserBadges();
        this.renderBadges();
    }

    async loadBadges() {
        try {
            const response = await fetch('tables/badges');
            const data = await response.json();
            this.badges = data.data || [];
        } catch (error) {
            console.error('Error loading badges:', error);
            this.badges = [];
        }
    }

    async loadUserBadges() {
        try {
            const response = await fetch(`tables/user_badges?search=${this.currentUserId}`);
            const data = await response.json();
            this.userBadges = data.data || [];
        } catch (error) {
            console.error('Error loading user badges:', error);
            this.userBadges = [];
        }
    }

    getBadgeStatus(badgeId) {
        const userBadge = this.userBadges.find(ub => ub.badge_id === badgeId);
        return userBadge ? userBadge.status : 'locked';
    }

    getBadgeProgress(badgeId) {
        const userBadge = this.userBadges.find(ub => ub.badge_id === badgeId);
        return userBadge ? userBadge.progress : 0;
    }

    async awardBadge(badgeId, progress = 100) {
        try {
            const existingBadge = this.userBadges.find(ub => ub.badge_id === badgeId);
            
            if (existingBadge) {
                // Update existing badge
                const updateData = {
                    progress: progress,
                    status: progress >= 100 ? 'earned' : 'in_progress'
                };
                
                if (progress >= 100) {
                    updateData.earned_at = new Date().toISOString();
                }

                const response = await fetch(`tables/user_badges/${existingBadge.id}`, {
                    method: 'PATCH',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(updateData)
                });
                
                if (response.ok) {
                    const updatedBadge = await response.json();
                    const index = this.userBadges.findIndex(ub => ub.id === existingBadge.id);
                    this.userBadges[index] = updatedBadge;
                }
            } else {
                // Create new user badge
                const newUserBadge = {
                    user_id: this.currentUserId,
                    badge_id: badgeId,
                    progress: progress,
                    status: progress >= 100 ? 'earned' : 'in_progress'
                };
                
                if (progress >= 100) {
                    newUserBadge.earned_at = new Date().toISOString();
                }

                const response = await fetch('tables/user_badges', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(newUserBadge)
                });
                
                if (response.ok) {
                    const createdBadge = await response.json();
                    this.userBadges.push(createdBadge);
                }
            }

            // Show badge notification if earned
            if (progress >= 100) {
                this.showBadgeNotification(badgeId);
            }

            this.renderBadges();
        } catch (error) {
            console.error('Error awarding badge:', error);
        }
    }

    showBadgeNotification(badgeId) {
        const badge = this.badges.find(b => b.id === badgeId);
        if (!badge) return;

        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-white rounded-lg shadow-xl border-l-4 border-yellow-500 p-4 z-50 fade-in';
        notification.innerHTML = `
            <div class="flex items-center space-x-3">
                <div class="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                    <i class="${badge.icon} text-white text-lg"></i>
                </div>
                <div>
                    <h4 class="font-semibold text-gray-900">Badge Earned!</h4>
                    <p class="text-sm text-gray-600">${badge.name}</p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    renderBadges() {
        const badgesGrid = document.getElementById('badges-grid');
        if (!badgesGrid) return;

        // Sort badges by category and sort_order
        const sortedBadges = [...this.badges].sort((a, b) => {
            if (a.category !== b.category) {
                const categoryOrder = ['learning', 'assessment', 'completion', 'special'];
                return categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
            }
            return a.sort_order - b.sort_order;
        });

        badgesGrid.innerHTML = sortedBadges.map(badge => {
            const status = this.getBadgeStatus(badge.id);
            const progress = this.getBadgeProgress(badge.id);
            
            let statusClass = 'badge-locked';
            let statusIcon = 'fas fa-lock';
            let statusText = 'Locked';
            
            if (status === 'earned') {
                statusClass = 'badge-earned';
                statusIcon = 'fas fa-check-circle';
                statusText = 'Earned';
            } else if (status === 'in_progress') {
                statusClass = 'badge-in-progress';
                statusIcon = 'fas fa-hourglass-half';
                statusText = `${progress}%`;
            }

            return `
                <div class="badge-card ${statusClass} p-6 rounded-xl text-white text-center">
                    <div class="mb-4">
                        <i class="${badge.icon} badge-icon"></i>
                    </div>
                    <h3 class="text-xl font-bold mb-2">${badge.name}</h3>
                    <p class="text-sm opacity-90 mb-4">${badge.description}</p>
                    
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-2">
                            <i class="${statusIcon} text-sm"></i>
                            <span class="text-sm font-medium">${statusText}</span>
                        </div>
                        <div class="text-sm">
                            <i class="fas fa-star mr-1"></i>
                            ${badge.points}
                        </div>
                    </div>
                    
                    ${status === 'in_progress' && progress > 0 ? `
                        <div class="mt-3 bg-black bg-opacity-20 rounded-full h-2">
                            <div class="bg-white h-2 rounded-full transition-all duration-300" style="width: ${progress}%"></div>
                        </div>
                    ` : ''}
                    
                    <div class="mt-3 text-xs opacity-75">
                        ${badge.requirements}
                    </div>
                </div>
            `;
        }).join('');

        // Update badge count in dashboard
        const earnedBadges = this.userBadges.filter(ub => ub.status === 'earned').length;
        const badgeCountElement = document.getElementById('badges-count');
        if (badgeCountElement) {
            badgeCountElement.textContent = earnedBadges;
        }
    }

    // Badge earning triggers - called from other parts of the application
    checkModuleCompletion(moduleId) {
        // Award "First Steps" badge for completing any module
        this.awardBadge('first-steps', 100);
        
        // Check for completion badges based on modules completed
        // This would typically fetch user progress to determine completion
    }

    checkKnowledgeBaseAccess() {
        // Increment knowledge base access count
        // Award "Knowledge Seeker" badge after 10 accesses
        const accessCount = parseInt(localStorage.getItem('knowledgeBaseAccess') || '0') + 1;
        localStorage.setItem('knowledgeBaseAccess', accessCount.toString());
        
        if (accessCount >= 10) {
            this.awardBadge('knowledge-seeker', 100);
        } else {
            this.awardBadge('knowledge-seeker', (accessCount / 10) * 100);
        }
    }

    checkQuizScore(score, moduleId) {
        // Award "Quiz Master" badge for perfect scores
        if (score === 100) {
            this.awardBadge('quiz-master', 100);
        }
        
        // Check assessment streak for "Assessment Ace"
        const assessmentHistory = JSON.parse(localStorage.getItem('assessmentHistory') || '[]');
        const passed = score >= 80; // Assuming 80% is passing
        
        if (passed) {
            assessmentHistory.push(true);
        } else {
            assessmentHistory.length = 0; // Reset streak on failure
        }
        
        // Keep only last 5 attempts
        if (assessmentHistory.length > 5) {
            assessmentHistory.shift();
        }
        
        localStorage.setItem('assessmentHistory', JSON.stringify(assessmentHistory));
        
        if (assessmentHistory.length === 5 && assessmentHistory.every(result => result)) {
            this.awardBadge('assessment-ace', 100);
        }
    }

    checkCertificationExam(score) {
        if (score >= 80) {
            this.awardBadge('bicsl-certified', 100);
        }
    }

    checkSpeedLearning(timeSpent) {
        // Award speed learner badge for completing module in under 15 minutes
        if (timeSpent < 15) {
            this.awardBadge('speed-learner', 100);
        }
    }

    getTotalPoints() {
        return this.userBadges
            .filter(ub => ub.status === 'earned')
            .reduce((total, ub) => {
                const badge = this.badges.find(b => b.id === ub.badge_id);
                return total + (badge ? badge.points : 0);
            }, 0);
    }

    getEarnedBadges() {
        return this.userBadges.filter(ub => ub.status === 'earned');
    }

    renderRecentAchievements() {
        const recentAchievements = document.getElementById('recent-achievements');
        if (!recentAchievements) return;

        const earnedBadges = this.getEarnedBadges()
            .sort((a, b) => new Date(b.earned_at) - new Date(a.earned_at))
            .slice(0, 3);

        if (earnedBadges.length === 0) {
            recentAchievements.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-medal text-3xl mb-3"></i>
                    <p>No badges earned yet</p>
                    <p class="text-sm">Start learning to earn your first badge!</p>
                </div>
            `;
            return;
        }

        recentAchievements.innerHTML = earnedBadges.map(userBadge => {
            const badge = this.badges.find(b => b.id === userBadge.badge_id);
            if (!badge) return '';

            const earnedDate = new Date(userBadge.earned_at).toLocaleDateString();

            return `
                <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div class="w-10 h-10 bg-gradient-to-r from-${badge.color}-400 to-${badge.color}-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <i class="${badge.icon} text-white text-sm"></i>
                    </div>
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-900 text-sm">${badge.name}</h4>
                        <p class="text-xs text-gray-600">Earned on ${earnedDate}</p>
                    </div>
                    <div class="text-xs font-medium text-gray-500">
                        +${badge.points} points
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Initialize badge system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.badgeSystem = new BadgeSystem();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BadgeSystem;
}