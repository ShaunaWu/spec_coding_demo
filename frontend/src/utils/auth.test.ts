import { describe, it, expect, beforeEach } from 'vitest';
import {
  setTokens,
  getAccessToken,
  getRefreshToken,
  removeTokens,
  isAuthenticated,
} from './auth';

// Note: removeTokens is alias for removeTokens if needed

describe('Auth Utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('setTokens', () => {
    it('should store tokens in localStorage', () => {
      setTokens('test-access-token', 'test-refresh-token');
      expect(localStorage.getItem('access_token')).toBe('test-access-token');
      expect(localStorage.getItem('refresh_token')).toBe('test-refresh-token');
    });
  });

  describe('getAccessToken', () => {
    it('should return null when no token is stored', () => {
      expect(getAccessToken()).toBeNull();
    });

    it('should return the stored access token', () => {
      localStorage.setItem('access_token', 'my-token');
      expect(getAccessToken()).toBe('my-token');
    });
  });

  describe('getRefreshToken', () => {
    it('should return null when no token is stored', () => {
      expect(getRefreshToken()).toBeNull();
    });

    it('should return the stored refresh token', () => {
      localStorage.setItem('refresh_token', 'refresh-token');
      expect(getRefreshToken()).toBe('refresh-token');
    });
  });

  describe('removeTokens', () => {
    it('should remove all tokens from localStorage', () => {
      localStorage.setItem('access_token', 'token1');
      localStorage.setItem('refresh_token', 'token2');
      removeTokens();
      expect(localStorage.getItem('access_token')).toBeNull();
      expect(localStorage.getItem('refresh_token')).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when no access token exists', () => {
      expect(isAuthenticated()).toBe(false);
    });

    it('should return true when access token exists', () => {
      localStorage.setItem('access_token', 'valid-token');
      expect(isAuthenticated()).toBe(true);
    });
  });
});