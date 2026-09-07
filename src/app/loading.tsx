import { SkeletonLoader } from '../components/common/SkeletonLoader';

export default function Loading() {
  return (
    <div className="p-6">
      <SkeletonLoader rows={6} />
    </div>
  );
}
