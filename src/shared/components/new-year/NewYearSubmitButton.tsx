import { Button, type ButtonProps } from '@mui/material';
import { useNewYear } from './newYearPreferences';

export default function NewYearSubmitButton({ children, loading, ...props }: ButtonProps) {
  const { effect } = useNewYear();

  return (
    <Button {...props} loading={loading}>
      {children}
      {effect && loading && <span className="kep-new-year-submit-trail" aria-hidden="true" />}
    </Button>
  );
}
