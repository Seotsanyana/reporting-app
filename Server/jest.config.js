module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/__tests__/**/*.test.js', '**/?(*.)+(spec|test).js'],
    collectCoverageFrom: [
        'server.js',
        'routes/**/*.js',
        '!node_modules/**'
    ],
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js']
};
