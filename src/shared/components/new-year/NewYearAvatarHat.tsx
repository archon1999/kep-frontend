import { useNewYear } from './newYearPreferences';

export default function NewYearAvatarHat() {
  const { effect } = useNewYear();
  if (!effect) return null;

  return (
    <span className="kep-new-year-hat" aria-hidden="true">
      <span />
    </span>
  );
}
