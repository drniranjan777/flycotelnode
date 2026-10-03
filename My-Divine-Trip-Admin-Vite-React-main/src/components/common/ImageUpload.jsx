import { useId, useState } from 'react';
import { Box, Button, CircularProgress, FormHelperText, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { toast } from 'react-toastify';
import { getErrorMessage, uploadImage } from '../../api/client';

const MAX_SIZE_MB = 5;

// Uploads as soon as a file is picked, so the form only ever holds a URL.
export default function ImageUpload({ label = 'Image', value, onChange, required = false, error, height = 140 }) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Image is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      toast.error(`Image upload failed: ${getErrorMessage(err)}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box>
      <Typography variant="body2" fontWeight={600} mb={0.75}>
        {label}
        {required && <Box component="span" sx={{ color: 'error.main' }}> *</Box>}
      </Typography>
      <Box
        sx={{
          position: 'relative',
          height,
          borderRadius: 2,
          border: '1.5px dashed',
          borderColor: error ? 'error.main' : 'divider',
          bgcolor: '#F8FAFC',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {value ? (
          <Box component="img" src={value} alt={label} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Stack alignItems="center" spacing={0.5} color="text.secondary">
            <ImageOutlinedIcon />
            <Typography variant="caption">No image yet</Typography>
          </Stack>
        )}
        {uploading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(255,255,255,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CircularProgress size={28} />
          </Box>
        )}
      </Box>
      <Stack direction="row" spacing={1} mt={1} alignItems="center">
        <Button
          component="label"
          htmlFor={inputId}
          size="small"
          variant="outlined"
          startIcon={<CloudUploadOutlinedIcon />}
          disabled={uploading}
        >
          {value ? 'Replace image' : 'Upload image'}
          <input id={inputId} type="file" accept="image/*" hidden onChange={handleFile} />
        </Button>
        {value && !required && (
          <Tooltip title="Remove image">
            <IconButton size="small" onClick={() => onChange('')} disabled={uploading}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      {error && <FormHelperText error>{error}</FormHelperText>}
    </Box>
  );
}
