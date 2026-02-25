import React from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import { BusinessSettings } from '@/features/settings/components';

const BusinessSettingsPage = () => {
  return (
    <PageContainer className='space-y-4'>
      <h2 className='pb-4 text-2xl font-semibold tracking-[-0.8px] text-grey-800'>
        Business settings
      </h2>

      <BusinessSettings />
    </PageContainer>
  );
};

export default BusinessSettingsPage;
