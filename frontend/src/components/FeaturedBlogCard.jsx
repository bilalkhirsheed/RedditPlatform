import { useNavigate } from 'react-router-dom';
import { ImageWithFallback } from './ImageWithFallback.jsx';
import { urlFor } from '@/lib/sanity';

export function FeaturedBlogCard({ post }) {
  const navigate = useNavigate();

  const handleClick = () => {
    // Use slug if available, otherwise use _id
    const identifier = post.slug?.current || post._id;
    navigate(`/Blogs/${identifier}`);
  };

  return (
    <article 
      className="flex gap-4 group cursor-pointer"
      onClick={handleClick}
    >
      {/* Thumbnail */}
      <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
        <ImageWithFallback
          src={
            post.imageUrl || 
            (post.mainImage && urlFor(post.mainImage).width(200).height(200).url()) ||
            (post.imageAsset && urlFor(post.imageAsset).width(200).height(200).url()) ||
            ''
          }
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          loading="lazy"
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4 className="text-gray-900 text-sm mb-1 line-clamp-2 group-hover:text-[#FF5722] transition-colors">
          {post.title}
        </h4>
        <p className="text-xs text-gray-500">
          {post.publishedAt 
            ? new Date(post.publishedAt).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })
            : 'Recent'}
        </p>
      </div>
    </article>
  );
}
