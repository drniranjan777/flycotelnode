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
import axiosInstance from '../../../axios/axios';
import { toast } from 'react-toastify';

const cabTypeOptions = {
  sedan: { label: 'Sedan', seats: 4 },
  suv: { label: 'SUV', seats: 7 },
  tempo: { label: 'Tempo', seats: 12 }
};

const columns = [
  { id: 'name', label: 'Name', minWidth: 100 },
  { id: 'type', label: 'Type', minWidth: 100 },
  { id: 'image', label: 'Image', minWidth: 100 },
  { id: 'action', label: 'Action', minWidth: 100 },
];

export default function StickyHeadTable({
  counts,
  data,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  getCabs
}) {
  const [rows, setRows] = React.useState(data);
  const [inputValue, setInputValue] = React.useState({ value: '', field: '', id: '' });

  const fetchData = async (id, field, value, showToast = true) => {
    try {
      let body = {};
      if (field) body[field] = value;
      if (Object.keys(body).length > 0) {
        await axiosInstance.patch(`/cabs/${id}`, body);
        if(showToast)  toast.success('Cab updated successfully');
      }
    } catch (error) {
      console.error('Error updating cab:', error);
      toast.error('Error updating cab');
    }
  };

  const handleInputChange = (event, row, columnId) => {
    const value = event.target.value;
    const newRows = rows.map((r) => (r.id === row.id ? { ...r, [columnId]: value } : r));
    setRows(newRows);
    if (columnId === 'name') {
      setInputValue({ value, field: columnId, id: row.id });
    }
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter') {
      fetchData(inputValue.id, inputValue.field, inputValue.value);
    }
  };

  const handleImageChange = async (event, row) => {
    const file = event.target.files[0];

    // console.log(file,'file test')
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadResponse = await axiosInstance.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const imageUrl = uploadResponse.upload.fileUrl;


      // console.log(imageUrl,'image')

      const newRows = rows.map((r) =>
        r.id === row.id ? { ...r, image: file, imageUrl } : r
      );
      setRows(newRows);
      
      await fetchData(row.id, "image", imageUrl,false);
      toast.success('Cab image updated successfully');
      await getCabs()
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Image upload failed');
    }
  };

  const handleActionChange = (event, row) => {
    const value = event.target.value;
    const newRows = rows.map((r) => (r.id === row.id ? { ...r, action: value } : r));
    setRows(newRows);
    fetchData(row.id, 'action', value);
  };

  const handleTypeChange = async (event, row) => {
    const selectedType = event.target.value;
    const seats = cabTypeOptions[selectedType]?.seats || '';

    const newRows = rows.map((r) =>
      r.id === row.id ? { ...r, type: selectedType } : r
    );
    setRows(newRows);

    try {
      await axiosInstance.patch(`/cabs/${row.id}`, {
        type: selectedType,
        seats: seats
      });
      toast.success('Cab type updated');
    } catch (error) {
      console.error('Error updating cab type:', error);
      toast.error('Failed to update cab type');
    }
  };

  React.useEffect(() => {
    setRows(data);
  }, [data]);

  // React.useEffect(() => {
  //   console.log(rows,'row')
  // },[rows])

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: '65vh' }}>
        <Table stickyHeader aria-label="cab table">
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.id} style={{ minWidth: column.minWidth }}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow hover key={row.id}>
                {columns.map((column) => {
                  const value = row[column.id];
                  return (
                    <TableCell key={column.id}>
                      {column.id === 'name' ? (
                        <TextField
                          size="small"
                          defaultValue={value}
                          onChange={(event) => handleInputChange(event, row, column.id)}
                          onKeyDown={handleInputKeyDown}
                        />
                      ) : column.id === 'type' ? (
                        <Select
                          size="small"
                          value={value || ''}
                          onChange={(event) => handleTypeChange(event, row)}
                          sx={{ minWidth: 120 }}
                        >
                          {Object.entries(cabTypeOptions).map(([key, option]) => (
                            <MenuItem key={key} value={key}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </Select>
                      ) : column.id === 'image' ? (
                        <>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(event) => handleImageChange(event, row)}
                            style={{ display: 'block', marginBottom: '5px' }}
                          />
                          {row.image && (
                            <img
                              src={row.image}
                              alt="Cab"
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            />
                          )}
                        </>
                      ) : column.id === 'action' ? (
                        <Select
                          size="small"
                          value={value || 'Active'}
                          onChange={(event) => handleActionChange(event, row)}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="Inactive">Inactive</MenuItem>
                          <MenuItem value="Delete">Delete</MenuItem>
                        </Select>
                      ) : (
                        value
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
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
