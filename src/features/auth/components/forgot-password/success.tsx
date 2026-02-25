import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';

import LikeIcon from '../../assets/like.png';

export const CreateNewPasswordSuccess = () => {
  return (
    <>
      <div className='w-full space-y-6'>
        <Image src={LikeIcon} alt='' className='mx-auto' />
        <div className='space-y-1 text-center text-grey-800'>
          <h1 className='text-center text-2xl font-semibold tracking-tight'>
            Your new password is all set!
          </h1>
          <p className='text-sm font-medium text-grey-600'>
            Click the button below to sign in again
          </p>
        </div>

        <Button asChild className='w-full' type='submit'>
          <Link href={paths.auth.login()}>Continue to sign in</Link>
        </Button>
      </div>
    </>
  );
};
