import apiClient from './api.client';
import { User } from '../models/User';

class AuthService {
    async login(nic, password) {
        try {
            const response = await apiClient.post('/cbv/login/', { nic, password });
            if (response.data.access) {
                return {
                    success: true,
                    accessToken: response.data.access,
                    refreshToken: response.data.refresh,
                    user: new User(response.data.user),
                };
            }
            return { success: false, error: 'Invalid response from server' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || error.response?.data?.error || 'Login failed',
            };
        }
    }

    async register(userData) {
        try {
            const response = await apiClient.post('/cbv/register/', userData);
            if (response.data.access) {
                return {
                    success: true,
                    accessToken: response.data.access,
                    refreshToken: response.data.refresh,
                    user: new User(response.data.user),
                };
            }
            return { success: false, error: 'Registration failed' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || error.response?.data?.error || 'Registration failed',
            };
        }
    }

    async logout(refreshToken) {
        try {
            await apiClient.post('/cbv/logout/', { refresh: refreshToken });
            return { success: true };
        } catch (error) {
            console.error("Logout error", error);
            return { success: false };
        }
    }
}

export default new AuthService();
