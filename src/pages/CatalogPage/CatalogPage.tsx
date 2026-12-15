import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export const CatalogPage = () => {
    return (
        <Container component="main" maxWidth="sm">
            <Box
                sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                textAlign: 'center',
                }}
            >
                <Typography component="h1" variant="h3">
                    The Block
                </Typography>
            </Box>
        </Container>
    )
}