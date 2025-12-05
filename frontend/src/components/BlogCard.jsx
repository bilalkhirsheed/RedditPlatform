import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './ImageWithFallback.jsx';
import { urlFor } from '@/lib/sanity';

export function BlogCard({ post }) {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  const handleClick = () => {
    // Use slug if available, otherwise use _id
    const identifier = post.slug?.current || post._id;
    navigate(`/Blogs/${identifier}`);
  };

  return (
    <article
      className="group relative bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer h-full flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
        <ImageWithFallback
          src={
            post.imageUrl || 
            (post.mainImage && urlFor(post.mainImage).width(800).height(600).url()) ||
            (post.imageAsset && urlFor(post.imageAsset).width(800).height(600).url()) ||
            ''
          }
          alt={post.title}
          className={`w-full h-full object-cover transition-transform duration-500 ${
            isHovered ? 'scale-110' : 'scale-100'
          }`}
          loading="lazy"
        />
        
        {/* Gradient Overlay */}
        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Category Badge */}
        <div className="absolute top-4 left-4 z-10">
          <Badge className="bg-[#FF5722] text-white hover:bg-[#FF5722]">
            {post.category}
          </Badge>
        </div>

        {/* Hover Title & Description */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-6 text-white transition-all duration-300 ${
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <h3 className="text-white mb-2">{post.title}</h3>
          <p className="text-white/90 text-sm line-clamp-2">
            {post.description}
          </p>
        </div>
      </div>

      {/* Footer Shown When Not Hovered */}
      <div
        className={`p-5 flex-1 flex flex-col justify-between transition-opacity duration-300 ${
          isHovered ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div>
          <h3 className="text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-600 mt-4">
          <span>{post.author?.name || 'Unknown Author'}</span>
          <span>{post.readTime || '5 min read'}</span>
        </div>
      </div>
    </article>
  );
}
