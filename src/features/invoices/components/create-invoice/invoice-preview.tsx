import React from 'react';

export interface InvoicePreviewProps {
  invoiceTitle?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  billOfLading?: string;
  reference?: string;
  buyerReference?: string;
  exporter?: string;
  cosignee?: string;
  buyer?: string;
  methodOfDispatch?: string;
  typeOfShipment?: string;
  countryOfOrigin?: string;
  countryOfDestination?: string;
  vesselAircraft?: string;
  voyageNo?: string;
  portOfLoading?: string;
  portOfDischarge?: string;
  dateOfDeparture?: string;
  finalDestination?: string;
  paymentTerms?: string;
  marinePolicyNo?: string;
  letterOfCreditNo?: string;
  additionalInfo?: string;
  bankDetails?: string;
  authorizedSignatory?: string;
  signature?: string;
  invoiceItems?: Array<{
    code: string;
    item: string;
    unit_type: string;
    hs_code?: string;
    unit_price: number;
    quantity: number;
  }>;
  currency?: string;
  totalAmount?: number;
  consignmentAmount?: number;
}

const InvoicePreview = ({
  invoiceTitle,
  additionalInfo,
  invoiceNumber,
  invoiceDate,
  billOfLading,
  reference,
  exporter,
  cosignee,
  buyer,
  buyerReference,
  methodOfDispatch,
  typeOfShipment,
  countryOfOrigin,
  countryOfDestination,
  vesselAircraft,
  voyageNo,
  portOfLoading,
  paymentTerms,
  portOfDischarge,
  dateOfDeparture,
  finalDestination,
  marinePolicyNo,
  letterOfCreditNo,
  authorizedSignatory,
  signature,
  invoiceItems = [],
  currency = 'NGN',
  totalAmount = 0,
  consignmentAmount = 0,
  bankDetails
}: InvoicePreviewProps) => {
  return (
    <div className='bg-card p-10 text-foreground shadow-md'>
      <div className='flex flex-col gap-1'>
        <h4 className='text-center text-lg font-semibold uppercase text-foreground'>
          {invoiceTitle}
        </h4>
        <div className='border-[0.5px] border-border'>
          <div className='grid grid-cols-2 border-b border-border'>
            <div className='flex flex-col justify-between gap-4 p-2'>
              <p>Exporter</p>
              <p className='w-full justify-center text-center'>{exporter}</p>
            </div>
            <div className='flex flex-col'>
              <p className='flex items-end justify-end border-l-[0.5px] border-border p-2'>
                Page 1 of 1
              </p>
              <div className='grid grid-cols-2 border-[0.5px] border-border'>
                <div className='flex flex-col gap-2 p-2'>
                  <p>Invoice Number & Date</p>
                  <div className='flex w-full items-center justify-between'>
                    <p>{invoiceNumber}</p>
                    <p>{invoiceDate}</p>
                  </div>
                </div>
                <div className='flex flex-col gap-2 border-l-[0.5px] border-border p-2'>
                  <p>Bill of Lading Number</p>
                  <p>{billOfLading}</p>
                </div>
              </div>
              <div className='grid grid-cols-2'>
                <div className='flex flex-col gap-2 border-l-[0.5px] border-border p-2'>
                  <p>Reference</p>
                  <p>{reference}</p>
                </div>
                <div className='flex flex-col gap-2 border-l border-border p-2'>
                  <p>Buyer Reference</p>
                  <p>{buyerReference}</p>
                </div>
              </div>
            </div>
          </div>
          <div className='grid grid-cols-2 border-b border-border'>
            <div className='flex flex-col justify-between gap-4 border-r border-border p-2'>
              <p>Consignee</p>
              <p className='w-full justify-center text-center'>{cosignee}</p>
            </div>
            <div className='flex flex-col justify-between gap-4 p-2'>
              <p>Buyer (If not consignee)</p>
              <p className='w-full justify-center text-center'>{buyer}</p>
            </div>
          </div>
          <div className='grid grid-cols-4 border-b border-border'>
            <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
              <p>Method of Dispatch</p>
              <p>{methodOfDispatch}</p>
            </div>
            <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
              <p>Type of Shipment</p>
              <p>{typeOfShipment}</p>
            </div>
            <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
              <p>Country of Origin of Goods</p>
              <p>{countryOfOrigin}</p>
            </div>
            <div className='flex flex-col gap-2 p-2'>
              <p>Country of Final Destination</p>
              <p>{countryOfDestination}</p>
            </div>
          </div>
          <div className='grid grid-cols-2 border-b border-gray-800'>
            <div className='grid grid-cols-2'>
              <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
                <p>Vessel / Aircraft</p>
                <p>{vesselAircraft}</p>
              </div>
              <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
                <p>Voyage No.</p>
                <p>{voyageNo}</p>
              </div>
              <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
                <p>Port of Loading</p>
                <p>{portOfLoading}</p>
              </div>
              <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
                <p>Date of Departure</p>
                <p>{dateOfDeparture}</p>
              </div>
            </div>
            <div className='flex flex-col justify-between gap-4 p-2'>
              <p>Terms / Method of payment</p>
              <p className='w-full justify-center text-center'>
                {paymentTerms}
              </p>
            </div>
          </div>
          <div className='grid grid-cols-4 border-b border-gray-800'>
            <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
              <p>Port of discharge</p>
              <p>{portOfDischarge}</p>
            </div>
            <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
              <p>Final destination</p>
              <p>{finalDestination}</p>
            </div>
            <div className='flex flex-col gap-2 border-r border-gray-800 p-2'>
              <p>Marine cover policy no</p>
              <p>{marinePolicyNo}</p>
            </div>
            <div className='flex flex-col gap-2 p-2'>
              <p>Letter of credit no</p>
              <p>{letterOfCreditNo}</p>
            </div>
          </div>
          <table className='w-full'>
            <thead>
              <tr>
                <th className='border-b-[0.5px] border-gray-800 p-2'>
                  Product code
                </th>
                <th className='border-b-[0.5px] border-l-[0.5px] border-gray-800 p-2'>
                  Product Description
                </th>
                <th className='border-b-[0.5px] border-l-[0.5px] border-gray-800 p-2'>
                  HS Code
                </th>
                <th className='border-b-[0.5px] border-l-[0.5px] border-gray-800 p-2'>
                  Unit Price
                </th>
                <th className='border-b-[0.5px] border-l-[0.5px] border-gray-800 p-2'>
                  Unit Quantity
                </th>
                <th className='border-b-[0.5px] border-l-[0.5px] border-gray-800 p-2'>
                  Unit Type
                </th>
              </tr>
            </thead>
            <tbody>
              {invoiceItems.map((item, index) => (
                <tr key={index}>
                  <td className='border-[0.5px] border-gray-800 p-2'>
                    {item.code}
                  </td>
                  <td className='border-[0.5px] border-gray-800 p-2'>
                    {item.item}
                  </td>
                  <td className='border-[0.5px] border-gray-800 p-2'>
                    {item.hs_code}
                  </td>
                  <td className='border-[0.5px] border-gray-800 p-2'>
                    {item.unit_price}
                  </td>
                  <td className='border-[0.5px] border-gray-800 p-2'>
                    {item.quantity}
                  </td>
                  <td className='border-[0.5px] border-gray-800 p-2'>
                    {item.unit_type}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className='flex w-full items-center justify-center gap-4 border-b border-gray-800'>
            <p>Consignment total:</p>
            <p>{consignmentAmount}</p>
          </div>
          <div className='grid grid-cols-2 border-b border-gray-800'>
            <div className='flex flex-col justify-between gap-4 p-2'>
              <p>Additional information</p>
              <p className='w-full justify-center text-center'>
                {additionalInfo}
              </p>
            </div>
            <div className='flex flex-col'>
              <div className='flex w-full border-b border-gray-800'>
                <p className='flex w-[60%] flex-col gap-2 border-l border-gray-800 p-2'>
                  Total
                </p>
                <p className='flex flex-col gap-2 border-l border-gray-800 p-2'>
                  <p>{totalAmount}</p>
                </p>
              </div>
              <div className='flex w-full border-b border-gray-800'>
                <div className='flex w-[60%] flex-col gap-2 border-l border-gray-800 p-2'>
                  <p>Incoterms® 2020</p>
                  <p>{billOfLading}</p>
                </div>
                <div className='flex flex-col gap-2 border-l border-gray-800 p-2'>
                  <p>Currency</p>
                  <p>{currency}</p>
                </div>
              </div>
              <div className='flex flex-col gap-2 border-l-[0.5px] border-gray-800 p-2'>
                <p>Signatory company</p>
                <p className='font-[600]'>Better Brydge Technologies</p>
              </div>
            </div>
          </div>
          <div className='grid grid-cols-2'>
            <div className='flex flex-col justify-between gap-4 p-2'>
              <p>Bank Details / Payment Method</p>
              <p className='w-full justify-center text-center'>{bankDetails}</p>
            </div>
            <div className='flex flex-col'>
              <div className='flex flex-col gap-2 border-b-[0.5px] border-l-[0.5px] border-gray-800 p-2'>
                <p>Name of Authorized Signatory</p>
                <p className='font-[600]'>{authorizedSignatory}</p>
              </div>
              <div className='flex flex-col gap-2 border-l-[0.5px] border-gray-800 p-2'>
                <p>Signature</p>
                <p className='font-[600]'>{signature}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
