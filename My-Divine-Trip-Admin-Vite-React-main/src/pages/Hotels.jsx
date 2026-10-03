import { useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Rating,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { toast } from 'react-toastify';
import ResourcePage from '../components/common/ResourcePage';
import FormDialog from '../components/common/FormDialog';
import ImageUpload from '../components/common/ImageUpload';
import Thumb from '../components/common/Thumb';
import client, { getErrorMessage } from '../api/client';
import useOptions, { pick } from '../hooks/useOptions';
import { formatCurrency } from '../utils/format';
import CheckboxOption from '../components/common/CheckboxOption';

const emptyRoom = (guests = 1) => ({ max_persons_per_room: guests, price: '' });

function SectionTitle({ children, hint }) {
  return (
    <Box sx={{ mt: 1 }}>
      <Typography fontWeight={700}>{children}</Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
    </Box>
  );
}

function HotelForm({ open, record, onClose, onSaved }) {
  const { options: cities, loading: citiesLoading } = useOptions('/citys', pick.cities);
  const { options: inclusions, loading: inclusionsLoading } = useOptions('/includeds', pick.inclusions);
  const [values, setValues] = useState({
    name: record?.name || '',
    cityId: record?.city_id ?? null,
    starts: record?.starts ?? 3,
    roomType: record?.roomType || '',
    address: record?.address || '',
    rating: record?.rating ?? '',
    tripAdvisorRating: record?.trip_advisor_rating ?? '',
    tripAdvisorReviews: record?.trip_advisor_reviews || '',
    included: record?.included || [],
    images: record?.images || '',
    rooms:
      record?.max_persons_per_room?.length > 0
        ? record.max_persons_per_room.map((r) => ({ max_persons_per_room: r.max_persons_per_room, price: r.price }))
        : [emptyRoom(1), emptyRoom(2)],
  });
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const roomErrors = values.rooms.map((room, index) => {
    const guests = Number(room.max_persons_per_room);
    const duplicate = values.rooms.findIndex((r) => Number(r.max_persons_per_room) === guests) !== index;
    return {
      guests: !(Number.isInteger(guests) && guests >= 1) ? 'At least 1' : duplicate ? 'Duplicate' : '',
      price: room.price === '' || !(Number(room.price) >= 0) ? 'Enter a price' : '',
    };
  });

  const errors = {
    name: !values.name.trim() ? 'Hotel name is required' : '',
    cityId: !values.cityId ? 'Choose the city' : '',
    roomType: !values.roomType.trim() ? 'Room type is required' : '',
    address: !values.address.trim() ? 'Address is required' : '',
    rating: values.rating === '' || !(Number(values.rating) >= 0) ? 'Enter a number' : '',
    tripAdvisorRating:
      values.tripAdvisorRating === '' || !(Number(values.tripAdvisorRating) >= 0 && Number(values.tripAdvisorRating) <= 5)
        ? 'Between 0 and 5'
        : '',
    tripAdvisorReviews: !String(values.tripAdvisorReviews).trim() ? 'Required' : '',
    images: !values.images ? 'A hotel photo is required' : '',
    rooms: values.rooms.length === 0 ? 'Add at least one room rate' : '',
  };
  const hasErrors = Object.values(errors).some(Boolean) || roomErrors.some((r) => r.guests || r.price);
  const show = (field) => (touched ? errors[field] : '');

  const updateRoom = (index, field, value) =>
    setValues((v) => ({ ...v, rooms: v.rooms.map((r, i) => (i === index ? { ...r, [field]: value } : r)) }));
  const addRoom = () =>
    setValues((v) => {
      const next = Math.max(0, ...v.rooms.map((r) => Number(r.max_persons_per_room) || 0)) + 1;
      return { ...v, rooms: [...v.rooms, emptyRoom(next)] };
    });
  const removeRoom = (index) => setValues((v) => ({ ...v, rooms: v.rooms.filter((_, i) => i !== index) }));

  const handleSubmit = async () => {
    setTouched(true);
    if (hasErrors) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSubmitting(true);
    const common = {
      name: values.name.trim(),
      address: values.address.trim(),
      images: values.images,
      starts: Number(values.starts),
      included: values.included,
      trip_advisor_reviews: String(values.tripAdvisorReviews).trim(),
      rating: Math.round(Number(values.rating)),
      max_persons_per_room: values.rooms
        .map((r) => ({ max_persons_per_room: Number(r.max_persons_per_room), price: Number(r.price) }))
        .sort((a, b) => a.max_persons_per_room - b.max_persons_per_room),
      cityId: Number(values.cityId),
      roomType: values.roomType.trim(),
    };
    // The API names this field differently on create and update.
    const tripAdvisor = Math.round(Number(values.tripAdvisorRating));
    try {
      if (record) {
        await client.patch(`/hotel/${record.id}`, { ...common, trip_advisor_rating: tripAdvisor });
        onSaved('Hotel updated');
      } else {
        await client.post('/hotel', { ...common, trip_advisor: tripAdvisor });
        onSaved('Hotel added');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save hotel.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={record ? 'Edit hotel' : 'Add hotel'}
      subtitle="Hotels appear in packages for the selected city."
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
      maxWidth="md"
    >
      <Grid container spacing={2} sx={{ mt: 0 }}>
        <Grid item xs={12} md={7}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Hotel name"
                value={values.name}
                onChange={set('name')}
                error={Boolean(show('name'))}
                helperText={show('name')}
                required
                fullWidth
                autoFocus
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Autocomplete
                loading={citiesLoading}
                options={cities}
                getOptionLabel={(o) => o.name}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={cities.find((c) => c.id === values.cityId) || null}
                onChange={(_, city) => setValues((v) => ({ ...v, cityId: city ? city.id : null }))}
                renderInput={(params) => (
                  <TextField {...params} label="City" required error={Boolean(show('cityId'))} helperText={show('cityId')} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select label="Hotel class" value={values.starts} onChange={set('starts')} fullWidth required>
                {[1, 2, 3, 4, 5].map((n) => (
                  <MenuItem key={n} value={n} aria-label={`${n}-star`}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Rating value={n} readOnly size="small" max={n} aria-hidden />
                      <span>{n}-star</span>
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Room type"
                placeholder="e.g. Deluxe AC Room"
                value={values.roomType}
                onChange={set('roomType')}
                error={Boolean(show('roomType'))}
                helperText={show('roomType')}
                required
                fullWidth
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Address"
                value={values.address}
                onChange={set('address')}
                error={Boolean(show('address'))}
                helperText={show('address')}
                required
                fullWidth
                multiline
                minRows={2}
              />
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} md={5}>
          <ImageUpload
            label="Hotel photo"
            required
            value={values.images}
            onChange={(images) => setValues((v) => ({ ...v, images }))}
            error={show('images')}
            height={190}
          />
        </Grid>

        <Grid item xs={12}>
          <Divider />
          <SectionTitle hint="Shown to travellers on the package page.">Ratings</SectionTitle>
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Guest rating"
            type="number"
            inputProps={{ min: 0, step: 1 }}
            value={values.rating}
            onChange={set('rating')}
            error={Boolean(show('rating'))}
            helperText={show('rating') || 'Whole number, e.g. 4'}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="TripAdvisor rating"
            type="number"
            inputProps={{ min: 0, max: 5, step: 1 }}
            value={values.tripAdvisorRating}
            onChange={set('tripAdvisorRating')}
            error={Boolean(show('tripAdvisorRating'))}
            helperText={show('tripAdvisorRating') || 'Out of 5'}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="TripAdvisor reviews"
            placeholder="e.g. 1,250 reviews"
            value={values.tripAdvisorReviews}
            onChange={set('tripAdvisorReviews')}
            error={Boolean(show('tripAdvisorReviews'))}
            helperText={show('tripAdvisorReviews')}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12}>
          <Autocomplete
            multiple
            disableCloseOnSelect
            loading={inclusionsLoading}
            options={inclusions}
            getOptionLabel={(o) => o.name}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={inclusions.filter((i) => values.included.includes(i.id))}
            onChange={(_, selected) => setValues((v) => ({ ...v, included: selected.map((i) => i.id) }))}
            renderOption={(props, o, { selected }) => (
              <CheckboxOption key={props.key} optionProps={props} selected={selected} label={o.name} />
            )}
            renderInput={(params) => (
              <TextField {...params} label="Inclusions" placeholder="Breakfast, Wi-Fi, …" helperText="Optional" />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Divider />
          <SectionTitle hint="Price per room per night by number of guests. The cheapest combination is used when pricing packages.">
            Room rates
          </SectionTitle>
          {show('rooms') && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {show('rooms')}
            </Alert>
          )}
          <Stack spacing={1.5} mt={1.5}>
            {values.rooms.map((room, index) => (
              <Stack key={index} direction="row" spacing={1.5} alignItems="flex-start">
                <TextField
                  label="Guests per room"
                  type="number"
                  inputProps={{ min: 1, step: 1 }}
                  value={room.max_persons_per_room}
                  onChange={(e) => updateRoom(index, 'max_persons_per_room', e.target.value)}
                  error={touched && Boolean(roomErrors[index].guests)}
                  helperText={touched ? roomErrors[index].guests : ''}
                  sx={{ width: 150 }}
                />
                <TextField
                  label="Price per night"
                  type="number"
                  inputProps={{ min: 0, step: 1 }}
                  value={room.price}
                  onChange={(e) => updateRoom(index, 'price', e.target.value)}
                  error={touched && Boolean(roomErrors[index].price)}
                  helperText={touched ? roomErrors[index].price : ''}
                  InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                  sx={{ flex: 1, maxWidth: 240 }}
                />
                <Tooltip title="Remove rate">
                  <span>
                    <IconButton onClick={() => removeRoom(index)} disabled={values.rooms.length === 1} sx={{ mt: 0.25 }}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            ))}
            <Box>
              <Button size="small" startIcon={<AddIcon />} onClick={addRoom}>
                Add room rate
              </Button>
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </FormDialog>
  );
}

function useCityNames() {
  const { options } = useOptions('/citys', pick.cities);
  return useMemo(() => new Map(options.map((c) => [c.id, c.name])), [options]);
}

export default function Hotels() {
  const cityNames = useCityNames();

  const columns = [
    {
      key: 'name',
      label: 'Hotel',
      render: (row) => <Thumb src={row.images} title={row.name} subtitle={cityNames.get(row.city_id) || ''} />,
    },
    {
      key: 'starts',
      label: 'Class',
      width: 130,
      render: (row) => <Rating value={Number(row.starts) || 0} readOnly size="small" />,
    },
    { key: 'roomType', label: 'Room type', render: (row) => row.roomType || '—' },
    {
      key: 'price',
      label: 'From',
      width: 110,
      render: (row) => {
        const prices = (row.max_persons_per_room || []).map((r) => Number(r.price)).filter(Number.isFinite);
        return prices.length ? formatCurrency(Math.min(...prices)) : '—';
      },
    },
  ];

  return (
    <ResourcePage
      title="Hotels"
      singular="Hotel"
      description="Stays offered in each city, with room rates used to price packages."
      endpoint="/hotel"
      pickRows={pick.hotels}
      columns={columns}
      FormComponent={HotelForm}
      statusEndpoint={(row) => `/hotel/${row.id}`}
      deleteEndpoint={(row) => `/hotel/${row.id}`}
      deleteWarning="Packages that include this hotel will no longer offer it."
    />
  );
}
