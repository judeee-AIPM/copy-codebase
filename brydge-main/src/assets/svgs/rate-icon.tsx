import React from 'react';

const Rate_Icon = ({ width = 28, height = 28 }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox='0 0 28 28'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
    >
      <rect width='28' height='28' rx='14' fill='#E5FFE8' />

      <path
        d='M20 20H12.2667C10.7733 20 10.0267 20 9.456 19.7093C8.95426 19.4537 8.54633 19.0457 8.29067 18.544C8 17.9733 8 17.2267 8 15.7333V8'
        stroke='#3CBE62'
        strokeLinecap='round'
        strokeLinejoin='round'
      />

      <path
        d='M8 16.3333L10.5713 14.1913C11.6607 13.2833 12.3767 13.3767 13.3173 14.3173L13.3213 14.3213C14.3467 15.3467 15.0813 15.304 16.1027 14.41L20 11'
        stroke='#3CBE62'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
};

export default Rate_Icon;
