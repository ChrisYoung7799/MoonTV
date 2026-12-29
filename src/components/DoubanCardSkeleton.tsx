import { ImagePlaceholder } from '@/components/ImagePlaceholder';

const DoubanCardSkeleton = () => {
  return (
    <div className='w-full'>
      <ImagePlaceholder aspectRatio='aspect-[2/3]' />
      <div className='mt-2 space-y-1.5 px-0.5'>
        <div className='h-4 w-4/5 rounded-md cinema-skeleton' />
        <div className='h-3 w-1/2 rounded-md cinema-skeleton opacity-70' />
      </div>
    </div>
  );
};

export default DoubanCardSkeleton;
