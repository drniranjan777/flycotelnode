import { useEffect, useState, useCallback } from 'react';
import * as style from './AirPort.module.css';
import { TextField, Autocomplete } from '@mui/material';
import axiosInstance from '../../axios/axios';
import { toast } from "react-toastify";
import BasicAirPortTable from '../../component/Table/AirPortTable/AirPortTable';
import AirPortModal from '../../component/Modal/AirPortModal/AirPortModal';
import Header from '../../component/Header/Header';

const actionOptions = [
  { title: "Active", value: "Active" },
  { title: "Inactive", value: "Inactive" },
  { title: "Delete", value: "Delete" }
];

export default function AirPort() {
  const [data, setData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [cityData, setCityData] = useState([]);

  const getCabs = useCallback(async (filters = {}) => {
    try {
      if (!filters.action) delete filters.action;
      if (!filters.name) delete filters.name;

      const { airports: { count, rows } } = await axiosInstance.get("/air", {
        params: {
          ...filters,
          limit: rowsPerPage,
          page: page + 1,
        },
      });
      const city = await axiosInstance.get("/citys")
      setCityData(city.city.rows)
      setCounts(count);
      setData(rows);
    } catch (error) {
      toast.error("Failed to fetch data");
    }
  }, [page, rowsPerPage]);

  const handleValueChange = useCallback((event, newValue) => {
    setSelectedAction(newValue.value);
    getCabs({ name: searchQuery, action: newValue.value });
  }, [searchQuery, getCabs]);

  const handleSearchChange = useCallback((event) => {
    setSearchQuery(event.target.value);
  }, []);

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Enter' && searchQuery) {
      const filters = { name: searchQuery, action: selectedAction };
      getCabs(filters);
    }
  }, [searchQuery, selectedAction, getCabs]);

  useEffect(() => {
    getCabs({ name: searchQuery, action: selectedAction });
  }, [page, rowsPerPage, searchQuery, selectedAction, getCabs]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <AirPortModal onSuccess={getCabs} cityData={cityData} />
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
              options={actionOptions}
              getOptionLabel={(option) => option.title}
              value={actionOptions.find(option => option.value === selectedAction)}
              onChange={handleValueChange}
              renderInput={(params) => (
                <TextField {...params} variant="standard" label="Action" />
              )}
            />
          </div>
        </div>
        <div className={style.table}>
          <BasicAirPortTable
            counts={counts}
            data={data}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => setRowsPerPage(+event.target.value)}
            cities={cityData}
          />
        </div>
      </div>
    </>

  );
}
