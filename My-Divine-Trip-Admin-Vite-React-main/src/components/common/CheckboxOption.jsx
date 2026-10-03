import { Checkbox } from '@mui/material';

// Option row for multi-select Autocompletes, so selected items are obvious.
// Usage: renderOption={(props, option, { selected }) => (
//   <CheckboxOption key={props.key} optionProps={props} selected={selected} label={option.name} />
// )}
export default function CheckboxOption({ optionProps, selected, label }) {
  // eslint-disable-next-line no-unused-vars
  const { key, ...rest } = optionProps;
  return (
    <li {...rest}>
      <Checkbox size="small" checked={selected} sx={{ mr: 1, p: 0.25 }} tabIndex={-1} disableRipple />
      {label}
    </li>
  );
}
