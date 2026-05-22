import { AuthService } from '../../server/services/auth.service';
import { prisma } from '../../server/utils/prisma';
import * as bcrypt from 'bcryptjs';

jest.mock('../../server/utils/prisma');
jest.mock('../../server/services/email.service');

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Password123!',
        role: 'BUYER',
      };

      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: '123',
        email: userData.email,
        role: userData.role,
        emailVerified: false,
      });

      const result = await authService.register(userData);

      expect(result).toHaveProperty('id');
      expect(result.email).toBe(userData.email);
      expect(prisma.user.create).toHaveBeenCalled();
    });

    it('should throw error for duplicate email', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Password123!',
        role: 'BUYER',
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '123',
        email: userData.email,
      });

      await expect(authService.register(userData)).rejects.toThrow();
    });

    it('should validate password strength', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'weak', // Too short
        role: 'BUYER',
      };

      await expect(authService.register(userData)).rejects.toThrow();
    });
  });

  describe('login', () => {
    it('should login user with correct credentials', async () => {
      const email = 'test@example.com';
      const password = 'Password123!';
      const hashedPassword = await bcrypt.hash(password, 10);

      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '123',
        email,
        password: hashedPassword,
        role: 'BUYER',
      });

      const result = await authService.login(email, password);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw error with incorrect password', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '123',
        email: 'test@example.com',
        password: await bcrypt.hash('correct', 10),
      });

      await expect(authService.login('test@example.com', 'wrong')).rejects.toThrow();
    });

    it('should throw error for non-existent user', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.login('nonexistent@example.com', 'password')
      ).rejects.toThrow();
    });
  });

  describe('refreshToken', () => {
    it('should generate new access token from refresh token', async () => {
      // Implementation depends on your JWT structure
      const result = await authService.refreshToken('valid-refresh-token');
      expect(result).toHaveProperty('accessToken');
    });

    it('should throw error for invalid refresh token', async () => {
      await expect(
        authService.refreshToken('invalid-token')
      ).rejects.toThrow();
    });
  });
});
