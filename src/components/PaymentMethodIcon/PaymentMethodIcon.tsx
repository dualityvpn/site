// The icon of a payment method outside the stores (the address getPaymentMethods found, or null: none in this build).
export default function PaymentMethodIcon({
  src,
  height = 24,
  className,
}: {
  src: string | null;
  height?: number;
  className?: string;
}) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      height={height}
      className={className}
    />
  );
}
