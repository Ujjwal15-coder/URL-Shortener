const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

// Mock the connectToMongoDB function
jest.mock('../connection.js/connect', () => ({
  connectToMongoDB: jest.fn().mockResolvedValue(),
}));

const app = require('../index');
const URL = require('../models/url');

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

describe('Integration tests for URL Shortener API', () => {
  it('POST /url should create a new short URL and return id', async () => {
    const response = await request(app)
      .post('/url')
      .send({ url: 'https://example.com' })
      .set('Accept', 'application/json');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('id');
    expect(typeof response.body.id).toBe('string');
  });

  it('GET /:shortId should redirect to original URL', async () => {
    // Create a URL entry first
    const urlEntry = await URL.create({
      shortId: 'test1234',
      redirectUrl: 'https://example.com',
      visitHistory: []
    });

    const response = await request(app).get('/test1234');
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('https://example.com');
  });

  it('GET /:shortId should return 404 for non-existent shortId', async () => {
    const response = await request(app).get('/nonexistentid');
    expect(response.status).toBe(404);
    expect(response.text).toBe('URL not found');
  });
});
