import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Badge,
  Box,
  Button,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { toast } from 'react-toastify';
import FormDialog from '../common/FormDialog';
import ImageUpload from '../common/ImageUpload';
import client, { getErrorMessage } from '../../api/client';
import useOptions, { pick } from '../../hooks/useOptions';
import { FLIGHT_TIMES, PACKAGE_TYPES } from '../../utils/format';
import CheckboxOption from '../common/CheckboxOption';

const TABS = ['Basics', 'Route & flights', 'Hotels & cabs', 'Pricing', 'Itinerary'];

const idOf = (value) => (value && typeof value === 'object' ? value.id : value);
const num = (value) => (value === '' || value === null || value === undefined ? NaN : Number(value));
const isNonNegative = (value) => Number.isFinite(num(value)) && num(value) >= 0;

function buildInitialState(record) {
  const hotelIds = (record?.hotel || []).flatMap((h) => h.hotal || []);
  return {
    name: record?.name || '',
    overview: record?.overview || '',
    packageType: record?.packageType || '',
    categoryIds: (record?.categoryId || []).map(idOf),
    includedIds: (record?.included || []).map(idOf),
    images: record?.images || '',
    pickup_point: record?.pickup_point || '',
    drop_point: record?.drop_point || '',
    bullet_points: record?.bullet_points || '',
    cities: record?.cities?.length
      ? record.cities.map((c) => ({ cityId: idOf(c.cityId) || '', day: c.day ?? 1, night: c.night ?? 0 }))
      : [{ cityId: '', day: 1, night: 0 }],
    day: record?.day ?? 1,
    night: record?.night ?? 0,
    flightIncluded: Boolean(record?.flightIncluded),
    flightStops: record?.flightStops ?? 0,
    arrivalFlightTime: record?.arrivalFlightTime || '00:00:00',
    departureFlightTime: record?.departureFlightTime || '00:00:00',
    hotelIds,
    cabs: (record?.cab || []).map((c) => ({ cabId: c.cabId, name: c.name, price: c.price ?? '' })),
    fee: {
      adult: record?.travelConvenienceFee?.adult ?? '',
      child: record?.travelConvenienceFee?.child ?? '',
      infants: record?.travelConvenienceFee?.infants ?? '',
    },
    miscellaneousFees: record?.miscellaneousFees ?? 0,
    itinerary: (record?.itenarary || []).map((d, i) => ({
      day: i + 1,
      itineraries: d.itineraries?.length ? [...d.itineraries] : [''],
      image: d.image || null,
    })),
    metaData: (record?.metaData || []).map((m) => ({ title: m.title || '', description: m.description || '' })),
  };
}

// Keeps one itinerary entry per day, preserving what has been typed already.
function syncItinerary(itinerary, days) {
  const count = Math.max(0, Math.min(60, Number(days) || 0));
  return Array.from({ length: count }, (_, i) => itinerary[i] || { day: i + 1, itineraries: [''], image: null }).map(
    (d, i) => ({ ...d, day: i + 1 })
  );
}

