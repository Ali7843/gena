// Learning Modules System for BICSL Platform

class LearningModules {
    constructor() {
        this.modules = [];
        this.userProgress = [];
        this.currentUserId = 'demo-user';
        this.currentModule = null;
        this.init();
    }

    async init() {
        await this.loadModules();
        await this.loadUserProgress();
        this.renderModules();
    }

    async loadModules() {
        try {
            const response = await fetch('tables/learning_modules?sort=sort_order');
            const data = await response.json();
            this.modules = data.data || [];
        } catch (error) {
            console.error('Error loading modules:', error);
            this.modules = [];
        }
    }

    async loadUserProgress() {
        try {
            const response = await fetch(`tables/user_progress?search=${this.currentUserId}`);
            const data = await response.json();
            this.userProgress = data.data || [];
        } catch (error) {
            console.error('Error loading user progress:', error);
            this.userProgress = [];
        }
    }

    getModuleProgress(moduleId) {
        const progress = this.userProgress.find(p => p.module_id === moduleId);
        return progress || {
            status: 'not_started',
            progress_percentage: 0,
            time_spent: 0,
            quiz_attempts: 0,
            best_score: 0
        };
    }

    async updateProgress(moduleId, updates) {
        try {
            const existingProgress = this.userProgress.find(p => p.module_id === moduleId);
            
            if (existingProgress) {
                // Update existing progress
                const response = await fetch(`tables/user_progress/${existingProgress.id}`, {
                    method: 'PATCH',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        ...updates,
                        last_accessed: new Date().toISOString()
                    })
                });
                
                if (response.ok) {
                    const updated = await response.json();
                    const index = this.userProgress.findIndex(p => p.id === existingProgress.id);
                    this.userProgress[index] = updated;
                }
            } else {
                // Create new progress record
                const newProgress = {
                    user_id: this.currentUserId,
                    module_id: moduleId,
                    status: 'not_started',
                    progress_percentage: 0,
                    time_spent: 0,
                    quiz_attempts: 0,
                    best_score: 0,
                    last_accessed: new Date().toISOString(),
                    ...updates
                };

                const response = await fetch('tables/user_progress', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(newProgress)
                });
                
