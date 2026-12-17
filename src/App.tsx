import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { WaveLayout } from './components/WaveLayout/WaveLayout'
import { CatalogPage } from './pages/CatalogPage/CatalogPage'
import HomePage from './pages/HomePage/HomePage'
import VehiclePage from './pages/VehiclePage/VehiclePage'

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
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route element={<WaveLayout />}>
            <Route path="/vehicles" element={<CatalogPage />} />
            <Route path="/vehicles/:vehicleId" element={<VehiclePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
