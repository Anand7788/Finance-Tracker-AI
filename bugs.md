CRITICAL ENVIRONMENT STABILIZATION — DO NOT SKIP OR MODIFY

ROLE
You are acting as a Senior Mobile Platform Engineer.
This task is ENVIRONMENT + BUNDLER ONLY.
Do NOT touch business logic, Firebase logic, or UI components.

BACKGROUND
The project has two blocking runtime crashes:
1) Firebase Auth error: "Component auth has not been registered yet"
2) Tamagui error: "Can't find configuration"

These are caused by Metro resolving mixed CJS / ESM packages
(Dual Package Hazard) and unstable Babel transforms.

OBJECTIVE
Force Metro to resolve a SINGLE Firebase core instance
and ensure Tamagui config is always applied.

----------------------------------------------------
STEP 1 — CREATE metro.config.js (MANDATORY)

Create metro.config.js at project root EXACTLY as follows:

```js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enforce deterministic module resolution
config.resolver.sourceExts = [
  'js',
  'jsx',
  'ts',
  'tsx',
  'cjs',
  'mjs',
];

// Prevent duplicate Firebase core instances
config.resolver.extraNodeModules = {
  firebase: require.resolve('firebase'),
};

module.exports = config;
