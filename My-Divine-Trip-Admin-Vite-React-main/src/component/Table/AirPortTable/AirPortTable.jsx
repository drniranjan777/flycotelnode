import * as React from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import Checkbox from '@mui/material/Checkbox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { Box, MenuItem, Select } from '@mui/material';

const columns = [
  { id: 'name', label: 'Name', minWidth: 100 },
  { id: 'address', label: 'Address', minWidth: 100 },
  { id: 'cities', label: 'Cities', minWidth: 100 },
  { id: 'action', label: 'Action', minWidth: 100 },
];

export default function StickyHeadTable({ counts, data, page, rowsPerPage, onPageChange, onRowsPerPageChange, cities }) {
  const [rows, setRows] = React.useState(data);

  const handleNameChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.id === row.id ? { ...r, name: event.target.value } : r
    );
    setRows(newRows);
  };

  const handleAddressChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.id === row.id ? { ...r, address: event.target.value } : r
    );
    setRows(newRows);
  };

  const handleCityChange = (event, newValue, row) => {
    const newRows = rows.map((r) =>
      r.id === row.id ? { ...r, cities: newValue.map(city => city.name) } : r
    );
    setRows(newRows);
  };

  const handleActionChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.id === row.id ? { ...r, action: event.target.value } : r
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
          {rows.length > 0 && (
            <TableBody>
              {rows.map((row) => (
                <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                  {columns.map((column) => {
                    const value = row[column.id];
                    return (
                      <TableCell size='small' key={column.id} align={column.align}>
                        {column.id === 'name' ? (
                          <TextField size='small' sx={{ minWidth: "100%" }} multiline
                            maxRows={4}
                            fullWidth value={value} onChange={(event) => handleNameChange(event, row)} />
                        ) : column.id === 'address' ? (
                          <TextField size='small' multiline
                            maxRows={4}
                            fullWidth value={value} sx={{ minWidth: "100%" }} onChange={(event) => handleAddressChange(event, row)} />
                        ) : column.id === 'cities' ? (
                          <Autocomplete
                            multiple
                            size='small'
                            options={cities}
                            getOptionLabel={(option) => option.name}
                            defaultValue={cities.filter(city => row.cities?.some(c => c.id === city.id))}
                            onChange={(event, newValue) => handleCityChange(event, newValue, row)}
                            disableCloseOnSelect
                            renderOption={(props, option, { selected }) => (
                              <li {...props}>
                                <Checkbox
                                  icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
                                  checkedIcon={<CheckBoxIcon fontSize="small" />}
                                  style={{ marginRight: 8 }}
                                  checked={selected}
                                />
                                {option.name}
                              </li>
                            )}
                            renderInput={(params) => (
                              <TextField {...params} label="Cities" placeholder="Select cities" />
                            )}
                          />
                        ) : column.id === 'action' ? (
                          <Select
                            size="small"
                            sx={{ maxWidth: '200px' }}
                            value={value || 'Active'} // Set default value to "Active"
                            onChange={(event) => handleActionChange(event, row)}
                          >
                            <MenuItem value="Active">Active</MenuItem>
                            <MenuItem value="Inactive">Inactive</MenuItem>
                            <MenuItem value="Delete">Delete</MenuItem>
                          </Select>
                        ) : (
                          <>{value}</>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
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
