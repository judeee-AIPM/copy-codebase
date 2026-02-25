'use client';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { Loader2 } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { InputOTP, InputOTPSlot } from '@/components/ui/input-otp';
import {
  createTransactionPin,
  getTransactionPin,
  initTransactionPinreset,
  requestPayment,
  transactionPinreset
} from '@/features/payments/api/payments';
import { useCountdown } from '@/hooks/use-countdown';
import { useTranslations } from '@/i18n';
import { useBusiness, useUser } from '@/store';

export default function EnterTransactionPin({
  onSuccess,
  initialData
}: {
  onSuccess: any;
  initialData: any;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [pin, setPin] = useState('');
  const [otp, setOtp] = useState('');
  const [newPin, setNewPin] = useState('');
  const [addPin, setAddPin] = useState('');
  const [, startTransition] = useTransition();
  const business = useBusiness((state) => state.business);
  const user = useUser((state) => state.user);
  const { timeLeft, reset, formattedTimeLeft } = useCountdown(0);

  const t = useTranslations('payments.send-money.transaction_pin');

  const getTitle = () => {
    switch (step) {
      case 1:
        return t('title.confirm');
      case 2:
        return t('title.processing');
      case 3:
        return t('title.reset');
      case 4:
        return t('title.set_pin');
      case 5:
        return t('title.reset');
    }
  };

  function calculateApplicableFee(amount, fees) {
    const feeConfig = fees.find(
      (f) => f.is_active && f.direction === 'pay-out'
    );
    if (!feeConfig) return 0;

    let fee = 0;
    if (feeConfig.rate_type === 'percent') {
      fee = (feeConfig.fee_rate / 10000) * amount;
    } else if (feeConfig.rate_type === 'fixed') {
      fee = feeConfig.fee_rate;
    }

    if (feeConfig.fee_cap && fee > feeConfig.fee_cap) {
      fee = feeConfig.fee_cap;
    }

    return Math.round(fee);
  }

  const handleNext = () => {
    if (step === 1) {
      setStep(2); // move to processing
      startTransition(async () => {
        try {
          const formData = new FormData();
          formData.append('amount', initialData.amount.sourceAmount);
          formData.append('wallet_id', initialData.amount.wallet.id);
          formData.append('vendor_id', initialData.vendorDetails.vendor.id);
          formData.append('pin', pin);
          formData.append(
            'description',
            initialData.additionalInfo.description || ''
          );
          // formData.append("quote_reference", initialData.quote_reference || "");
          formData.append(
            'fee',
            calculateApplicableFee(
              initialData.amount.sourceAmount,
              initialData.amount.quote.fees
            ).toString()
          );
          if (initialData.additionalInfo.transactionDocuments) {
            formData.append(
              'supporting_document',
              initialData.additionalInfo.transactionDocuments.file
            );
          }
          // for (const [key, value] of formData.entries()) {
          //   console.log(key, value);
          // }
          const res = await requestPayment(formData);
          onSuccess({ transaction: res.data });
          // console.log(res);
          setOpen(false);
          setStep(1);
          onSuccess();
          toast.success(t('success'));
        } catch (error) {
          toast.error(error.message);
          const match = error.message.match(/(\d+)\s*seconds?/i);
          if (match) {
            const remainingSeconds = Number(match[1]);
            reset(remainingSeconds);
          }
          setStep(1);
        }
      });
    }
  };

  const initResetPin = async () => {
    try {
      await initTransactionPinreset({ email: user?.email });
      setStep(3);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleBackToStepOne = () => {
    setStep(1);
  };

  const handleToStepFive = () => {
    setStep(5);
  };

  const handleResetPin = async () => {
    try {
      const res = await transactionPinreset({
        business_id: business?.id,
        pin: newPin,
        user_id: user?.id,
        otp: otp
      });
      toast.success(res.message);
      setStep(1);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    const fetchTransactionPin = async () => {
      try {
        await getTransactionPin(business.id);
      } catch {
        setStep(4);
      }
    };

    fetchTransactionPin();
  }, [business]);

  const handleCreatePin = () => {
    if (step === 4) {
      startTransition(async () => {
        try {
          const res = await createTransactionPin({
            business_id: business.id,
            pin: addPin
          });
          // console.log(res);
          // setOpen(false);
          setStep(1);
          // onSuccess();
          toast.success(res.message);
        } catch (error) {
          toast.error(error.message);
          // setStep(1);
        }
      });
    }
  };

  function renderFooter() {
    switch (step) {
      case 1:
        return (
          <div className='flex justify-end gap-4'>
            <Button variant='outline' onClick={() => setOpen(false)}>
              {t('button.cancel')}
            </Button>
            <Button
              onClick={handleNext}
              loading={timeLeft > 0}
              disabled={timeLeft > 0 || pin.length !== 6}
            >
              {timeLeft > 0 ? formattedTimeLeft : t('button.confirm')}
            </Button>
          </div>
        );
      case 3:
        return (
          <div className='flex justify-end gap-4'>
            <Button variant='outline' onClick={handleBackToStepOne}>
              {t('button.back')}
            </Button>
            <Button onClick={handleToStepFive} disabled={otp.length !== 6}>
              {t('button.submit')}
            </Button>
          </div>
        );
      case 4:
        return (
          <div className='flex justify-end gap-4'>
            <Button variant='outline' onClick={() => setOpen(false)}>
              {t('button.cancel')}
            </Button>
            <Button onClick={handleCreatePin} disabled={addPin.length !== 6}>
              {t('button.submit')}
            </Button>
          </div>
        );
      case 5:
        return (
          <div className='flex justify-end gap-4'>
            <Button variant='outline' onClick={() => setOpen(false)}>
              {t('button.back')}
            </Button>
            <Button onClick={handleResetPin} disabled={newPin.length !== 6}>
              {t('button.submit')}
            </Button>
          </div>
        );
    }
  }
  return (
    <Modal
      modal
      containerClassName='max-w-lg'
      open={open}
      toggleModal={setOpen}
      trigger={
        <Button className='w-full' loading={false} type='button'>
          {t('button.send_payment')}
        </Button>
      }
      title={getTitle()}
      footer={renderFooter()}
    >
      {/* Step 1: Enter PIN */}
      {step === 1 && (
        <div className='space-y-5'>
          <DialogDescription className='text-center text-grey-800'>
            {t('confirm.description')}
          </DialogDescription>
          <InputOTP
            containerClassName='justify-around md:px-8'
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            value={pin}
            onChange={setPin}
          >
            <>
              {[...Array(6)].map((_, i) => (
                <InputOTPSlot
                  hidden
                  key={i}
                  className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                  index={i}
                />
              ))}
            </>
          </InputOTP>
          <div className='flex items-center justify-center gap-1 text-center'>
            <p className='text-sm font-medium text-grey-700'>
              {t('confirm.forgot')}
            </p>
            <Button
              className='p-0 hover:bg-transparent'
              onClick={initResetPin}
              size='sm'
              variant='ghost'
            >
              <p className='text-sm text-brand-primary'>{t('confirm.reset')}</p>
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Processing */}
      {step === 2 && (
        <div className='flex flex-col items-center justify-center space-y-4 py-10'>
          <Loader2 className='h-10 w-10 animate-spin text-brand-primary' />
          <p>{t('processing_transaction')}</p>
        </div>
      )}

      {/* Step 3: Reset PIN */}
      {step === 3 && (
        <div className='space-y-5'>
          <DialogDescription>
            <p className='mx-auto max-w-xs text-center text-sm font-medium text-grey-800'>
              {t('reset_pin')} {user?.email}
            </p>
          </DialogDescription>
          <InputOTP
            containerClassName='justify-around md:px-8'
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            value={otp}
            onChange={setOtp}
          >
            <>
              {[...Array(6)].map((_, i) => (
                <InputOTPSlot
                  key={i}
                  hidden
                  className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                  index={i}
                />
              ))}
            </>
          </InputOTP>
        </div>
      )}
      {step === 4 && (
        <div className='space-y-5'>
          <DialogDescription>
            <p className='mx-auto max-w-xs text-center text-sm font-medium text-grey-800'>
              {t('set_pin')}
            </p>
          </DialogDescription>
          <InputOTP
            containerClassName='justify-around md:px-8'
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            value={addPin}
            onChange={setAddPin}
          >
            <>
              {[...Array(6)].map((_, i) => (
                <InputOTPSlot
                  key={i}
                  hidden
                  className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                  index={i}
                />
              ))}
            </>
          </InputOTP>
        </div>
      )}
      {step === 5 && (
        <div className='space-y-5'>
          <DialogDescription>
            <p className='mx-auto max-w-xs text-center text-sm font-medium text-grey-800'>
              {t('new_pin')}
            </p>
          </DialogDescription>
          <InputOTP
            containerClassName='justify-around md:px-8'
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            value={newPin}
            onChange={setNewPin}
          >
            <>
              {[...Array(6)].map((_, i) => (
                <InputOTPSlot
                  hidden
                  key={i}
                  className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                  index={i}
                />
              ))}
            </>
          </InputOTP>
        </div>
      )}
    </Modal>
  );
}
