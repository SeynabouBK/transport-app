import { createContext, useContext } from 'react';
import { lightTheme } from './colors';

export const ThemeContext = createContext(lightTheme);

export function useTheme() {
  return useContext(ThemeContext);
}
