const convertToUsd = (amount: number | null | undefined) => {
  if (amount === null || amount === undefined) return 0;
  return amount / 100;
};

export { convertToUsd };
