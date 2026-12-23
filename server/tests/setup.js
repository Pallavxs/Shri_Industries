import path from 'path';
import { createRequire } from 'module';
import mongoose from 'mongoose';

const require = createRequire(import.meta.url);
const dotenv = require('dotenv');

const TEST_DB_NAME = 'shriindustries_test';

export async function setupTestDB() {
  dotenv.config({ path: path.resolve(process.cwd(), '.env') });

  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_shri_industries_audit';
  process.env.JWT_EXPIRES_IN = '1d';
  process.env.CLIENT_URL = 'http://localhost:5173';

  const uri = process.env.TEST_MONGODB_URI || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('No TEST_MONGODB_URI or MONGODB_URI available for backend integration tests.');
  }

  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri, { dbName: TEST_DB_NAME });
  }

  if (mongoose.connection.name !== TEST_DB_NAME) {
    await mongoose.connection.close();
    throw new Error(
      `SAFETY ABORT: Expected test DB "${TEST_DB_NAME}", got "${mongoose.connection.name}".`
    );
  }
}

export async function clearTestDB() {
  if (mongoose.connection.name !== TEST_DB_NAME) {
    throw new Error('SAFETY ABORT: Refusing to clear non-test database.');
  }
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

export async function teardownTestDB() {
  if (mongoose.connection.readyState !== 0 && mongoose.connection.name === TEST_DB_NAME) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
}
