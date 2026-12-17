import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/**
 * A component that displays a single vehicle detail with a label and value.
 *
 * @param param0 - The component's properties.
 * @param param0.label - The label for the detail.
 * @param param0.value - The value for the detail.
 * @returns A Box component containing the detail label and value.
 * @public
 */
export const VehiclesDetailBox = ({
  label,
  value,
}: {
  label: string
  value: string
}) => (
  <Box>
    <Typography
      component="dt"
      variant="body2"
      color="text.secondary"
      sx={{ fontWeight: 'bold' }}
    >
      {label}
    </Typography>
    <Typography component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
  </Box>
)
