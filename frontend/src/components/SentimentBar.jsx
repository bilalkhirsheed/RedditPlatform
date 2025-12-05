import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

export function SentimentBar({ positive, total }) {
  const percentage = Math.round((positive / 100) * 100);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="w-full">
            <div
              className="h-2 bg-gray-200 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Sentiment: ${percentage}% positive based on ${total} mentions`}
            >
              <div
                className="h-full bg-[#2E7D32] transition-all"
                style={{ width: `${positive}%` }}
              />
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>Sentiment: {percentage}% positive (n={total})</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
