const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  watchFolders: [path.resolve(__dirname, '.wdk')],
  resolver: {
    extraNodeModules: {
      '.wdk': path.resolve(__dirname, '.wdk'),
    },
  },
};

module.exports = mergeConfig(defaultConfig, config);
