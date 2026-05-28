import { useTheme } from '@tetherto/wdk-uikit-react-native';
import type { Theme } from '@tetherto/wdk-uikit-react-native';

export { useTheme } from '@tetherto/wdk-uikit-react-native';
export type { Theme } from '@tetherto/wdk-uikit-react-native';

export function useThemeTokens(): Theme {
  const { theme } = useTheme();
  return theme;
}
