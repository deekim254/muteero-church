const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix Firebase importing Node.js-only modules (grpc, protobuf) in React Native
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  'cjs',
];

// Force Firebase to use browser/RN builds, not Node.js builds
config.resolver.resolverMainFields = [
  'react-native',
  'browser',
  'main',
];

module.exports = config;
