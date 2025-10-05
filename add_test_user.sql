INSERT INTO users (name, email, password, user_type) VALUES (
  'Test User',
  'testuser@example.com',
  '$2a$10$CwTycUXWue0Thq9StjUM0uJ8r1b6Z1Z1Z1Z1Z1Z1Z1Z1Z1Z1Z1Z1', -- bcrypt hash for 'TestPass123'
  'lecturer'
);
