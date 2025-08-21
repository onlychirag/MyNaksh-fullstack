// MyNaksh App JavaScript - Complete Version with All New Features

class MyNakshApp {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.token = localStorage.getItem('mynaksh_token');
        this.apiBaseUrl = window.location.origin;
        
        this.zodiacSigns = {
            'Aries': { vedic: 'Mesha', symbol: '♈', element: 'Fire' },
            'Taurus': { vedic: 'Vrishabha', symbol: '♉', element: 'Earth' },
            'Gemini': { vedic: 'Mithuna', symbol: '♊', element: 'Air' },
            'Cancer': { vedic: 'Karka', symbol: '♋', element: 'Water' },
            'Leo': { vedic: 'Simha', symbol: '♌', element: 'Fire' },
            'Virgo': { vedic: 'Kanya', symbol: '♍', element: 'Earth' },
            'Libra': { vedic: 'Tula', symbol: '♎', element: 'Air' },
            'Scorpio': { vedic: 'Vrishchika', symbol: '♏', element: 'Water' },
            'Sagittarius': { vedic: 'Dhanus', symbol: '♐', element: 'Fire' },
            'Capricorn': { vedic: 'Makara', symbol: '♑', element: 'Earth' },
            'Aquarius': { vedic: 'Kumbha', symbol: '♒', element: 'Air' },
            'Pisces': { vedic: 'Meena', symbol: '♓', element: 'Water' }
        };
        
