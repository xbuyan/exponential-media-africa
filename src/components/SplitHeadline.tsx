import React from 'react';
import { splitHeroHeadline } from '../lib/headline';

interface SplitHeadlineProps {
  text: string;
  leadClassName?: string;
  accentClassName?: string;
}

export function SplitHeadline({
  text,
  leadClassName = 'block text-white drop-shadow-[0_2px_12px_rgba(122,9,15,0.45)]',
  accentClassName = 'block text-black drop-shadow-[0_1px_10px_rgba(255,255,255,0.18)]',
}: SplitHeadlineProps) {
  const { lead, accent } = splitHeroHeadline(text);

  return (
    <>
      {lead && <span className={leadClassName}>{lead}</span>}
      {accent && <span className={accentClassName}>{accent}</span>}
    </>
  );
}
