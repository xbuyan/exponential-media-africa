import React from 'react';

interface CountryFlagProps {
  country: string;
  className?: string;
}

export function CountryFlag({ country, className = 'w-14 h-9' }: CountryFlagProps) {
  const key = country.trim().toLowerCase();

  if (key === 'kenya') {
    return (
      <svg
        viewBox="0 0 60 40"
        className={className}
        role="img"
        aria-label="Flag of Kenya"
      >
        <rect width="60" height="12" y="0" fill="#000000" />
        <rect width="60" height="2" y="12" fill="#FFFFFF" />
        <rect width="60" height="12" y="14" fill="#BB0000" />
        <rect width="60" height="2" y="26" fill="#FFFFFF" />
        <rect width="60" height="12" y="28" fill="#006600" />
        <g stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round">
          <line x1="18.5" y1="34" x2="41.5" y2="6" />
          <line x1="41.5" y1="34" x2="18.5" y2="6" />
        </g>
        <polygon points="42.5,4.8 39.2,6.8 41.3,8.6" fill="#FFFFFF" />
        <polygon points="17.5,4.8 20.8,6.8 18.7,8.6" fill="#FFFFFF" />
        <defs>
          <clipPath id="kenya-shield-clip">
            <path d="M30 8.5 C34.8 11.8 36 16 36 20 C36 24 34.8 28.2 30 31.5 C25.2 28.2 24 24 24 20 C24 16 25.2 11.8 30 8.5 Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#kenya-shield-clip)">
          <rect x="23" y="8" width="14" height="24" fill="#BB0000" />
          <path d="M23 8 H27.2 C25.5 14 25.5 26 27.2 32 H23 Z" fill="#000000" />
          <path d="M37 8 H32.8 C34.5 14 34.5 26 32.8 32 H37 Z" fill="#000000" />
          <path
            d="M27.2 9.5 C25.8 15 25.8 25 27.2 30.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.9"
          />
          <path
            d="M32.8 9.5 C34.2 15 34.2 25 32.8 30.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.9"
          />
          <ellipse cx="30" cy="20" rx="1.1" ry="2.2" fill="#FFFFFF" />
          <line x1="30" y1="9" x2="30" y2="31" stroke="#FFFFFF" strokeWidth="0.7" />
        </g>
      </svg>
    );
  }

  if (key === 'uganda') {
    const stripeH = 40 / 6;
    const colors = ['#000000', '#FCDC04', '#D90000', '#000000', '#FCDC04', '#D90000'];
    return (
      <svg
        viewBox="0 0 60 40"
        className={className}
        role="img"
        aria-label="Flag of Uganda"
      >
        {colors.map((fill, idx) => (
          <rect
            key={idx}
            x="0"
            y={idx * stripeH}
            width="60"
            height={stripeH + 0.2}
            fill={fill}
          />
        ))}
        <circle cx="30" cy="20" r="6.8" fill="#FFFFFF" />
        <g transform="translate(30, 20.5)">
          <path d="M-2.2 -4.6 L-3 -6.2 L-1.6 -5.5 L-1.2 -6.5 L-0.4 -5.3 Z" fill="#FCDC04" />
          <circle cx="-1.6" cy="-3.6" r="1.15" fill="#000000" />
          <polygon points="-2.6,-3.7 -4.2,-3.2 -2.6,-3.0" fill="#000000" />
          <circle cx="-1.8" cy="-2.2" r="0.65" fill="#D90000" />
          <path d="M-1.5 -2.6 Q-0.6 -0.8 -0.8 0.8 L0.6 0.8 Q0.4 -1 -0.9 -2.8 Z" fill="#000000" />
          <ellipse cx="1.1" cy="1.2" rx="2.7" ry="1.5" fill="#000000" />
          <ellipse cx="1.4" cy="1.0" rx="1.6" ry="0.8" fill="#9CA3AF" />
          <polygon points="3.2,0.8 4.8,2.2 2.8,2.1" fill="#D90000" />
          <line x1="0.5" y1="2.5" x2="0.2" y2="5.3" stroke="#000000" strokeWidth="0.7" />
          <line x1="1.6" y1="2.5" x2="2.2" y2="5.1" stroke="#000000" strokeWidth="0.7" />
        </g>
      </svg>
    );
  }

  if (key === 'rwanda') {
    const rays = Array.from({ length: 24 }, (_, idx) => {
      const angle = (idx * 360) / 24;
      return (
        <polygon
          key={idx}
          points="-0.45,-2.9 0.45,-2.9 0,-5.7"
          fill="#E5BE01"
          transform={`rotate(${angle})`}
        />
      );
    });

    return (
      <svg
        viewBox="0 0 60 40"
        className={className}
        role="img"
        aria-label="Flag of Rwanda"
      >
        <rect x="0" y="0" width="60" height="20.2" fill="#00A1DE" />
        <rect x="0" y="20" width="60" height="10.2" fill="#FAD201" />
        <rect x="0" y="30" width="60" height="10" fill="#20603D" />
        <g transform="translate(47.5, 10)">
          {rays}
          <circle cx="0" cy="0" r="2.75" fill="#00A1DE" />
          <circle cx="0" cy="0" r="2.15" fill="#E5BE01" />
        </g>
      </svg>
    );
  }

  if (key === 'drc' || key === 'cd') {
    return (
      <svg
        viewBox="0 0 60 40"
        className={className}
        role="img"
        aria-label="Flag of the Democratic Republic of the Congo"
      >
        <rect x="0" y="0" width="60" height="40" fill="#007FFF" />
        <polygon points="0,31.5 0,40 8.5,40 60,8.5 60,0 51.5,0" fill="#F7D618" />
        <polygon points="0,34.4 0,40 5.6,40 60,5.6 60,0 54.4,0" fill="#CE1021" />
        <polygon
          points="11.5,4.6 13.0,9.2 17.8,9.2 13.9,12.0 15.4,16.6 11.5,13.8 7.6,16.6 9.1,12.0 5.2,9.2 10.0,9.2"
          fill="#F7D618"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 60 40"
      className={className}
      role="img"
      aria-label="Flag of Zambia"
    >
      <rect x="0" y="0" width="60" height="40" fill="#198A00" />
      <rect x="39" y="16" width="7" height="24" fill="#DE2010" />
      <rect x="46" y="16" width="7" height="24" fill="#000000" />
      <rect x="53" y="16" width="7" height="24" fill="#EF7D00" />
      <path
        d="M49.5 9.2 C47.2 7.2 44.5 5.4 41.2 5.2 C43.2 6.8 45.2 8.2 47.4 9.5 C46.2 9.8 45.4 10.3 44.8 10.8 C46.4 10.7 47.8 10.8 49.0 11.3 L50.8 13.4 L52.2 12.9 L51.4 11.1 C53.2 10.4 55.6 8.3 58.0 5.4 C54.8 6.4 52.0 7.7 49.5 9.2 Z"
        fill="#EF7D00"
      />
      <circle cx="46.2" cy="9.9" r="0.9" fill="#EF7D00" />
    </svg>
  );
}
