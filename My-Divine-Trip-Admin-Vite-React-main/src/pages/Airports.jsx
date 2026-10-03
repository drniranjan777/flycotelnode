import { useState } from 'react';
import { Autocomplete, Chip, Grid, Stack, TextField } from '@mui/material';
import { toast } from 'react-toastify';
import ResourcePage from '../components/common/ResourcePage';
import FormDialog from '../components/common/FormDialog';
import client, { getErrorMessage } from '../api/client';
import useOptions, { pick } from '../hooks/useOptions';
import CheckboxOption from '../components/common/CheckboxOption';

function AirportForm({ open, record, onClose, onSaved }) {
  const { options: cities, loading: citiesLoading } = useOptions('/citys', pick.cities);
  const [values, setValues] = useState({
    name: record?.name || '',
    address: record?.address || '',
    cityIds: (record?.cities || []).map((c) => c.id),
  });
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const errors = {
    name: !values.name.trim() ? 'Airport name is required' : '',
    address: !values.address.trim() ? 'Address is required' : '',
    cityIds: values.cityIds.length === 0 ? 'Select at least one city this airport serves' : '',
  };
  const show = (field) => (touched ? errors[field] : '');

  const handleSubmit = async () => {
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    setSubmitting(true);
    const payload = { name: values.name.trim(), address: values.address.trim(), cityIds: values.cityIds };
    try {
      if (record) {
        await client.patch(`/air/${record.id}`, payload);
        onSaved('Airport updated');
      } else {
        await client.post('/air', payload);
        onSaved('Airport added');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save airport.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={record ? 'Edit airport' : 'Add airport'}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <Grid container spacing={2} sx={{ mt: 0 }}>
        <Grid item xs={12}>
          <TextField
            label="Airport name"
            placeholder="e.g. Tirupati International Airport"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            error={Boolean(show('name'))}
            helperText={show('name')}
            required
            fullWidth
            autoFocus
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Address"
            value={values.address}
            onChange={(e) => setValues((v) => ({ ...v, address: e.target.value }))}
            error={Boolean(show('address'))}
            helperText={show('address')}
            required
            fullWidth
            multiline
            minRows={2}
          />
        </Grid>
        <Grid item xs={12}>
          <Autocomplete
            multiple
            disableCloseOnSelect
            loading={citiesLoading}
            options={cities}
            getOptionLabel={(o) => `${o.name}${o.code ? ` (${o.code})` : ''}`}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={cities.filter((c) => values.cityIds.includes(c.id))}
            onChange={(_, selected) => setValues((v) => ({ ...v, cityIds: selected.map((c) => c.id) }))}
            renderOption={(props, o, { selected }) => (
              <CheckboxOption key={props.key} optionProps={props} selected={selected} label={`${o.name}${o.code ? ` (${o.code})` : ''}`} />
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Cities served"
                placeholder={values.cityIds.length ? '' : 'Select cities'}
                required
                error={Boolean(show('cityIds'))}
                helperText={show('cityIds') || (!citiesLoading && cities.length === 0 ? 'Add a city first on the Cities page.' : '')}
              />
            )}
          />
        </Grid>
      </Grid>
    </FormDialog>
  );
}

const columns = [
  { key: 'name', label: 'Airport', render: (row) => <strong>{row.name}</strong> },
  { key: 'address', label: 'Address', maxWidth: 280, render: (row) => row.address || '—' },
  {
    key: 'cities',
    label: 'Cities served',
    render: (row) => (
      <Stack direction="row" gap={0.5} flexWrap="wrap">
        {(row.cities || []).map((c) => (
          <Chip key={c.id} label={c.name} size="small" variant="outlined" />
        ))}
      </Stack>
    ),
  },
];

export default function Airports() {
  return (
    <ResourcePage
      title="Airports"
      singular="Airport"
      description="Airports and the cities they serve, used for flight packages."
      endpoint="/air"
      pickRows={pick.airports}
      columns={columns}
      FormComponent={AirportForm}
      statusEndpoint={(row) => `/air/${row.id}`}
      deleteEndpoint={(row) => `/air/${row.id}`}
    />
  );
}
