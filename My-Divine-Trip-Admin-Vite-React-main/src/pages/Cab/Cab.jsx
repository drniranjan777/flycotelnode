import { useEffect, useState, useCallback } from 'react';
import * as style from './Cab.module.css';
import { TextField, Autocomplete } from '@mui/material';
import axiosInstance from '../../axios/axios';
import { toast } from "react-toastify";
import BasicCabTable from '../../component/Table/CabTable/CabTable';
import CabModal from '../../component/Modal/CabModal/CabModal';
import Header from '../../component/Header/Header';

const action = [
  { title: "Active", value: "Active" },
  { title: "Inactive", value: "Inactive" },
  { title: "Delete", value: "Delete" }
];

export default function Cab() {
  const [data, setData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState(action[0].value);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const getCabs = useCallback(async (filters = {}) => {
    try {
      if (!filters.action) delete filters.action;
      if (!filters.name) delete filters.name;
      const { cabs: { count, rows } } = await axiosInstance.get("/cabs", {
        params: {
          ...filters,
          limit: rowsPerPage,
          page: page + 1,
        },
      });

      setCounts(count);
      setData(rows);
    } catch (error) {
      toast.error("Failed to fetch data");
    }
  }, [page, rowsPerPage]);

  const handleValueChange = useCallback((event, newValue) => {
    setSelectedAction(newValue.value);
    getCabs({ action: newValue.value, name: searchQuery });
  }, [searchQuery, getCabs]);

  const handleSearchChange = useCallback((event) => {
    setSearchQuery(event.target.value);
  }, []);

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Enter' && searchQuery) {
      getCabs({ name: searchQuery, action: selectedAction });
    }
  }, [searchQuery, selectedAction, getCabs]);

  useEffect(() => {
    getCabs();
  }, [page, rowsPerPage, getCabs]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <CabModal onSuccess={getCabs} />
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
              onChange={handleValueChange}
              renderInput={(params) => (
                <TextField {...params} variant="standard" label="Action" />
              )}
            />
          </div>
        </div>
        <div className={style.table}>
          <BasicCabTable
            counts={counts}
            data={data}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => setRowsPerPage(+event.target.value)}
            getCabs={getCabs}
          />
        </div>
      </div>
    </>
  );
}