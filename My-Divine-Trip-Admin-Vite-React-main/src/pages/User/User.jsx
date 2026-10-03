import { useEffect, useState } from 'react';
import * as style from './User.module.css';
import { TextField, Autocomplete } from '@mui/material';
import axiosInstance from '../../axios/axios';
import BasicCityTable from '../../component/Table/UserTable/UserTable';
import UserModal from '../../component/Modal/UserModal/UserModal';
import Header from '../../component/Header/Header';

const action = [{ title: "active", value: "active" }];

export default function User() {
  const [data, setData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState(action[0].value);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const getCab = async (filters = {}) => {
    const { users: { count, rows } } = await axiosInstance.get("/users", {
      params: {
        ...filters,
        limit: rowsPerPage,
        page: page + 1,
      },
    });
    setCounts(count);
    setData(rows);
    console.log(rows);
  };

  const handleValueChange = (event, newValue) => {
    setSelectedAction(newValue.value);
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
    getCab();
  }, [page, rowsPerPage]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <UserModal onSuccess={getCab} />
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
              defaultValue={action[0]}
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
