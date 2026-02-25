import { ArrowLeftIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useTranslations } from '@/i18n';

import { Button } from './ui/button';
import { Separator } from './ui/separator';

export default function FullscreenModalHeader({
  backUrl,
  title,
  onClose,
  navigate = true
}: {
  backUrl: string;
  title: string;
  navigate?: boolean;
  onClose: VoidFunction;
}) {
  const t = useTranslations('common.button');
  const router = useRouter();
  const handleBack = () => {
    const referrer = window.parent.location.href;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      if (navigate) {
        router.back();
      }
    } else {
      if (navigate) {
        router.push(backUrl);
      }
    }
    onClose();
  };
  return (
    <div className='sticky top-0 z-10 gap-2 border-b bg-surface-primary py-3 md:px-4'>
      <div className='flex items-center gap-2'>
        <Button variant='ghost' onClick={handleBack}>
          <ArrowLeftIcon />
          <span>{t('back')}</span>
        </Button>
        <Separator orientation='vertical' className='h-6' />
        <h2 className='whitespace-nowrap px-2 text-sm font-semibold capitalize text-grey-800'>
          {title}
        </h2>
      </div>
    </div>
  );
}
