import Box from '@mui/material/Box'
import { Outlet } from 'react-router-dom'

export const WaveLayout = () => (
  <Box sx={{ position: 'relative', minHeight: '100vh', bgcolor: '#fafafa' }}>
    <Box
      component="svg"
      aria-hidden="true"
      data-testid="wave-background"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      sx={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100vh',
        pointerEvents: 'none',
      }}
    >
      <path
        fill="#f1f2f3"
        d="M0 130 C300 20 480 290 770 175 S1200 75 1440 180 L1440 900 L0 900 Z"
      />
      <path
        fill="#e9ebed"
        d="M0 480 C280 350 470 620 780 495 S1180 365 1440 485 L1440 900 L0 900 Z"
      />
      <path
        fill="#f3f4f5"
        d="M0 730 C310 610 510 840 820 725 S1210 625 1440 720 L1440 900 L0 900 Z"
      />
    </Box>
    <Box sx={{ position: 'relative' }}>
      <Outlet />
    </Box>
  </Box>
)
