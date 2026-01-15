/**
 * EduConnect 4.0 - Authentifizierungsmodul
 * Vollständige User-Management und Auth-Logik
 */

const AuthModule = {
    // Konfiguration
    config: {
        tokenKey: 'educonnect_token',
        refreshTokenKey: 'educonnect_refresh_token',
        userKey: 'educonnect_user',
        sessionTimeout: 60 * 60 * 1000, // 1 Stunde
        refreshThreshold: 5 * 60 * 1000, // 5 Minuten vor Ablauf
    },

    // Zustand
    state: {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        sessionExpiry: null,
        refreshTimeout: null,
    },

    // Initialisierung
    init: function() {
        console.log('Auth-Modul wird initialisiert...');
        
        this.loadFromStorage();
        this.setupAutoRefresh();
        this.setupSessionMonitor();
        this.setupEventListeners();
        
        return this;
    },

    // ===== STORAGE MANAGEMENT =====
    loadFromStorage: function() {
        try {
            const token = localStorage.getItem(this.config.tokenKey);
            const refreshToken = localStorage.getItem(this.config.refreshTokenKey);
            const userData = localStorage.getItem(this.config.userKey);
            
            if (token && refreshToken && userData) {
                this.state.token = token;
                this.state.refreshToken = refreshToken;
                this.state.user = JSON.parse(userData);
                this.state.isAuthenticated = true;
                
                // Session-Expiry berechnen
                const tokenData = this.parseJWT(token);
                if (tokenData && tokenData.exp) {
                    this.state.sessionExpiry = tokenData.exp * 1000;
                }
                
                this.updateUI();
                this.triggerEvent('authLoaded', { user: this.state.user });
            }
        } catch (error) {
            console.error('Fehler beim Laden der Auth-Daten:', error);
            this.clearStorage();
        }
    },

    saveToStorage: function() {
        try {
            if (this.state.token) {
                localStorage.setItem(this.config.tokenKey, this.state.token);
            }
            if (this.state.refreshToken) {
                localStorage.setItem(this.config.refreshTokenKey, this.state.refreshToken);
            }
            if (this.state.user) {
                localStorage.setItem(this.config.userKey, JSON.stringify(this.state.user));
            }
        } catch (error) {
            console.error('Fehler beim Speichern der Auth-Daten:', error);
        }
    },

    clearStorage: function() {
        localStorage.removeItem(this.config.tokenKey);
        localStorage.removeItem(this.config.refreshTokenKey);
        localStorage.removeItem(this.config.userKey);
        sessionStorage.removeItem('educonnect_temp');
    },

    // ===== AUTHENTIFIZIERUNG =====
    async login(credentials) {
        try {
            this.showLoading(true);
            
            // Simulierte API-Antwort (in Produktion: fetch zu Backend)
            const response = await this.mockLoginAPI(credentials);
            
            if (response.success) {
                this.state.token = response.data.token;
                this.state.refreshToken = response.data.refreshToken;
                this.state.user = response.data.user;
                this.state.isAuthenticated = true;
                
                // Token-Daten parsen
                const tokenData = this.parseJWT(this.state.token);
                if (tokenData) {
                    this.state.sessionExpiry = tokenData.exp * 1000;
                }
                
                this.saveToStorage();
                this.setupAutoRefresh();
                this.updateUI();
                
                this.showNotification('Erfolgreich angemeldet!', 'success');
                this.triggerEvent('loginSuccess', { user: this.state.user });
                
                return { success: true, user: this.state.user };
            } else {
                throw new Error(response.error || 'Login fehlgeschlagen');
            }
        } catch (error) {
            console.error('Login-Fehler:', error);
            this.showNotification(error.message || 'Login fehlgeschlagen', 'error');
            this.triggerEvent('loginError', { error: error.message });
            
            return { success: false, error: error.message };
        } finally {
            this.showLoading(false);
        }
    },

    async mockLoginAPI(credentials) {
        // Simulierte API-Latenz
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Demo-Benutzer
        const demoUsers = {
            'schueler@educonnect.de': {
                id: 'user_001',
                email: 'schueler@educonnect.de',
                name: 'Max Mustermann',
                role: 'student',
                class: '10b',
                school: 'Gymnasium Musterstadt',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Max',
                permissions: ['view_dashboard', 'submit_assignments', 'view_grades']
            },
            'lehrer@educonnect.de': {
                id: 'user_002',
                email: 'lehrer@educonnect.de',
                name: 'Dr. Anna Schmidt',
                role: 'teacher',
                subjects: ['Mathematik', 'Physik'],
                school: 'Gymnasium Musterstadt',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anna',
                permissions: ['view_dashboard', 'manage_assignments', 'manage_grades', 'view_analytics']
            },
            'eltern@educonnect.de': {
                id: 'user_003',
                email: 'eltern@educonnect.de',
                name: 'Thomas Weber',
                role: 'parent',
                children: ['user_001'],
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Thomas',
                permissions: ['view_dashboard', 'view_grades', 'communicate_teachers']
            },
            'admin@educonnect.de': {
                id: 'user_004',
                email: 'admin@educonnect.de',
                name: 'Sabine Schulleitung',
                role: 'admin',
                school: 'Gymnasium Musterstadt',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sabine',
                permissions: ['*']
            }
        };
        
        const user = demoUsers[credentials.email];
        
        if (user && credentials.password === 'demo123') {
            // Simulierte Token-Generierung
            const token = this.generateMockToken(user);
            const refreshToken = this.generateMockRefreshToken(user.id);
            
            return {
                success: true,
                data: {
                    token,
                    refreshToken,
                    user,
                    expiresIn: 3600
                }
            };
        }
        
        return {
            success: false,
            error: 'Ungültige Anmeldedaten'
        };
    },

    async logout() {
        try {
            this.showLoading(true);
            
            // Simulierte API-Abfrage (in Produktion: fetch zu Backend)
            await this.mockLogoutAPI();
            
            this.state.user = null;
            this.state.token = null;
            this.state.refreshToken = null;
            this.state.isAuthenticated = false;
            this.state.sessionExpiry = null;
            
            this.clearStorage();
            this.clearRefreshTimeout();
            this.updateUI();
            
            this.showNotification('Erfolgreich abgemeldet', 'info');
            this.triggerEvent('logoutSuccess');
            
            return { success: true };
        } catch (error) {
            console.error('Logout-Fehler:', error);
            // Trotz Fehler lokal abmelden
            this.forceLogout();
            return { success: false, error: error.message };
        } finally {
            this.showLoading(false);
        }
    },

    async mockLogoutAPI() {
        // Simulierte API-Latenz
        await new Promise(resolve => setTimeout(resolve, 500));
        return { success: true };
    },

    forceLogout() {
        this.state.user = null;
        this.state.token = null;
        this.state.refreshToken = null;
        this.state.isAuthenticated = false;
        this.state.sessionExpiry = null;
        
        this.clearStorage();
        this.clearRefreshTimeout();
        this.updateUI();
        
        this.triggerEvent('forceLogout');
    },

    // ===== TOKEN MANAGEMENT =====
    parseJWT(token) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            
            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Fehler beim Parsen des JWT:', error);
            return null;
        }
    },

    generateMockToken(user) {
        // Mock-Token für Demo-Zwecke
        const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = btoa(JSON.stringify({
            sub: user.id,
            name: user.name,
            role: user.role,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + 3600 // 1 Stunde
        }));
        const signature = 'mock_signature';
        
        return `${header}.${payload}.${signature}`;
    },

    generateMockRefreshToken(userId) {
        return `refresh_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    isTokenExpired() {
        if (!this.state.sessionExpiry) return true;
        return Date.now() >= this.state.sessionExpiry;
    },

    timeUntilExpiry() {
        if (!this.state.sessionExpiry) return 0;
        return this.state.sessionExpiry - Date.now();
    },

    // ===== AUTO REFRESH =====
    setupAutoRefresh() {
        this.clearRefreshTimeout();
        
        if (!this.state.isAuthenticated || !this.state.token) return;
        
        const timeUntilExpiry = this.timeUntilExpiry();
        
        if (timeUntilExpiry <= 0) {
            // Token bereits abgelaufen
            this.handleTokenExpired();
            return;
        }
        
        // 5 Minuten vor Ablauf erneuern
        const refreshTime = Math.max(
            timeUntilExpiry - this.config.refreshThreshold,
            10000 // Mindestens 10 Sekunden warten
        );
        
        this.state.refreshTimeout = setTimeout(() => {
            this.refreshToken();
        }, refreshTime);
        
        console.log(`Token-Refresh geplant in ${Math.round(refreshTime / 1000)} Sekunden`);
    },

    clearRefreshTimeout() {
        if (this.state.refreshTimeout) {
            clearTimeout(this.state.refreshTimeout);
            this.state.refreshTimeout = null;
        }
    },

    async refreshToken() {
        try {
            if (!this.state.refreshToken) {
                throw new Error('Kein Refresh-Token verfügbar');
            }
            
            console.log('Token wird erneuert...');
            
            // Simulierte API-Abfrage
            const response = await this.mockRefreshTokenAPI(this.state.refreshToken);
            
            if (response.success) {
                this.state.token = response.data.token;
                this.state.refreshToken = response.data.refreshToken;
                
                const tokenData = this.parseJWT(this.state.token);
                if (tokenData) {
                    this.state.sessionExpiry = tokenData.exp * 1000;
                }
                
                this.saveToStorage();
                this.setupAutoRefresh();
                
                this.triggerEvent('tokenRefreshed');
                console.log('Token erfolgreich erneuert');
                
                return true;
            } else {
                throw new Error(response.error || 'Token-Refresh fehlgeschlagen');
            }
        } catch (error) {
            console.error('Token-Refresh-Fehler:', error);
            this.handleTokenExpired();
            return false;
        }
    },

    async mockRefreshTokenAPI(refreshToken) {
        // Simulierte API-Latenz
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Validiere Mock-Refresh-Token
        if (refreshToken.startsWith('refresh_')) {
            const userMatch = refreshToken.match(/refresh_(user_\d+)_/);
            if (userMatch) {
                const userId = userMatch[1];
                
                // Finde Benutzer
                const storedUser = localStorage.getItem(this.config.userKey);
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    
                    if (user.id === userId) {
                        const newToken = this.generateMockToken(user);
                        const newRefreshToken = this.generateMockRefreshToken(userId);
                        
                        return {
                            success: true,
                            data: {
                                token: newToken,
                                refreshToken: newRefreshToken,
                                expiresIn: 3600
                            }
                        };
                    }
                }
            }
        }
        
        return {
            success: false,
            error: 'Ungültiger Refresh-Token'
        };
    },

    handleTokenExpired() {
        console.warn('Token ist abgelaufen');
        this.showNotification('Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.', 'warning');
        this.triggerEvent('tokenExpired');
        
        // Auto-Logout nach kurzer Zeit
        setTimeout(() => {
            if (this.isTokenExpired()) {
                this.forceLogout();
            }
        }, 30000); // 30 Sekunden
    },

    // ===== SESSION MANAGEMENT =====
    setupSessionMonitor() {
        // Prüfe alle 30 Sekunden den Session-Status
        setInterval(() => {
            if (this.state.isAuthenticated && this.isTokenExpired()) {
                this.handleTokenExpired();
            }
        }, 30000);
        
        // Verfolge User-Aktivität für Session-Timeout
        this.setupActivityTracking();
    },

    setupActivityTracking() {
        const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
        
        const resetActivity = () => {
            this.state.lastActivity = Date.now();
        };
        
        activityEvents.forEach(event => {
            document.addEventListener(event, resetActivity, { passive: true });
        });
        
        // Prüfe Inaktivität alle Minute
        setInterval(() => {
            if (this.state.isAuthenticated && this.state.lastActivity) {
                const inactiveTime = Date.now() - this.state.lastActivity;
                if (inactiveTime > this.config.sessionTimeout) {
                    this.showNotification('Session aufgrund von Inaktivität abgelaufen', 'info');
                    this.forceLogout();
                }
            }
        }, 60000);
    },

    // ===== USER MANAGEMENT =====
    async register(userData) {
        try {
            this.showLoading(true);
            
            // Validierung
            const validation = this.validateRegistration(userData);
            if (!validation.valid) {
                throw new Error(validation.errors.join(', '));
            }
            
            // Simulierte API-Abfrage
            const response = await this.mockRegisterAPI(userData);
            
            if (response.success) {
                this.showNotification('Registrierung erfolgreich!', 'success');
                this.triggerEvent('registerSuccess', { user: response.data.user });
                
                // Auto-Login nach Registrierung
                await this.login({
                    email: userData.email,
                    password: userData.password
                });
                
                return { success: true, user: response.data.user };
            } else {
                throw new Error(response.error || 'Registrierung fehlgeschlagen');
            }
        } catch (error) {
            console.error('Registrierungs-Fehler:', error);
            this.showNotification(error.message, 'error');
            this.triggerEvent('registerError', { error: error.message });
            
            return { success: false, error: error.message };
        } finally {
            this.showLoading(false);
        }
    },

    validateRegistration(userData) {
        const errors = [];
        
        // E-Mail Validierung
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!userData.email || !emailRegex.test(userData.email)) {
            errors.push('Ungültige E-Mail-Adresse');
        }
        
        // Passwort Validierung
        if (!userData.password || userData.password.length < 8) {
            errors.push('Passwort muss mindestens 8 Zeichen lang sein');
        }
        
        if (userData.password !== userData.confirmPassword) {
            errors.push('Passwörter stimmen nicht überein');
        }
        
        // Name Validierung
        if (!userData.name || userData.name.trim().length < 2) {
            errors.push('Name ist erforderlich');
        }
        
        // Rolle Validierung
        const validRoles = ['student', 'teacher', 'parent', 'admin'];
        if (!userData.role || !validRoles.includes(userData.role)) {
            errors.push('Ungültige Rolle ausgewählt');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },

    async mockRegisterAPI(userData) {
        // Simulierte API-Latenz
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Prüfe ob Benutzer bereits existiert
        const existingUsers = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
        const userExists = existingUsers.some(user => user.email === userData.email);
        
        if (userExists) {
            return {
                success: false,
                error: 'Ein Benutzer mit dieser E-Mail existiert bereits'
            };
        }
        
        // Erstelle neuen Benutzer
        const newUser = {
            id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            school: userData.school || '',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userData.name)}`,
            createdAt: new Date().toISOString(),
            isActive: true,
            emailVerified: false
        };
        
        // Speichere in "Datenbank"
        existingUsers.push(newUser);
        localStorage.setItem('educonnect_users', JSON.stringify(existingUsers));
        
        return {
            success: true,
            data: {
                user: newUser,
                message: 'Registrierung erfolgreich'
            }
        };
    },

    async updateProfile(userData) {
        try {
            this.showLoading(true);
            
            if (!this.state.isAuthenticated) {
                throw new Error('Nicht authentifiziert');
            }
            
            // Simulierte API-Abfrage
            const response = await this.mockUpdateProfileAPI(userData);
            
            if (response.success) {
                this.state.user = { ...this.state.user, ...userData };
                this.saveToStorage();
                this.updateUI();
                
                this.showNotification('Profil erfolgreich aktualisiert', 'success');
                this.triggerEvent('profileUpdated', { user: this.state.user });
                
                return { success: true, user: this.state.user };
            } else {
                throw new Error(response.error || 'Profil-Update fehlgeschlagen');
            }
        } catch (error) {
            console.error('Profil-Update-Fehler:', error);
            this.showNotification(error.message, 'error');
            this.triggerEvent('profileUpdateError', { error: error.message });
            
            return { success: false, error: error.message };
        } finally {
            this.showLoading(false);
        }
    },

    async mockUpdateProfileAPI(userData) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Aktualisiere in "Datenbank"
        const existingUsers = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
        const userIndex = existingUsers.findIndex(u => u.id === this.state.user.id);
        
        if (userIndex !== -1) {
            existingUsers[userIndex] = { ...existingUsers[userIndex], ...userData };
            localStorage.setItem('educonnect_users', JSON.stringify(existingUsers));
        }
        
        return { success: true };
    },

    async changePassword(passwordData) {
        try {
            this.showLoading(true);
            
            // Validierung
            if (passwordData.newPassword !== passwordData.confirmPassword) {
                throw new Error('Passwörter stimmen nicht überein');
            }
            
            if (passwordData.newPassword.length < 8) {
                throw new Error('Passwort muss mindestens 8 Zeichen lang sein');
            }
            
            // Simulierte API-Abfrage
            const response = await this.mockChangePasswordAPI(passwordData);
            
            if (response.success) {
                this.showNotification('Passwort erfolgreich geändert', 'success');
                this.triggerEvent('passwordChanged');
                
                return { success: true };
            } else {
                throw new Error(response.error || 'Passwort-Änderung fehlgeschlagen');
            }
        } catch (error) {
            console.error('Passwort-Änderungs-Fehler:', error);
            this.showNotification(error.message, 'error');
            this.triggerEvent('passwordChangeError', { error: error.message });
            
            return { success: false, error: error.message };
        } finally {
            this.showLoading(false);
        }
    },

    async mockChangePasswordAPI(passwordData) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // In einer echten App würde hier das alte Passwort validiert werden
        return { success: true };
    },

    async resetPassword(email) {
        try {
            this.showLoading(true);
            
            // Simulierte API-Abfrage
            const response = await this.mockResetPasswordAPI(email);
            
            if (response.success) {
                this.showNotification('Passwort-Reset-Link wurde per E-Mail versendet', 'success');
                this.triggerEvent('passwordResetRequested', { email });
                
                return { success: true };
            } else {
                throw new Error(response.error || 'Passwort-Reset fehlgeschlagen');
            }
        } catch (error) {
            console.error('Passwort-Reset-Fehler:', error);
            this.showNotification(error.message, 'error');
            this.triggerEvent('passwordResetError', { error: error.message });
            
            return { success: false, error: error.message };
        } finally {
            this.showLoading(false);
        }
    },

    async mockResetPasswordAPI(email) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Prüfe ob Benutzer existiert
        const existingUsers = JSON.parse(localStorage.getItem('educonnect_users') || '[]');
        const userExists = existingUsers.some(user => user.email === email);
        
        if (!userExists) {
            return {
                success: false,
                error: 'Kein Benutzer mit dieser E-Mail gefunden'
            };
        }
        
        // In einer echten App würde hier eine E-Mail gesendet werden
        console.log(`Passwort-Reset-Link würde an ${email} gesendet werden`);
        
        return { success: true };
    },

    // ===== PERMISSIONS & ROLES =====
    hasPermission(permission) {
        if (!this.state.user || !this.state.user.permissions) {
            return false;
        }
        
        // Admin hat alle Rechte
        if (this.state.user.permissions.includes('*')) {
            return true;
        }
        
        return this.state.user.permissions.includes(permission);
    },

    hasRole(role) {
        return this.state.user && this.state.user.role === role;
    },

    getPermissions() {
        return this.state.user?.permissions || [];
    },

    getRole() {
        return this.state.user?.role || 'guest';
    },

    // ===== UI UPDATES =====
    updateUI() {
        this.updateAuthButtons();
        this.updateUserMenu();
        this.updateRoleSpecificUI();
        this.updateProtectedContent();
    },

    updateAuthButtons() {
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.getElementById('userMenu');
        
        if (!authButtons || !userMenu) return;
        
        if (this.state.isAuthenticated) {
            authButtons.style.display = 'none';
            userMenu.style.display = 'block';
        } else {
            authButtons.style.display = 'flex';
            userMenu.style.display = 'none';
        }
    },

    updateUserMenu() {
        const userMenu = document.getElementById('userMenu');
        if (!userMenu || !this.state.user) return;
        
        // Update Menu Content
        const userName = userMenu.querySelector('.user-name');
        const userRole = userMenu.querySelector('.user-role');
        const userAvatar = userMenu.querySelector('.user-avatar');
        
        if (userName) userName.textContent = this.state.user.name;
        if (userRole) userRole.textContent = this.getRoleDisplayName(this.state.user.role);
        if (userAvatar) userAvatar.src = this.state.user.avatar;
        
        // Update Dropdown Items
        this.updateUserDropdown();
    },

    getRoleDisplayName(role) {
        const roleNames = {
            'student': 'Schüler/in',
            'teacher': 'Lehrer/in',
            'parent': 'Eltern',
            'admin': 'Administrator',
            'guest': 'Gast'
        };
        
        return roleNames[role] || role;
    },

    updateUserDropdown() {
        const dropdown = document.getElementById('userDropdown');
        if (!dropdown) return;
        
        // Role-specific menu items
        let roleItems = '';
        
        switch(this.state.user?.role) {
            case 'student':
                roleItems = `
                    <a href="/dashboard" class="dropdown-item">
                        <i class="fas fa-tachometer-alt"></i> Dashboard
                    </a>
                    <a href="/assignments" class="dropdown-item">
                        <i class="fas fa-tasks"></i> Meine Aufgaben
                    </a>
                    <a href="/grades" class="dropdown-item">
                        <i class="fas fa-chart-line"></i> Meine Noten
                    </a>
                `;
                break;
                
            case 'teacher':
                roleItems = `
                    <a href="/dashboard" class="dropdown-item">
                        <i class="fas fa-tachometer-alt"></i> Dashboard
                    </a>
                    <a href="/classes" class="dropdown-item">
                        <i class="fas fa-users"></i> Meine Klassen
                    </a>
                    <a href="/assignments/create" class="dropdown-item">
                        <i class="fas fa-plus-circle"></i> Aufgabe erstellen
                    </a>
                    <a href="/analytics" class="dropdown-item">
                        <i class="fas fa-chart-bar"></i> Analysen
                    </a>
                `;
                break;
                
            case 'parent':
                roleItems = `
                    <a href="/dashboard" class="dropdown-item">
                        <i class="fas fa-tachometer-alt"></i> Dashboard
                    </a>
                    <a href="/children" class="dropdown-item">
                        <i class="fas fa-child"></i> Meine Kinder
                    </a>
                    <a href="/communications" class="dropdown-item">
                        <i class="fas fa-comments"></i> Kommunikation
                    </a>
                `;
                break;
                
            case 'admin':
                roleItems = `
                    <a href="/admin" class="dropdown-item">
                        <i class="fas fa-cogs"></i> Admin-Bereich
                    </a>
                    <a href="/users" class="dropdown-item">
                        <i class="fas fa-user-cog"></i> Benutzerverwaltung
                    </a>
                    <a href="/schools" class="dropdown-item">
                        <i class="fas fa-school"></i> Schulverwaltung
                    </a>
                    <a href="/reports" class="dropdown-item">
                        <i class="fas fa-file-alt"></i> Berichte
                    </a>
                `;
                break;
        }
        
        dropdown.innerHTML = `
            <div class="user-info">
                <img src="${this.state.user?.avatar}" alt="${this.state.user?.name}" class="user-avatar">
                <div class="user-details">
                    <strong class="user-name">${this.state.user?.name}</strong>
                    <span class="user-role">${this.getRoleDisplayName(this.state.user?.role)}</span>
                </div>
            </div>
            <div class="dropdown-divider"></div>
            ${roleItems}
            <div class="dropdown-divider"></div>
            <a href="/profile" class="dropdown-item">
                <i class="fas fa-user"></i> Mein Profil
            </a>
            <a href="/settings" class="dropdown-item">
                <i class="fas fa-cog"></i> Einstellungen
            </a>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item logout-btn" onclick="AuthModule.logout()">
                <i class="fas fa-sign-out-alt"></i> Abmelden
            </button>
        `;
    },

    updateRoleSpecificUI() {
        // Verstecke/Zeige Elemente basierend auf Rolle
        const role = this.getRole();
        
        // Beispiel: Nur Lehrer sehen bestimmte Buttons
        document.querySelectorAll('[data-role="teacher"]').forEach(el => {
            el.style.display = role === 'teacher' ? 'block' : 'none';
        });
        
        document.querySelectorAll('[data-role="student"]').forEach(el => {
            el.style.display = role === 'student' ? 'block' : 'none';
        });
        
        document.querySelectorAll('[data-role="parent"]').forEach(el => {
            el.style.display = role === 'parent' ? 'block' : 'none';
        });
        
        document.querySelectorAll('[data-role="admin"]').forEach(el => {
            el.style.display = role === 'admin' ? 'block' : 'none';
        });
    },

    updateProtectedContent() {
        // Zeige/Verstecke geschützte Inhalte
        document.querySelectorAll('[data-auth="true"]').forEach(el => {
            el.style.display = this.state.isAuthenticated ? 'block' : 'none';
        });
        
        document.querySelectorAll('[data-auth="false"]').forEach(el => {
            el.style.display = !this.state.isAuthenticated ? 'block' : 'none';
        });
        
        // Update Permission-based Content
        document.querySelectorAll('[data-permission]').forEach(el => {
            const permission = el.getAttribute('data-permission');
            el.style.display = this.hasPermission(permission) ? 'block' : 'none';
        });
    },

    // ===== EVENT HANDLING =====
    setupEventListeners() {
        // Global auth events
        window.addEventListener('educonnect:loginSuccess', this.handleLoginSuccess.bind(this));
        window.addEventListener('educonnect:logoutSuccess', this.handleLogoutSuccess.bind(this));
        window.addEventListener('educonnect:tokenExpired', this.handleTokenExpired.bind(this));
        
        // Intercept form submissions
        document.addEventListener('submit', this.handleFormSubmit.bind(this));
    },

    handleLoginSuccess(event) {
        console.log('Login erfolgreich:', event.detail.user);
        // Weitere Aktionen nach erfolgreichem Login
    },

    handleLogoutSuccess() {
        console.log('Logout erfolgreich');
        // Weiterleitung zur Startseite
        if (window.location.pathname !== '/') {
            window.location.href = '/';
        }
    },

    handleFormSubmit(event) {
        const form = event.target;
        if (form.hasAttribute('data-auth-required') && !this.state.isAuthenticated) {
            event.preventDefault();
            this.showNotification('Bitte melde dich an, um fortzufahren', 'warning');
            this.openLoginModal();
        }
    },

    // ===== UI HELPER FUNCTIONS =====
    showNotification(message, type = 'info') {
        // Verwende die globale Notification-Funktion oder eigene Implementierung
        if (window.EduConnect && window.EduConnect.showNotification) {
            window.EduConnect.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    },

    showLoading(show) {
        // Verwende globale Loading-Funktion
        if (window.EduConnect && window.EduConnect.updateLoadingState) {
            window.EduConnect.updateLoadingState(show);
        }
    },

    openLoginModal() {
        // Öffne Login-Modal
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('active');
            document.body.classList.add('modal-open');
        }
    },

    // ===== EVENT SYSTEM =====
    triggerEvent(eventName, data = {}) {
        const event = new CustomEvent(`educonnect:${eventName}`, {
            detail: { ...data, timestamp: new Date() }
        });
        window.dispatchEvent(event);
    },

    // ===== PUBLIC API =====
    getUser() {
        return this.state.user;
    },

    isLoggedIn() {
        return this.state.isAuthenticated;
    },

    getToken() {
        return this.state.token;
    },

    // Session Management
    extendSession() {
        if (this.state.sessionExpiry) {
            this.state.sessionExpiry = Date.now() + this.config.sessionTimeout;
            this.setupAutoRefresh();
        }
    },

    // Debug/Development
    debug() {
        return {
            user: this.state.user,
            isAuthenticated: this.state.isAuthenticated,
            tokenExpiry: this.state.sessionExpiry ? new Date(this.state.sessionExpiry) : null,
            timeUntilExpiry: this.timeUntilExpiry(),
            permissions: this.getPermissions(),
            role: this.getRole()
        };
    }
};

// Global verfügbar machen
window.AuthModule = AuthModule;

// Auto-Initialisierung
document.addEventListener('DOMContentLoaded', function() {
    AuthModule.init();
});

// Export für Module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthModule;
}