import { PageContainer } from '@/components/layout/dashboard';
import OverviewContent from '@/features/overview/components/overview-content';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { getTranslations } from '@/i18n';

export default async function Dashboard() {
  const t = await getTranslations('overview');

  return (
    <PageContainer>
      <PaymentVerificationPrompt />
      <OverviewContent title={t('title')} />
    </PageContainer>
  );
}
