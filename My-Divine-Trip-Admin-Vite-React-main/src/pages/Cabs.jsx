import { useState } from 'react';
import { Grid, MenuItem, TextField } from '@mui/material';
import { toast } from 'react-toastify';
import ResourcePage from '../components/common/ResourcePage';
import FormDialog from '../components/common/FormDialog';
import ImageUpload from '../components/common/ImageUpload';
import Thumb from '../components/common/Thumb';
import client, { getErrorMessage } from '../api/client';
import { pick } from '../hooks/useOptions';
import { CAB_TYPES } from '../utils/format';

const typeLabel = (type) => CAB_TYPES.find((t) => t.value === String(type).toLowerCase())?.label || type || '—';

function CabForm({ open, record, onClose, onSaved }) {
  const [values, setValues] = useState({
    name: record?.name || '',
    type: record?.type ? String(record.type).toLowerCase() : '',
    seats: record?.seats ?? '',
    image: record?.image || '',
  });
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const errors = {
    name: !values.name.trim() ? 'Name is required' : '',
    type: !values.type ? 'Choose a cab type' : '',
    seats: !(Number(values.seats) > 0) ? 'Seats must be at least 1' : '',
  };
  const show = (field) => (touched ? errors[field] : '');
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleTypeChange = (e) => {
    const type = e.target.value;
    const defaults = CAB_TYPES.find((t) => t.value === type);
    setValues((v) => ({ ...v, type, seats: defaults ? defaults.seats : v.seats }));
  };

  const handleSubmit = async () => {
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    setSubmitting(true);
    const payload = {
      name: values.name.trim(),
      type: values.type,
      seats: Number(values.seats),
      image: values.image || '',
    };
    try {
      if (record) {
        await client.patch(`/cabs/${record.id}`, payload);
        onSaved('Cab updated');
      } else {
        await client.post('/cabs', payload);
        onSaved('Cab added');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save cab.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={record ? 'Edit cab' : 'Add cab'}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <Grid container spacing={2} sx={{ mt: 0 }}>
        <Grid item xs={12}>
          <TextField
            label="Cab name"
            placeholder="e.g. Toyota Innova Crysta"
            value={values.name}
            onChange={set('name')}
            error={Boolean(show('name'))}
            helperText={show('name')}
            required
            fullWidth
            autoFocus
          />
        </Grid>
        <Grid item xs={12} sm={7}>
          <TextField
            select
            label="Cab type"
            value={values.type}
            onChange={handleTypeChange}
            error={Boolean(show('type'))}
            helperText={show('type') || 'Sets the default seat count'}
            required
            fullWidth
          >
            {CAB_TYPES.map((t) => (
              <MenuItem key={t.value} value={t.value}>
                {t.label} ({t.seats} seats)
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={5}>
          <TextField
            label="Seats"
            type="number"
            inputProps={{ min: 1 }}
            value={values.seats}
            onChange={set('seats')}
            error={Boolean(show('seats'))}
            helperText={show('seats')}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12}>
          <ImageUpload label="Cab photo" value={values.image} onChange={(image) => setValues((v) => ({ ...v, image }))} />
        </Grid>
      </Grid>
    </FormDialog>
  );
}

const columns = [
  { key: 'name', label: 'Cab', render: (row) => <Thumb src={row.image} title={row.name} /> },
  { key: 'type', label: 'Type', width: 170, render: (row) => typeLabel(row.type) },
  { key: 'seats', label: 'Seats', width: 90, align: 'center' },
];

export default function Cabs() {
  return (
    <ResourcePage
      title="Cabs"
      singular="Cab"
      description="Vehicles offered for local transport in packages."
      endpoint="/cabs"
      pickRows={pick.cabs}
      columns={columns}
      FormComponent={CabForm}
      statusEndpoint={(row) => `/cabs/${row.id}`}
      deleteEndpoint={(row) => `/cabs/${row.id}`}
      deleteWarning="Packages that offer this cab will lose it as an option."
    />
  );
}
