import { SvgIcon, type SvgIconProps } from '@mui/material';

const SearchIcon = (props: SvgIconProps) => (
  <SvgIcon fontSize="small" {...props}>
    <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.71.71l.27.28v.78l5 4.99 1.49-1.49-4.98-5Zm-5 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z" />
  </SvgIcon>
);

export default SearchIcon;
