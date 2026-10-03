import { useEffect, useState } from 'react';
import * as style from './Package.module.css';
import { TextField, Autocomplete } from '@mui/material';
import axiosInstance from '../../axios/axios';
import PackageTable from '../../component/Table/PackageTable/PackageTable';
import PackageModal from '../../component/Modal/PackageModal/PackageModal';
import EditPackageModal from '../../component/Modal/PackageModal/EditPackageModal';
import DeletePackageModal from '../../component/Modal/PackageModal/DeletePackageModal';
import Header from '../../component/Header/Header';

const action = [{ title: "active", value: "active" }];

export default function Package() {
  const [data, setData] = useState([]);
  const [cityData, setCityData] = useState([]);
  const [indculdeData, setindculdeData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  const [counts, setCounts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState(action[0].value);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedRow, setSelectedRow] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleEditClick = (row) => {
    setSelectedRow(row);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (row) => {
    setSelectedRow(row);
    setIsDeleteModalOpen(true);
  };

  const handleEditModalClose = () => {
    setSelectedRow(null);
    setIsEditModalOpen(false);
  };

  const handleDeleteModalClose = () => {
    setSelectedRow(null);
    setIsDeleteModalOpen(false);
  };

  const getCab = async (filters = {}) => {
    const { package: { count, rows } } = await axiosInstance.get("/package", {
      params: {
        ...filters,
        limit: rowsPerPage,
        page: page + 1,
      },
    });
    const { city } = await axiosInstance.get("/citys");
    const { indculde } = await axiosInstance.get("/includeds");
    const { Category } = await axiosInstance.get("/category")
    setindculdeData(indculde.rows)
    setCityData(city.rows)
    setCategoryData(Category.rows)
    setCounts(count);
    setData(rows);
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
            <PackageModal onSuccess={getCab} cityData={cityData} indculdeData={indculdeData} categoryData={categoryData} />
            <EditPackageModal
              onSuccess={getCab}
              cityData={cityData}
              indculdeData={indculdeData}
              categoryData={categoryData}
              isOpen={isEditModalOpen}
              onClose={handleEditModalClose}
              initialValues={selectedRow}
            />
            <DeletePackageModal
              onSuccess={getCab}
              isOpen={isDeleteModalOpen}
              onClose={handleDeleteModalClose}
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
        
        </div>
        <div className={style.table}>
          <PackageTable
            counts={counts}
            data={data}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => setRowsPerPage(+event.target.value)}
            onEditClick={handleEditClick}
            onDeleteClick={handleDeleteClick}
          />
        </div>
      </div>
    </>
  );
}
