import SearchIcon from '@mui/icons-material/Search'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'

interface SearchBarProps {
  /** The current search text controlled by the parent component. */
  value: string
  /** Receives the latest search text whenever the input changes. */
  onChange: (value: string) => void
}

/**
 * Provides a controlled vehicle search field.
 *
 * Search matching is handled by the parent catalog and includes year, make,
 * model, and trim metadata. Only the calculated match is passed to this component.
 *
 * @param props - The controlled search field properties.
 * @param props.value - The current search text.
 * @param props.onChange - Callback invoked with the updated search text.
 * @returns A Material UI text field with a search icon.
 * @public
 */
export const SearchBar = ({ value, onChange }: SearchBarProps) => {
  return (
    <TextField
      fullWidth
      type="search"
      label="Search vehicles"
      placeholder="Search by year, make, model, or trim"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        },
      }}
      sx={{ mb: 3 }}
    />
  )
}
