import { Address } from '../../types';

export const AddressDetails = ({
  addressInfo
}: {
  addressInfo: Address | null;
}) => {
  return (
    <>
      {addressInfo ? (
        <div>
          <p className='text-sm font-medium text-grey-600'>
            {addressInfo?.address_line1 && (
              <>
                {addressInfo?.address_line1 + ' ' + addressInfo?.address_line2}
                <br />
              </>
            )}
            {`${addressInfo.city}, ${addressInfo.state}, ${addressInfo.postal_code}`}
            <br />
            {addressInfo.country}
            <br />
          </p>
        </div>
      ) : (
        <div>
          <p className='text-xs italic text-grey-400'>Not provided</p>
        </div>
      )}
    </>
  );
};
