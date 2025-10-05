UPDATE users
SET password = '$2b$10$fvS14v5gRMW7hNkzpBr1Jekp2a7moznQVcbi/VuheJHsMNyFR1Mby' -- bcrypt hash for 'TestPass123'
WHERE email = 'testuser@example.com';
