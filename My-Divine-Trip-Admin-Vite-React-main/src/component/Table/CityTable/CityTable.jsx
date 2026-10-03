import * as React from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import axiosInstance from '../../../axios/axios';

const columns = [
  { id: 'name', label: 'Name', minWidth: 100 },
  { id: 'code', label: 'Code', minWidth: 100 },
  { id: 'image', label: 'Image', minWidth: 100 },
  { id: 'isPopularDestinations', label: 'Is Popular Destinations', minWidth: 100 },
  { id: 'action', label: 'Action', minWidth: 100 },
];

export default function StickyHeadTable({ counts, data, page, rowsPerPage, onPageChange, onRowsPerPageChange }) {
  const [rows, setRows] = React.useState(data);

  const updateRow = async (id, key, value) => {
    try {
      await axiosInstance.patch(`/citys/${id}`, { [key]: value });
      console.log('Data updated successfully');
    } catch (error) {
      console.error('Failed to update data:', error);
    }
  };

  const uploadImage = async (file, row) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axiosInstance.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const imageUrl = response.upload.fileUrl; // Assuming the API returns the image URL in this field
      if (imageUrl) {
        updateRow(row.id, 'image', imageUrl);
        const newRows = rows.map((r) =>
          r.code === row.code ? { ...r, image: file, imageUrl } : r
        );
        setRows(newRows);
      }
    } catch (error) {
      console.error('Failed to upload image:', error);
    }
  };

  const handleChange = (event, row, key) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, [key]: event.target.value } : r
    );
    setRows(newRows);
  };

  const handleKeyDown = (event, row, key) => {
    if (event.key === 'Enter') {
      updateRow(row.id, key, event.target.value);
    }
  };

  const handleSelectChange = (event, row, key) => {
    handleChange(event, row, key);
    updateRow(row.id, key, event.target.value);
  };

  const handlePopularChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, isPopularDestinations: event.target.checked } : r
    );
    setRows(newRows);
    updateRow(row.id, 'isPopularDestinations', event.target.checked);
  };

  const handleImageChange = (event, row) => {
    const file = event.target.files[0];
    if (file) {
      uploadImage(file, row);
    }
  };

  React.useEffect(() => {
    setRows(data);
  }, [data]);

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: "65vh" }}>
        <Table stickyHeader aria-label="sticky table">
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.id} align={column.align} style={{ minWidth: column.minWidth }}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          {rows.length > 0 && (
            <TableBody>
              {rows.map((row) => {
                return (
                  <TableRow hover role="checkbox" tabIndex={-1} key={row.code}>
                    {columns.map((column) => {
                      const value = row[column.id];
                      return (
                        <TableCell size='small' key={column.id} align={column.align}>
                          {column.id === 'name' ? (
                            <TextField
                              size='small'
                              defaultValue={value}
                              onChange={(event) => handleChange(event, row, 'name')}
                              onKeyDown={(event) => handleKeyDown(event, row, 'name')}
                            />
                          ) : column.id === 'code' ? (
                            <TextField
                              size='small'
                              defaultValue={value}
                              onChange={(event) => handleChange(event, row, 'code')}
                              onKeyDown={(event) => handleKeyDown(event, row, 'code')}
                            />
                          ) : column.id === 'image' ? (
                            <>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(event) => handleImageChange(event, row)}
                                style={{ display: 'block', marginBottom: '5px' }}
                              />
                              {row.imageUrl && (
                                <img
                                  src={row.imageUrl}
                                  alt="Preview"
                                  style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                />
                              )}
                            </>
                          ) : column.id === 'isPopularDestinations' ? (
                            <Checkbox
                              checked={value}
                              onChange={(event) => handlePopularChange(event, row)}
                              inputProps={{ 'aria-label': 'primary checkbox' }}
                            />
                          ) : column.id === 'action' ? (
                            <Select
                              size='small'
                              sx={{ maxWidth: "200px" }}
                              value={value || 'Active'} // Set default value to "Active"
                              onChange={(event) => handleSelectChange(event, row, 'action')}
                            >
                              <MenuItem value="Active">Active</MenuItem>
                              <MenuItem value="Inactive">Inactive</MenuItem>
                              <MenuItem value="Delete">Delete</MenuItem>
                            </Select>
                          ) : (
                            <>{row[column.id]}</>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          )}
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 25, 100]}
        component="div"
        count={counts}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    </Paper>
  );
}
