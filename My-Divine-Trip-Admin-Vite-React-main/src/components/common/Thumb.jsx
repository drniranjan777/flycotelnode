import { Avatar, Box, Stack, Typography } from '@mui/material';

// Image + name (+ optional secondary line) cell used across list tables.
export default function Thumb({ src, title, subtitle, variant = 'rounded' }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
      <Avatar src={src || undefined} variant={variant} sx={{ width: 40, height: 40, bgcolor: '#E8EEF5', color: 'primary.main' }}>
        {String(title || '?').charAt(0).toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" fontWeight={600} noWrap title={title}>
          {title || '—'}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary" noWrap component="div" title={typeof subtitle === 'string' ? subtitle : undefined}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
