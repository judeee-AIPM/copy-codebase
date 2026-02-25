import React from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import {
  PersonalSettingsProfile,
  PersonalSettingsSecurity
} from '@/features/settings/components';

const PersonalSettingsPage = () => {
  return (
    <PageContainer className='space-y-4'>
      <h2 className='pb-4 text-2xl font-semibold tracking-[-0.8px] text-grey-800'>
        Personal settings
      </h2>

      <div className='grid items-start gap-4 lg:grid-cols-2'>
        <PersonalSettingsProfile />
        <PersonalSettingsSecurity />
      </div>
    </PageContainer>
  );
};

export default PersonalSettingsPage;
