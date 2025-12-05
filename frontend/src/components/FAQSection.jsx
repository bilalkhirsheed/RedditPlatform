import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is TravelRecs?",
    answer: "TravelRecs is a data-driven platform that analyzes thousands of Reddit travel discussions to identify the most recommended destinations, hotels, airlines, and activities. We extract insights from real travelers to help you make informed decisions.",
  },
  {
    question: "How does TravelRecs collect data?",
    answer: "We use advanced algorithms to scan and analyze travel-related posts and comments across multiple Reddit communities. Our system identifies patterns, extracts sentiment, and tracks mention frequency to determine what travelers genuinely recommend.",
  },
  {
    question: "Is the data updated regularly?",
    answer: "Yes! Our system continuously monitors Reddit discussions and updates our database daily. This ensures you always have access to the latest travel trends and recommendations from the Reddit community.",
  },
  {
    question: "How accurate are the recommendations?",
    answer: "Our recommendations are based on actual user experiences shared on Reddit. We analyze sentiment, upvotes, and mention frequency to ensure high-quality suggestions. However, we always recommend doing additional research before making travel decisions.",
  },
  {
    question: "Can I contribute to TravelRecs?",
    answer: "While we automatically collect data from Reddit, you can help by being an active participant in travel subreddits. Share your experiences, leave reviews, and engage with the community. Your contributions on Reddit will be reflected in our platform.",
  },
  {
    question: "Is TravelRecs free to use?",
    answer: "Yes! TravelRecs is completely free to use. We believe everyone should have access to quality travel recommendations from real people. We may introduce premium features in the future, but core functionality will always remain free.",
  },
];

const FAQSection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            Everything you need to know about TravelRecs
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left text-foreground hover:text-primary">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
