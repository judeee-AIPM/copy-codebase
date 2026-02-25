'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import Logo from '@/assets/icons/logo-text-white.svg';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { cn } from '@/lib/utils';

export const Slider = ({ data }: { data: Record<string, any>[] }) => {
  const interval = 3000;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [isPlaying] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [, setDirection] = useState(1);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setDirection(1);
        setFade(false);
        setTimeout(() => {
          setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
          setFade(true);
        }, 700);
      }, interval);
    }
  }, [data.length, isPlaying]);

  const goToNext = useCallback(() => {
    setDirection(1);
    setFade(false);
    setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
      setFade(true);
    }, 700);
    resetTimer();
  }, [data.length, resetTimer]);

  const goToPrevious = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + data.length) % data.length);
    resetTimer();
  }, [data.length, resetTimer]);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, interval, goToNext, resetTimer]);

  const activeData = data[currentIndex];

  return (
    <div className='relative h-full overflow-hidden rounded-lg'>
      <div className='absolute z-0 h-full w-full'>
        {data.map((im, index) => (
          <div
            key={index}
            className={`absolute h-full w-full transition-[transform_opacity] duration-500 ease-in-out ${
              index === currentIndex
                ? 'translate-x-0'
                : index === (currentIndex - 1 + data.length) % data.length
                  ? '-translate-x-full'
                  : 'translate-x-full'
            }`}
            style={{
              zIndex: index === currentIndex ? 1 : 0,
              opacity: index === currentIndex ? 1 : 0,
              transition: 'transform 0.5s ease-in-out, opacity 0.5s ease-in-out'
            }}
          >
            <Image
              className={cn(
                'absolute rounded-lg object-cover transition-opacity duration-1000 ease-in-out',
                fade ? 'opacity-100' : 'opacity-90'
              )}
              fill
              src={im.image}
              placeholder='blur'
              alt={im.title}
            />
          </div>
        ))}
      </div>

      <div className='relative flex h-full flex-col justify-between backdrop-blur-md lg:backdrop-blur-none'>
        <div className='px-6 py-6'>
          <Link href={paths.dashboard.overview.root()}>
            <Logo className='' />
          </Link>
        </div>

        <div className='hidden rounded-b-lg bg-black/10 p-8 backdrop-blur lg:block'>
          <div
            className={cn(
              'pb-8 text-white transition-opacity duration-1000 ease-in-out',
              fade ? 'opacity-100' : 'opacity-0'
            )}
          >
            <h2 className='pb-2 text-[1.75rem] font-semibold'>
              {activeData.title}
            </h2>
            <p className=''>{activeData.description} </p>
          </div>

          <div className='flex items-center justify-between gap-1'>
            <div className='inline-flex gap-1 rounded-full bg-black/25 p-2'>
              {data.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setDirection(index > currentIndex ? 1 : -1);
                    setCurrentIndex(index);
                  }}
                  className={`h-2 cursor-pointer rounded-full ${
                    currentIndex === index ? 'w-6 bg-white' : 'w-2 bg-grey-400'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
            <div className='sr-only flex items-center gap-2'>
              <Button
                variant='outline'
                size='icon'
                onClick={goToPrevious}
                className='z-10 rounded-full bg-white/70 hover:bg-white/90'
                aria-label='Previous slide'
              >
                <ChevronLeft className='h-6 w-6' />
              </Button>
              <Button
                variant='outline'
                size='icon'
                onClick={goToNext}
                className='z-10 rounded-full bg-white/70 hover:bg-white/90'
                aria-label='Next slide'
              >
                <ChevronRight className='h-6 w-6' />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
