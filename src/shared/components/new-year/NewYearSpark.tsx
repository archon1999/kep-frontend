import clsx from 'clsx';
import { useNewYear } from './newYearPreferences';

export default function NewYearSpark({ className }: { className?: string }) {
  const { effect } = useNewYear();
  if (!effect) return null;

  return <span aria-hidden="true" className={clsx('kep-new-year-spark', className)} />;
}
