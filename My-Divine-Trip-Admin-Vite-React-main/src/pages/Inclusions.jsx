import ResourcePage from '../components/common/ResourcePage';
import NameForm from '../components/forms/NameForm';
import { pick } from '../hooks/useOptions';
import { formatDate } from '../utils/format';

const InclusionForm = (props) => (
  <NameForm {...props} endpoint="/includeds" singular="Inclusion" placeholder="e.g. Breakfast, Darshan ticket, Wi-Fi" />
);

const columns = [
  { key: 'name', label: 'Name', render: (row) => <strong>{row.name}</strong> },
  { key: 'created_date_time', label: 'Created', width: 160, render: (row) => formatDate(row.created_date_time) },
];

export default function Inclusions() {
  return (
    <ResourcePage
      title="Inclusions"
      singular="Inclusion"
      description="Amenities and extras that hotels and packages can include."
      endpoint="/includeds"
      pickRows={pick.inclusions}
      columns={columns}
      FormComponent={InclusionForm}
      statusEndpoint={(row) => `/includeds/${row.id}`}
      deleteEndpoint={(row) => `/includeds/${row.id}`}
      deleteWarning="Hotels and packages that list this inclusion will no longer show it."
    />
  );
}