function validate(v) {
  const errors = {};
  const add = (tab, field, message) => {
    errors[field] = message;
    errors[`__tab${tab}`] = true;
  };
  if (!v.name.trim()) add(0, 'name', 'Package name is required');
  if (!v.overview.trim()) add(0, 'overview', 'Add a short description');
  if (!v.packageType) add(0, 'packageType', 'Choose a package type');
  if (v.categoryIds.length === 0) add(0, 'categoryIds', 'Choose at least one category');
  if (!v.images) add(0, 'images', 'A cover photo is required');
  if (!v.pickup_point.trim()) add(0, 'pickup_point', 'Pickup point is required');
  if (!v.drop_point.trim()) add(0, 'drop_point', 'Drop point is required');
  if (!v.bullet_points.trim()) add(0, 'bullet_points', 'Add a one-line highlight');
  else if (v.bullet_points.length > 255) add(0, 'bullet_points', 'Keep it under 255 characters');

  v.cities.forEach((c, i) => {
    if (!c.cityId) add(1, `city${i}`, 'Choose a city');
    if (!(num(c.day) >= 1)) add(1, `cityDay${i}`, 'Min 1');
    if (!isNonNegative(c.night)) add(1, `cityNight${i}`, 'Min 0');
  });
  const ids = v.cities.map((c) => c.cityId).filter(Boolean);
  if (new Set(ids).size !== ids.length) add(1, 'cities', 'Each city can only be added once');
  if (!(num(v.day) >= 1)) add(1, 'day', 'At least 1 day');
  if (!isNonNegative(v.night)) add(1, 'night', 'Cannot be negative');
  if (!isNonNegative(v.flightStops)) add(1, 'flightStops', 'Cannot be negative');

  if (v.cabs.length === 0) add(2, 'cabs', 'Add at least one cab — it is used to price the package');
  v.cabs.forEach((c, i) => {
    if (!isNonNegative(c.price)) add(2, `cabPrice${i}`, 'Enter a price');
  });

  ['adult', 'child', 'infants'].forEach((k) => {
    if (!isNonNegative(v.fee[k])) add(3, `fee_${k}`, 'Enter an amount (0 if none)');
  });
  if (!isNonNegative(v.miscellaneousFees)) add(3, 'miscellaneousFees', 'Enter an amount (0 if none)');

  v.itinerary.forEach((d, i) => {
    if (!d.itineraries.some((line) => line.trim())) add(4, `itinerary${i}`, `Describe day ${i + 1}`);
  });
  return errors;
}

