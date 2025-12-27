import ImageCarousel from './ImageCarousel';

const ImageCarouselExample = () => {
  return (
    <div className="container mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-center">Campaign Images Gallery</h2>
      
      {/* Full width carousel */}
      <div className="w-full h-[400px] mb-8">
        <ImageCarousel />
      </div>

      {/* Or use in a grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-[300px]">
          <ImageCarousel />
        </div>
        <div className="h-[300px]">
          <ImageCarousel />
        </div>
      </div>
    </div>
  );
};

export default ImageCarouselExample;
