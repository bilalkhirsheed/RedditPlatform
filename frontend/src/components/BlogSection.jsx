import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Calendar, Tag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllBlogPosts, urlFor } from "@/lib/sanity";
import { useQuery } from "@tanstack/react-query";
import { ImageWithFallback } from "./ImageWithFallback";

// Fallback image
const defaultImage = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop";

const BlogSection = () => {
  const navigate = useNavigate();

  // Fetch blog posts from Sanity
  const { data: blogPosts = [], isLoading } = useQuery({
    queryKey: ["blogPosts", "homepage"],
    queryFn: getAllBlogPosts,
    staleTime: 300000, // Cache for 5 minutes
  });

  // Get latest 6 blog posts for homepage
  const displayPosts = blogPosts.slice(0, 6);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Recent";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get image URL for blog post
  const getImageUrl = (post) => {
    if (post.imageUrl) {
      return post.imageUrl;
    }
    if (post.mainImage) {
      return urlFor(post.mainImage).width(800).height(600).url();
    }
    return defaultImage;
  };

  return (
    <section id="blog" className="py-12 sm:py-16 md:py-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-neutral-900 tracking-tight">
            From Our Blog
          </h2>
          <p className="mt-1.5 text-neutral-600 max-w-xl text-sm md:text-base">
            Curated travel stories and insights inspired by the Reddit
            community.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-neutral-600">Loading blog posts...</span>
          </div>
        )}

        {/* Blog Grid */}
        {!isLoading && displayPosts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
            {displayPosts.map((post) => {
              const identifier = post.slug?.current || post._id;
              return (
                <article
                  key={post._id}
                  onClick={() => navigate(`/Blogs/${identifier}`)}
                  className="top-48 group cursor-pointer bg-card border border-border rounded-2xl overflow-hidden hover:shadow-sm transition-all duration-300"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <ImageWithFallback
                      src={getImageUrl(post)}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackSrc={defaultImage}
                    />

                    {/* Hover Arrow (top-right) */}
                    <div className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md
                                  flex items-center justify-center opacity-0 group-hover:opacity-100 
                                  transition-all duration-300 translate-y-[-6px] group-hover:translate-y-0
                                  hover:bg-black/55 cursor-pointer"
                    >
                      <ArrowUpRight className="w-5 h-5 text-white" />
                    </div>
                    <div className="absolute inset-0 group-hover:bg-black/20 transition-all duration-300" />

                    {/* Date + Category — bottom overlay */}
                    <div className="absolute bottom-4 left-4 flex items-center gap-3">
                      <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1.5 rounded-full text-white text-xs font-medium shadow">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(post.publishedAt)}</span>
                      </div>

                      {post.category && (
                        <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1.5 rounded-full text-white text-xs font-medium shadow">
                          <Tag className="w-3.5 h-3.5" />
                          <span>{post.category}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-gray mb-2 group-hover:text-trust-blue transition-colors">
                      {post.title}
                    </h3>

                    <p className="text-slate-gray/70 text-sm md:text-base leading-relaxed line-clamp-2">
                      {post.description || "Read more about this travel story..."}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && displayPosts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-neutral-600">No blog posts found</p>
          </div>
        )}

        {/* See More Button */}
        {!isLoading && displayPosts.length > 0 && (
          <div className="text-center">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/Blogs")}
              className="group text-primary hover:bg-primary hover:text-white transition-all"
            >
              See More Articles
              <ArrowUpRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default BlogSection;
