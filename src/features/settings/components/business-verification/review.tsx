import { PenLineIcon } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { Agreement } from '@/components/agreement';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';
import { StepProps } from '@/types';

import { verifyBusiness } from '../../api';

import { NavigationButton } from './nav-button';
import { InitialDataType } from './stepper';

export const ReviewAndFinish = ({
  onPrevious,
  initialData,
  onNext,
  goTo
}: StepProps<InitialDataType>) => {
  const business = useBusiness((state) => state.business);
  const setBusiness = useBusiness((state) => state.setBusiness);

  const [loading, startTransition] = useTransition();

  const t = useTranslations('settings.business_verification.review_finish');

  function handleCancel() {
    onPrevious();
  }

  function toBusinessVerificationFormData(formData: any): FormData {
    const fd = new FormData();

    fd.append('country_iso', formData.ownershipDetails.country_iso || '');
    fd.append('first_name', formData.ownershipDetails.first_name || '');
    fd.append('last_name', formData.ownershipDetails.last_name || '');
    fd.append('id_document', formData.ownershipDetails.id_document || '');
    fd.append('email', formData.ownershipDetails.email || '');
    fd.append('phone_number', formData.ownershipDetails.phone_number || '');
    fd.append('business_id', business.id || '');
    fd.append('address_line1', formData.businessAddress.address_line1 || '');
    fd.append('address_line2', formData.businessAddress.address_line2 || '');
    fd.append('city', formData.businessAddress.city || '');
    fd.append('state', formData.businessAddress.state || '');
    fd.append('postal_code', formData.businessAddress.postal_code || '');
    fd.append('country', formData.businessAddress.country || '');
    fd.append('name', formData.businessDetails.name || '');
    fd.append(
      'registration_number',
      formData.businessDetails.registration_number || ''
    );
    fd.append(
      'tax_identification_number',
      formData.businessDetails.tax_identification_number || ''
    );
    fd.append(
      'dob',
      formData.ownershipDetails.dob
        ? formData.ownershipDetails.dob.toISOString().slice(0, 10)
        : ''
    );
    fd.append('gender', formData.ownershipDetails.gender || '');
    fd.append('id_number', formData.ownershipDetails.id_number || '');
    fd.append('bvn', formData.ownershipDetails.bvn || '');

    if (formData.businessDetails.cac_certificate?.file) {
      fd.append(
        'cac_certificate',
        formData.businessDetails.cac_certificate.file,
        formData.businessDetails.cac_certificate.file.name
      );
    }
    if (formData.businessDetails.memorandum_of_understanding?.file) {
      fd.append(
        'memorandum_of_understanding',
        formData.businessDetails.memorandum_of_understanding.file,
        formData.businessDetails.memorandum_of_understanding.file.name
      );
    }
    if (formData.businessDetails.status_report?.file) {
      fd.append(
        'status_report',
        formData.businessDetails.status_report.file,
        formData.businessDetails.status_report.file.name
      );
    }
    if (formData.businessDetails.utility_bill?.file) {
      fd.append(
        'utility_bill',
        formData.businessDetails.utility_bill.file,
        formData.businessDetails.utility_bill.file.name
      );
    }
    if (formData.ownershipDetails.id_document?.file) {
      fd.append(
        'id_document',
        formData.ownershipDetails.id_document.file,
        formData.ownershipDetails.id_document.file.name
      );
    }
    if (formData.ownershipDetails.front_of_id?.file) {
      fd.append(
        'front_of_id',
        formData.ownershipDetails.front_of_id.file,
        formData.ownershipDetails.front_of_id.file.name
      );
    }
    if (formData.ownershipDetails.back_of_id?.file) {
      fd.append(
        'back_of_id',
        formData.ownershipDetails.back_of_id.file,
        formData.ownershipDetails.back_of_id.file.name
      );
    }

    return fd;
  }

  function handleSubmit() {
    startTransition(async () => {
      try {
        const fd = toBusinessVerificationFormData(initialData);
        const res = await verifyBusiness(fd);
        toast.success(res.message);
        setBusiness({ ...business, verification_status: 'pending' });
        onNext();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <>
      <div className='w-full space-y-8'>
        <div className='space-y-1'>
          <h2 className='text-2xl font-semibold text-grey-800'>{t('title')}</h2>
          <p className='text-sm text-grey-600'>{t('description')}</p>
        </div>

        {/* Business Details */}
        <div className=''>
          <h4 className='pb-1 text-xs font-medium uppercase text-grey-600'>
            {t('business_details.title')}
          </h4>
          <div className='space-y-8 rounded-lg border border-divider-primary bg-white p-4'>
            <Item
              title={t('business_details.business_name')}
              description={initialData?.businessDetails?.name}
              onEdit={() => goTo(1)}
            />
            <Item
              title={t('business_details.others')}
              description='Documents, Address'
            />
          </div>
        </div>

        {/* Ownership Details */}
        <div className=''>
          <h4 className='pb-1 text-xs font-medium uppercase text-grey-600'>
            {t('ownership_details.title')}
          </h4>
          <div className='space-y-8 rounded-lg border border-divider-primary bg-white p-4'>
            <Item
              title={t('ownership_details.business_representative')}
              description={
                initialData?.ownershipDetails?.first_name +
                ' ' +
                initialData?.ownershipDetails?.last_name
              }
              onEdit={() => goTo(2)}
            />
            <Item
              title={t('ownership_details.others')}
              description='BVN, Phone, Nationality'
            />
          </div>
        </div>

        {/* Bank Details */}
        {/* <div className='py-2'>
          <h4 className='pb-1 text-xs font-medium uppercase text-grey-600'>
            {t('bank_details.title')}
          </h4>
          <div className='space-y-8 rounded-lg border border-divider-primary bg-white p-4'>
            <Item
              title={t('ownership_details.business_representative')}
              description={'BrydgeHQ'}
              onEdit={() => goTo(1)}
            />
            <Item
              title={t('ownership_details.others')}
              description='BVN, Phone, Nationality'
            />
          </div>
        </div> */}

        <Agreement className='rounded-lg bg-surface-secondary p-4' />

        <NavigationButton
          onCancel={handleCancel}
          onSubmit={handleSubmit}
          cancelText={t('button.back')}
          submitText={t('button.submit')}
          loading={loading}
          //   disabled={!value}
        />
      </div>
    </>
  );
};

const Item = ({
  title,
  description,
  onEdit
}: {
  title: string;
  description: string;
  onEdit?: () => void;
}) => {
  return (
    <div className='flex items-start justify-between'>
      <div className='space-y-1.5'>
        <p className='text-sm font-medium text-grey-800'>{title}</p>
        <p className='text-xs text-grey-600'>{description}</p>
      </div>

      {onEdit && (
        <Button
          onClick={onEdit}
          className='text-grey-600'
          variant='ghost'
          size='icon'
        >
          <PenLineIcon />
        </Button>
      )}
    </div>
  );
};
