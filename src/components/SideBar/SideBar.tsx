import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Filter } from '../Filter/Filter'
import { Slider, PriceRange } from '../Slider/Slider'

interface FilterControl {
  id: string
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}

interface SideBarProps {
  filters: readonly FilterControl[]
  priceRange: PriceRange
  priceBounds: PriceRange
  onPriceChange: (range: PriceRange) => void
  onClear: () => void
}

/**
 * A sidebar component for displaying vehicle filters.
 * Provides a clear button to reset all filters to their default state.
 * Renders on side for large viewports. Renders atop on small viewports.
 *
 * @param filters - The list of filter controls to display.
 * @param priceRange - The selected starting-bid range.
 * @param priceBounds - The full catalog's starting-bid bounds.
 * @param onPriceChange - Callback invoked when the price range changes.
 * @param onClear - Callback function to clear all filters.
 * @returns The sidebar component with filters and a clear button.
 * @public
 */
export const SideBar = ({
  filters,
  priceRange,
  priceBounds,
  onPriceChange,
  onClear,
}: SideBarProps) => (
  <Paper
    component="aside"
    aria-label="Vehicle filters"
    variant="outlined"
    sx={{ p: 2, bgcolor: 'common.white' }}
  >
    <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
      Filters
    </Typography>
    <Box sx={{ display: 'grid', gap: 2 }}>
      {filters.map(({ id, ...filter }) => (
        <Filter key={id} {...filter} />
      ))}
      <Slider
        min={priceBounds[0]}
        max={priceBounds[1]}
        value={priceRange}
        onChange={onPriceChange}
      />
      <Button
        variant="outlined"
        disabled={
          !filters.some(({ value }) => value !== '') &&
          priceRange[0] === priceBounds[0] &&
          priceRange[1] === priceBounds[1]
        }
        onClick={onClear}
      >
        Clear filters
      </Button>
    </Box>
  </Paper>
)
