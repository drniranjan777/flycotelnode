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
  { id: 'address', label: 'Address', minWidth: 100 },
  { id: 'rating', label: 'Rating', minWidth: 100 },
  { id: 'roomType', label: 'Room Type', minWidth: 100 },
  { id: 'trip_advisor_reviews', label: 'Trip Advisor Reviews', minWidth: 100 },
  { id: 'trip_advisor', label: 'Trip advisor', minWidth: 100 },
  { id: 'action', label: 'Action', minWidth: 100 },
  { id: 'edit', label: 'Edit', minWidth: 100 }, // New column for Edit button
];

export default function StickyHeadTable({ counts, data, page, rowsPerPage, onPageChange, onRowsPerPageChange, onEditClick }) {
  const [rows, setRows] = React.useState(data);

  const handleChange = (event, row, field) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, [field]: event.target.value } : r
    );
    setRows(newRows);
  };

  const handleSelectChange = (event, row, field) => {
    const newRows = rows.map((r) =>
      r.code === row.code ? { ...r, [field]: event.target.value } : r
    );
    setRows(newRows);
  };

  const handleKeyDown = (event, row, field) => {
    // Implement any key down logic if needed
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
                      let value = row[column.id];
                      column.id === "trip_advisor"? value = row["trip_advisor_rating"]:row[column.id]
                      return (
                        <TableCell size='small' key={column.id} align={column.align}>
                          {column.id === 'name' || column.id === 'address' || column.id === "roomType" || column.id === "trip_advisor_reviews" || column.id === "trip_advisor" ? (
                            <p>{value}</p>
                          ) : column.id === 'rating' ? (
                            <p>{value}</p>
                          ) : column.id === 'action' ? (
                            <p>{value}</p>
                          ) : column.id === 'edit' ? (
                            <Button size='small' variant="contained" onClick={() => onEditClick(row)}>Edit</Button>
                          ) : value
                          }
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
