type SkeletonProps = { className: string };

// Bilinçli olarak hareketsiz: 07 kuralı sürekli tekrar eden animasyona izin vermez.
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={`bg-border rounded-sm ${className}`}
    />
  );
}
