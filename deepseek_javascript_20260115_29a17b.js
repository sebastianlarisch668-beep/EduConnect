/**
 * EduConnect 4.0 - Haupt-Applikationslogik
 * Vollständige Schulplattform mit Industrie 4.0 Features
 * Version: 2.0.0
 */

// ===== GLOBALE VARIABLEN UND KONFIGURATION =====
const EduConnect = {
    // App-Konfiguration
    config: {
        appName: 'EduConnect 4.0',
        version: '2.0.0',
        apiUrl: 'https://api.educonnect.app/v1',
        demoMode: true,
        localStorageKey: 'educonnect_data',
        theme: 'light',
        language: 'de',
        features: {
            aiLearning: true,
            smartCalendar: true,
            realTimeAnalytics: true,
            parentPortal: true,
            iotIntegration: true
        }
    },

    // App-Zustand
    state: {
        user: null,
        isAuthenticated: false,
        currentPage: 'home',
        isLoading: false,
        notifications: [],
        messages: [],
        calendarEvents: [],
        tasks: [],
        grades: [],
        aiRecommendations: [],
        schoolData: null,
        demoData: {}
    },

    // Cache
    cache: {
        users: {},
        classes: {},
        assignments: {},
        events: {}
    },

    // Initialisierung
    init: function() {
        console.log(`${this.config.appName} v${this.config.version} wird initialisiert...`);
        
        this.initTheme();
        this.initLanguage();
        this.loadUserData();
        this.initEventListeners();
        this.initModules();
        this.initDemoData();
        this.setupServiceWorker();
        
        // UI Initialisierungen
        this.initTypingEffect();
        this.initCounters();
        this.initTabs();
        this.initModals();
        this.initForms();
        this.initCharts();
        this.initCalendar();
        
        // Performance Monitoring
        this.startPerformanceMonitoring();
        
        console.log('App erfolgreich initialisiert');
        return this;
    },

    // ===== THEME MANAGEMENT =====
    initTheme: function() {
        const savedTheme = localStorage.getItem('educonnect_theme') || 'light';
        this.config.theme = savedTheme;
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Theme Toggle Event
        document.getElementById('themeToggle')?.addEventListener('click', () => this.toggleTheme());
        document.getElementById('themeToggleMobile')?.addEventListener('change', (e) => {
            this.setTheme(e.target.checked ? 'dark' : 'light');
        });
    },

    toggleTheme: function() {
        const newTheme = this.config.theme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    },

    setTheme: function(theme) {
        this.config.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('educonnect_theme', theme);
        
        // Update UI
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        // Event auslösen
        this.triggerEvent('themeChanged', { theme });
    },

    // ===== SPRACHVERWALTUNG =====
    initLanguage: function() {
        const savedLang = localStorage.getItem('educonnect_language') || 'de';
        this.config.language = savedLang;
        this.setLanguage(savedLang);
        
        // Language Selector Events
        document.querySelectorAll('.language-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const lang = e.target.dataset.lang;
                this.setLanguage(lang);
            });
        });
    },

    setLanguage: function(lang) {
        this.config.language = lang;
        localStorage.setItem('educonnect_language', lang);
        
        // Update UI
        document.querySelectorAll('[data-lang]').forEach(element => {
            const key = element.dataset.lang;
            if (this.translations[lang] && this.translations[lang][key]) {
                element.textContent = this.translations[lang][key];
            }
        });
        
        // Event auslösen
        this.triggerEvent('languageChanged', { language: lang });
    },

    translations: {
        de: {
            welcome: 'Willkommen',
            login: 'Anmelden',
            register: 'Registrieren',
            features: 'Features',
            pricing: 'Preise',
            demo: 'Demo'
        },
        en: {
            welcome: 'Welcome',
            login: 'Login',
            register: 'Register',
            features: 'Features',
            pricing: 'Pricing',
            demo: 'Demo'
        }
    },

    // ===== BENUTZERVERWALTUNG =====
    loadUserData: function() {
        try {
            const userData = localStorage.getItem('educonnect_user');
            const appData = localStorage.getItem(this.config.localStorageKey);
            
            if (userData) {
                this.state.user = JSON.parse(userData);
                this.state.isAuthenticated = true;
                this.updateUIForAuthState();
            }
            
            if (appData) {
                const data = JSON.parse(appData);
                this.state.demoData = data.demoData || {};
                this.state.tasks = data.tasks || [];
                this.state.calendarEvents = data.events || [];
            }
        } catch (error) {
            console.error('Fehler beim Laden der Benutzerdaten:', error);
        }
    },

    saveUserData: function() {
        try {
            if (this.state.user) {
                localStorage.setItem('educonnect_user', JSON.stringify(this.state.user));
            }
            
            const appData = {
                demoData: this.state.demoData,
                tasks: this.state.tasks,
                events: this.state.calendarEvents,
                lastSync: new Date().toISOString()
            };
            
            localStorage.setItem(this.config.localStorageKey, JSON.stringify(appData));
        } catch (error) {
            console.error('Fehler beim Speichern der Benutzerdaten:', error);
        }
    },

    login: function(email, password) {
        return new Promise((resolve, reject) => {
            this.state.isLoading = true;
            this.updateLoadingState(true);
            
            // Simulierte API-Anfrage
            setTimeout(() => {
                // Demo-Benutzer
                const demoUsers = {
                    'schueler@educonnect.de': {
                        id: 'user_001',
                        email: 'schueler@educonnect.de',
                        name: 'Max Mustermann',
                        role: 'student',
                        class: '10b',
                        school: 'Gymnasium Musterstadt',
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Max'
                    },
                    'lehrer@educonnect.de': {
                        id: 'user_002',
                        email: 'lehrer@educonnect.de',
                        name: 'Dr. Anna Schmidt',
                        role: 'teacher',
                        subjects: ['Mathematik', 'Physik'],
                        school: 'Gymnasium Musterstadt',
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anna'
                    },
                    'eltern@educonnect.de': {
                        id: 'user_003',
                        email: 'eltern@educonnect.de',
                        name: 'Thomas Weber',
                        role: 'parent',
                        children: ['user_001'],
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Thomas'
                    }
                };
                
                const user = demoUsers[email];
                
                if (user && password === 'demo123') {
                    this.state.user = user;
                    this.state.isAuthenticated = true;
                    this.saveUserData();
                    this.updateUIForAuthState();
                    
                    // Erfolgreiche Anmeldung
                    this.showNotification('Erfolgreich angemeldet!', 'success');
                    this.triggerEvent('userLoggedIn', { user });
                    
                    resolve(user);
                } else {
                    // Fehler bei der Anmeldung
                    this.showNotification('Ungültige Anmeldedaten', 'error');
                    reject(new Error('Ungültige Anmeldedaten'));
                }
                
                this.state.isLoading = false;
                this.updateLoadingState(false);
            }, 1500);
        });
    },

    logout: function() {
        this.state.user = null;
        this.state.isAuthenticated = false;
        localStorage.removeItem('educonnect_user');
        this.updateUIForAuthState();
        this.showNotification('Erfolgreich abgemeldet', 'info');
        this.triggerEvent('userLoggedOut');
    },

    updateUIForAuthState: function() {
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.getElementById('userMenu');
        
        if (this.state.isAuthenticated && this.state.user) {
            // Zeige User-Menu
            if (authButtons) authButtons.style.display = 'none';
            if (userMenu) {
                userMenu.style.display = 'block';
                userMenu.querySelector('.user-name').textContent = this.state.user.name;
                userMenu.querySelector('.user-role').textContent = this.state.user.role;
            }
        } else {
            // Zeige Login-Buttons
            if (authButtons) authButtons.style.display = 'flex';
            if (userMenu) userMenu.style.display = 'none';
        }
    },

    // ===== UI KOMPONENTEN =====
    initTypingEffect: function() {
        const typingElement = document.getElementById('typingText');
        if (!typingElement) return;
        
        const texts = [
            'intelligent.',
            'vernetzt.',
            'sicher.',
            'KI-gestützt.',
            'zukunftsweisend.'
        ];
        
        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 100;
        
        function type() {
            const currentText = texts[textIndex];
            
            if (isDeleting) {
                typingElement.textContent = currentText.substring(0, charIndex - 1);
                charIndex--;
                typingSpeed = 50;
            } else {
                typingElement.textContent = currentText.substring(0, charIndex + 1);
                charIndex++;
                typingSpeed = 100;
            }
            
            if (!isDeleting && charIndex === currentText.length) {
                isDeleting = true;
                typingSpeed = 1500; // Pause am Ende
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
                typingSpeed = 500; // Pause vor neuem Text
            }
            
            setTimeout(type, typingSpeed);
        }
        
        // Starte den Effekt
        setTimeout(type, 1000);
    },

    initCounters: function() {
        const counters = document.querySelectorAll('.stat-number[data-count]');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-count'));
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const duration = 2000; // 2 Sekunden
                    const step = target / (duration / 16); // 60fps
                    let current = 0;
                    
                    const updateCounter = () => {
                        current += step;
                        if (current >= target) {
                            counter.textContent = target.toLocaleString('de-DE') + suffix;
                        } else {
                            counter.textContent = Math.floor(current).toLocaleString('de-DE') + suffix;
                            requestAnimationFrame(updateCounter);
                        }
                    };
                    
                    updateCounter();
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });
        
        counters.forEach(counter => observer.observe(counter));
    },

    initTabs: function() {
        // Haupt-Tabs
        document.querySelectorAll('.demo-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab;
                this.switchDemoTab(tabId);
            });
        });
        
        // Feature Tabs
        document.querySelectorAll('.feature-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const featureId = tab.dataset.feature;
                this.showFeatureDetails(featureId);
            });
        });
    },

    switchDemoTab: function(tabId) {
        // Aktiven Tab markieren
        document.querySelectorAll('.demo-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabId);
        });
        
        // Tab-Inhalt anzeigen
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === `tab-${tabId}`);
        });
        
        // Tab-spezifische Initialisierung
        switch(tabId) {
            case 'dashboard':
                this.initDashboard();
                break;
            case 'calendar':
                this.initDemoCalendar();
                break;
            case 'tasks':
                this.initTasksManager();
                break;
            case 'messages':
                this.initMessaging();
                break;
            case 'analytics':
                this.initAnalytics();
                break;
            case 'ai-tutor':
                this.initAITutor();
                break;
        }
        
        // Event auslösen
        this.triggerEvent('tabChanged', { tab: tabId });
    },

    initModals: function() {
        // Modal Schließen-Buttons
        document.querySelectorAll('.modal-close').forEach(button => {
            button.addEventListener('click', function() {
                const modal = this.closest('.modal');
                modal.classList.remove('active');
                document.body.classList.remove('modal-open');
            });
        });
        
        // Modal Hintergrund-Klick
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.classList.remove('active');
                    document.body.classList.remove('modal-open');
                }
            });
        });
        
        // ESC-Taste zum Schließen
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    modal.classList.remove('active');
                    document.body.classList.remove('modal-open');
                });
            }
        });
    },

    openModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.classList.add('modal-open');
            this.triggerEvent('modalOpened', { modalId });
        }
    },

    closeModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.classList.remove('modal-open');
            this.triggerEvent('modalClosed', { modalId });
        }
    },

    // ===== FORMULAR-HANDLING =====
    initForms: function() {
        // Login-Formular
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                const rememberMe = document.getElementById('rememberMe').checked;
                
                try {
                    await this.login(email, password);
                    this.closeModal('loginModal');
                    
                    if (rememberMe) {
                        localStorage.setItem('educonnect_remember', 'true');
                    }
                } catch (error) {
                    console.error('Login fehlgeschlagen:', error);
                }
            });
        }
        
        // Registrierungs-Formular
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = new FormData(registerForm);
                const userData = {
                    email: formData.get('email'),
                    password: formData.get('password'),
                    name: formData.get('name'),
                    role: formData.get('role'),
                    school: formData.get('school')
                };
                
                try {
                    await this.registerUser(userData);
                    this.showNotification('Registrierung erfolgreich!', 'success');
                    this.closeModal('registerModal');
                } catch (error) {
                    console.error('Registrierung fehlgeschlagen:', error);
                }
            });
        }
        
        // Kontakt-Formular
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = new FormData(contactForm);
                const contactData = {
                    name: formData.get('name'),
                    email: formData.get('email'),
                    school: formData.get('school'),
                    message: formData.get('message'),
                    type: formData.get('type')
                };
                
                try {
                    await this.sendContactMessage(contactData);
                    contactForm.reset();
                    this.showNotification('Nachricht wurde gesendet!', 'success');
                } catch (error) {
                    console.error('Nachricht konnte nicht gesendet werden:', error);
                }
            });
        }
    },

    // ===== DEMO-DATEN UND FUNKTIONEN =====
    initDemoData: function() {
        // Standard-Demo-Daten, falls keine vorhanden sind
        if (!this.state.tasks || this.state.tasks.length === 0) {
            this.state.tasks = [
                {
                    id: 'task_001',
                    title: 'Mathe: Analysis Übungsblatt',
                    subject: 'Mathematik',
                    dueDate: this.getToday(),
                    priority: 'high',
                    completed: false,
                    description: 'Aufgaben 1-5 zur Differentialrechnung'
                },
                {
                    id: 'task_002',
                    title: 'Englisch Essay schreiben',
                    subject: 'Englisch',
                    dueDate: this.getTomorrow(),
                    priority: 'medium',
                    completed: false,
                    description: 'Essay zum Thema "Climate Change" (300 Wörter)'
                },
                {
                    id: 'task_003',
                    title: 'Geschichte Präsentation',
                    subject: 'Geschichte',
                    dueDate: this.getDateInDays(3),
                    priority: 'low',
                    completed: false,
                    description: 'Präsentation zur Weimarer Republik'
                }
            ];
        }
        
        if (!this.state.calendarEvents || this.state.calendarEvents.length === 0) {
            this.state.calendarEvents = [
                {
                    id: 'event_001',
                    title: 'Matheunterricht',
                    start: this.getToday() + 'T08:00:00',
                    end: this.getToday() + 'T09:30:00',
                    color: '#4CAF50',
                    description: 'Analysis - Differentialrechnung'
                },
                {
                    id: 'event_002',
                    title: 'Physik',
                    start: this.getToday() + 'T10:00:00',
                    end: this.getToday() + 'T11:30:00',
                    color: '#2196F3',
                    description: 'Mechanik - Newtonsche Gesetze'
                },
                {
                    id: 'event_003',
                    title: 'Elternsprechtag',
                    start: this.getTomorrow() + 'T16:00:00',
                    end: this.getTomorrow() + 'T18:00:00',
                    color: '#FF9800',
                    description: 'Digitale Elternsprechstunde'
                }
            ];
        }
        
        if (!this.state.grades || this.state.grades.length === 0) {
            this.state.grades = [
                { subject: 'Mathematik', grade: 2.3, trend: 'up' },
                { subject: 'Deutsch', grade: 2.7, trend: 'stable' },
                { subject: 'Englisch', grade: 2.0, trend: 'up' },
                { subject: 'Physik', grade: 3.0, trend: 'down' },
                { subject: 'Geschichte', grade: 1.7, trend: 'up' }
            ];
        }
        
        this.saveUserData();
    },

    initDashboard: function() {
        // Lade Dashboard-Daten
        this.updateTodaySchedule();
        this.updateTasksList();
        this.updatePerformanceChart();
        this.updateAITutor();
        
        // Event-Listener für Dashboard-Aktionen
        document.querySelectorAll('.widget-action').forEach(button => {
            button.addEventListener('click', function() {
                const widget = this.closest('.widget-demo');
                const widgetType = widget.querySelector('h4').textContent;
                EduConnect.showNotification(`${widgetType} wird erweitert...`, 'info');
            });
        });
        
        // Schnellaktionen
        document.querySelectorAll('.quick-action').forEach(action => {
            action.addEventListener('click', function() {
                const actionText = this.textContent.trim();
                EduConnect.showNotification(`${actionText} wird gestartet...`, 'info');
            });
        });
    },

    updateTodaySchedule: function() {
        const scheduleContainer = document.getElementById('scheduleToday');
        if (!scheduleContainer) return;
        
        const today = this.getToday();
        const todayEvents = this.state.calendarEvents.filter(event => 
            event.start.startsWith(today)
        ).sort((a, b) => a.start.localeCompare(b.start));
        
        if (todayEvents.length === 0) {
            scheduleContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <p>Keine Stunden heute</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        todayEvents.forEach(event => {
            const startTime = event.start.split('T')[1].substring(0, 5);
            const endTime = event.end.split('T')[1].substring(0, 5);
            
            html += `
                <div class="schedule-item">
                    <div class="schedule-time">${startTime} - ${endTime}</div>
                    <div class="schedule-details">
                        <div class="schedule-title">${event.title}</div>
                        <div class="schedule-description">${event.description || ''}</div>
                    </div>
                    <div class="schedule-color" style="background-color: ${event.color}"></div>
                </div>
            `;
        });
        
        scheduleContainer.innerHTML = html;
    },

    updateTasksList: function() {
        const tasksContainer = document.getElementById('demoTasks');
        const pendingCount = document.getElementById('pendingCount');
        
        if (!tasksContainer) return;
        
        const pendingTasks = this.state.tasks.filter(task => !task.completed);
        
        if (pendingCount) {
            pendingCount.textContent = pendingTasks.length;
        }
        
        if (pendingTasks.length === 0) {
            tasksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-check-circle"></i>
                    <p>Alle Aufgaben erledigt!</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        pendingTasks.forEach(task => {
            const priorityClass = `priority-${task.priority}`;
            const dueDate = new Date(task.dueDate);
            const today = new Date();
            const timeDiff = dueDate.getTime() - today.getTime();
            const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
            
            let dueText = '';
            if (daysDiff === 0) dueText = 'Heute';
            else if (daysDiff === 1) dueText = 'Morgen';
            else if (daysDiff < 0) dueText = 'Überfällig';
            else dueText = `in ${daysDiff} Tagen`;
            
            html += `
                <div class="task-item ${priorityClass}" data-task-id="${task.id}">
                    <label class="task-checkbox">
                        <input type="checkbox" onchange="EduConnect.toggleTaskCompletion('${task.id}')">
                        <span class="checkmark"></span>
                    </label>
                    <div class="task-content">
                        <div class="task-title">${task.title}</div>
                        <div class="task-meta">
                            <span class="task-subject">${task.subject}</span>
                            <span class="task-due ${daysDiff < 0 ? 'overdue' : ''}">${dueText}</span>
                        </div>
                    </div>
                    <button class="task-action" onclick="EduConnect.showTaskDetails('${task.id}')">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                </div>
            `;
        });
        
        tasksContainer.innerHTML = html;
    },

    updatePerformanceChart: function() {
        const canvas = document.getElementById('demoPerformanceChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Zerstöre vorhandenen Chart
        if (window.performanceChart) {
            window.performanceChart.destroy();
        }
        
        // Demo-Daten für den Chart
        const subjects = this.state.grades.map(g => g.subject);
        const grades = this.state.grades.map(g => g.grade);
        const trends = this.state.grades.map(g => g.trend);
        
        const backgroundColors = grades.map(grade => {
            if (grade <= 2.0) return 'rgba(76, 175, 80, 0.2)';
            if (grade <= 3.0) return 'rgba(255, 193, 7, 0.2)';
            return 'rgba(244, 67, 54, 0.2)';
        });
        
        const borderColors = grades.map(grade => {
            if (grade <= 2.0) return 'rgb(76, 175, 80)';
            if (grade <= 3.0) return 'rgb(255, 193, 7)';
            return 'rgb(244, 67, 54)';
        });
        
        window.performanceChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: subjects,
                datasets: [{
                    label: 'Durchschnittsnote',
                    data: grades,
                    backgroundColor: backgroundColors,
                    borderColor: borderColors,
                    borderWidth: 2,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const trend = trends[context.dataIndex];
                                const trendIcon = trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→';
                                return `Note: ${context.parsed.y} ${trendIcon}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 1.0,
                        max: 6.0,
                        reverse: true,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(1);
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    },

    updateAITutor: function() {
        // Simulierte KI-Empfehlungen basierend auf den Daten
        const recommendations = this.generateAIRecommendations();
        
        // Update AI Widget falls vorhanden
        const aiWidget = document.querySelector('.ai-recommendations');
        if (aiWidget) {
            let html = '<div class="ai-message">';
            html += '<div class="ai-avatar"><i class="fas fa-brain"></i></div>';
            html += '<div class="ai-content">';
            html += '<p>Basierend auf deiner Lernaktivität empfehle ich:</p>';
            html += '<ul>';
            
            recommendations.forEach(rec => {
                html += `<li>${rec.subject}: ${rec.recommendation} (${rec.duration})</li>`;
            });
            
            html += '</ul>';
            html += '<button class="btn btn-sm btn-primary" onclick="EduConnect.startAIStudySession()">';
            html += '<i class="fas fa-play"></i> Starten';
            html += '</button>';
            html += '</div></div>';
            
            aiWidget.innerHTML = html;
        }
    },

    generateAIRecommendations: function() {
        // Einfache KI-Logik basierend auf den Noten
        const recommendations = [];
        
        this.state.grades.forEach(grade => {
            if (grade.grade >= 3.0) {
                recommendations.push({
                    subject: grade.subject,
                    recommendation: 'Grundlagen wiederholen',
                    duration: '45min',
                    priority: 'high'
                });
            } else if (grade.grade >= 2.5) {
                recommendations.push({
                    subject: grade.subject,
                    recommendation: 'Übungsaufgaben lösen',
                    duration: '30min',
                    priority: 'medium'
                });
            } else {
                recommendations.push({
                    subject: grade.subject,
                    recommendation: 'Erweiterte Themen bearbeiten',
                    duration: '20min',
                    priority: 'low'
                });
            }
        });
        
        // Sortiere nach Priorität
        return recommendations.sort((a, b) => {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }).slice(0, 3); // Nur Top 3 Empfehlungen
    },

    // ===== TASK MANAGEMENT =====
    addTask: function(taskData) {
        const newTask = {
            id: 'task_' + Date.now(),
            ...taskData,
            createdAt: new Date().toISOString(),
            completed: false
        };
        
        this.state.tasks.push(newTask);
        this.saveUserData();
        this.updateTasksList();
        
        this.showNotification('Aufgabe wurde hinzugefügt', 'success');
        this.triggerEvent('taskAdded', { task: newTask });
        
        return newTask;
    },

    toggleTaskCompletion: function(taskId) {
        const task = this.state.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            
            this.saveUserData();
            this.updateTasksList();
            
            const action = task.completed ? 'erledigt' : 'wieder geöffnet';
            this.showNotification(`Aufgabe wurde ${action}`, 'info');
            this.triggerEvent('taskUpdated', { task, action });
        }
    },

    deleteTask: function(taskId) {
        const taskIndex = this.state.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            const deletedTask = this.state.tasks[taskIndex];
            this.state.tasks.splice(taskIndex, 1);
            
            this.saveUserData();
            this.updateTasksList();
            
            this.showNotification('Aufgabe wurde gelöscht', 'warning');
            this.triggerEvent('taskDeleted', { task: deletedTask });
        }
    },

    showTaskDetails: function(taskId) {
        const task = this.state.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title">
                    <i class="fas fa-tasks"></i>
                    Aufgabe bearbeiten
                </h3>
                <button class="modal-close" onclick="EduConnect.closeModal('taskModal')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editTaskForm">
                    <div class="form-group">
                        <label for="taskTitle">Titel</label>
                        <input type="text" id="taskTitle" value="${task.title}" required>
                    </div>
                    <div class="form-group">
                        <label for="taskSubject">Fach</label>
                        <select id="taskSubject">
                            <option value="Mathematik" ${task.subject === 'Mathematik' ? 'selected' : ''}>Mathematik</option>
                            <option value="Deutsch" ${task.subject === 'Deutsch' ? 'selected' : ''}>Deutsch</option>
                            <option value="Englisch" ${task.subject === 'Englisch' ? 'selected' : ''}>Englisch</option>
                            <option value="Physik" ${task.subject === 'Physik' ? 'selected' : ''}>Physik</option>
                            <option value="Geschichte" ${task.subject === 'Geschichte' ? 'selected' : ''}>Geschichte</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="taskDueDate">Fällig am</label>
                        <input type="date" id="taskDueDate" value="${task.dueDate}" required>
                    </div>
                    <div class="form-group">
                        <label for="taskPriority">Priorität</label>
                        <select id="taskPriority">
                            <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Niedrig</option>
                            <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Mittel</option>
                            <option value="high" ${task.priority === 'high' ? 'selected' : ''}>Hoch</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="taskDescription">Beschreibung</label>
                        <textarea id="taskDescription" rows="3">${task.description || ''}</textarea>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-danger" onclick="EduConnect.deleteTask('${taskId}')">
                            <i class="fas fa-trash"></i> Löschen
                        </button>
                        <div>
                            <button type="button" class="btn btn-outline" onclick="EduConnect.closeModal('taskModal')">
                                Abbrechen
                            </button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Speichern
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        `;
        
        const modal = document.getElementById('taskModal') || this.createModal('taskModal');
        modal.querySelector('.modal-content').innerHTML = modalContent;
        
        // Formular-Event
        const form = document.getElementById('editTaskForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateTask(taskId, {
                    title: document.getElementById('taskTitle').value,
                    subject: document.getElementById('taskSubject').value,
                    dueDate: document.getElementById('taskDueDate').value,
                    priority: document.getElementById('taskPriority').value,
                    description: document.getElementById('taskDescription').value
                });
                this.closeModal('taskModal');
            });
        }
        
        this.openModal('taskModal');
    },

    updateTask: function(taskId, updates) {
        const taskIndex = this.state.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            this.state.tasks[taskIndex] = {
                ...this.state.tasks[taskIndex],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            
            this.saveUserData();
            this.updateTasksList();
            
            this.showNotification('Aufgabe wurde aktualisiert', 'success');
            this.triggerEvent('taskUpdated', { task: this.state.tasks[taskIndex] });
        }
    },

    // ===== KALENDER-FUNKTIONEN =====
    initCalendar: function() {
        // FullCalendar Initialisierung
        const calendarEl = document.getElementById('demoCalendar');
        if (!calendarEl) return;
        
        this.calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            events: this.state.calendarEvents,
            editable: true,
            selectable: true,
            selectMirror: true,
            dayMaxEvents: true,
            locale: 'de',
            firstDay: 1, // Montag
            height: 'auto',
            eventClick: (info) => {
                this.showEventDetails(info.event);
            },
            select: (info) => {
                this.createNewEvent(info.start, info.end);
            },
            eventDrop: (info) => {
                this.updateEventDate(info.event);
            },
            eventResize: (info) => {
                this.updateEventDuration(info.event);
            }
        });
        
        this.calendar.render();
    },

    initDemoCalendar: function() {
        if (!this.calendar) {
            this.initCalendar();
        } else {
            this.calendar.refetchEvents();
        }
    },

    createNewEvent: function(start, end) {
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title">
                    <i class="fas fa-calendar-plus"></i>
                    Neuer Termin
                </h3>
                <button class="modal-close" onclick="EduConnect.closeModal('eventModal')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="newEventForm">
                    <div class="form-group">
                        <label for="eventTitle">Titel</label>
                        <input type="text" id="eventTitle" placeholder="Terminbezeichnung" required>
                    </div>
                    <div class="form-group">
                        <label for="eventDescription">Beschreibung</label>
                        <textarea id="eventDescription" rows="3" placeholder="Optional"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="eventStart">Start</label>
                            <input type="datetime-local" id="eventStart" value="${start.toISOString().slice(0, 16)}" required>
                        </div>
                        <div class="form-group">
                            <label for="eventEnd">Ende</label>
                            <input type="datetime-local" id="eventEnd" value="${end.toISOString().slice(0, 16)}" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="eventColor">Farbe</label>
                        <div class="color-picker">
                            <label class="color-option" style="background-color: #4CAF50">
                                <input type="radio" name="eventColor" value="#4CAF50" checked>
                            </label>
                            <label class="color-option" style="background-color: #2196F3">
                                <input type="radio" name="eventColor" value="#2196F3">
                            </label>
                            <label class="color-option" style="background-color: #FF9800">
                                <input type="radio" name="eventColor" value="#FF9800">
                            </label>
                            <label class="color-option" style="background-color: #9C27B0">
                                <input type="radio" name="eventColor" value="#9C27B0">
                            </label>
                            <label class="color-option" style="background-color: #F44336">
                                <input type="radio" name="eventColor" value="#F44336">
                            </label>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-outline" onclick="EduConnect.closeModal('eventModal')">
                            Abbrechen
                        </button>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> Speichern
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        const modal = document.getElementById('eventModal') || this.createModal('eventModal');
        modal.querySelector('.modal-content').innerHTML = modalContent;
        
        // Formular-Event
        const form = document.getElementById('newEventForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const eventData = {
                    title: document.getElementById('eventTitle').value,
                    description: document.getElementById('eventDescription').value,
                    start: document.getElementById('eventStart').value,
                    end: document.getElementById('eventEnd').value,
                    color: document.querySelector('input[name="eventColor"]:checked').value
                };
                
                this.addEvent(eventData);
                this.closeModal('eventModal');
            });
        }
        
        this.openModal('eventModal');
    },

    addEvent: function(eventData) {
        const newEvent = {
            id: 'event_' + Date.now(),
            ...eventData,
            created: new Date().toISOString()
        };
        
        this.state.calendarEvents.push(newEvent);
        
        if (this.calendar) {
            this.calendar.addEvent(newEvent);
        }
        
        this.saveUserData();
        this.updateTodaySchedule();
        
        this.showNotification('Termin wurde hinzugefügt', 'success');
        this.triggerEvent('eventAdded', { event: newEvent });
        
        return newEvent;
    },

    showEventDetails: function(event) {
        const eventData = event.extendedProps;
        const modalContent = `
            <div class="modal-header">
                <h3 class="modal-title">
                    <i class="fas fa-calendar-alt"></i>
                    Termin Details
                </h3>
                <button class="modal-close" onclick="EduConnect.closeModal('eventDetailsModal')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="event-details">
                    <div class="event-header" style="border-left-color: ${event.backgroundColor}">
                        <h4>${event.title}</h4>
                        <div class="event-time">
                            <i class="fas fa-clock"></i>
                            ${event.start.toLocaleString('de-DE', { 
                                weekday: 'long', 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                            <br>
                            bis ${event.end.toLocaleString('de-DE', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                            })}
                        </div>
                    </div>
                    
                    ${eventData.description ? `
                        <div class="event-description">
                            <h5>Beschreibung</h5>
                            <p>${eventData.description}</p>
                        </div>
                    ` : ''}
                    
                    <div class="event-meta">
                        <div class="meta-item">
                            <i class="fas fa-calendar-plus"></i>
                            <span>Erstellt: ${new Date(eventData.created).toLocaleDateString('de-DE')}</span>
                        </div>
                        ${eventData.location ? `
                            <div class="meta-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${eventData.location}</span>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="event-actions">
                        <button class="btn btn-outline" onclick="EduConnect.editEvent('${event.id}')">
                            <i class="fas fa-edit"></i> Bearbeiten
                        </button>
                        <button class="btn btn-danger" onclick="EduConnect.deleteEvent('${event.id}')">
                            <i class="fas fa-trash"></i> Löschen
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        const modal = document.getElementById('eventDetailsModal') || this.createModal('eventDetailsModal');
        modal.querySelector('.modal-content').innerHTML = modalContent;
        this.openModal('eventDetailsModal');
    },

    // ===== NOTIFICATION SYSTEM =====
    showNotification: function(message, type = 'info') {
        const notification = {
            id: 'notif_' + Date.now(),
            message,
            type,
            timestamp: new Date(),
            read: false
        };
        
        this.state.notifications.unshift(notification);
        
        // UI Notification anzeigen
        this.showToastNotification(message, type);
        
        // Event auslösen
        this.triggerEvent('notificationReceived', { notification });
        
        return notification;
    },

    showToastNotification: function(message, type) {
        const toastContainer = document.getElementById('toastContainer') || this.createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        toastContainer.appendChild(toast);
        
        // Automatisch entfernen nach 5 Sekunden
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    },

    getNotificationIcon: function(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    },

    createToastContainer: function() {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    },

    // ===== EVENT SYSTEM =====
    initEventListeners: function() {
        // Global Event Listeners
        window.addEventListener('resize', this.handleResize.bind(this));
        window.addEventListener('online', this.handleOnlineStatus.bind(this));
        window.addEventListener('offline', this.handleOnlineStatus.bind(this));
        
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', this.handleNavigation.bind(this));
        });
        
        // Mobile Menu
        document.getElementById('mobileMenuBtn')?.addEventListener('click', this.toggleMobileMenu.bind(this));
        document.getElementById('mobileMenuClose')?.addEventListener('click', this.toggleMobileMenu.bind(this));
        
        // Back to Top
        document.getElementById('backToTop')?.addEventListener('click', this.scrollToTop.bind(this));
        
        // Scroll Event für Header
        window.addEventListener('scroll', this.handleScroll.bind(this));
    },

    handleResize: function() {
        this.triggerEvent('windowResized', { 
            width: window.innerWidth, 
            height: window.innerHeight 
        });
    },

    handleOnlineStatus: function() {
        const isOnline = navigator.onLine;
        this.state.isOnline = isOnline;
        
        if (isOnline) {
            this.showNotification('Verbindung wiederhergestellt', 'success');
            this.syncOfflineData();
        } else {
            this.showNotification('Offline-Modus aktiviert', 'warning');
        }
        
        this.triggerEvent('connectionChanged', { online: isOnline });
    },

    toggleMobileMenu: function() {
        const mobileMenu = document.getElementById('mobileMenu');
        if (mobileMenu) {
            mobileMenu.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        }
    },

    handleScroll: function() {
        const header = document.getElementById('mainHeader');
        const backToTop = document.getElementById('backToTop');
        
        if (header && window.scrollY > 100) {
            header.classList.add('scrolled');
        } else if (header) {
            header.classList.remove('scrolled');
        }
        
        if (backToTop) {
            if (window.scrollY > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
    },

    scrollToTop: function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    },

    // ===== MODUL-INITIALISIERUNG =====
    initModules: function() {
        console.log('Initialisiere Module...');
        
        // Lade Module basierend auf Konfiguration
        if (this.config.features.aiLearning) {
            this.initAIModule();
        }
        
        if (this.config.features.smartCalendar) {
            this.initCalendarModule();
        }
        
        if (this.config.features.realTimeAnalytics) {
            this.initAnalyticsModule();
        }
        
        if (this.config.features.parentPortal) {
            this.initParentModule();
        }
        
        // Initialisiere Service-Module
        this.initStorageModule();
        this.initSyncModule();
        this.initIoTModule();
    },

    initAIModule: function() {
        console.log('KI-Modul wird initialisiert...');
        // KI-spezifische Initialisierung
        this.state.aiTutor = {
            active: true,
            model: 'gpt-4-education',
            lastTraining: new Date().toISOString(),
            recommendationsGenerated: 0
        };
    },

    initCalendarModule: function() {
        console.log('Kalender-Modul wird initialisiert...');
        // Kalender-spezifische Initialisierung
    },

    initAnalyticsModule: function() {
        console.log('Analytik-Modul wird initialisiert...');
        // Analytics-spezifische Initialisierung
    },

    // ===== DATEN-MANAGEMENT =====
    syncOfflineData: function() {
        // Synchronisiere offline gespeicherte Daten
        console.log('Synchronisiere offline Daten...');
        // Hier würde die eigentliche Sync-Logik implementiert werden
    },

    // ===== HELPER FUNCTIONS =====
    getToday: function() {
        return new Date().toISOString().split('T')[0];
    },

    getTomorrow: function() {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    },

    getDateInDays: function(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    },

    formatDate: function(dateString, format = 'de-DE') {
        const date = new Date(dateString);
        return date.toLocaleDateString(format, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    formatTime: function(dateString) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('de-DE', {
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // ===== EVENT TRIGGERING =====
    triggerEvent: function(eventName, data = {}) {
        const event = new CustomEvent(`educonnect:${eventName}`, {
            detail: { ...data, timestamp: new Date() }
        });
        window.dispatchEvent(event);
    },

    // ===== PERFORMANCE MONITORING =====
    startPerformanceMonitoring: function() {
        // Performance-Metriken sammeln
        if ('performance' in window) {
            const perfObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    console.log(`Performance: ${entry.name} - ${entry.duration}ms`);
                }
            });
            
            perfObserver.observe({ entryTypes: ['measure', 'resource'] });
        }
    },

    // ===== SERVICE WORKER =====
    setupServiceWorker: function() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registriert:', registration);
                    this.state.serviceWorker = registration;
                })
                .catch(error => {
                    console.error('Service Worker Registrierung fehlgeschlagen:', error);
                });
        }
    },

    // ===== DEMO FUNCTIONS =====
    simulateLoading: function() {
        const loadingScreen = document.getElementById('loadingScreen');
        const progressBar = document.getElementById('loadingProgress');
        
        if (!loadingScreen || !progressBar) return;
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                
                // Loading Screen ausblenden
                setTimeout(() => {
                    loadingScreen.classList.add('hidden');
                    setTimeout(() => {
                        loadingScreen.style.display = 'none';
                    }, 500);
                }, 300);
            }
            
            progressBar.style.width = progress + '%';
        }, 100);
    },

    resetDemo: function() {
        if (confirm('Möchtest du wirklich alle Demo-Daten zurücksetzen? Deine Änderungen gehen verloren.')) {
            localStorage.removeItem(this.config.localStorageKey);
            this.state.demoData = {};
            this.state.tasks = [];
            this.state.calendarEvents = [];
            this.initDemoData();
            
            if (this.calendar) {
                this.calendar.removeAllEvents();
                this.calendar.addEventSource(this.state.calendarEvents);
            }
            
            this.showNotification('Demo wurde zurückgesetzt', 'info');
        }
    },

    saveDemoData: function() {
        this.saveUserData();
        this.showNotification('Fortschritt wurde gespeichert', 'success');
    },

    // ===== INITIALISIERUNG =====
    updateLoadingState: function(isLoading) {
        this.state.isLoading = isLoading;
        document.body.classList.toggle('loading', isLoading);
    },

    createModal: function(id) {
        const modal = document.createElement('div');
        modal.id = id;
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content"></div>
        `;
        document.body.appendChild(modal);
        return modal;
    }
};

// Globale Initialisierung
window.EduConnect = EduConnect;

// Initialisierung wenn DOM geladen ist
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Particles.js for hero background
    if (typeof particlesJS !== 'undefined') {
        particlesJS('particles-js', {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: '#4a6ee0' },
                shape: { type: 'circle' },
                opacity: { value: 0.5, random: true },
                size: { value: 3, random: true },
                line_linked: {
                    enable: true,
                    distance: 150,
                    color: '#4a6ee0',
                    opacity: 0.2,
                    width: 1
                },
                move: {
                    enable: true,
                    speed: 2,
                    direction: 'none',
                    random: true,
                    straight: false,
                    out_mode: 'out',
                    bounce: false
                }
            },
            interactivity: {
                detect_on: 'canvas',
                events: {
                    onhover: { enable: true, mode: 'repulse' },
                    onclick: { enable: true, mode: 'push' }
                }
            }
        });
    }
    
    // Initialize app
    EduConnect.init();
    
    // Set current date in demo
    const currentDateElement = document.getElementById('currentDate');
    if (currentDateElement) {
        const now = new Date();
        currentDateElement.textContent = now.toLocaleDateString('de-DE', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
});

// Globale Hilfsfunktionen für Inline Event Handler
function toggleTheme() {
    EduConnect.toggleTheme();
}

function showLoginModal() {
    EduConnect.openModal('loginModal');
}

function showRegisterModal() {
    EduConnect.openModal('registerModal');
}

function closeModal(modalId) {
    EduConnect.closeModal(modalId);
}

function resetDemo() {
    EduConnect.resetDemo();
}

function saveDemoData() {
    EduConnect.saveDemoData();
}

function addDemoTask() {
    const taskData = {
        title: 'Neue Aufgabe',
        subject: 'Mathematik',
        dueDate: EduConnect.getTomorrow(),
        priority: 'medium',
        description: 'Beschreibung der Aufgabe'
    };
    
    EduConnect.addTask(taskData);
}

function demoSendMessage() {
    EduConnect.showNotification('Nachrichten-Funktion wird gestartet...', 'info');
    EduConnect.switchDemoTab('messages');
}

function demoAddEvent() {
    const start = new Date();
    start.setHours(start.getHours() + 1);
    const end = new Date(start);
    end.setHours(end.getHours() + 1);
    
    EduConnect.createNewEvent(start, end);
}

function demoSubmitHomework() {
    EduConnect.showNotification('Aufgabe wird abgegeben...', 'info');
    // Hier würde die eigentliche Abgabefunktion implementiert werden
}

function demoJoinMeeting() {
    EduConnect.showNotification('Meeting wird beigetreten...', 'info');
    // Hier würde die Video-Konferenz-Funktion implementiert werden
}

function startAIStudySession() {
    EduConnect.showNotification('KI-Lernsitzung wird gestartet...', 'info');
    EduConnect.switchDemoTab('ai-tutor');
}

// Export für Module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EduConnect;
}