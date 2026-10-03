import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import client, { getErrorMessage } from '../api/client';
import { getUser } from '../api/auth';
import { NAV_ITEMS } from '../components/layout/navigation';
import { pick } from '../hooks/useOptions';

const STATS = [
  { path: '/packages', endpoint: '/package', pick: pick.packages },
  { path: '/hotels', endpoint: '/hotel', pick: pick.hotels },
  { path: '/cabs', endpoint: '/cabs', pick: pick.cabs },
  { path: '/cities', endpoint: '/citys', pick: pick.cities },
  { path: '/airports', endpoint: '/air', pick: pick.airports },
  { path: '/categories', endpoint: '/category', pick: pick.categories },
  { path: '/inclusions', endpoint: '/includeds', pick: pick.inclusions },
  { path: '/users', endpoint: '/users', pick: pick.users },
];

// Recommended order: each step depends on the ones before it.
const SETUP_STEPS = [
  { path: '/categories', text: 'Add package categories', why: 'Needed to group packages' },
  { path: '/inclusions', text: 'Add inclusions', why: 'Amenities for hotels and packages' },
  { path: '/cities', text: 'Add cities', why: 'Every hotel, airport and package belongs to a city' },
  { path: '/airports', text: 'Add airports', why: 'Link airports to the cities they serve' },
  { path: '/hotels', text: 'Add hotels with room rates', why: 'Used to price packages' },
  { path: '/cabs', text: 'Add cabs', why: 'Every package needs at least one cab' },
  { path: '/packages', text: 'Create your first package', why: 'Goes live on the website' },
];

const navItem = (path) => NAV_ITEMS.find((item) => item.path === path);

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = getUser();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const results = await Promise.allSettled(
      STATS.map((s) => client.get(s.endpoint, { params: { page: 1, limit: 1 } }).then((res) => s.pick(res)?.count ?? 0))
    );
    const next = {};
    results.forEach((result, i) => {
      next[STATS[i].path] = result.status === 'fulfilled' ? Number(result.value) : null;
    });
    const failed = results.find((r) => r.status === 'rejected');
    if (failed) setError(getErrorMessage(failed.reason, 'Some numbers could not be loaded.'));
    setCounts(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const doneSteps = SETUP_STEPS.filter((step) => counts[step.path] > 0).length;
  const setupComplete = !loading && doneSteps === SETUP_STEPS.length;

  return (
    <Box>
      <Typography variant="h4">Welcome back{user?.name ? `, ${user.name}` : ''}</Typography>
      <Typography color="text.secondary" mt={0.5} mb={3}>
        Here is an overview of everything on My Divine Trip.
      </Typography>

      {error && (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={load}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <Grid container spacing={2} mb={3}>
        {STATS.map((stat) => {
          const item = navItem(stat.path);
          const Icon = item.icon;
          return (
            <Grid item xs={6} sm={4} md={3} key={stat.path}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardActionArea component={RouterLink} to={stat.path} sx={{ p: 2, height: '100%' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        {item.label}
                      </Typography>
                      {loading ? (
                        <Skeleton width={48} height={40} />
                      ) : (
                        <Typography variant="h4" mt={0.5}>
                          {counts[stat.path] ?? '—'}
                        </Typography>
                      )}
                    </Box>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: '#E8EEF5',
                        color: 'primary.main',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Icon fontSize="small" />
                    </Box>
                  </Stack>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {!setupComplete && (
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1} mb={1}>
            <Box>
              <Typography variant="h6">Setup checklist</Typography>
              <Typography variant="body2" color="text.secondary">
                Work through these in order — each step uses data from the ones above it.
              </Typography>
            </Box>
            <Typography fontWeight={600} color="primary.main">
              {loading ? '…' : `${doneSteps} of ${SETUP_STEPS.length} done`}
            </Typography>
          </Stack>
          <LinearProgress
            variant={loading ? 'indeterminate' : 'determinate'}
            value={(doneSteps / SETUP_STEPS.length) * 100}
            sx={{ mb: 1, height: 6, borderRadius: 3 }}
          />
          <List disablePadding>
            {SETUP_STEPS.map((step) => {
              const done = counts[step.path] > 0;
              return (
                <ListItem key={step.path} disablePadding>
                  <ListItemButton component={RouterLink} to={step.path} sx={{ borderRadius: 2 }}>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      {done ? <CheckCircleIcon color="success" /> : <RadioButtonUncheckedIcon color="disabled" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={step.text}
                      secondary={step.why}
                      primaryTypographyProps={{
                        fontWeight: 600,
                        sx: done ? { textDecoration: 'line-through', color: 'text.secondary' } : undefined,
                      }}
                    />
                    <ChevronRightIcon color="action" />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Paper>
      )}
    </Box>
  );
}
