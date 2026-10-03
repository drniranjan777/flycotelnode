import { useEffect, useState, useCallback } from 'react';
import * as style from './City.module.css';
import { TextField, Autocomplete, Checkbox, FormControlLabel } from '@mui/material';
import axiosInstance from '../../axios/axios';
import BasicCityTable from '../../component/Table/CityTable/CityTable';
import CityModal from '../../component/Modal/CityModal/CityModal';
import Header from '../../component/Header/Header';

const actionOptions = [
  { title: "Active", value: "Active" },
  { title: "Inactive", value: "Inactive" },
  { title: "Delete", value: "Delete" }
];

export default function City() {
  const [data, setData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState("");
  const [isPopular, setIsPopular] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const getCab = useCallback(async (filters = {}) => {
    try {
      if (!filters.action) delete filters.action;
      if (!filters.name) delete filters.name;
      if (!filters.isPopular) delete filters.isPopular;

      const { city: { count, rows } } = await axiosInstance.get("/citys", {
        params: {
          ...filters,
          limit: rowsPerPage,
          page: page + 1,
        },
      });
      setCounts(count);
      setData(rows);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  }, [page, rowsPerPage]);

  const handleValueChange = useCallback((event, newValue) => {
    const actionValue = newValue ? newValue.value : '';
    setSelectedAction(actionValue);
    getCab({ name: searchQuery, action: actionValue, isPopular });
  }, [searchQuery, isPopular, getCab]);

  const handleSearchChange = useCallback((event) => {
    setSearchQuery(event.target.value);
  }, []);

  const handleIsPopularChange = useCallback((event) => {
    setIsPopular(event.target.checked);
  }, []);

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Enter') {
      getCab({ name: searchQuery, action: selectedAction, isPopular });
    }
  }, [searchQuery, selectedAction, isPopular, getCab]);

  useEffect(() => {
    getCab({ name: searchQuery, action: selectedAction, isPopular });
  }, [page, rowsPerPage, searchQuery, selectedAction, isPopular, getCab]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <CityModal onSuccess={() => getCab({ name: searchQuery, action: selectedAction, isPopular })} />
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
          <div>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isPopular}
                  onChange={handleIsPopularChange}
                />
              }
              label="Is Popular Destinations"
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
