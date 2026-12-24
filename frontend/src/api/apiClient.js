/**
 * Centralized API Client for AI Voice Banking Assistant.
 * Handles JWT authentication, automatic token injection, error formatting, and endpoints.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('token') || null;
    this.refreshToken = localStorage.getItem('refreshToken') || null;
  }

  setTokens(token, refreshToken) {
    this.token = token;
    this.refreshToken = refreshToken;
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    else localStorage.removeItem('refreshToken');
  }

  getHeaders(isMultipart = false) {
    const headers = {};
    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async request(endpoint, options = {}) {
    const isMultipart = options.body instanceof FormData;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(isMultipart),
        ...(options.headers || {})
      }
    };

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, config);

      // Handle 401 Unauthorized / Token Expiration
      if (response.status === 401 && this.refreshToken && !endpoint.includes('/auth/refresh-token')) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          config.headers['Authorization'] = `Bearer ${this.token}`;
          const retryResponse = await fetch(`${BASE_URL}${endpoint}`, config);
          return await this.handleResponse(retryResponse);
        }
      }

      return await this.handleResponse(response);
    } catch (error) {
      console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, error);
      throw error;
    }
  }

  async handleResponse(response) {
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      const message = (data && data.message) || response.statusText || 'Request failed';
      const error = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data && data.data !== undefined ? data.data : data;
  }

  async refreshAccessToken() {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken })
      });
      if (res.ok) {
        const data = await res.json();
        const authData = data.data || data;
        this.setTokens(authData.accessToken, authData.refreshToken);
        return true;
      }
    } catch (e) {
      console.warn('Failed to refresh token:', e);
    }
    this.setTokens(null, null);
    return false;
  }

  // --- Real-Time OTP Verification APIs ---
  async sendOtp(identifier, purpose = 'REGISTRATION', channel = 'EMAIL') {
    return this.request('/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ identifier, purpose, channel })
    });
  }

  async verifyOtp(identifier, otpCode, purpose = 'REGISTRATION') {
    return this.request('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ identifier, otpCode, purpose })
    });
  }

  // --- Auth APIs ---
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, deviceInfo: navigator.userAgent })
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async register(fullName, email, phone, password) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, phone, password })
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async logout() {
    try {
      if (this.token) {
        await this.request('/auth/logout', { method: 'POST' });
      }
    } catch (e) {
      // Ignore logout errors
    } finally {
      this.setTokens(null, null);
    }
  }

  // --- User Profile APIs ---
  async getProfile() {
    return this.request('/users/profile');
  }

  async updateProfile(fullName, phone) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify({ fullName, phone })
    });
  }

  async changePassword(oldPassword, newPassword) {
    return this.request('/users/change-password', {
      method: 'PUT',
      body: JSON.stringify({ oldPassword, newPassword })
    });
  }

  // --- Account APIs ---
  async getAccounts() {
    return this.request('/accounts');
  }

  async getAccountById(id) {
    return this.request(`/accounts/${id}`);
  }

  async getAccountBalance(id) {
    return this.request(`/accounts/${id}/balance`);
  }

  async createAccount(accountType = 'SAVINGS', currency = 'INR') {
    return this.request('/accounts', {
      method: 'POST',
      body: JSON.stringify({ accountType, currency })
    });
  }

  // --- Transaction APIs ---
  async deposit(accountId, amount, description = 'Online Deposit') {
    return this.request('/transactions/deposit', {
      method: 'POST',
      body: JSON.stringify({ accountId: Number(accountId), amount: Number(amount), description })
    });
  }

  async withdraw(accountId, amount, description = 'Online Withdrawal') {
    return this.request('/transactions/withdraw', {
      method: 'POST',
      body: JSON.stringify({ accountId: Number(accountId), amount: Number(amount), description })
    });
  }

  async transfer(senderAccountId, receiverAccountId, amount, description = 'Online Transfer') {
    return this.request('/transactions/transfer', {
      method: 'POST',
      body: JSON.stringify({
        senderAccountId: Number(senderAccountId),
        receiverAccountId: Number(receiverAccountId),
        amount: Number(amount),
        description
      })
    });
  }

  async getTransactionHistory(page = 0, size = 15) {
    return this.request(`/transactions/history?page=${page}&size=${size}`);
  }

  // --- AI Chat & Voice Assistant APIs ---
  async sendChatMessage(message, language = 'en') {
    return this.request('/chat', {
      method: 'POST',
      body: JSON.stringify({ userMessage: message, language })
    });
  }

  async getChatHistory(page = 0, size = 20) {
    return this.request(`/chat/history?page=${page}&size=${size}`);
  }

  async clearChatHistory() {
    return this.request('/chat/history', { method: 'DELETE' });
  }

  async processVoiceAudio(audioBlob, filename = 'speech.wav', language = null) {
    const formData = new FormData();
    formData.append('audio', audioBlob, filename);
    if (language) formData.append('language', language);

    return this.request('/voice/process', {
      method: 'POST',
      body: formData
    });
  }

  async getVoiceHistory(page = 0, size = 15) {
    return this.request(`/voice/history?page=${page}&size=${size}`);
  }

  // --- Direct AI Health Check ---
  async checkAiServiceHealth() {
    try {
      const res = await fetch(`${AI_SERVICE_URL}/health`);
      return await res.json();
    } catch (e) {
      return { status: 'DOWN', error: e.message };
    }
  }
}

export const api = new ApiClient();
