import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { bidFormatter } from '../../utils'

interface BidModalProps {
  startingBid: number
  onCancel: () => void
  onConfirm: (amount: number) => void
}

export const BidModal = ({ startingBid, onCancel, onConfirm }: BidModalProps) => {
  const [amount, setAmount] = useState(String(startingBid))
  const [maximum, setMaximum] = useState('')
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const validAmount = /^[1-9]\d*$/.test(amount) && Number.isSafeInteger(Number(amount))
  const validMaximum = maximum === '' || (
    /^[1-9]\d*$/.test(maximum) &&
    Number.isSafeInteger(Number(maximum)) &&
    Number(maximum) >= Number(amount)
  )

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (validAmount && validMaximum) onConfirm(Number(amount))
  }

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="sm" aria-labelledby="bid-dialog-title">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle id="bid-dialog-title">Place a mock bid</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Starting bid: {bidFormatter.format(startingBid)}. This is a demonstration; no real bid will be placed.
          </Typography>
          <Box sx={{ display: 'grid', gap: 2 }}>
            <TextField
              autoFocus
              fullWidth
              required
              label="Bid amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              error={submitted && !validAmount}
              helperText={submitted && !validAmount ? 'Enter a positive whole-dollar amount.' : 'Enter a whole-dollar amount.'}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, htmlInput: { inputMode: 'numeric' } }}
            />
            <TextField
              fullWidth
              label="Max bid amount (optional)"
              value={maximum}
              onChange={(event) => setMaximum(event.target.value)}
              error={submitted && !validMaximum}
              helperText={submitted && !validMaximum ? 'Enter a whole-dollar amount at least as large as your bid.' : 'For display only; no automatic bidding occurs.'}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, htmlInput: { inputMode: 'numeric' } }}
            />
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Notes (optional)"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              helperText="Notes are not saved or sent."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onCancel} variant="outlined">Cancel</Button>
          <Button type="submit" variant="contained" sx={{ bgcolor: '#2454d3', '&:hover': { bgcolor: '#183fa8' } }}>
            Confirm Bid
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}