import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import HomePage from './pages/HomePage/HomePage.jsx'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1f6f78',
    },
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HomePage />
    </ThemeProvider>
  )
}

export default App
