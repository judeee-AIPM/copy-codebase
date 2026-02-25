'use client';

import { useCallback, useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

export const LottieAnimation = ({
  data,
  className
}: {
  data: any;
  className?: string;
}) => {
  const animationRef = useRef(null);

  const getLottie = useCallback(async () => {
    const lottie = await import('lottie-web');

    lottie.default.loadAnimation({
      autoplay: true,
      loop: true,
      animationData: data,
      container: animationRef.current
    });
  }, [data]);

  useEffect(() => {
    getLottie();
  }, [getLottie]);

  return <div className={cn('', className)} ref={animationRef}></div>;
};