        this.init();
    }

    init() {
        console.log('MyNaksh App Initializing...');
        this.checkAuthStatus();
        this.updateAuthUI();
        if (this.isAuthenticated) {
            this.loadUserData();
            this.showPage('dashboard');
        }
        console.log('MyNaksh App Ready!');
    }

    checkAuthStatus() {
        const token = localStorage.getItem('mynaksh_token');
        const userData = localStorage.getItem('mynaksh_user');
        
        if (token && userData) {
            this.token = token;
            this.currentUser = JSON.parse(userData);
            this.isAuthenticated = true;
            console.log('User authenticated:', this.currentUser.name);
        }
    }

    updateAuthUI() {
        document.body.className = this.isAuthenticated ? 'authenticated' : '';
        
        const navUserName = document.getElementById('navUserName');
        if (navUserName && this.currentUser) {
            navUserName.textContent = this.currentUser.name;
        }
    }

    async apiCall(endpoint, options = {}) {
        try {
            const url = `${this.apiBaseUrl}${endpoint}`;
            const defaultOptions = {
                headers: { 'Content-Type': 'application/json' }
            };

            if (this.token) {
                defaultOptions.headers['Authorization'] = `Bearer ${this.token}`;
            }

            const response = await fetch(url, { ...defaultOptions, ...options });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            this.loadPageData(pageId);
        }
    }

    loadPageData(pageId) {
        switch(pageId) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'compatibility':
                this.initCompatibilityPage();
                break;
            case 'lucky':
                this.loadLuckyElements();
                break;
            case 'profile':
                this.loadProfileData();
                break;
            case 'history':
                this.loadHistory(7);
                break;
        }
    }

    // Authentication methods (same as before)
    showAuthModal(mode = 'login') {
        const modal = document.getElementById('authModal');
        modal.classList.add('active');
        this.switchAuthTab(mode);
    }

    closeAuthModal() {
        const modal = document.getElementById('authModal');
        modal.classList.remove('active');
        
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('signupName').value = '';
        document.getElementById('signupEmail').value = '';
        document.getElementById('signupPassword').value = '';
        document.getElementById('signupBirthdate').value = '';
    }

    switchAuthTab(mode) {
        document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
        
        if (mode === 'login') {
            document.querySelectorAll('.auth-tab')[0].classList.add('active');
            document.getElementById('loginForm').classList.add('active');
        } else {
            document.querySelectorAll('.auth-tab')[1].classList.add('active');
            document.getElementById('signupForm').classList.add('active');
        }
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        if (!email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            const response = await this.apiCall('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            localStorage.setItem('mynaksh_token', response.token);
            localStorage.setItem('mynaksh_user', JSON.stringify(response.user));
            
            this.token = response.token;
            this.currentUser = response.user;
            this.isAuthenticated = true;
            
            this.updateAuthUI();
            this.closeAuthModal();
            this.showPage('dashboard');
            
            this.showNotification(`Welcome back, ${response.user.name}!`, 'success');
            
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification(error.message || 'Login failed. Please try again.', 'error');
        }
    }

    async handleSignup(event) {
        event.preventDefault();
        
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const birthdate = document.getElementById('signupBirthdate').value;
        
        if (!name || !email || !password || !birthdate) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters long', 'error');
            return;
        }

        try {
            const response = await this.apiCall('/api/auth/signup', {
                method: 'POST',
                body: JSON.stringify({ name, email, password, birthdate })
            });

            localStorage.setItem('mynaksh_token', response.token);
            localStorage.setItem('mynaksh_user', JSON.stringify(response.user));
            
            this.token = response.token;
            this.currentUser = response.user;
            this.isAuthenticated = true;
            
            this.updateAuthUI();
            this.closeAuthModal();
            this.showPage('dashboard');
            
            this.showNotification(`Welcome to MyNaksh, ${response.user.name}!`, 'success');
            
        } catch (error) {
            console.error('Signup error:', error);
            this.showNotification(error.message || 'Signup failed. Please try again.', 'error');
        }
    }

    logout() {
        localStorage.removeItem('mynaksh_token');
        localStorage.removeItem('mynaksh_user');
        
        this.token = null;
        this.currentUser = null;
        this.isAuthenticated = false;
        
        this.updateAuthUI();
        this.showPage('home');
        this.showNotification('Logged out successfully!', 'success');
    }

    loadUserData() {
        if (!this.currentUser) return;
        
        const welcomeEl = document.getElementById('dashboardWelcome');
        if (welcomeEl) {
            welcomeEl.textContent = `Welcome, ${this.currentUser.name}`;
        }
        
        const subtitleEl = document.getElementById('dashboardSubtitle');
        if (subtitleEl && this.currentUser.zodiac) {
            const zodiacInfo = this.zodiacSigns[this.currentUser.zodiac];
            if (zodiacInfo) {
                subtitleEl.textContent = `Your ${this.currentUser.zodiac} (${zodiacInfo.vedic}) horoscope and insights`;
            }
        }
    }

    // Dashboard methods
    async loadDashboardData() {
        if (!this.isAuthenticated) return;
        await Promise.all([
            this.loadTodayHoroscope(),
            this.loadTodayLucky()
        ]);
    }

    async loadTodayHoroscope() {
        const horoscopeEl = document.getElementById('todayHoroscope');
        if (!horoscopeEl) return;
        
        try {
            const response = await this.apiCall('/api/horoscope/today');
            const horoscopeData = response.data;
            
            horoscopeEl.innerHTML = `
                <div class="horoscope-date">${this.formatDate(horoscopeData.date)}</div>
                <div class="horoscope-zodiac">${horoscopeData.zodiac} ${this.zodiacSigns[horoscopeData.zodiac]?.symbol || ''}</div>
                <div class="horoscope-text">${horoscopeData.text}</div>
            `;
            
        } catch (error) {
            console.error('Failed to load horoscope:', error);
            horoscopeEl.innerHTML = `
                <div style="color: #ef4444; text-align: center; padding: 20px;">
                    Unable to load your horoscope right now. Please try again later.
                    <br><button class="btn btn-outline" onclick="app.loadTodayHoroscope()" style="margin-top: 12px;">Retry</button>
                </div>
            `;
        }
    }

    // NEW: Lucky Numbers Dashboard Widget
    async loadTodayLucky() {
        const luckyEl = document.getElementById('todayLucky');
        if (!luckyEl) return;
        
        try {
            const response = await this.apiCall('/api/lucky/today');
            const luckyData = response.data;
            
            luckyEl.innerHTML = `
                <div class="lucky-widget">
                    <div class="lucky-item">
                        <div class="lucky-label">Lucky Numbers:</div>
                        <div class="lucky-value">${luckyData.lucky_numbers.join(', ')}</div>
                    </div>
                    <div class="lucky-item">
                        <div class="lucky-label">Lucky Color:</div>
                        <div class="lucky-value" style="color: ${luckyData.lucky_color}">${luckyData.lucky_color}</div>
                    </div>
                    <div class="lucky-item">
                        <div class="lucky-label">Day Status:</div>
                        <div class="lucky-value ${luckyData.lucky_day.is_lucky_day ? 'lucky-day' : ''}">${luckyData.lucky_day.message}</div>
                    </div>
                </div>
            `;
            
        } catch (error) {
            console.error('Failed to load lucky data:', error);
            luckyEl.innerHTML = `
                <div style="color: #ef4444; text-align: center; padding: 20px;">
                    Unable to load lucky elements. Please try again later.
                </div>
            `;
        }
    }

    // NEW: Compatibility Feature
    initCompatibilityPage() {
        // Pre-select user's zodiac if available
        if (this.currentUser && this.currentUser.zodiac) {
            const zodiac1Select = document.getElementById('zodiac1');
            if (zodiac1Select) {
                zodiac1Select.value = this.currentUser.zodiac;
            }
        }
        
        // Clear previous results
        const resultEl = document.getElementById('compatibilityResult');
        if (resultEl) {
            resultEl.innerHTML = '';
        }
    }

    async checkCompatibility() {
        const zodiac1 = document.getElementById('zodiac1').value;
        const zodiac2 = document.getElementById('zodiac2').value;
        
        if (!zodiac1 || !zodiac2) {
            this.showNotification('Please select both zodiac signs', 'error');
            return;
        }
        
        const resultEl = document.getElementById('compatibilityResult');
        resultEl.innerHTML = '<div class="loading">Analyzing compatibility...</div>';
        
        try {
            const response = await this.apiCall('/api/compatibility/check', {
                method: 'POST',
                body: JSON.stringify({ zodiac1, zodiac2 })
            });
            
            const compatibility = response.data;
            
            resultEl.innerHTML = `
                <div class="compatibility-card">
                    <div class="compatibility-header">
                        <h3>${compatibility.zodiac1} & ${compatibility.zodiac2}</h3>
                        <div class="compatibility-score">${compatibility.compatibility_score}%</div>
                    </div>
                    <div class="compatibility-level ${compatibility.compatibility_level.toLowerCase()}">${compatibility.compatibility_level} Match</div>
                    <p class="compatibility-description">${compatibility.description}</p>
                    
                    <div class="compatibility-breakdown">
                        <div class="breakdown-item">
                            <span class="breakdown-label">Love:</span>
                            <span class="breakdown-value">${compatibility.analysis.love_compatibility}%</span>
                        </div>
                        <div class="breakdown-item">
                            <span class="breakdown-label">Friendship:</span>
                            <span class="breakdown-value">${compatibility.analysis.friendship_compatibility}%</span>
                        </div>
                        <div class="breakdown-item">
                            <span class="breakdown-label">Business:</span>
                            <span class="breakdown-value">${compatibility.analysis.business_compatibility}%</span>
                        </div>
                    </div>
                    
                    <div class="compatibility-advice">
                        <h4>Advice:</h4>
                        <p>${compatibility.advice}</p>
                    </div>
                </div>
            `;
            
        } catch (error) {
            console.error('Failed to check compatibility:', error);
            resultEl.innerHTML = `
                <div style="color: #ef4444; text-align: center; padding: 20px;">
                    Unable to check compatibility. Please try again later.
                </div>
            `;
        }
    }

    // NEW: Full Lucky Numbers Page
    async loadLuckyElements() {
        const luckyEl = document.getElementById('luckyElements');
        if (!luckyEl) return;
        
        luckyEl.innerHTML = '<div class="loading">Loading your lucky elements...</div>';
        
        try {
            const response = await this.apiCall('/api/lucky/today');
            const luckyData = response.data;
            
            luckyEl.innerHTML = `
                <div class="lucky-dashboard">
                    <div class="lucky-card main">
                        <h3>Today's Lucky Elements</h3>
                        <div class="lucky-grid">
                            <div class="lucky-section">
                                <h4>Lucky Numbers</h4>
                                <div class="lucky-numbers">
                                    ${luckyData.lucky_numbers.map(num => `<span class="lucky-number">${num}</span>`).join('')}
                                </div>
                            </div>
                            <div class="lucky-section">
                                <h4>Lucky Color</h4>
                                <div class="lucky-color-display">
                                    <div class="color-circle" style="background-color: ${luckyData.lucky_color.toLowerCase()}"></div>
                                    <span class="color-name">${luckyData.lucky_color}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="lucky-card">
                        <h3>All Your Lucky Colors</h3>
                        <div class="all-colors">
                            ${luckyData.all_lucky_colors.map(color => `
                                <div class="color-item">
                                    <div class="color-dot" style="background-color: ${color.toLowerCase()}"></div>
                                    <span>${color}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="lucky-card">
                        <h3>Lucky Gems</h3>
                        <div class="lucky-gems">
                            ${luckyData.lucky_gems.map(gem => `<span class="gem-tag">${gem}</span>`).join('')}
                        </div>
                    </div>
                    
                    <div class="lucky-card">
                        <h3>Day Analysis</h3>
                        <div class="day-info">
                            <p><strong>Today:</strong> ${luckyData.lucky_day.today}</p>
                            <p><strong>Is Lucky Day:</strong> ${luckyData.lucky_day.is_lucky_day ? 'Yes ✨' : 'No'}</p>
                            <p><strong>Best Days:</strong> ${luckyData.lucky_day.best_days.join(', ')}</p>
                            <p><strong>Message:</strong> ${luckyData.lucky_day.message}</p>
                        </div>
                    </div>
                    
                    <div class="lucky-card advice">
                        <h3>Today's Guidance</h3>
                        <p>${luckyData.advice}</p>
                    </div>
                </div>
            `;
            
        } catch (error) {
            console.error('Failed to load lucky elements:', error);
            luckyEl.innerHTML = `
                <div style="color: #ef4444; text-align: center; padding: 40px;">
                    Unable to load lucky elements. Please try again later.
                    <br><button class="btn btn-outline" onclick="app.loadLuckyElements()" style="margin-top: 12px;">Retry</button>
                </div>
            `;
        }
    }

    // NEW: Enhanced Profile Page
    async loadProfileData() {
        if (!this.isAuthenticated) return;
        
        const basicEl = document.getElementById('profileBasic');
        const zodiacEl = document.getElementById('profileZodiac');
        const statsEl = document.getElementById('profileStats');
        
        try {
            const response = await this.apiCall('/api/profile/');
            const profileData = response.data.user;
            
            // Basic Information
            if (basicEl) {
                basicEl.innerHTML = `
                    <div class="profile-item">
                        <span class="profile-label">Name:</span>
                        <span class="profile-value">${profileData.name}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Email:</span>
                        <span class="profile-value">${profileData.email}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Birth Date:</span>
                        <span class="profile-value">${this.formatDate(profileData.birthdate)}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Member Since:</span>
                        <span class="profile-value">${this.formatDate(profileData.createdAt)}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Profile Completion:</span>
                        <span class="profile-value">${profileData.profile_completion}%</span>
                    </div>
                `;
            }
            
            // Zodiac Information
            if (zodiacEl) {
                const zodiacInfo = profileData.zodiac_info;
                zodiacEl.innerHTML = `
                    <div class="profile-item">
                        <span class="profile-label">Zodiac Sign:</span>
                        <span class="profile-value">${profileData.zodiac} (${zodiacInfo.vedic_name})</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Element:</span>
                        <span class="profile-value">${zodiacInfo.element}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Ruling Planet:</span>
                        <span class="profile-value">${zodiacInfo.ruling_planet}</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Key Traits:</span>
                        <span class="profile-value">${zodiacInfo.traits.join(', ')}</span>
                    </div>
                `;
            }
            
            // Account Statistics (placeholder for now)
            if (statsEl) {
                statsEl.innerHTML = `
                    <div class="profile-item">
                        <span class="profile-label">Account Age:</span>
                        <span class="profile-value">${profileData.account_age_days} days</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Platform:</span>
                        <span class="profile-value">MyNaksh</span>
                    </div>
                    <div class="profile-item">
                        <span class="profile-label">Status:</span>
                        <span class="profile-value">Active User</span>
                    </div>
                `;
            }
            
        } catch (error) {
            console.error('Failed to load profile:', error);
            if (basicEl) basicEl.innerHTML = `<div style="color: #ef4444;">Error loading profile data</div>`;
            if (zodiacEl) zodiacEl.innerHTML = `<div style="color: #ef4444;">Error loading zodiac data</div>`;
            if (statsEl) statsEl.innerHTML = `<div style="color: #ef4444;">Error loading statistics</div>`;
        }
    }

    // History method (same as before)
    async loadHistory(days = 7) {
        const historyEl = document.getElementById('horoscopeHistory');
        if (!historyEl) return;
        
        historyEl.innerHTML = '<div class="loading">Loading your horoscope history...</div>';
        
        try {
            const response = await this.apiCall(`/api/horoscope/history?days=${days}`);
            
            if (response.data && response.data.history && response.data.history.length > 0) {
                const historyHTML = response.data.history.map(item => `
                    <div class="history-item">
                        <div class="history-date">${this.formatDate(item.date)}</div>
                        <div class="history-zodiac">${item.zodiac} ${this.zodiacSigns[item.zodiac]?.symbol || ''}</div>
                        <div class="history-text">${item.text}</div>
                    </div>
                `).join('');
                
                historyEl.innerHTML = historyHTML;
            } else {
                historyEl.innerHTML = `
                    <div style="text-align: center; color: #6b7280; padding: 40px;">
                        <p>No horoscope history found for the last ${days} days.</p>
                        <p style="margin-top: 8px;">Visit your dashboard daily to build your reading history!</p>
                    </div>
                `;
            }
            
        } catch (error) {
            console.error('Failed to load history:', error);
            historyEl.innerHTML = `
                <div style="color: #ef4444; text-align: center; padding: 40px;">
                    Unable to load horoscope history. Please try again later.
                    <br><button class="btn btn-outline" onclick="app.loadHistory(${days})" style="margin-top: 12px;">Retry</button>
                </div>
            `;
        }
    }

    // Utility methods
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" style="margin-left: 12px; background: none; border: none; color: white; cursor: pointer; font-size: 18px;">&times;</button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            display: flex;
            align-items: center;
            max-width: 400px;
            font-size: 14px;
            font-weight: 500;
            animation: slideIn 0.3s ease;
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Global Functions (called from HTML)
function showPage(pageId) { app.showPage(pageId); }
function showAuthModal(mode) { app.showAuthModal(mode); }
function closeAuthModal() { app.closeAuthModal(); }
function switchAuthTab(mode) { app.switchAuthTab(mode); }
function handleLogin(event) { app.handleLogin(event); }
function handleSignup(event) { app.handleSignup(event); }
function logout() { app.logout(); }
function refreshHoroscope() { app.loadTodayHoroscope(); }
function loadHistory(days) { app.loadHistory(days); }
function checkCompatibility() { app.checkCompatibility(); }

// Initialize App
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MyNakshApp();
    
    document.addEventListener('click', (event) => {
        if (event.target.id === 'authModal') {
            app.closeAuthModal();
        }
    });
    
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            app.closeAuthModal();
        }
    });
});

console.log('MyNaksh App Script Loaded with All Features!');