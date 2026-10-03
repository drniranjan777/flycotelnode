import { Chip } from '@mui/material';
import { normalizeStatus } from '../../utils/format';

const colors = {
  Active: { color: '#0F7B3F', bg: '#E6F6EC' },
  Inactive: { color: '#8A5A00', bg: '#FFF4DB' },
  Deleted: { color: '#9B1C1C', bg: '#FDECEC' },
};

export default function StatusChip({ action }) {
  const status = normalizeStatus(action);
  const { color, bg } = colors[status];
  return <Chip label={status} size="small" sx={{ color, bgcolor: bg, fontWeight: 600, minWidth: 72 }} />;
}
