'use client';

import { Loader2Icon } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import {
  getRfqDocuments,
  updateRfqResponseStatus,
  RfqDocumentType
} from '@/features/dealroom/api/dealroom';
import { userStore } from '@/store/user.store';

type DocumentModalProps = {
  responseId: string;
  open: boolean;
  onClose: () => void;
  onStatusUpdate?: () => void;
};

export const DocumentModal = ({
  responseId,
  open,
  onClose,
  onStatusUpdate
}: DocumentModalProps) => {
  const { user } = userStore();
  const [document, setDocument] = useState<RfqDocumentType | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageStatus, setImageStatus] = useState('loading');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (open && responseId) {
      fetchDocument();
    }
  }, [open, responseId]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      const response = await getRfqDocuments(responseId);

      if (response.data && response.data.length > 0) {
        setDocument(response.data[0]);
        setImageStatus('loading');
      } else {
        toast.error('No document found for this response');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!responseId || !user?.id) {
      toast.error('Missing required information');
      return;
    }

    try {
      setUpdating(true);
      await updateRfqResponseStatus(responseId, 'accepted', user.id);

      toast.success('Response accepted successfully');
      onStatusUpdate?.();
      onClose();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to accept response');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Modal
      open={open}
      fullScreen
      toggleModal={onClose}
      title='Review Response Document'
      footer={
        <div className='flex w-full justify-end gap-3'>
          <Button variant='outline' onClick={onClose} disabled={updating}>
            Cancel
          </Button>
          <Button
            onClick={handleAccept}
            loading={updating}
            disabled={!document || updating}
          >
            Accept Quote
          </Button>
        </div>
      }
    >
      <div className='space-y-4'>
        {loading ? (
          <div className='flex items-center justify-center py-20'>
            <Loader2Icon
              className='size-10 animate-spin text-grey-400'
              strokeWidth={1}
            />
          </div>
        ) : document ? (
          <>
            <div className='border-grey-200 rounded-lg border p-4'>
              {imageStatus === 'loading' && (
                <div className='flex items-center justify-center py-20'>
                  <Loader2Icon
                    className='size-10 animate-spin text-grey-400'
                    strokeWidth={1}
                  />
                </div>
              )}

              {imageStatus === 'error' && (
                <div className='p-8 text-center text-red-400'>
                  <div className='text-2xl'>⚠️</div>
                  <p className='text-sm'>Failed to load document</p>
                </div>
              )}

              <Image
                src={document.document_url}
                alt={document.document_name}
                width={600}
                height={600}
                className={`mx-auto max-h-96 max-w-full rounded ${
                  imageStatus !== 'loaded' ? 'h-0 opacity-0' : 'opacity-100'
                }`}
                onLoad={() => setImageStatus('loaded')}
                onError={() => setImageStatus('error')}
              />
            </div>
          </>
        ) : (
          <div className='py-10 text-center text-grey-500'>
            <p>No document available</p>
          </div>
        )}
      </div>
    </Modal>
  );
};
