import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { toast } from 'react-toastify';
import client, { getErrorMessage } from '../../api/client';
import useDebounce from '../../hooks/useDebounce';
import { isActive } from '../../utils/format';
import StatusChip from './StatusChip';
import ConfirmDialog from './ConfirmDialog';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

/**
 * Generic list screen: header, search, status filter, table, pagination,
 * inline status toggle, edit dialog and delete confirmation.
 */
export default function ResourcePage({
  title,
  description,
  singular,
  endpoint,
  pickRows,
  columns,
  FormComponent,
  searchParam = 'name',
  searchPlaceholder,
  statusField = 'action',
  statusEndpoint,
  deleteEndpoint,
  deleteWarning,
  getName = (row) => row.name,
  extraParams,
  filters,
  canAdd = true,
  canEdit = true,
  sortParams = { createdat: 'DESC' },
}) {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, row = edit
  const [deleting, setDeleting] = useState(null);
  const debouncedSearch = useDebounce(search.trim());
  const requestId = useRef(0);
  const extraKey = JSON.stringify(extraParams || {});
  const sortKey = JSON.stringify(sortParams || {});

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        ...JSON.parse(sortKey),
        ...JSON.parse(extraKey),
      };
      if (debouncedSearch) params[searchParam] = debouncedSearch;
      if (status && statusEndpoint) params.action = status;
      const response = await client.get(endpoint, { params });
      if (id !== requestId.current) return;
      const data = pickRows(response) || {};
      setRows(data.rows || []);
      setCount(Number(data.count) || 0);
    } catch (err) {
      if (id !== requestId.current) return;
      setRows([]);
      setError(getErrorMessage(err, `Could not load ${title.toLowerCase()}.`));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
    // pickRows is a stable module-level selector
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, page, rowsPerPage, debouncedSearch, status, searchParam, extraKey, sortKey, statusEndpoint, title]);

  useEffect(() => {
    load();
  }, [load]);

  // Any filter change starts again from the first page.
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, status, extraKey]);

  const handleToggleStatus = async (row) => {
    const next = isActive(row[statusField]) ? 'Inactive' : 'Active';
    setRows((current) => current.map((r) => (r.id === row.id ? { ...r, [statusField]: next } : r)));
    try {
      await client.patch(statusEndpoint(row), { [statusField]: next });
      toast.success(`${getName(row)} is now ${next.toLowerCase()}`);
    } catch (err) {
      setRows((current) => current.map((r) => (r.id === row.id ? { ...r, [statusField]: row[statusField] } : r)));
      toast.error(getErrorMessage(err, 'Could not change status.'));
    }
  };

  const handleDelete = async () => {
    try {
      await client.delete(deleteEndpoint(deleting));
      toast.success(`${getName(deleting)} deleted`);
      setDeleting(null);
      if (rows.length === 1 && page > 0) setPage(page - 1);
      else load();
    } catch (err) {
      toast.error(
        getErrorMessage(err, `Could not delete ${getName(deleting)}. It may still be used by other records.`)
      );
    }
  };

  const handleSaved = (message) => {
    setEditing(null);
    toast.success(message);
    load();
  };

  const hasActions = (canEdit && FormComponent) || deleteEndpoint;
  const allColumns = [
    ...columns,
    ...(statusEndpoint ? [{ key: '__status', label: 'Status', width: 150 }] : []),
    ...(hasActions ? [{ key: '__actions', label: '', width: 100, align: 'right' }] : []),
  ];
  const filtered = Boolean(debouncedSearch || status);

  const renderCell = (column, row) => {
    if (column.key === '__status') {
      return (
        <Stack direction="row" alignItems="center" spacing={0.5} onClick={(e) => e.stopPropagation()}>
          <Tooltip title={isActive(row[statusField]) ? 'Click to deactivate' : 'Click to activate'}>
            <Switch size="small" checked={isActive(row[statusField])} onChange={() => handleToggleStatus(row)} />
          </Tooltip>
          <StatusChip action={row[statusField]} />
        </Stack>
      );
    }
    if (column.key === '__actions') {
      return (
        <Stack direction="row" justifyContent="flex-end" onClick={(e) => e.stopPropagation()}>
          {canEdit && FormComponent && (
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => setEditing(row)} aria-label={`Edit ${getName(row)}`}>
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {deleteEndpoint && (
            <Tooltip title="Delete">
              <IconButton
                size="small"
                color="error"
                onClick={() => setDeleting(row)}
                aria-label={`Delete ${getName(row)}`}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      );
    }
    return column.render ? column.render(row) : row[column.key] ?? '—';
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="h4">{title}</Typography>
            {!loading && !error && <Chip label={count} size="small" sx={{ fontWeight: 600 }} />}
          </Stack>
          {description && (
            <Typography color="text.secondary" mt={0.5}>
              {description}
            </Typography>
          )}
        </Box>
        {canAdd && FormComponent && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditing({})} sx={{ flexShrink: 0 }}>
            Add {singular}
          </Button>
        )}
      </Stack>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          p={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder || `Search ${title.toLowerCase()} by name`}
            sx={{ flex: 1, maxWidth: { md: 380 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearch('')} aria-label="Clear search">
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
          <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ flex: 1 }}>
            {statusEndpoint && (
              <ToggleButtonGroup
                exclusive
                size="small"
                value={status}
                onChange={(_, value) => value !== null && setStatus(value)}
                aria-label="Filter by status"
              >
                {STATUS_FILTERS.map((option) => (
                  <ToggleButton key={option.value} value={option.value} sx={{ px: 2 }}>
                    {option.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}
            {filters}
            <Box sx={{ flex: 1 }} />
            <Tooltip title="Refresh">
              <span>
                <IconButton onClick={load} disabled={loading} aria-label="Refresh">
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        {error && (
          <Alert
            severity="error"
            sx={{ m: 2 }}
            action={
              <Button color="inherit" size="small" onClick={load}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        <TableContainer sx={{ maxHeight: 'calc(100vh - 330px)', minHeight: 200 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                {allColumns.map((column) => (
                  <TableCell
                    key={column.key}
                    align={column.align}
                    sx={{ width: column.width, minWidth: column.minWidth, py: 1.5 }}
                  >
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading &&
                Array.from({ length: Math.min(rowsPerPage, 6) }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`}>
                    {allColumns.map((column) => (
                      <TableCell key={column.key} sx={{ py: 1.75 }}>
                        <Skeleton variant="text" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!loading &&
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    hover
                    onClick={canEdit && FormComponent ? () => setEditing(row) : undefined}
                    sx={{ cursor: canEdit && FormComponent ? 'pointer' : 'default' }}
                  >
                    {allColumns.map((column) => (
                      <TableCell key={column.key} align={column.align} sx={{ py: 1.25, maxWidth: column.maxWidth }}>
                        {renderCell(column, row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!loading && !error && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={allColumns.length} sx={{ border: 0 }}>
                    <Stack alignItems="center" spacing={1} py={6} color="text.secondary">
                      <InboxOutlinedIcon sx={{ fontSize: 44, opacity: 0.5 }} />
                      <Typography fontWeight={600} color="text.primary">
                        {filtered ? 'No matches found' : `No ${title.toLowerCase()} yet`}
                      </Typography>
                      <Typography variant="body2">
                        {filtered
                          ? 'Try a different search or clear the filters.'
                          : `Add your first ${singular.toLowerCase()} to get started.`}
                      </Typography>
                      {filtered ? (
                        <Button
                          size="small"
                          onClick={() => {
                            setSearch('');
                            setStatus('');
                          }}
                        >
                          Clear filters
                        </Button>
                      ) : (
                        canAdd &&
                        FormComponent && (
                          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={() => setEditing({})}>
                            Add {singular}
                          </Button>
                        )
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={count}
          page={count === 0 ? 0 : Math.min(page, Math.max(0, Math.ceil(count / rowsPerPage) - 1))}
          onPageChange={(_, value) => setPage(value)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="Rows:"
          sx={{
            borderTop: 1,
            borderColor: 'divider',
            '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', px: { xs: 1, sm: 2 } },
          }}
        />
      </Paper>

      {FormComponent && editing && (
        <FormComponent
          open
          record={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteEndpoint && (
        <ConfirmDialog
          open={Boolean(deleting)}
          title={`Delete ${singular.toLowerCase()}?`}
          message={
            deleting && (
              <>
                <strong>{getName(deleting)}</strong> will be permanently deleted. This cannot be undone.
                {deleteWarning && (
                  <Box component="span" display="block" mt={1.5}>
                    {deleteWarning}
                  </Box>
                )}
              </>
            )
          }
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </Box>
  );
}
