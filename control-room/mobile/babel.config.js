module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo includes the expo-router plugin on SDK 50+.
    presets: ["babel-preset-expo"],
  };
};
