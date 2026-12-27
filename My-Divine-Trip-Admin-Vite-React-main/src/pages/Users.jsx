import { useState } from 'react';
import { Grid, IconButton, InputAdornment, TextField } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { toast } from 'react-toastify';
import ResourcePage from '../components/common/ResourcePage';
import FormDialog from '../components/common/FormDialog';
import Thumb from '../components/common/Thumb';
import client, { getErrorMessage } from '../api/client';
import { pick } from '../hooks/useOptions';
import { formatDate } from '../utils/format';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function passwordProblem(value) {
  if (value.length < 8) return 'At least 8 characters';
  if (!/\d/.test(value) || !/[a-zA-Z]/.test(value)) return 'Must include a letter and a number';
  return '';
}

function UserForm({ open, record, onClose, onSaved }) {
  const [values, setValues] = useState({ name: record?.name || '', email: record?.email || '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const errors = {
    name: !values.name.trim() ? 'Name is required' : '',
    email: !EMAIL_RE.test(values.email.trim()) ? 'Enter a valid email address' : '',
    // Password is required for new users and optional when editing.
    password: record && !values.password ? '' : passwordProblem(values.password),
  };
  const show = (field) => (touched ? errors[field] : '');

  const handleSubmit = async () => {
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    setSubmitting(true);
    const name = values.name.trim();
    const email = values.email.trim().toLowerCase();
    try {
      if (record) {
        const payload = { name };
        // The API rejects re-sending an unchanged email as a duplicate.
        if (email !== String(record.email).toLowerCase()) payload.email = email;
        if (values.password) payload.password = values.password;
        await client.patch(`/users/${record.id}`, payload);
        onSaved('User updated');
      } else {
        await client.post('/auth/register', { name, email, password: values.password });
        onSaved('User added');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save user.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={record ? 'Edit user' : 'Add user'}
      subtitle={record ? 'Leave the password empty to keep the current one.' : 'The user can sign in to the website, but not to this panel.'}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <Grid container spacing={2} sx={{ mt: 0 }}>
        <Grid item xs={12}>
          <TextField
            label="Full name"
            value={values.name}
            onChange={set('name')}
            error={Boolean(show('name'))}
            helperText={show('name')}
            required
            fullWidth
            autoFocus
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Email address"
            type="email"
            value={values.email}
            onChange={set('email')}
            error={Boolean(show('email'))}
            helperText={show('email')}
            required
            fullWidth
            autoComplete="off"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label={record ? 'New password' : 'Password'}
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            onChange={set('password')}
            error={Boolean(show('password'))}
            helperText={show('password') || 'At least 8 characters, with a letter and a number'}
            required={!record}
            fullWidth
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((v) => !v)}
                    edge="end"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>
      </Grid>
    </FormDialog>
  );
}

const columns = [
  { key: 'name', label: 'User', render: (row) => <Thumb variant="circular" title={row.name} subtitle={row.email} /> },
  { key: 'created_date_time', label: 'Joined', width: 160, render: (row) => formatDate(row.created_date_time) },
];

export default function Users() {
  return (
    <ResourcePage
      title="Users"
      singular="User"
      description="Everyone with an account on the website."
      endpoint="/users"
      pickRows={pick.users}
      columns={columns}
      FormComponent={UserForm}
      searchParam="search"
      searchPlaceholder="Search by name or email"
      sortParams={{}}
      deleteEndpoint={(row) => `/users/${row.id}`}
      deleteWarning="They will no longer be able to sign in."
    />
  );
}