                if (response.ok) {
                    const created = await response.json();
                    this.userProgress.push(created);
                }
            }

            // Check for badge achievements
            if (updates.status === 'completed' && window.badgeSystem) {
                window.badgeSystem.checkModuleCompletion(moduleId);
            }

            this.renderModules();
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    }

    isModuleUnlocked(moduleId) {
        const module = this.modules.find(m => m.id === moduleId);
        if (!module || module.prerequisites.length === 0) return true;

        // Check if all prerequisites are completed
        return module.prerequisites.every(prereqId => {
            const prereqProgress = this.getModuleProgress(prereqId);
            return prereqProgress.status === 'completed';
        });
    }

    async startModule(moduleId) {
        if (!this.isModuleUnlocked(moduleId)) {
            alert('This module is locked. Complete the prerequisite modules first.');
            return;
        }

        const module = this.modules.find(m => m.id === moduleId);
        const progress = this.getModuleProgress(moduleId);

        // Update progress to in_progress if not started
        if (progress.status === 'not_started') {
            await this.updateProgress(moduleId, {
                status: 'in_progress',
                progress_percentage: 10
            });
        }

        this.currentModule = module;
        this.renderModuleViewer(module, progress);
        
        // Show module viewer modal
        document.getElementById('module-viewer-modal').classList.remove('hidden');
    }

    renderModules() {
        const modulesGrid = document.getElementById('modules-grid');
        if (!modulesGrid) return;

        modulesGrid.innerHTML = this.modules.map(module => {
            const progress = this.getModuleProgress(module.id);
            const isUnlocked = this.isModuleUnlocked(module.id);
            
            let statusClass = 'locked';
            let statusIcon = 'fas fa-lock';
            let statusText = 'Locked';
            
            if (isUnlocked) {
                if (progress.status === 'completed') {
                    statusClass = 'completed';
                    statusIcon = 'fas fa-check-circle';
                    statusText = 'Completed';
                } else if (progress.status === 'in_progress') {
                    statusClass = 'in-progress';
                    statusIcon = 'fas fa-play-circle';
                    statusText = `${progress.progress_percentage}%`;
                } else {
                    statusClass = '';
                    statusIcon = 'fas fa-play';
                    statusText = 'Start';
                }
            }

            return `
                <div class="module-card ${statusClass} bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
                    <div class="flex items-start justify-between mb-4">
                        <div class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            <i class="${module.icon} text-primary text-xl"></i>
                        </div>
                        <div class="flex items-center space-x-2">
                            <span class="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-600">
                                ${module.difficulty}
                            </span>
                            <span class="text-xs px-2 py-1 bg-blue-100 rounded-full text-blue-600">
                                ${module.category}
                            </span>
                        </div>
                    </div>

                    <h3 class="text-lg font-semibold text-gray-900 mb-2">${module.title}</h3>
                    <div class="text-sm text-gray-600 mb-4" style="min-height: 40px;">
                        ${module.description}
                    </div>

                    <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div class="flex items-center space-x-1">
                            <i class="fas fa-clock"></i>
                            <span>${module.estimated_time} min</span>
                        </div>
                        <div class="flex items-center space-x-1">
                            <i class="${statusIcon}"></i>
                            <span>${statusText}</span>
                        </div>
                    </div>

                    ${progress.status === 'in_progress' && progress.progress_percentage > 0 ? `
                        <div class="mb-4">
                            <div class="flex justify-between items-center text-xs text-gray-600 mb-1">
                                <span>Progress</span>
                                <span>${progress.progress_percentage}%</span>
                            </div>
                            <div class="bg-gray-200 rounded-full h-2">
                                <div class="bg-primary h-2 rounded-full transition-all" style="width: ${progress.progress_percentage}%"></div>
                            </div>
                        </div>
                    ` : ''}

                    ${module.prerequisites.length > 0 ? `
                        <div class="mb-4">
                            <div class="text-xs text-gray-500 mb-1">Prerequisites:</div>
                            <div class="flex flex-wrap gap-1">
                                ${module.prerequisites.map(prereqId => {
                                    const prereqModule = this.modules.find(m => m.id === prereqId);
                                    const prereqProgress = this.getModuleProgress(prereqId);
                                    const isCompleted = prereqProgress.status === 'completed';
                                    
                                    return `
                                        <span class="text-xs px-2 py-1 rounded-full ${
                                            isCompleted 
                                                ? 'bg-green-100 text-green-700' 
                                                : 'bg-red-100 text-red-700'
                                        }">
                                            ${prereqModule ? prereqModule.title : prereqId}
                                            ${isCompleted ? '✓' : '✗'}
                                        </span>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <button 
                        onclick="window.learningModules.startModule('${module.id}')"
                        class="w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                            isUnlocked
                                ? 'bg-primary text-white hover:bg-blue-600'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }"
                        ${!isUnlocked ? 'disabled' : ''}
                    >
                        ${isUnlocked 
                            ? (progress.status === 'completed' ? 'Review' : progress.status === 'in_progress' ? 'Continue' : 'Start Module')
                            : 'Locked'
                        }
                    </button>
                </div>
            `;
        }).join('');
    }

    renderModuleViewer(module, progress) {
        const viewer = document.getElementById('module-viewer-content');
        if (!viewer) {
            // Create module viewer modal if it doesn't exist
            this.createModuleViewer();
        }

        document.getElementById('module-viewer-content').innerHTML = `
            <div class="mb-6">
                <div class="flex items-center justify-between mb-4">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <i class="${module.icon} text-primary"></i>
                        </div>
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900">${module.title}</h2>
                            <p class="text-gray-600">${module.category} • ${module.difficulty}</p>
                        </div>
                    </div>
                    <button onclick="window.learningModules.closeModule()" class="text-gray-400 hover:text-gray-600">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>

                <div class="bg-gray-100 rounded-full h-2 mb-4">
                    <div class="bg-primary h-2 rounded-full transition-all" style="width: ${progress.progress_percentage}%"></div>
                </div>

                <div class="flex items-center justify-between text-sm text-gray-600">
                    <span>Progress: ${progress.progress_percentage}%</span>
                    <span>Estimated time: ${module.estimated_time} minutes</span>
                </div>
            </div>

            <div class="prose max-w-none mb-8">
                ${module.content}
            </div>

            ${module.learning_objectives.length > 0 ? `
                <div class="bg-blue-50 rounded-lg p-6 mb-8">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Learning Objectives</h3>
                    <ul class="space-y-2">
                        ${module.learning_objectives.map(objective => `
                            <li class="flex items-start space-x-2">
                                <i class="fas fa-check text-blue-600 mt-1"></i>
                                <span class="text-gray-700">${objective}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            ` : ''}

            <div class="flex justify-between items-center">
                <button 
                    onclick="window.learningModules.markModuleComplete('${module.id}')"
                    class="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                    Mark Complete
                </button>
                
                <button 
                    onclick="window.learningModules.takeQuiz('${module.id}')"
                    class="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                >
                    Take Quiz
                </button>
            </div>
        `;
    }

    createModuleViewer() {
        const viewer = document.createElement('div');
        viewer.id = 'module-viewer-modal';
        viewer.className = 'fixed inset-0 bg-black bg-opacity-50 hidden z-50';
        viewer.innerHTML = `
            <div class="flex items-center justify-center min-h-screen p-4">
                <div class="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                    <div id="module-viewer-content" class="p-8">
                        <!-- Content will be dynamically loaded here -->
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(viewer);
    }

    async markModuleComplete(moduleId) {
        const startTime = Date.now();
        const timeSpent = Math.random() * 30 + 10; // Simulate time spent (10-40 minutes)
        
        await this.updateProgress(moduleId, {
            status: 'completed',
            progress_percentage: 100,
            completed_at: new Date().toISOString(),
            time_spent: timeSpent
        });

        // Check for speed learning badge
        if (window.badgeSystem) {
            window.badgeSystem.checkSpeedLearning(timeSpent);
        }

        this.closeModule();
        
        // Show completion notification
        this.showNotification('Module completed successfully!', 'success');
    }

    takeQuiz(moduleId) {
        // This would integrate with the assessment system
        alert('Quiz functionality would be implemented here. This would connect to the assessment system.');
        this.closeModule();
    }

    closeModule() {
        const modal = document.getElementById('module-viewer-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.currentModule = null;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 fade-in ${
            type === 'success' ? 'bg-green-500 text-white' : 
            type === 'error' ? 'bg-red-500 text-white' : 
            'bg-blue-500 text-white'
        }`;
        notification.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}-circle"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white/80 hover:text-white">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getOverallProgress() {
        if (this.modules.length === 0) return 0;
        
        const totalProgress = this.modules.reduce((sum, module) => {
            const progress = this.getModuleProgress(module.id);
            return sum + progress.progress_percentage;
        }, 0);

        return Math.round(totalProgress / this.modules.length);
    }

    updateDashboardProgress() {
        const overallProgress = this.getOverallProgress();
        
        const progressElement = document.getElementById('overall-progress');
        const progressBar = document.getElementById('progress-bar');
        
        if (progressElement) {
            progressElement.textContent = `${overallProgress}%`;
        }
        
        if (progressBar) {
            progressBar.style.width = `${overallProgress}%`;
        }
    }
}

// Initialize learning modules when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.learningModules = new LearningModules();
    
    // Update dashboard progress every few seconds
    setInterval(() => {
        if (window.learningModules) {
            window.learningModules.updateDashboardProgress();
        }
    }, 2000);
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LearningModules;
}