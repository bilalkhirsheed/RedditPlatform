import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { SentimentBar } from './SentimentBar';
import { AspectTag } from './AspectTag';
import { Eye, ExternalLink, Hotel, Plane, Ticket, TrendingUp } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function EntityCard({ entity, rank }) {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-[#2E7D32]';
    if (score >= 60) return 'text-orange-600';
    return 'text-gray-600';
  };

  const getAffiliateCTA = () => {
    switch (entity.type) {
      case 'Hotels':
        return { icon: Hotel, text: 'Check Prices' };
      case 'Airlines':
        return { icon: Plane, text: 'Compare Flights' };
      case 'Activities':
        return { icon: Ticket, text: 'Book Tour' };
      default:
        return { icon: Eye, text: 'View Details' };
    }
  };

  const affiliateCTA = getAffiliateCTA();
  const AffiliateIcon = affiliateCTA.icon;

  return (
    <article className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="relative aspect-[4/3] bg-gray-200">
        <ImageWithFallback
          src={entity.imageUrl}
          alt={entity.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {entity.whyTopBadge && rank === 1 && (
          <Badge className="absolute top-3 left-3 bg-[#FFD700] text-gray-900 hover:bg-[#FFD700] border-0 shadow-lg">
            #{rank} • Most loved for: {entity.whyTopBadge}
          </Badge>
        )}

        {rank <= 3 && !entity.whyTopBadge && (
          <div className="absolute top-3 left-3 bg-gray-900/80 text-white px-2 py-1 rounded-md">
            #{rank}
          </div>
        )}
      </div>

      <div className="p-5 space-y-3">
        <div>
          <h3 className="text-gray-900 mb-1">{entity.name}</h3>
          <p className="text-gray-600">{entity.location}</p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-[#FFD700]" aria-hidden="true">★</span>
            <span className={getScoreColor(entity.redditScore)}>
              {entity.redditScore.toFixed(1)}/100
            </span>
            <span className="sr-only">Reddit Score</span>
          </div>

          <div className="flex items-center gap-1 text-gray-600">
            <TrendingUp size={14} aria-hidden="true" />
            {entity.mentionCount} mentions
          </div>
        </div>

        <div>
          <div className="text-sm text-gray-600 mb-1.5">Sentiment</div>
          <SentimentBar positive={entity.sentimentPositive} total={entity.mentionCount} />
        </div>

        <div>
          <div className="text-sm text-gray-600 mb-2">Top Aspects</div>
          <div className="flex flex-wrap gap-2">
            {entity.topAspects.slice(0, 3).map((aspect) => (
              <AspectTag key={aspect.aspect} aspect={aspect} />
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button className="flex-1 bg-[#FF5722] hover:bg-[#F4511E]" size="sm">
            <Eye size={16} className="mr-1" aria-hidden="true" />
            View Details
          </Button>

          <Button variant="outline" size="sm" asChild className="border-gray-300">
            <a
              href={entity.redditThreadUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Read on Reddit (opens in new tab)"
            >
              <ExternalLink size={16} className="mr-1" aria-hidden="true" />
              Reddit
            </a>
          </Button>
        </div>

        <Button
          variant="outline"
          className="w-full border-[#FF5722] text-[#FF5722] hover:bg-[#FF5722] hover:text-white"
          size="sm"
          asChild
        >
          <a
            href={entity.affiliateLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <AffiliateIcon size={16} className="mr-1" aria-hidden="true" />
            {affiliateCTA.text}
          </a>
        </Button>
      </div>
    </article>
  );
}
