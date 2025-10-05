const bcrypt = require('bcryptjs');

const password = 'TestPass123';
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
    if (err) {
        console.error('Error generating hash:', err);
    } else {
        console.log('Password hash for "TestPass123":', hash);
    }
});
