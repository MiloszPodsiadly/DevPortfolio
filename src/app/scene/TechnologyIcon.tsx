import { technologyIconNames } from './technology-icons';

export function TechnologyIcon({ name }: { name: string }) {
  const icon = technologyIconNames[name];

  return icon ? (
    <img
      className={`technology-icon technology-icon-${icon}`}
      src={`/assets/technologies/${icon}.svg`}
      alt=""
      width={24}
      height={24}
      aria-hidden="true"
    />
  ) : null;
}
