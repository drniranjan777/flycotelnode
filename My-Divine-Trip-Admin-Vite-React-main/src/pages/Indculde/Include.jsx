import { useEffect, useState } from 'react';
import * as style from './Include.module.css';
import { TextField, Autocomplete } from '@mui/material';
import axiosInstance from '../../axios/axios';
import BasicCityTable from '../../component/Table/IncludeTable/IncludeTable';
import CityModal from '../../component/Modal/IncludeTable/IncludeModal';
import Header from '../../component/Header/Header';

const action = [
  { title: "Active", value: "Active" },
  { title: "Inactive", value: "Inactive" },
  { title: "Delete", value: "Delete" }
];

export default function Indculde() {
  const [data, setData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const getCab = async (filters = {}) => {
    if (!filters.action) delete filters.action;
    if (!filters.name) delete filters.name;
    const { indculde: { count, rows } } = await axiosInstance.get("/includeds", {
      params: {
        ...filters,
        limit: rowsPerPage,
        page: page + 1,
      },
    });
    setCounts(count);
    setData(rows);
  };

  const handleValueChange = (event, newValue) => {
    setSelectedAction(newValue ? newValue.value : '');
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && searchQuery) {
      const filters = { name: searchQuery, action: selectedAction };
      getCab(filters);
    }
  };

  useEffect(() => {
    getCab({ name: searchQuery, action: selectedAction });
  }, [page, rowsPerPage, selectedAction]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <CityModal onSuccess={getCab} />
          </div>
          <div>
            <TextField
              id="standard-search"
              label="Search field"
              type="search"
              variant="standard"
              value={searchQuery}
              onKeyDown={handleKeyDown}
              onChange={handleSearchChange}
            />
          </div>
          <div>
            <Autocomplete
              sx={{ minWidth: "150px" }}
              id="size-small-standard"
              size="small"
              options={action}
              getOptionLabel={(option) => option.title}
              value={action.find(option => option.value === selectedAction) || null}
              onChange={handleValueChange}
              renderInput={(params) => (
                <TextField {...params} variant="standard" label="Action" />
              )}
            />
          </div>
        </div>
        <div className={style.table}>
          <BasicCityTable
            counts={counts}
            data={data}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => setRowsPerPage(+event.target.value)}
          />
        </div>
      </div>
    </>
  );
}
