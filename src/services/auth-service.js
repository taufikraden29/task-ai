

// ==================== AUTH FUNCTIONS ====================
export const authService = {
    // Register user
    async register(email, password, name) {
        try {
            const response = await account.create('unique()', email, password, name);
            return response;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    },

    // Login user
    async login(email, password) {
        try {
            const response = await account.createEmailPasswordSession(email, password);
            return response;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    // Get current user
    async getCurrentUser() {
        try {
            return await account.get();
        } catch (error) {
            return null;
        }
    },

    // Logout
    async logout() {
        try {
            await account.deleteSession('current');
        } catch (error) {
            console.error('Logout error:', error);
        }
    },
};