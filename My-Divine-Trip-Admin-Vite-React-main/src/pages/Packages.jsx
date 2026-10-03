import { Chip, Stack, Typography } from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import ResourcePage from '../components/common/ResourcePage';
import PackageForm from '../components/forms/PackageForm';
import Thumb from '../components/common/Thumb';
import { pick } from '../hooks/useOptions';
import { PACKAGE_TYPES } from '../utils/format';

const typeName = (id) => PACKAGE_TYPES.find((t) => t.id === Number(id))?.name || '';

const columns = [
  {
    key: 'name',
    label: 'Package',
    minWidth: 240,
    render: (row) => <Thumb src={row.images} title={row.name} subtitle={typeName(row.packageType)} />,
  },
  {
    key: 'cities',
    label: 'Route',
    render: (row) => (
      <Typography variant="body2" color="text.secondary">
        {(row.cities || []).map((c) => c.cityId?.name).filter(Boolean).join(' → ') || '—'}
      </Typography>
    ),
  },
  {
    key: 'duration',
    label: 'Duration',
    width: 110,
    render: (row) => (
      <strong>
        {row.day}D / {row.night}N
      </strong>
    ),
  },
  {
    key: 'flightIncluded',
    label: 'Flights',
    width: 110,
    render: (row) =>
      row.flightIncluded ? (
        <Chip icon={<FlightIcon />} label="Included" size="small" color="primary" variant="outlined" />
      ) : (
        <Chip label="No" size="small" variant="outlined" />
      ),
  },
  {
    key: 'categoryId',
    label: 'Categories',
    render: (row) => (
      <Stack direction="row" gap={0.5} flexWrap="wrap">
        {(row.categoryId || []).map((c) => (
          <Chip key={c.id} label={c.name} size="small" />
        ))}
      </Stack>
    ),
  },
];

export default function Packages() {
  return (
    <ResourcePage
      title="Packages"
      singular="Package"
      description="Tour packages sold on the website."
      endpoint="/package"
      pickRows={pick.packages}
      columns={columns}
      FormComponent={PackageForm}
      deleteEndpoint={(row) => `/package/${row.id}`}
      deleteWarning="It will be removed from the website immediately."
    />
  );
}
