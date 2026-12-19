import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/middleware/errors.js';

test('unexpected server errors return HTTP 500 without exposing details', () => {
  const sensitiveMessage = 'database password=super-secret';
  const err = new Error(sensitiveMessage);
  let statusCode;
  let responseBody;

  const res = {
    headersSent: false,
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    errorHandler(err, {}, res, () => {});
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(statusCode, 500);
  assert.deepEqual(responseBody, {
    message: 'Something went wrong on the server.'
  });
  assert.ok(!JSON.stringify(responseBody).includes(sensitiveMessage));
});
