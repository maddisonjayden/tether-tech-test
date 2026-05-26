/**
 * WDK Bundle Configuration
 */

module.exports = {
  networks: {
    ethereum: { package: '@tetherto/wdk-wallet-evm' },
  },
  output: {
    bundle: './.wdk/wdk-worklet.bundle.js',
    types: './.wdk/index.d.ts',
  },
  options: {
    targets: [
      'ios-arm64',
      'ios-arm64-simulator',
      'ios-x64-simulator',
      'android-arm64',
      'android-arm',
      'android-ia32',
      'android-x64',
    ],
  },
};
