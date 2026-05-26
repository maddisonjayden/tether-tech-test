const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

const tethertoPackages = [
  '@tetherto/wdk-react-native-core',
  '@tetherto/wdk-react-native-secure-storage',
  '@tetherto/wdk-uikit-react-native',
];

const tethertoDistEntry = {
  '@tetherto/wdk-react-native-secure-storage': path.resolve(
    projectRoot,
    'node_modules/@tetherto/wdk-react-native-secure-storage/dist/index.js',
  ),
  '@tetherto/wdk-uikit-react-native': path.resolve(
    projectRoot,
    'node_modules/@tetherto/wdk-uikit-react-native/lib/module/index.js',
  ),
};

config.watchFolders = [
  ...(config.watchFolders ?? []),
  path.resolve(projectRoot, '.wdk'),
];

config.resolver = {
  ...config.resolver,
  extraNodeModules: {
    ...config.resolver?.extraNodeModules,
    '.wdk': path.resolve(projectRoot, '.wdk'),
    'react-native-bare-kit': path.resolve(
      projectRoot,
      'node_modules/react-native-bare-kit',
    ),
  },
  unstable_enablePackageExports: true,
  resolveRequest: (context, moduleName, platform) => {
    const distEntry = tethertoDistEntry[moduleName];
    if (distEntry) {
      return { type: 'sourceFile', filePath: distEntry };
    }

    if (tethertoPackages.some(pkg => moduleName === pkg || moduleName.startsWith(`${pkg}/`))) {
      return context.resolveRequest(
        {
          ...context,
          unstable_conditionNames: ['require', 'import', 'default'],
        },
        moduleName,
        platform,
      );
    }

    return context.resolveRequest(context, moduleName, platform);
  },
};

module.exports = config;
