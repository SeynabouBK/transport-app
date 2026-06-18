import { useColorScheme } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { ThemeContext } from './src/theme/ThemeContext';
import { darkTheme, lightTheme } from './src/theme/colors';

export default function App() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={theme}>
      <AppNavigator />
    </ThemeContext.Provider>
  );
}
