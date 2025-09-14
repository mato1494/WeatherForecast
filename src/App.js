import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme/customTheme';
import WeatherForecast from './components/WeatherForecast';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WeatherForecast />
    </ThemeProvider>
  );
}

export default App;