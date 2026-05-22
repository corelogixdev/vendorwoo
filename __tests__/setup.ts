import '@testing-library/jest-dom';

// Mock environment variables
process.env.DATABASE_URL = 'mysql://test:test@localhost:3306/test';
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.OPENAI_API_KEY = 'test-key';
process.env.STRIPE_SECRET_KEY = 'test-stripe-key';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.NODE_ENV = 'test';

// Suppress console logs in tests unless explicitly needed
const originalError = console.error;
const originalLog = console.log;

beforeAll(() => {
  console.error = jest.fn();
  console.log = jest.fn();
});

afterAll(() => {
  console.error = originalError;
  console.log = originalLog;
});

// Clear all mocks after each test
afterEach(() => {
  jest.clearAllMocks();
});
