const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { handleGenerateNewShortUrl } = require('../controllers/url');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('handleGenerateNewShortUrl', () => {
  it('should generate a new short URL', async () => {
    const mockReq = {
      body: { url: 'https://example.com' }
    };
    const mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    const shortId = await handleGenerateNewShortUrl(mockReq, mockRes);
    expect(shortId).toBeDefined();
    expect(typeof shortId).toBe('string');
    expect(shortId.length).toBe(8); // nanoid(8)
  });

  it('should return error if URL is not provided', async () => {
    const mockReq = {
      body: {}
    };
    const mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await handleGenerateNewShortUrl(mockReq, mockRes);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'URL is required' });
  });
});
