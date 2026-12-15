import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import VehicleMarketplaceExample from './components/VehicleMarketplaceExample.jsx'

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
      <VehicleMarketplaceExample />
    </ThemeProvider>
  )
}

export default App
