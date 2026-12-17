import Box from '@mui/material/Box'
import MuiSlider from '@mui/material/Slider'
import Typography from '@mui/material/Typography'
import { priceFormatter } from '../../utils'

export type PriceRange = [number, number]

interface SliderProps {
  min: number
  max: number
  value: PriceRange
  onChange: (value: PriceRange) => void
}

/**
 * A slider component for selecting a starting bid range.
 *
 * @param min - The minimum allowed starting bid.
 * @param max - The maximum allowed starting bid.
 * @param value - The currently selected starting bid range.
 * @param onChange - Callback invoked when the starting bid range changes.
 * @returns The slider component with formatted price labels.
 * @public
 */
export const Slider = ({ min, max, value, onChange }: SliderProps) => {
  return (
    <Box>
      <Typography variant="body2" gutterBottom>
        Starting bid
      </Typography>
      <Box sx={{ px: 1 }}>
        <MuiSlider
          getAriaLabel={(index) =>
            index === 0 ? 'Minimum starting bid' : 'Maximum starting bid'
          }
          getAriaValueText={(amount) => priceFormatter.format(amount)}
          min={min}
          max={max}
          step={100}
          shiftStep={1000}
          value={value}
          disableSwap
          disabled={min === max}
          onChange={(_, nextValue) => {
            if (Array.isArray(nextValue) && nextValue.length === 2) {
              onChange([nextValue[0], nextValue[1]])
            }
          }}
        />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="body2">
          {priceFormatter.format(value[0])}
        </Typography>
        <Typography variant="body2">
          {priceFormatter.format(value[1])}
        </Typography>
      </Box>
    </Box>
  )
}
