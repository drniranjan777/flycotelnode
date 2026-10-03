import { Link as RouterLink } from 'react-router-dom';
import { Button, Stack, Typography } from '@mui/material';

export default function NotFound() {
  return (
    <Stack alignItems="center" spacing={1.5} py={10} textAlign="center">
      <Typography variant="h4">Page not found</Typography>
      <Typography color="text.secondary">The page you are looking for does not exist or has moved.</Typography>
      <Button component={RouterLink} to="/dashboard" variant="contained">
        Go to dashboard
      </Button>
    </Stack>
  );
}
