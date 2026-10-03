import { useState } from 'react';
import { TextField } from '@mui/material';
import { toast } from 'react-toastify';
import FormDialog from '../common/FormDialog';
import client, { getErrorMessage } from '../../api/client';

// Add/edit form for resources that only have a name (categories, inclusions).
export default function NameForm({ open, record, onClose, onSaved, endpoint, singular, placeholder }) {
  const [name, setName] = useState(record?.name || '');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const error = touched && !name.trim() ? 'Name is required' : '';

  const handleSubmit = async () => {
    setTouched(true);
    const value = name.trim();
    if (!value) return;
    setSubmitting(true);
    try {
      if (record) {
        await client.patch(`${endpoint}/${record.id}`, { name: value });
        onSaved(`${singular} updated`);
      } else {
        await client.post(endpoint, { name: value });
        onSaved(`${singular} added`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, `Could not save ${singular.toLowerCase()}.`));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={record ? `Edit ${singular.toLowerCase()}` : `Add ${singular.toLowerCase()}`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
      maxWidth="xs"
    >
      <TextField
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setTouched(true)}
        placeholder={placeholder}
        error={Boolean(error)}
        helperText={error}
        required
        fullWidth
        autoFocus
        sx={{ mt: 1 }}
      />
    </FormDialog>
  );
}
