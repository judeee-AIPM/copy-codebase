'use client';
// import { ChevronDown, SearchIcon } from 'lucide-react';
import { Menu } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import BellIcon from '@/assets/icons/bell.svg';
// import InfoIcon from '@/assets/icons/info-icon.svg';
// import InfoIcon from '@/assets/icons/info-circle.svg';
// import Logo from '@/assets/icons/logo-text-black-small.svg';
// import Logo from '@/assets/icons/logo.svg';
import DarkLogo from '@/assets/icons/logo-text-white.svg';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { LocaleSwitcher } from '@/components/locale-switcher';
import ThemeToggle from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useSidebar } from '@/components/ui/sidebar';
import { paths } from '@/config/paths';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';

import NotificationsModal from './notifications';

// import { UserNav } from './user-nav';
// import ThemeToggle from './ThemeToggle/theme-toggle';

export const Header = () => {
  const { isMobile, setOpenMobile } = useSidebar();
  const items = useBreadcrumbs();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  return (
    <header className='sticky top-0 z-10 flex items-center justify-between gap-2 border-b-[0.5px] border-divider-secondary bg-surface-primary py-3 shadow-sm backdrop-blur-md transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-auto'>
      <div className='flex items-center gap-2 pl-4'>
        {isMobile ? (
          <>
            <Link
              href={paths.dashboard.overview.root()}
              className='max-md:hidden'
            >
              <span className='block dark:hidden'>
                <MaLgo />
              </span>
              <span className='hidden dark:block'>
                <DarkLogo />
              </span>
            </Link>
            <Separator
              orientation='vertical'
              className='mr-2 h-4 max-md:hidden'
            />
            <Breadcrumbs items={items} />
          </>
        ) : null}

        <div className='max-md:hidden'>
          <LocaleSwitcher />
        </div>

        <button
          type='button'
          aria-label='Open menu'
          className='p-0 md:hidden'
          onClick={() => setOpenMobile(true)}
        >
          <Menu className='text-grey-800 md:hidden' size={20} />
        </button>
        {/* {!isMobile && (
          <Input
            // value={searchValue}
            // onChange={(e) => setSearchValue(e.target.value)}
            placeholder='Search...'
            startIcon={<SearchIcon size={16} />}
            className='min-w-96 bg-white'
          />
        )} */}
      </div>

      <div className='flex items-center gap-3 pr-4'>
        <ThemeToggle className='border-[0.5px] border-divider-secondary' />
        {/* <div className='sr-only md:not-sr-only'>
          <Button
            variant='outline'
            className='border-[0.5px] border-[#d9d9d9]'
            size='icon'
          >
            <InfoIcon />
          </Button>
        </div> */}
        <Button
          variant='outline'
          className='border-[0.5px] border-divider-secondary'
          size='icon'
          onClick={() => setIsNotificationsOpen(true)}
        >
          <BellIcon />
        </Button>
        {/* <Separator orientation='vertical' className='mr-2 h-4' /> */}

        {/* {!isMobile && (
          <Button
            variant='default'
            className='border-[0.5px] border-brand-primary'
          >
            <span>Create</span>
            <ChevronDown />
          </Button>
        )} */}
        {/* {isMobile && <UserNav />} */}
      </div>
      {isNotificationsOpen && (
        <NotificationsModal
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />
      )}
    </header>
  );
};

