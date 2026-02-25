const DealWallet = ({
  balance = 0.0,
  currency = 'NGN'
}: {
  balance: number;
  currency: string;
}) => {
  const formattedBalance = Number(balance).toFixed(2);

  return (
    <div className='wallet w-full rounded-lg bg-white p-6'>
      <h2 className='mb-3 text-sm font-normal text-grey-700'>Deal wallet</h2>

      <div className=''>
        <p className='mb-2 text-xs text-grey-500'>Available balance</p>
        <p className='text-2xl font-[500] text-grey-800'>
          {currency} {formattedBalance}
        </p>
      </div>
    </div>
  );
};

export default DealWallet;
