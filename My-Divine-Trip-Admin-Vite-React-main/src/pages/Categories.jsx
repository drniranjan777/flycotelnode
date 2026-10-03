import ResourcePage from '../components/common/ResourcePage';
import NameForm from '../components/forms/NameForm';
import { pick } from '../hooks/useOptions';
import { formatDate } from '../utils/format';

const CategoryForm = (props) => (
  <NameForm {...props} endpoint="/category" singular="Category" placeholder="e.g. Pilgrimage, Family, Honeymoon" />
);

const columns = [
  { key: 'name', label: 'Name', render: (row) => <strong>{row.name}</strong> },
  { key: 'created_date_time', label: 'Created', width: 160, render: (row) => formatDate(row.created_date_time) },
];

export default function Categories() {
  return (
    <ResourcePage
      title="Categories"
      singular="Category"
      description="Group packages so travellers can browse by theme."
      endpoint="/category"
      pickRows={pick.categories}
      columns={columns}
      FormComponent={CategoryForm}
      statusEndpoint={(row) => `/category/${row.id}`}
      deleteEndpoint={(row) => `/category/${row.id}`}
      deleteWarning="Packages that use this category will no longer show it."
    />
  );
}
