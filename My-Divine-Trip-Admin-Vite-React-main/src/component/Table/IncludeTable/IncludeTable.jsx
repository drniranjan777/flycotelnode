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

const columns = [
  { id: 'name', label: 'Name', minWidth: 100 },
  { id: 'action', label: 'Action', minWidth: 100 },
];

export default function StickyHeadTable({ counts, data, page, rowsPerPage, onPageChange, onRowsPerPageChange }) {
  const [rows, setRows] = React.useState(data);

  const handleSelectChange = async (event, row, field) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, [field]: event.target.value } : r
    );
    setRows(newRows);
    try {
      await axiosInstance.patch(`/includeds/${row.id}`, { [field]: event.target.value }); 
    } catch (error) {
      console.error("Error updating data:", error);
    }
  };

  const handleNameChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, name: event.target.value } : r
    );
    setRows(newRows);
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
          <TableBody>
            {rows.map((row) => (
              <TableRow hover role="checkbox" tabIndex={-1} key={row.code}>
                {columns.map((column) => {
                  const value = row[column.id];
                  return (
                    <TableCell size='small' key={column.id} align={column.align}>
                      {column.id === 'name' ? (
                        <TextField 
                          size='small' 
                          defaultValue={value} 
                          onChange={(event) => handleNameChange(event, row)} 
                        />
                      ) : column.id === 'action' ? (
                        <Select
                          size='small'
                          sx={{ maxWidth: "200px" }}
                          defaultValue={value || 'Active'}
                          onChange={(event) => handleSelectChange(event, row, 'action')}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="Inactive">Inactive</MenuItem>
                          <MenuItem value="Delete">Delete</MenuItem>
                        </Select>
                      ) : (
                        row[column.id]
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
