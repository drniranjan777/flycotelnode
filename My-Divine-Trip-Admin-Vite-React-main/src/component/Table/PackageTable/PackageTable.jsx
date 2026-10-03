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
import Button from '@mui/material/Button';


const columns = [
  { id: 'name', label: 'Name', minWidth: 100 },
  { id: 'cities', label: 'Cities', minWidth: 100 },
  { id: 'day', label: 'Day', minWidth: 100 },
  { id: 'night', label: 'Night', minWidth: 100 },
  { id: 'flightIncluded', label: 'Flight Included', minWidth: 100 },
  { id: 'flightStops', label: 'Flight Stops', minWidth: 100 },
  { id: 'overview', label: 'Description', minWidth: 100 },
  { id: 'edit', label: 'Edit', minWidth: 100 },
  { id: 'delete', label: 'Delete', minWidth: 100 },
];

export default function PackageTable({ counts, data, page, rowsPerPage, onPageChange, onRowsPerPageChange, onEditClick, onDeleteClick }) {
  const [rows, setRows] = React.useState(data);

  const handleIsoCodeChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, code: event.target.value } : r
    );
    setRows(newRows);
  };

  const handleNameChange = (event, row) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, name: event.target.value } : r
    );
    setRows(newRows);
  };

  let checkInputType = [];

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
                  <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                    {columns.map((column) => {
                      const value = row[column.id];
                      return (
                        <TableCell size='small' key={column.id} align={column.align}>
                          {checkInputType.includes(column.label) ? (
                            <TextField size='small' defaultValue={value} onChange={(event) => handleNameChange(event, row)} />
                          ) : column.id === 'action' ? (
                            <Select
                              size='small'
                              sx={{ maxWidth: "200px" }}
                              value={value}
                              onChange={(event) => handleIsoCodeChange(event, row)}
                            >
                              {data.map((option) => (
                                <MenuItem key={option.action} value={option.action}>
                                  {option.action}
                                </MenuItem>
                              ))}
                            </Select>
                          ) : column.id === 'name' ? (
                            <p>{value}</p>
                          ) : column.id === 'flightIncluded' ? (
                            <p>{value ? "yes" : "no"}</p>
                          ) : column.id === 'cities' ? (
                            <p>{value.map((item) => item.cityId.name + ", ")}</p>
                          ) : column.id === 'edit' ? (
                            <Button size='small' variant="contained" onClick={() => onEditClick(row)}>Edit</Button>
                          )
                          : column.id === 'delete' ? (
                            <Button size='small' variant="contained" onClick={() => onDeleteClick(row)}>delete</Button>
                          ): (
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