function Section({ title, hint, children, action }) {
  return (
    <Box mb={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-end" mb={1.5}>
        <Box>
          <Typography fontWeight={700}>{title}</Typography>
          {hint && (
            <Typography variant="caption" color="text.secondary">
              {hint}
            </Typography>
          )}
        </Box>
        {action}
      </Stack>
      {children}
    </Box>
  );
}

export default function PackageForm({ open, record, onClose, onSaved }) {
  const { options: cities } = useOptions('/citys', pick.cities);
  const { options: categories } = useOptions('/category', pick.categories);
  const { options: inclusions } = useOptions('/includeds', pick.inclusions);
  const { options: cabOptions } = useOptions('/cabs', pick.cabs);
  const [values, setValues] = useState(() => {
    const initial = buildInitialState(record);
    return { ...initial, itinerary: syncItinerary(initial.itinerary, initial.day) };
  });
  const [hotels, setHotels] = useState([]);
  const [hotelsLoading, setHotelsLoading] = useState(false);
  const [tab, setTab] = useState(0);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const errors = useMemo(() => validate(values), [values]);
  const show = (field) => (touched ? errors[field] || '' : '');
  const set = (field, value) => setValues((v) => ({ ...v, [field]: value }));
  const cityName = (id) => cities.find((c) => c.id === id)?.name || 'Unknown city';

  const selectedCityIds = values.cities.map((c) => c.cityId).filter(Boolean);
  const cityKey = [...selectedCityIds].sort().join(',');

  // Hotels are chosen per city, so reload the options whenever the route changes.
  useEffect(() => {
    if (!cityKey) {
      setHotels([]);
      return;
    }
    let cancelled = false;
    setHotelsLoading(true);
    client
      .get('/hotel', { params: { cityId: cityKey, limit: 1000, page: 1 } })
      .then((res) => !cancelled && setHotels(pick.hotels(res)?.rows || []))
      .catch(() => !cancelled && setHotels([]))
      .finally(() => !cancelled && setHotelsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [cityKey]);

  const cityTotals = values.cities.reduce(
    (acc, c) => ({ day: acc.day + (Number(c.day) || 0), night: acc.night + (Number(c.night) || 0) }),
    { day: 0, night: 0 }
  );

  const setDays = (day) => setValues((v) => ({ ...v, day, itinerary: syncItinerary(v.itinerary, day) }));

  const updateCity = (index, field, value) =>
    setValues((v) => ({ ...v, cities: v.cities.map((c, i) => (i === index ? { ...c, [field]: value } : c)) }));

  const updateItinerary = (dayIndex, updater) =>
    setValues((v) => ({ ...v, itinerary: v.itinerary.map((d, i) => (i === dayIndex ? updater(d) : d)) }));

  const handleSubmit = async () => {
    setTouched(true);
    const firstBadTab = TABS.findIndex((_, i) => errors[`__tab${i}`]);
    if (firstBadTab !== -1) {
      setTab(firstBadTab);
      toast.error(`Please complete the “${TABS[firstBadTab]}” tab.`);
      return;
    }
    if (hotelsLoading) {
      toast.info('Hotels are still loading — please try again in a moment.');
      return;
    }

    const selectedHotels = hotels.filter((h) => values.hotelIds.includes(h.id));
    const hotelGroups = Object.values(
      selectedHotels.reduce((acc, h) => {
        acc[h.city_id] = acc[h.city_id] || { cityId: h.city_id, hotal: [] };
        acc[h.city_id].hotal.push(h.id);
        return acc;
      }, {})
    );

    const payload = {
      name: values.name.trim(),
      overview: values.overview.trim(),
      packageType: Number(values.packageType),
      categoryId: values.categoryIds,
      included: values.includedIds,
      images: values.images,
      pickup_point: values.pickup_point.trim(),
      drop_point: values.drop_point.trim(),
      bullet_points: values.bullet_points.trim(),
      cities: values.cities.map((c) => ({ cityId: c.cityId, day: Number(c.day), night: Number(c.night) })),
      day: Number(values.day),
      night: Number(values.night),
      flightIncluded: values.flightIncluded,
      flightStops: values.flightIncluded ? Number(values.flightStops) : 0,
      arrivalFlightTime: values.arrivalFlightTime || '00:00:00',
      departureFlightTime: values.departureFlightTime || '00:00:00',
      hotel: hotelGroups,
      cab: values.cabs.map((c) => ({ cabId: c.cabId, name: c.name, price: Number(c.price) })),
      travelConvenienceFee: {
        adult: Number(values.fee.adult),
        child: Number(values.fee.child),
        infants: Number(values.fee.infants),
      },
      miscellaneousFees: Number(values.miscellaneousFees),
      itenarary: values.itinerary.map((d) => ({
        day: d.day,
        itineraries: d.itineraries.map((line) => line.trim()).filter(Boolean),
        image: d.image || null,
      })),
      metaData: values.metaData
        .filter((m) => m.title.trim() || m.description.trim())
        .map((m) => ({ title: m.title.trim(), description: m.description.trim() })),
    };

    setSubmitting(true);
    try {
      if (record) {
        await client.patch(`/package/${record.id}`, payload);
        onSaved('Package updated');
      } else {
        await client.post('/package', { ...payload, basePrice: 0 });
        onSaved('Package created');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save package.'));
    } finally {
      setSubmitting(false);
    }
  };

  const tabLabel = (label, index) =>
    touched && errors[`__tab${index}`] ? (
      <Badge color="error" variant="dot" sx={{ '& .MuiBadge-dot': { right: -8, top: 2 } }}>
        {label}
      </Badge>
    ) : (
      label
    );

  const selectedHotelOptions = hotels.filter((h) => values.hotelIds.includes(h.id));
  const missingHotels = values.hotelIds.length - selectedHotelOptions.length;

  return (
    <FormDialog
      open={open}
      title={record ? `Edit package` : 'Create package'}
      subtitle={record ? record.name : 'Fill in each tab, then save. Tabs with problems are marked red.'}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
      submitLabel={record ? 'Save changes' : 'Create package'}
      maxWidth="lg"
      minHeight="85vh"
    >
      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider', mt: -1 }}
      >
        {TABS.map((label, index) => (
          <Tab key={label} label={tabLabel(`${index + 1}. ${label}`, index)} sx={{ fontWeight: 600 }} />
        ))}
      </Tabs>

      {/* 1. Basics */}
      <Box hidden={tab !== 0}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={7}>
            <Stack spacing={2}>
              <TextField
                label="Package name"
                placeholder="e.g. Tirupati Balaji Darshan – 2 Days"
                value={values.name}
                onChange={(e) => set('name', e.target.value)}
                error={Boolean(show('name'))}
                helperText={show('name')}
                required
                fullWidth
                autoFocus
              />
              <TextField
                label="Description"
                value={values.overview}
                onChange={(e) => set('overview', e.target.value)}
                error={Boolean(show('overview'))}
                helperText={show('overview') || 'Shown as the package overview on the website'}
                required
                fullWidth
                multiline
                minRows={4}
              />
              <TextField
                label="Highlight"
                placeholder="e.g. Includes lunch and dinner"
                value={values.bullet_points}
                onChange={(e) => set('bullet_points', e.target.value)}
                error={Boolean(show('bullet_points'))}
                helperText={show('bullet_points') || `One line shown on the package card (${values.bullet_points.length}/255)`}
                required
                fullWidth
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Pickup point"
                  placeholder="e.g. Tirupati Airport"
                  value={values.pickup_point}
                  onChange={(e) => set('pickup_point', e.target.value)}
                  error={Boolean(show('pickup_point'))}
                  helperText={show('pickup_point')}
                  required
                  fullWidth
                />
                <TextField
                  label="Drop point"
                  placeholder="e.g. Tirupati Railway Station"
                  value={values.drop_point}
                  onChange={(e) => set('drop_point', e.target.value)}
                  error={Boolean(show('drop_point'))}
                  helperText={show('drop_point')}
                  required
                  fullWidth
                />
              </Stack>
            </Stack>
          </Grid>
          <Grid item xs={12} md={5}>
            <Stack spacing={2}>
              <ImageUpload
                label="Cover photo"
                required
                value={values.images}
                onChange={(url) => set('images', url)}
                error={show('images')}
                height={180}
              />
              <TextField
                select
                label="Package type"
                value={values.packageType}
                onChange={(e) => set('packageType', e.target.value)}
                error={Boolean(show('packageType'))}
                helperText={show('packageType')}
                required
                fullWidth
              >
                {PACKAGE_TYPES.map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.name}
                  </MenuItem>
                ))}
              </TextField>
              <Autocomplete
                multiple
                disableCloseOnSelect
                options={categories}
                getOptionLabel={(o) => o.name}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={categories.filter((c) => values.categoryIds.includes(c.id))}
                onChange={(_, selected) => set('categoryIds', selected.map((c) => c.id))}
                renderOption={(props, o, { selected }) => (
                  <CheckboxOption key={props.key} optionProps={props} selected={selected} label={o.name} />
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Categories"
                    required
                    error={Boolean(show('categoryIds'))}
                    helperText={show('categoryIds') || (categories.length === 0 ? 'Add categories on the Categories page first.' : '')}
                  />
                )}
              />
              <Autocomplete
                multiple
                disableCloseOnSelect
                options={inclusions}
                getOptionLabel={(o) => o.name}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={inclusions.filter((i) => values.includedIds.includes(i.id))}
                onChange={(_, selected) => set('includedIds', selected.map((i) => i.id))}
                renderOption={(props, o, { selected }) => (
                  <CheckboxOption key={props.key} optionProps={props} selected={selected} label={o.name} />
                )}
                renderInput={(params) => <TextField {...params} label="Inclusions" helperText="Optional" />}
              />
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* 2. Route & flights */}
      <Box hidden={tab !== 1}>
        <Section
          title="Cities on the route"
          hint="In travel order, with how long the traveller stays in each."
          action={
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => set('cities', [...values.cities, { cityId: '', day: 1, night: 0 }])}
            >
              Add city
            </Button>
          }
        >
          {show('cities') && (
            <Alert severity="error" sx={{ mb: 1.5 }}>
              {show('cities')}
            </Alert>
          )}
          <Stack spacing={1.5}>
            {values.cities.map((city, index) => (
              <Stack key={index} direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'flex-start' }}>
                <Typography sx={{ width: 24, pt: { sm: 1 }, fontWeight: 700, color: 'text.secondary' }}>{index + 1}.</Typography>
                <Autocomplete
                  sx={{ flex: 1 }}
                  options={cities}
                  getOptionLabel={(o) => o.name}
                  isOptionEqualToValue={(o, v) => o.id === v.id}
                  value={cities.find((c) => c.id === city.cityId) || null}
                  onChange={(_, value) => updateCity(index, 'cityId', value ? value.id : '')}
                  renderInput={(params) => (
                    <TextField {...params} label="City" required error={Boolean(show(`city${index}`))} helperText={show(`city${index}`)} />
                  )}
                />
                <TextField
                  label="Days"
                  type="number"
                  inputProps={{ min: 1 }}
                  value={city.day}
                  onChange={(e) => updateCity(index, 'day', e.target.value)}
                  error={Boolean(show(`cityDay${index}`))}
                  helperText={show(`cityDay${index}`)}
                  sx={{ width: { sm: 110 } }}
                />
                <TextField
                  label="Nights"
                  type="number"
                  inputProps={{ min: 0 }}
                  value={city.night}
                  onChange={(e) => updateCity(index, 'night', e.target.value)}
                  error={Boolean(show(`cityNight${index}`))}
                  helperText={show(`cityNight${index}`)}
                  sx={{ width: { sm: 110 } }}
                />
                <Tooltip title="Remove city">
                  <span>
                    <IconButton
                      onClick={() => set('cities', values.cities.filter((_, i) => i !== index))}
                      disabled={values.cities.length === 1}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            ))}
          </Stack>
        </Section>

        <Divider sx={{ mb: 3 }} />
        <Section title="Total duration" hint="Also sets how many days the itinerary has.">
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <TextField
              label="Days"
              type="number"
              inputProps={{ min: 1, max: 60 }}
              value={values.day}
              onChange={(e) => setDays(e.target.value)}
              error={Boolean(show('day'))}
              helperText={show('day')}
              required
              sx={{ width: { sm: 140 } }}
            />
            <TextField
              label="Nights"
              type="number"
              inputProps={{ min: 0 }}
              value={values.night}
              onChange={(e) => set('night', e.target.value)}
              error={Boolean(show('night'))}
              helperText={show('night')}
              required
              sx={{ width: { sm: 140 } }}
            />
            {(cityTotals.day !== Number(values.day) || cityTotals.night !== Number(values.night)) && cityTotals.day > 0 && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  setDays(cityTotals.day);
                  set('night', cityTotals.night);
                }}
              >
                Use city totals ({cityTotals.day}D / {cityTotals.night}N)
              </Button>
            )}
          </Stack>
        </Section>

        <Divider sx={{ mb: 3 }} />
        <Section title="Flights">
          <FormControlLabel
            control={<Switch checked={values.flightIncluded} onChange={(e) => set('flightIncluded', e.target.checked)} />}
            label="Flights are included in this package"
          />
          {values.flightIncluded && (
            <Grid container spacing={2} mt={0.5}>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Flight stops"
                  type="number"
                  inputProps={{ min: 0 }}
                  value={values.flightStops}
                  onChange={(e) => set('flightStops', e.target.value)}
                  error={Boolean(show('flightStops'))}
                  helperText={show('flightStops') || '0 for non-stop'}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  label="Preferred departure"
                  value={values.departureFlightTime}
                  onChange={(e) => set('departureFlightTime', e.target.value)}
                  fullWidth
                >
                  {FLIGHT_TIMES.map((t) => (
                    <MenuItem key={t.value} value={t.value}>
                      {t.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  label="Preferred return"
                  value={values.arrivalFlightTime}
                  onChange={(e) => set('arrivalFlightTime', e.target.value)}
                  fullWidth
                >
                  {FLIGHT_TIMES.map((t) => (
                    <MenuItem key={t.value} value={t.value}>
                      {t.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          )}
        </Section>
      </Box>

      {/* 3. Hotels & cabs */}
      <Box hidden={tab !== 2}>
        <Section title="Hotels" hint="Only hotels in the route's cities are listed. The cheapest suitable room is used for pricing.">
          {selectedCityIds.length === 0 ? (
            <Alert severity="info">Add cities on the “Route & flights” tab to choose hotels.</Alert>
          ) : (
            <>
              <Autocomplete
                multiple
                disableCloseOnSelect
                loading={hotelsLoading}
                options={hotels}
                groupBy={(o) => cityName(o.city_id)}
                getOptionLabel={(o) => `${o.name}${o.starts ? ` · ${o.starts}★` : ''}`}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={selectedHotelOptions}
                onChange={(_, selected) => set('hotelIds', selected.map((h) => h.id))}
                renderOption={(props, o, { selected }) => (
                  <CheckboxOption key={props.key} optionProps={props} selected={selected} label={`${o.name}${o.starts ? ` · ${o.starts}★` : ''}`} />
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Hotels"
                    placeholder="Select hotels"
                    helperText={!hotelsLoading && hotels.length === 0 ? 'No hotels found for these cities. Add them on the Hotels page.' : ''}
                  />
                )}
              />
              {!hotelsLoading && missingHotels > 0 && (
                <Alert severity="warning" sx={{ mt: 1.5 }}>
                  {missingHotels} previously selected hotel(s) are not in the current route&apos;s cities and will be removed when you save.
                </Alert>
              )}
            </>
          )}
        </Section>

        <Divider sx={{ mb: 3 }} />
        <Section title="Cabs" hint="Price per day for each cab option. The cheapest cab sets the starting price.">
          <Autocomplete
            multiple
            disableCloseOnSelect
            options={cabOptions}
            getOptionLabel={(o) => `${o.name}${o.seats ? ` · ${o.seats} seats` : ''}`}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            renderOption={(props, o, { selected }) => (
              <CheckboxOption key={props.key} optionProps={props} selected={selected} label={`${o.name}${o.seats ? ` · ${o.seats} seats` : ''}`} />
            )}
            value={cabOptions.filter((c) => values.cabs.some((s) => s.cabId === c.id))}
            onChange={(_, selected) =>
              set(
                'cabs',
                selected.map((c) => values.cabs.find((s) => s.cabId === c.id) || { cabId: c.id, name: c.name, price: '' })
              )
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Cabs"
                placeholder="Select cabs"
                required
                error={Boolean(show('cabs'))}
                helperText={show('cabs') || (cabOptions.length === 0 ? 'Add cabs on the Cabs page first.' : '')}
              />
            )}
          />
          {values.cabs.length > 0 && (
            <Paper variant="outlined" sx={{ mt: 2 }}>
              {values.cabs.map((cab, index) => (
                <Stack
                  key={cab.cabId}
                  direction="row"
                  alignItems="center"
                  spacing={2}
                  sx={{ px: 2, py: 1.25, borderTop: index ? 1 : 0, borderColor: 'divider' }}
                >
                  <Typography sx={{ flex: 1 }} fontWeight={500}>
                    {cabOptions.find((c) => c.id === cab.cabId)?.name || cab.name}
                  </Typography>
                  <TextField
                    label="Price per day"
                    type="number"
                    inputProps={{ min: 0 }}
                    value={cab.price}
                    onChange={(e) =>
                      set(
                        'cabs',
                        values.cabs.map((c, i) => (i === index ? { ...c, price: e.target.value } : c))
                      )
                    }
                    error={Boolean(show(`cabPrice${index}`))}
                    helperText={show(`cabPrice${index}`)}
                    InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                    sx={{ width: 180 }}
                  />
                </Stack>
              ))}
            </Paper>
          )}
        </Section>
      </Box>

      {/* 4. Pricing */}
      <Box hidden={tab !== 3}>
        <Alert severity="info" sx={{ mb: 3 }}>
          The website works out the final price from these fees plus the cheapest hotel rooms and cab for the group size and dates.
        </Alert>
        <Section title="Travel convenience fee" hint="Charged per traveller.">
          <Grid container spacing={2}>
            {[
              ['adult', 'Per adult'],
              ['child', 'Per child'],
              ['infants', 'Per infant'],
            ].map(([key, label]) => (
              <Grid item xs={12} sm={4} key={key}>
                <TextField
                  label={label}
                  type="number"
                  inputProps={{ min: 0 }}
                  value={values.fee[key]}
                  onChange={(e) => set('fee', { ...values.fee, [key]: e.target.value })}
                  error={Boolean(show(`fee_${key}`))}
                  helperText={show(`fee_${key}`)}
                  InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                  required
                  fullWidth
                />
              </Grid>
            ))}
          </Grid>
        </Section>
        <Section title="Miscellaneous fees" hint="A flat amount added once per booking.">
          <TextField
            label="Amount"
            type="number"
            inputProps={{ min: 0 }}
            value={values.miscellaneousFees}
            onChange={(e) => set('miscellaneousFees', e.target.value)}
            error={Boolean(show('miscellaneousFees'))}
            helperText={show('miscellaneousFees')}
            InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
            required
            sx={{ width: { xs: '100%', sm: 260 } }}
          />
        </Section>
      </Box>

      {/* 5. Itinerary */}
      <Box hidden={tab !== 4}>
        <Section title="Day-by-day plan" hint={`One section per day. Change the number of days on the “Route & flights” tab (currently ${values.itinerary.length}).`}>
          <Stack spacing={2}>
            {values.itinerary.map((dayItem, dayIndex) => (
              <Paper key={dayIndex} variant="outlined" sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={8}>
                    <Typography fontWeight={700} mb={1}>
                      Day {dayItem.day}
                    </Typography>
                    {show(`itinerary${dayIndex}`) && (
                      <Alert severity="error" sx={{ mb: 1 }}>
                        {show(`itinerary${dayIndex}`)}
                      </Alert>
                    )}
                    <Stack spacing={1}>
                      {dayItem.itineraries.map((line, lineIndex) => (
                        <Stack key={lineIndex} direction="row" spacing={1} alignItems="center">
                          <TextField
                            placeholder={lineIndex === 0 ? 'e.g. Arrive at Tirupati, check in to hotel' : 'Another activity'}
                            value={line}
                            onChange={(e) =>
                              updateItinerary(dayIndex, (d) => ({
                                ...d,
                                itineraries: d.itineraries.map((l, i) => (i === lineIndex ? e.target.value : l)),
                              }))
                            }
                            fullWidth
                          />
                          <Tooltip title="Remove activity">
                            <span>
                              <IconButton
                                size="small"
                                disabled={dayItem.itineraries.length === 1}
                                onClick={() =>
                                  updateItinerary(dayIndex, (d) => ({
                                    ...d,
                                    itineraries: d.itineraries.filter((_, i) => i !== lineIndex),
                                  }))
                                }
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      ))}
                      <Box>
                        <Button
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={() => updateItinerary(dayIndex, (d) => ({ ...d, itineraries: [...d.itineraries, ''] }))}
                        >
                          Add activity
                        </Button>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <ImageUpload
                      label={`Day ${dayItem.day} photo`}
                      value={dayItem.image || ''}
                      onChange={(url) => updateItinerary(dayIndex, (d) => ({ ...d, image: url || null }))}
                      height={120}
                    />
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Stack>
        </Section>

        <Divider sx={{ mb: 3 }} />
        <Section
          title="Additional information"
          hint="Optional notes shown on the package page, e.g. “Dress code”, “Cancellation policy”."
          action={
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => set('metaData', [...values.metaData, { title: '', description: '' }])}
            >
              Add note
            </Button>
          }
        >
          {values.metaData.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No notes added.
            </Typography>
          )}
          <Stack spacing={1.5}>
            {values.metaData.map((item, index) => (
              <Stack key={index} direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'flex-start' }}>
                <TextField
                  label="Title"
                  value={item.title}
                  onChange={(e) =>
                    set('metaData', values.metaData.map((m, i) => (i === index ? { ...m, title: e.target.value } : m)))
                  }
                  sx={{ width: { sm: 240 } }}
                />
                <TextField
                  label="Details"
                  value={item.description}
                  onChange={(e) =>
                    set('metaData', values.metaData.map((m, i) => (i === index ? { ...m, description: e.target.value } : m)))
                  }
                  fullWidth
                  multiline
                  maxRows={4}
                />
                <Tooltip title="Remove note">
                  <IconButton onClick={() => set('metaData', values.metaData.filter((_, i) => i !== index))}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            ))}
          </Stack>
        </Section>
      </Box>

      <Stack direction="row" justifyContent="space-between" mt={2}>
        <Button disabled={tab === 0} onClick={() => setTab(tab - 1)}>
          ← Previous
        </Button>
        <Button disabled={tab === TABS.length - 1} onClick={() => setTab(tab + 1)}>
          Next →
        </Button>
      </Stack>
    </FormDialog>
  );
}
