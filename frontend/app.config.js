const tokens = require('./constants/design-tokens.json').semantic;
module.exports = ({ config }) => {
  const plugins = (config.plugins || []).map((plugin) => {
    if (Array.isArray(plugin) && plugin[0] === 'expo-splash-screen') {
      const options = plugin[1] || {};
      return [plugin[0], { ...options, backgroundColor: tokens.light.background, dark: { ...(options.dark || {}), backgroundColor: tokens.dark.background } }];
    }
    return plugin;
  });
  return { ...config, android: { ...config.android, adaptiveIcon: { ...config.android?.adaptiveIcon, backgroundColor: tokens.light.background } }, web: { ...config.web, themeColor: tokens.light.primary }, plugins };
};
