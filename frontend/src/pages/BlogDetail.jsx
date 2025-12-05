import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, User, Calendar } from "lucide-react";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { PortableText } from "@/components/PortableText";
import { getBlogPostById, getBlogPostBySlug, getRelatedBlogPosts, urlFor } from "@/lib/sanity";
import { useQuery } from "@tanstack/react-query";

// Related Posts Component
function RelatedPosts({ category, excludeId }) {
  const navigate = useNavigate();
  const { data: relatedPosts = [] } = useQuery({
    queryKey: ['relatedPosts', category, excludeId],
    queryFn: () => getRelatedBlogPosts(category, excludeId, 2),
    enabled: !!category && !!excludeId,
  });

  if (relatedPosts.length === 0) return null;

  return (
    <div className="mt-16 pt-8 border-t border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Related Articles
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {relatedPosts.map((relatedPost) => {
          const identifier = relatedPost.slug?.current || relatedPost._id;
          return (
            <div
              key={relatedPost._id}
              onClick={() => navigate(`/Blogs/${identifier}`)}
              className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-200"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src={
                    relatedPost.imageUrl || 
                    (relatedPost.mainImage && urlFor(relatedPost.mainImage).width(600).height(450).url()) ||
                    (relatedPost.imageAsset && urlFor(relatedPost.imageAsset).width(600).height(450).url()) ||
                    ''
                  }
                  alt={relatedPost.title}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-5">
                <Badge className="bg-[#FF5722] text-white mb-2">
                  {relatedPost.category}
                </Badge>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {relatedPost.title}
                </h3>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{relatedPost.author?.name || 'Unknown Author'}</span>
                  <span>{relatedPost.readTime || '5 min read'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Try to fetch by slug first, then by ID
  const { data: post, isLoading, error } = useQuery({
    queryKey: ['blogPost', id],
    queryFn: async () => {
      // First try to get by slug
      try {
        const postBySlug = await getBlogPostBySlug(id);
        if (postBySlug) return postBySlug;
      } catch (e) {
        // If slug fails, try by ID
      }
      return await getBlogPostById(id);
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="text-gray-600">Loading blog post...</div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Blog Post Not Found</h1>
          <p className="text-gray-600 mb-4">
            {error ? 'Error loading blog post. Please check your Sanity configuration.' : 'The blog post you are looking for does not exist.'}
          </p>
          <button
            onClick={() => navigate("/Blogs")}
            className="text-primary hover:underline"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Image Section */}
      <div className="relative w-full h-[60vh] min-h-[400px] max-h-[600px] overflow-hidden">
        <ImageWithFallback
          src={
            post.imageUrl || 
            (post.mainImage && urlFor(post.mainImage).width(1200).height(800).url()) ||
            (post.imageAsset && urlFor(post.imageAsset).width(1200).height(800).url()) ||
            ''
          }
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        {/* Back Button */}
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={() => navigate("/Blogs")}
            className="flex items-center gap-2 bg-white/90 hover:bg-white text-gray-900 px-4 py-2 rounded-lg transition-all duration-200 shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blogs
          </button>
        </div>

        {/* Category Badge */}
        <div className="absolute top-4 right-4 z-10">
          <Badge className="bg-[#FF5722] text-white hover:bg-[#FF5722] text-base px-4 py-2">
            {post.category}
          </Badge>
        </div>

        {/* Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 text-white">
          <div className="container mx-auto max-w-4xl">
            <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-white/90">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{post.author?.name || 'Unknown Author'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>
                  {post.publishedAt 
                    ? new Date(post.publishedAt).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })
                    : 'Recent'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{post.readTime || '5 min read'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <article className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Article Meta */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <p className="text-lg text-gray-600 leading-relaxed">
              {post.description}
            </p>
          </div>

          {/* Article Content */}
          {post.body ? (
            <PortableText value={post.body} />
          ) : (
            <div className="prose prose-lg max-w-none">
              <div className="text-gray-700 leading-relaxed space-y-6">
                <p className="text-lg">{post.description}</p>
                <p>Content coming soon...</p>
              </div>
            </div>
          )}

          {/* Author Section */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex items-center gap-4">
              {(() => {
                // Get author image URL - try multiple sources
                let authorImageUrl = null;
                
                if (post.author?.imageUrl) {
                  authorImageUrl = post.author.imageUrl;
                } else if (post.author?.imageAsset) {
                  authorImageUrl = urlFor(post.author.imageAsset).width(128).height(128).url();
                } else if (post.author?.image) {
                  authorImageUrl = urlFor(post.author.image).width(128).height(128).url();
                }
                
                return authorImageUrl ? (
                  <img
                    src={authorImageUrl}
                    alt={post.author?.name || 'Author'}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                    onError={(e) => {
                      // Hide image and show fallback if it fails to load
                      e.target.style.display = 'none';
                      const fallback = e.target.nextElementSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null;
              })()}
              {(() => {
                // Show fallback if no image or image failed to load
                const hasImage = post.author?.imageUrl || post.author?.imageAsset || post.author?.image;
                return (
                  <div 
                    className={`w-16 h-16 rounded-full bg-gradient-to-br from-[#FF5722] to-amber-500 flex items-center justify-center text-white text-xl font-bold ${hasImage ? 'hidden' : ''}`}
                  >
                    {post.author?.name?.charAt(0) || 'A'}
                  </div>
                );
              })()}
              <div>
                <h3 className="font-semibold text-gray-900">{post.author?.name || 'Unknown Author'}</h3>
                <p className="text-sm text-gray-600">{post.author?.bio || 'Travel Writer & Explorer'}</p>
              </div>
            </div>
          </div>

          {/* Related Posts Section */}
          <RelatedPosts category={post.category} excludeId={post._id} />
        </div>
      </article>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-8 space-y-4">
          <div className="text-gray-600">
            <p>
              <strong>Travel insights powered by community.</strong> Updated weekly.{' '}
              <a href="#" className="text-[#FF5722] hover:text-[#F4511E] underline">
                Submit your story
              </a>
            </p>
          </div>
          <div className="text-gray-500 text-sm">
            All content is for informational purposes only. Always verify travel information
            independently before making decisions.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BlogDetail;