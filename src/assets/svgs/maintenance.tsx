import React from 'react';

const Maintenance = ({ width = 28, height = 28 }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox='0 0 28 28'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
    >
      <rect width='28' height='28' rx='14' fill='#FFFBEF' />

      <path
        d='M20.6673 14.0007C20.6673 10.3187 17.6827 7.33398 14.0007 7.33398C10.3187 7.33398 7.33398 10.3187 7.33398 14.0007C7.33398 17.6827 10.3187 20.6673 14.0007 20.6673C17.6827 20.6673 20.6673 17.6827 20.6673 14.0007Z'
        stroke='#FDA23A'
        strokeLinecap='round'
        strokeLinejoin='round'
      />

      <path
        d='M14.1628 17.334V14.0007C14.1628 13.6867 14.1628 13.5293 14.0654 13.4313C13.9674 13.334 13.8108 13.334 13.4961 13.334M13.9961 11.334H14.0021'
        stroke='#FDA23A'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
};

export default Maintenance;