const MaLgo = () => {
  return (
    <svg
      width={79}
      height={24}
      viewBox='0 0 79 24'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
    >
      <rect
        width={24}
        height={24}
        rx='4.5'
        fill='url(#paint0_linear_1563_14838)'
      />
      <g filter='url(#filter0_d_1563_14838)'>
        <path
          d='M5.54688 9.15467C5.54688 7.8858 6.5755 6.85718 7.84437 6.85718H13.6765C14.9454 6.85718 15.974 7.8858 15.974 9.15467C15.974 10.4235 14.9453 11.4522 13.6765 11.4522H7.84437C6.5755 11.4522 5.54688 10.4235 5.54688 9.15467Z'
          fill='url(#paint1_linear_1563_14838)'
        />
        <path
          d='M8.0211 14.8455C8.0211 13.5766 9.04972 12.548 10.3186 12.548H16.1507C17.4196 12.548 18.4482 13.5766 18.4482 14.8455C18.4482 16.1143 17.4196 17.143 16.1507 17.143H10.3186C9.04972 17.143 8.0211 16.1143 8.0211 14.8455Z'
          fill='url(#paint2_linear_1563_14838)'
        />
      </g>
      <g clipPath='url(#clip0_1563_14838)'>
        <path
          d='M31.9376 10.3021C32.2924 10.002 32.6745 9.78362 33.0838 9.64717C33.4932 9.51072 33.9571 9.45614 34.5029 9.45614C35.0487 9.45614 35.5673 9.53801 36.0312 9.72905C36.5224 9.92008 36.9318 10.193 37.3138 10.5205C37.7505 10.9298 38.1053 11.3938 38.3236 11.9669C38.5419 12.54 38.6784 13.1131 38.6784 13.7135C38.6784 14.3684 38.5419 14.9961 38.269 15.5692C37.9961 16.1423 37.614 16.6608 37.1228 17.0702C36.768 17.3704 36.3587 17.616 35.8947 17.7797C35.4308 17.9435 34.9396 18.0253 34.4483 18.0253C33.9571 18.0253 33.5205 17.9435 33.0838 17.807C32.6745 17.6706 32.2651 17.4522 31.883 17.152V17.8343H30V7H31.883V10.3021H31.9376ZM32.0195 13.7953C32.0195 14.4503 32.2378 15.0234 32.6745 15.4873C33.1111 15.9513 33.6569 16.1696 34.2846 16.1696C34.9942 16.1696 35.5945 15.9513 36.0585 15.4873C36.5224 15.0234 36.768 14.4503 36.768 13.768C36.768 13.1131 36.5497 12.54 36.0858 12.076C35.6218 11.6121 35.076 11.3665 34.4211 11.3665C33.7661 11.3665 33.193 11.6121 32.7563 12.076C32.2378 12.5127 32.0195 13.0858 32.0195 13.7953Z'
          fill='black'
        />
        <path
          d='M43.1813 11.3119C42.4445 11.3665 41.9259 11.5575 41.6257 11.885C41.3255 12.2125 41.1891 12.8129 41.1891 13.6589V17.8343H39.2788V9.64717H41.0526V10.6023C41.3528 10.2476 41.653 9.97465 42.0078 9.78362C42.3626 9.61988 42.7446 9.53801 43.1813 9.53801V11.3119Z'
          fill='black'
        />
        <path
          d='M43.6452 9.64717H45.6647L47.6569 15.3509L49.8402 9.64717H51.8324L47.4386 20.4815H45.4737L46.6199 17.616L43.6452 9.64717Z'
          fill='black'
        />
        <path
          d='M58.191 10.3021V7H60.0741V17.8343H58.191V17.152C57.809 17.4522 57.4269 17.6706 56.9903 17.807C56.5809 17.9435 56.117 18.0253 55.6257 18.0253C55.1072 18.0253 54.616 17.9435 54.1793 17.7797C53.7154 17.616 53.3061 17.3704 52.9513 17.0702C52.46 16.6335 52.078 16.1423 51.8051 15.5692C51.5322 14.9961 51.3957 14.3684 51.3957 13.7135C51.3957 13.1131 51.5049 12.54 51.7505 11.9669C51.9961 11.421 52.3509 10.9298 52.7875 10.5205C53.1696 10.1657 53.579 9.89279 54.0702 9.72905C54.5614 9.53801 55.0526 9.45614 55.5985 9.45614C56.117 9.45614 56.5809 9.51072 56.9903 9.64717C57.4542 9.81091 57.8363 10.0292 58.191 10.3021ZM58.1092 13.7953C58.1092 13.0858 57.8909 12.5127 57.4542 12.0487C57.0176 11.5848 56.4445 11.3392 55.7895 11.3392C55.1345 11.3392 54.5887 11.5848 54.1248 12.0487C53.6608 12.5127 53.4425 13.0858 53.4425 13.7407C53.4425 14.423 53.6881 14.9961 54.1521 15.46C54.616 15.924 55.2164 16.1423 55.9259 16.1423C56.5536 16.1423 57.0721 15.924 57.5088 15.46C57.8909 15.0234 58.1092 14.4503 58.1092 13.7953Z'
          fill='black'
        />
        <path
          d='M69.5166 9.64717V16.4698C69.5166 17.8889 69.1345 19.0078 68.3704 19.7992C67.6063 20.6179 66.5692 21 65.2593 21C64.2768 21 63.4581 20.7817 62.7758 20.3177C62.1209 19.8538 61.6296 19.1715 61.3022 18.2437H63.1306C63.3216 18.5984 63.6218 18.8986 63.9766 19.117C64.3314 19.3353 64.7408 19.4172 65.2047 19.4172C65.9688 19.4172 66.5692 19.1715 67.0604 18.6803C67.5244 18.1891 67.77 17.5341 67.77 16.7154V16.6335C67.4152 17.0156 66.9786 17.3158 66.5146 17.5068C66.0507 17.6979 65.5322 17.807 64.9591 17.807C64.4133 17.807 63.8947 17.7252 63.4035 17.5341C62.9123 17.3431 62.4756 17.0702 62.0936 16.7154C61.6842 16.3333 61.3567 15.8694 61.1384 15.3236C60.8928 14.7778 60.7836 14.232 60.7836 13.6862C60.7836 12.4581 61.1657 11.4211 61.9571 10.6296C62.7486 9.81091 63.731 9.42885 64.9318 9.42885C65.4776 9.42885 65.9961 9.53801 66.4601 9.72905C66.924 9.92008 67.3606 10.2203 67.77 10.6296V9.64717H69.5166ZM62.7213 13.6043C62.7213 14.3138 62.9669 14.9142 63.4308 15.4055C63.922 15.8967 64.4951 16.115 65.2047 16.115C65.8324 16.115 66.4055 15.8694 66.8967 15.3782C67.3879 14.8869 67.6335 14.3138 67.6335 13.6862C67.6335 12.9766 67.3879 12.4035 66.924 11.885C66.4328 11.3938 65.8597 11.1481 65.2047 11.1481C64.5224 11.1481 63.9493 11.3938 63.4581 11.8577C62.9669 12.3489 62.7213 12.922 62.7213 13.6043Z'
          fill='black'
        />
        <path
          d='M78.6862 12.4308C78.5497 11.9942 78.3587 11.6121 78.1131 11.2573C77.6764 10.6842 77.1579 10.2203 76.5302 9.89279C75.9025 9.5653 75.2476 9.40156 74.538 9.40156C73.9649 9.40156 73.4464 9.51072 72.9006 9.75634C72.3821 10.002 71.8909 10.3294 71.4815 10.7661C71.0994 11.1754 70.7992 11.6121 70.6082 12.1306C70.4172 12.6491 70.308 13.1676 70.308 13.7407C70.308 14.2865 70.4172 14.8324 70.6355 15.3782C70.8538 15.8967 71.154 16.3606 71.5361 16.77C71.9454 17.1793 72.4094 17.5068 72.9279 17.7251C73.4464 17.9435 73.9922 18.0526 74.6199 18.0526C75.5205 18.0526 76.3392 17.807 77.0215 17.3158C77.7037 16.8246 78.2222 16.1423 78.577 15.2417H76.5302C76.3392 15.5692 76.0663 15.8148 75.7115 16.0058C75.384 16.1969 75.002 16.2788 74.5653 16.2788C73.9376 16.2788 73.3918 16.115 73.0098 15.7602C72.7096 15.5146 72.4912 15.1871 72.3821 14.7778H71.2905V14.3684H78.8772C78.8772 14.3138 78.8772 14.2593 78.8772 14.1774C78.8772 14.0955 78.8772 14.0136 78.8772 13.9864C78.8772 13.386 78.8226 12.8674 78.6862 12.4308ZM72.3821 12.8402C72.5185 12.3489 72.7914 11.9396 73.2008 11.6394C73.6102 11.3392 74.0468 11.1754 74.5653 11.1754C75.1384 11.1754 75.6296 11.3119 76.0117 11.6121C76.3938 11.885 76.6667 12.3216 76.8304 12.8674H72.3821V12.8402Z'
          fill='black'
        />
      </g>
      <defs>
        <filter
          id='filter0_d_1563_14838'
          x='2.97545'
          y='5.57146'
          width='18.0413'
          height='15.4286'
          filterUnits='userSpaceOnUse'
          colorInterpolationFilters='sRGB'
        >
          <feFlood floodOpacity={0} result='BackgroundImageFix' />
          <feColorMatrix
            in='SourceAlpha'
            type='matrix'
            values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
            result='hardAlpha'
          />
          <feOffset dy='1.28571' />
          <feGaussianBlur stdDeviation='1.28571' />
          <feComposite in2='hardAlpha' operator='out' />
          <feColorMatrix
            type='matrix'
            values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0'
          />
          <feBlend
            mode='normal'
            in2='BackgroundImageFix'
            result='effect1_dropShadow_1563_14838'
          />
          <feBlend
            mode='normal'
            in='SourceGraphic'
            in2='effect1_dropShadow_1563_14838'
            result='shape'
          />
        </filter>
        <linearGradient
          id='paint0_linear_1563_14838'
          x1='6.78219'
          y1='-0.0029298'
          x2='6.78219'
          y2='23.9971'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor='#30522E' />
          <stop offset={1} stopColor='#1E331D' />
        </linearGradient>
        <linearGradient
          id='paint1_linear_1563_14838'
          x1='6.00179'
          y1='6.85435'
          x2='17.5732'
          y2='17.1401'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor='#3AFD85' />
          <stop offset='0.57' stopColor='#03BE4B' />
          <stop offset={1} stopColor='#03A641' />
        </linearGradient>
        <linearGradient
          id='paint2_linear_1563_14838'
          x1='6.00179'
          y1='6.85435'
          x2='17.5732'
          y2='17.1401'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor='#3AFD85' />
          <stop offset='0.57' stopColor='#03BE4B' />
          <stop offset={1} stopColor='#03A641' />
        </linearGradient>
        <clipPath id='clip0_1563_14838'>
          <rect
            width='54.8772'
            height={18}
            fill='white'
            transform='translate(24 3)'
          />
        </clipPath>
      </defs>
    </svg>
  );
};
