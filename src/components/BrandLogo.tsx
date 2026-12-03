import React from 'react';
import { CalendarCheck2 } from 'lucide-react';

interface BrandLogoProps {
  /** Tailwind size classes for the badge, e.g. "w-10 h-10". */
  className?: string;
  iconSize?: number;
}

/** Neutral product mark (calendar with check) shown wherever a logo appears. */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-10 h-10', iconSize = 22 }) => (
  <div
    className={`logo-tilt ${className} rounded-xl bg-[#FFC600] text-[#00491E] flex items-center justify-center shrink-0 shadow-lg`}
    aria-hidden="true"
  >
    <CalendarCheck2 size={iconSize} strokeWidth={2.25} />
  </div>
);
