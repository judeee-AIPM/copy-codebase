import { SendMoney } from '@/features/payments/send-money';

export default async function SendMoneyPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <SendMoney vendorId={id} />;
}
