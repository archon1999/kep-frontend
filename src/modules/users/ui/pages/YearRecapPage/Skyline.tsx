import { skylineArt } from './skylineArt';

export default function Skyline() {
  return (
    <svg className="yr-skyline" viewBox="0 0 640 232" aria-hidden="true">
      {skylineArt.map(({ path, tone, opacity, burst }, i) => (
        <path key={i} d={path} fill={`var(--${tone})`} opacity={opacity} data-burst={burst} />
      ))}
    </svg>
  );
}
