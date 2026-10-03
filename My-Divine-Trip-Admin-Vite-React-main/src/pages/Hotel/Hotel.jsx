import { useEffect, useState } from 'react';
import * as style from './Hotel.module.css';
import { TextField, Autocomplete, Button } from '@mui/material';
import axiosInstance from '../../axios/axios';
import BasicCityTable from '../../component/Table/HotelTable/HotelTable';
import HotelModal from '../../component/Modal/HotelModal/HotelModal';
import EditHotelModal from '../../component/Modal/HotelModal/EditHotelModal'; // Import the new Edit Modal
import Header from '../../component/Header/Header';

const actionOptions = [
  { title: "Active", value: "Active" },
  { title: "Inactive", value: "Inactive" },
  { title: "Delete", value: "Delete" }
];

export default function Hotel() {
  const [data, setData] = useState([]);
  const [cityData, setCityData] = useState([]);
  const [indculdeData, setIndculdeData] = useState([]);
  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRow, setSelectedRow] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const getHotel = async (filters = {}) => {
    if (!filters.action) delete filters.action;
    if (!filters.name) delete filters.name;
    const { hotel: { count, rows } } = await axiosInstance.get("/hotel", {
      params: {
        ...filters,
        limit: rowsPerPage,
        page: page + 1,
      },
    });
    const { city } = await axiosInstance.get("/citys");
    const { indculde } = await axiosInstance.get("/includeds");
    setIndculdeData(indculde.rows);
    setCityData(city.rows);
    setCounts(count);
    setData(rows);
  };

  const handleValueChange = (event, newValue) => {
    setSelectedAction(newValue ? newValue.value : '');
    const filters = { name: searchQuery, action: newValue ? newValue.value : '' };
    getHotel(filters);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && searchQuery) {
      const filters = { name: searchQuery, action: selectedAction };
      getHotel(filters);
    }
  };

  const handleAddClick = () => {
    setIsAddModalOpen(true);
  };

  const handleAddModalClose = () => {
    setIsAddModalOpen(false);
  };

  const handleEditClick = (row) => {
    setSelectedRow(row);
    setIsEditModalOpen(true);
  };

  const handleEditModalClose = () => {
    setSelectedRow(null);
    setIsEditModalOpen(false);
  };

  useEffect(() => {
    getHotel({ name: searchQuery, action: selectedAction });
  }, [page, rowsPerPage, selectedAction]);

  return (
    <>
      <Header />
      <div className={style.container}>
        <div className={style.filterComponent}>
          <div className={style.add}>
            <HotelModal
              onSuccess={getHotel}
              cityData={cityData}
              indculdeData={indculdeData}
              isOpen={isAddModalOpen}
              onClose={handleAddModalClose}
            />
            <EditHotelModal
              onSuccess={getHotel}
              cityData={cityData}
              indculdeData={indculdeData}
              isOpen={isEditModalOpen}
              onClose={handleEditModalClose}
              initialValues={selectedRow}
            />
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
            onEditClick={handleEditClick}
          />
        </div>
      </div>
    </>
  );
}
