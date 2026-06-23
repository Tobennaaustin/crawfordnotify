// Provide the env the server's config layer validates at import time,
// so unit tests can import modules without a real .env present.
process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/crawfordnotify-test';
process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-value';
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-value';
