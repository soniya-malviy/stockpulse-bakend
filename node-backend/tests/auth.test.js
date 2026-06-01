const request = require('supertest');
const app = require('../src/app');

jest.mock('../src/models/User', () => {
  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashed_password',
    role: 'user',
    comparePassword: jest.fn().mockResolvedValue(true),
    toJSON: function () {
      const obj = { ...this };
      delete obj.password;
      return obj;
    },
  };

  const User = function (data) {
    Object.assign(this, data);
  };

  const resolveWith = (val) => {
    const p = Promise.resolve(val);
    p.select = jest.fn().mockResolvedValue(val);
    return p;
  };

  User.create = jest.fn().mockResolvedValue(mockUser);
  User.findOne = jest.fn().mockImplementation(() => resolveWith(null));
  User.findById = jest.fn().mockResolvedValue(mockUser);

  return User;
});

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('test_token'),
  verify: jest.fn().mockReturnValue({ id: '507f1f77bcf86cd799439011', role: 'user' }),
}));

describe('POST /api/auth/register', () => {
  it('should register a new user and return token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
  });

  it('should return 400 for missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('POST /api/auth/login', () => {
  it('should return 401 for wrong credentials', async () => {
    const User = require('../src/models/User');
    const badUser = {
      _id: '507f1f77bcf86cd799439011',
      email: 'wrong@example.com',
      password: 'hashed',
      role: 'user',
      comparePassword: jest.fn().mockResolvedValue(false),
    };
    User.findOne.mockImplementation(() => {
      const p = Promise.resolve(badUser);
      p.select = jest.fn().mockResolvedValue(badUser);
      return p;
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@example.com', password: 'wrongpass' });

    expect(res.status).toBe(401);
  });
});
