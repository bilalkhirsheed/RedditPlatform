import { PortableText as SanityPortableText } from '@portabletext/react';
import { urlFor } from '@/lib/sanity';
import { ImageWithFallback } from './ImageWithFallback';

// Custom components for rendering PortableText blocks
const portableTextComponents = {
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;
      const imageUrl = urlFor(value).width(800).height(600).url();
      return (
        <div className="my-8">
          <ImageWithFallback
            src={imageUrl}
            alt={value.alt || 'Blog image'}
            className="w-full rounded-lg"
          />
          {value.alt && (
            <p className="text-sm text-gray-500 mt-2 text-center italic">
              {value.alt}
            </p>
          )}
        </div>
      );
    },
  },
  block: {
    h1: ({ children }) => (
      <h1 className="text-4xl font-bold text-gray-900 mt-8 mb-4">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-3xl font-bold text-gray-900 mt-6 mb-3">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-2xl font-semibold text-gray-900 mt-4 mb-2">
        {children}
      </h3>
    ),
    normal: ({ children }) => (
      <p className="text-gray-700 leading-relaxed mb-4">{children}</p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-[#FF5722] pl-4 italic text-gray-600 my-4">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-gray-900">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ value, children }) => {
      const target = value?.href?.startsWith('http') ? '_blank' : undefined;
      return (
        <a
          href={value?.href}
          target={target}
          rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          className="text-[#FF5722] hover:text-[#F4511E] underline"
        >
          {children}
        </a>
      );
    },
  },
};

export function PortableText({ value }) {
  if (!value) return null;
  
  return (
    <div className="prose prose-lg max-w-none">
      <SanityPortableText value={value} components={portableTextComponents} />
    </div>
  );
}





