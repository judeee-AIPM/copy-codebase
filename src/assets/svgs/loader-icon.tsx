import React from 'react';

type IconProps = {
  size?: number;
  className?: string;
};

const LoaderIcon: React.FC<IconProps> = ({ size = 16, className }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 16 16'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className={className}
    >
      <path
        d='M8.0026 1.33398V2.66732M11.3359 2.22732L10.6693 3.38198M13.7759 4.66732L12.6213 5.33398M14.6693 8.00065H13.3359M13.7759 11.334L12.6213 10.6673M11.3359 13.774L10.6693 12.6193M8.0026 14.6673V13.334M4.66927 13.774L5.33594 12.6193M2.22927 11.334L3.38394 10.6673M1.33594 8.00065H2.66927M2.22927 4.66732L3.38394 5.33398M4.66927 2.22732L5.33594 3.38198'
        stroke='currentColor'
        strokeWidth={1.5}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
};

export default LoaderIcon;
