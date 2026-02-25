import Image1 from '@/assets/images/auth/signup1.jpeg';
import Image2 from '@/assets/images/auth/signup2.png';
import Image3 from '@/assets/images/auth/signup3.png';
import { SignupForm } from '@/features/auth/components';
import { Slider } from '@/features/auth/components/signup/slider';
import { getTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';

const CarouselData = (i18n: TFunction<'auth.signup'>) => [
  {
    title: i18n('carousel.global.title'),
    description: i18n('carousel.global.description'),
    image: Image1
  },
  {
    title: i18n('carousel.document.title'),
    description: i18n('carousel.document.description'),
    image: Image2
  },
  {
    title: i18n('carousel.b2b.title'),
    description: i18n('carousel.b2b.description'),
    image: Image3
  }
];

const SignupPage = async () => {
  const t = await getTranslations('auth.signup');

  return (
    <div className='h-svh grid-cols-12 lg:grid'>
      <div className='fixed z-40 w-full p-4 lg:relative lg:col-span-5 lg:block xl:col-span-4'>
        <Slider data={CarouselData(t)} />
      </div>

      <div className='h-full overflow-auto lg:col-span-7 lg:min-h-svh xl:col-span-8'>
        <SignupForm />
      </div>
    </div>
  );
};

export default SignupPage;
