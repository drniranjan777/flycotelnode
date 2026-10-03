import { useState } from 'react';
import { FormControlLabel, Grid, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import ResourcePage from '../components/common/ResourcePage';
import FormDialog from '../components/common/FormDialog';
import ImageUpload from '../components/common/ImageUpload';
import Thumb from '../components/common/Thumb';
import client, { getErrorMessage } from '../api/client';
import { pick } from '../hooks/useOptions';

function CityForm({ open, record, onClose, onSaved }) {
  const [values, setValues] = useState({
    name: record?.name || '',
    code: record?.code || '',
    image: record?.image || '',
    isPopularDestinations: Boolean(record?.isPopularDestinations),
  });
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const errors = {
    name: !values.name.trim() ? 'City name is required' : '',
    code: !values.code.trim() ? 'City code is required' : '',
  };
  const show = (field) => (touched ? errors[field] : '');

  const handleSubmit = async () => {
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    setSubmitting(true);
    const payload = {
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      isPopularDestinations: values.isPopularDestinations,
    };
    try {
      if (record) {
        // The API rejects an empty image on update, so only send it when set.
        if (values.image) payload.image = values.image;
        await client.patch(`/citys/${record.id}`, payload);
        onSaved('City updated');
      } else {
        await client.post('/citys', { ...payload, image: values.image || '' });
        onSaved('City added');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save city.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={record ? 'Edit city' : 'Add city'}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <Grid container spacing={2} sx={{ mt: 0 }}>
        <Grid item xs={12} sm={8}>
          <TextField
            label="City name"
            placeholder="e.g. Tirupati"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            error={Boolean(show('name'))}
            helperText={show('name')}
            required
            fullWidth
            autoFocus
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="City code"
            placeholder="e.g. TIR"
            value={values.code}
            onChange={(e) => setValues((v) => ({ ...v, code: e.target.value.toUpperCase() }))}
            error={Boolean(show('code'))}
            helperText={show('code') || 'Airport / IATA code'}
            inputProps={{ maxLength: 10 }}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12}>
          <ImageUpload label="City photo" value={values.image} onChange={(image) => setValues((v) => ({ ...v, image }))} />
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Switch
                checked={values.isPopularDestinations}
                onChange={(e) => setValues((v) => ({ ...v, isPopularDestinations: e.target.checked }))}
              />
            }
            label={
              <Stack>
                <Typography variant="body2" fontWeight={600}>
                  Popular destination
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Shown in the “Popular destinations” section of the website
                </Typography>
              </Stack>
            }
          />
        </Grid>
      </Grid>
    </FormDialog>
  );
}

function PopularToggle({ row }) {
  const [checked, setChecked] = useState(Boolean(row.isPopularDestinations));
  const toggle = async (e) => {
    e.stopPropagation();
    const next = !checked;
    setChecked(next);
    try {
      await client.patch(`/citys/${row.id}`, { isPopularDestinations: next });
      toast.success(next ? `${row.name} marked as popular` : `${row.name} removed from popular`);
    } catch (err) {
      setChecked(!next);
      toast.error(getErrorMessage(err, 'Could not update city.'));
    }
  };
  return (
    <Tooltip title={checked ? 'Remove from popular destinations' : 'Mark as popular destination'}>
      <Switch size="small" checked={checked} onClick={toggle} />
    </Tooltip>
  );
}

const columns = [
  { key: 'name', label: 'City', render: (row) => <Thumb src={row.image} title={row.name} /> },
  { key: 'code', label: 'Code', width: 110, render: (row) => <strong>{row.code}</strong> },
  { key: 'isPopularDestinations', label: 'Popular', width: 110, render: (row) => <PopularToggle key={`${row.id}-${row.isPopularDestinations}`} row={row} /> },
];

export default function Cities() {
  const [popularOnly, setPopularOnly] = useState(false);
  return (
    <ResourcePage
      title="Cities"
      singular="City"
      description="Destinations used by packages, hotels and airports."
      endpoint="/citys"
      pickRows={pick.cities}
      columns={columns}
      FormComponent={CityForm}
      statusEndpoint={(row) => `/citys/${row.id}`}
      deleteEndpoint={(row) => `/citys/${row.id}`}
      deleteWarning={
        <strong>
          Every hotel in this city will also be deleted, and packages that visit it will show an unknown city. If you
          only want to hide it, switch it to Inactive instead.
        </strong>
      }
      extraParams={popularOnly ? { isPopular: true } : undefined}
      filters={
        <FormControlLabel
          control={<Switch size="small" checked={popularOnly} onChange={(e) => setPopularOnly(e.target.checked)} />}
          label="Popular only"
          sx={{ ml: { md: 1 } }}
        />
      }
    />
  );
}
