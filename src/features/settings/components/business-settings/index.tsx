import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';

import { BusinessDetails } from './details';
import { DirectorsOnboard } from './directors';

const TabsData = (i18n: TFunction<'settings.business'>) => [
  {
    label: i18n('tabs.details'),
    value: 'details'
  },
  {
    label: i18n('tabs.directors'),
    value: 'directors'
  }
];

export const BusinessSettings = () => {
  const t = useTranslations('settings.business');

  return (
    <div>
      <Tabs defaultValue='details' className='w-full'>
        <TabsList className='mb-4 w-full justify-start rounded-none border-b border-divider-secondary bg-transparent p-0'>
          {TabsData(t).map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value='details'>
          <BusinessDetails />
        </TabsContent>

        <TabsContent value='directors'>
          <div className='grid gap-4 lg:grid-cols-2'>
            <DirectorsOnboard />
            {/* <InvitedDirectors /> */}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
