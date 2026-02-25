'use client';

import { useEffect, useState } from 'react';

import { useFormatter } from '@/i18n';

export function RelativeTime({ date }: { date: Date }) {
  const [clientDate, setClientDate] = useState<Date | null>(null);
  const format = useFormatter();

  useEffect(() => {
    setClientDate(date);
  }, [date]);

  if (!clientDate) return null;

  return <>{format.relativeTime(clientDate)}</>;
}
