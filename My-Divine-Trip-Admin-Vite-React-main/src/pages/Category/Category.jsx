import { useEffect, useState, useCallback } from 'react';
import * as style from './Category.module.css';
import { TextField, Autocomplete } from '@mui/material';
import axiosInstance from '../../axios/axios';
import BasicCityTable from '../../component/Table/CategoryTable/CategoryTable';
import CategoryModal from '../../component/Modal/CategoryModal/CategoryModal';
import Header from '../../component/Header/Header';

// Updated action options
const actionOptions = [
  { title: "Active", value: "Active" },
  { title: "Inactive", value: "Inactive" },
  { title: "Delete", value: "Delete" }
];

export default function Category() {
  const [data, setData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const getCategory = useCallback(async (filters = {}) => {
    try {
      // Clean up filters to remove empty values
      if (!filters.action) delete filters.action;
      if (!filters.name) delete filters.name;
      const {  Category: { count, rows  } } = await axiosInstance.get("/category", {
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
    getCategory({ name: searchQuery, action: actionValue });
  }, [searchQuery, getCategory]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Enter') {
      getCategory({ name: searchQuery, action: selectedAction });
    }
  }, [searchQuery, selectedAction, getCategory]);

  useEffect(() => {
    getCategory({ name: searchQuery, action: selectedAction });
  }, [page, rowsPerPage, selectedAction, getCategory]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <CategoryModal onSuccess={() => getCategory({ name: searchQuery, action: selectedAction })} />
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
              value={actionOptions.find(option => option.value === selectedAction) || null}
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
