import { Platform } from 'react-native';
import designTokens from './design-tokens.json';

export const Palette = designTokens.primitives;
export const Colors = designTokens.semantic;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'Manrope',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'Newsreader',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Manrope',
    serif: 'Newsreader',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'Manrope',
    serif: 'Newsreader',
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
