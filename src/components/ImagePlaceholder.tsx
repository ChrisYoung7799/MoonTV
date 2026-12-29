const ImagePlaceholder = ({ aspectRatio }: { aspectRatio: string }) => (
  <div className={`w-full ${aspectRatio} cinema-skeleton rounded-xl`} />
);

export { ImagePlaceholder };
