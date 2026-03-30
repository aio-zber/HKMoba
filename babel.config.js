module.exports = {
  presets: [
    ['module:@react-native/babel-preset'],
    // nativewind/babel is a preset (not a plugin); skip it in Jest (NODE_ENV=test)
    ...(process.env.NODE_ENV !== 'test' ? ['nativewind/babel'] : []),
  ],
  plugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          '@': './src',
        },
      },
    ],
  ],
};
