const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_shri_industries_vitest';
}

function getTestMongoUri() {
  const baseUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!baseUri) {
    throw new Error('MONGODB_URI is required in server/.env to run integration tests against shriindustries_test.');
  }
  const parsed = new URL(baseUri);
  parsed.pathname = '/shriindustries_test';
  return parsed.toString();
}

beforeAll(async () => {
  const testUri = getTestMongoUri();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testUri);
  }
}, 30000);

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}, 30000);
