/**
 * Jest configuration for ES Modules (ESM) project.
 *
 * Since package.json has "type": "module", Jest must be run with:
 *   NODE_OPTIONS=--experimental-vm-modules npx jest
 *
 * This is handled automatically by the npm test script.
 */
export default {
    testEnvironment: 'node',
    transform: {},
    extensionsToTreatAsEsm: [],
    testMatch: ['**/src/__tests__/**/*.test.js'],
    testTimeout: 15000,
    verbose: true,
};
