import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AlertTriangle, Calendar, ExternalLink } from "lucide-react";

const Disclaimer = () => {
  const lastUpdated = "January 2024";

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
      <Header />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-primary/10 rounded-xl">
                <AlertTriangle className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">Disclaimer</h1>
            </div>
            <div className="h-1.5 w-32 bg-gradient-to-r from-primary to-primary/50 rounded-full mb-4"></div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Last Updated: {lastUpdated}</span>
            </div>
          </div>
        </div>
      </div>
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Reddit Affiliation Disclaimer - Prominent */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border-2 border-primary rounded-xl p-8 mb-8 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/20 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-primary flex-shrink-0" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">Not Affiliated with Reddit, Inc.</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-lg">
                  <strong>TravelRecs is an independent platform and is not affiliated with, endorsed by, or connected to Reddit, Inc.</strong>
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We are a third-party service that aggregates and analyzes publicly available travel discussions from Reddit communities. All Reddit-related trademarks, service marks, trade names, logos, domain names, and any other features of the Reddit brand are the exclusive property of Reddit, Inc. or its licensors.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  This platform is not sponsored, endorsed, or administered by, or associated with, Reddit, Inc. Any reference to Reddit on this website is for the purpose of describing the source of our data and does not imply any relationship with Reddit, Inc.
                </p>
                <div className="mt-4 pt-4 border-t border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    For official Reddit information, please visit: <a href="https://www.reddit.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">reddit.com <ExternalLink className="w-3 h-3" /></a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">1. General Information Disclaimer</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                The information on this website is provided on an "as is" basis. To the fullest extent permitted by law, TravelRecs excludes all representations, warranties, and conditions relating to our website and the use of this website.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">2. Travel Recommendations Disclaimer</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Our travel recommendations, rankings, and insights are based on aggregated data from Reddit discussions and should be used for informational purposes only. We do not guarantee:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>The accuracy, completeness, or reliability of any travel information</li>
                <li>That destinations, hotels, airlines, or activities will meet your expectations</li>
                <li>The availability of services, prices, or conditions at the time of your travel</li>
                <li>The safety, legality, or suitability of any travel destination or service</li>
              </ul>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 rounded mt-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Important:</strong> Always conduct your own research, verify current information, and consult with travel professionals before making any travel decisions. Travel conditions, prices, availability, regulations, and safety information change frequently.
                </p>
              </div>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">3. Data Source Disclaimer</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Our data is derived from publicly available Reddit discussions. We do not:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Verify the accuracy of individual Reddit posts or comments</li>
                <li>Endorse or validate the opinions expressed in Reddit discussions</li>
                <li>Guarantee that our analysis reflects current or complete information</li>
                <li>Claim ownership of Reddit content</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                All Reddit content is used in accordance with Reddit's Terms of Service and API Terms. We attribute source material appropriately and respect Reddit's intellectual property rights.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">4. Third-Party Services Disclaimer</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Our website may contain links to third-party websites, services, or booking platforms (such as Booking.com, Google Maps, etc.). We are not responsible for:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>The content, privacy policies, or practices of third-party websites</li>
                <li>Any transactions or interactions you have with third-party services</li>
                <li>The accuracy of information provided by third parties</li>
                <li>Any damages or losses resulting from your use of third-party services</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">5. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                To the maximum extent permitted by applicable law, TravelRecs and its directors, employees, partners, agents, suppliers, or affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Loss of profits, data, use, goodwill, or other intangible losses</li>
                <li>Damages resulting from your use or inability to use our Service</li>
                <li>Damages resulting from any travel decisions made based on our recommendations</li>
                <li>Damages resulting from errors or omissions in our content</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">6. No Professional Advice</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                The information provided on this website does not constitute professional travel, legal, financial, or medical advice. You should seek appropriate professional advice before making any travel-related decisions, especially regarding:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Travel insurance and coverage</li>
                <li>Visa and immigration requirements</li>
                <li>Health and vaccination requirements</li>
                <li>Travel safety and security concerns</li>
                <li>Financial planning for travel</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">7. Changes to Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to modify, update, or remove any information on this website at any time without notice. We do not guarantee that the information on this website is current, complete, or accurate.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">8. User Responsibility</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You are solely responsible for:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Verifying all travel information before making decisions</li>
                <li>Ensuring compliance with all applicable laws and regulations</li>
                <li>Obtaining necessary travel documents, visas, and insurance</li>
                <li>Making your own assessment of travel safety and suitability</li>
                <li>Any consequences resulting from your use of our Service</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4">9. Contact Information</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you have questions about this Disclaimer, please contact us:
              </p>
              <div className="bg-muted/50 border border-border rounded-lg p-4">
                <p className="text-muted-foreground">
                  <strong>Email:</strong> <a href="mailto:legal@travelrecs.com" className="text-primary hover:underline">legal@travelrecs.com</a><br />
                  <strong>Website:</strong> <a href="/" className="text-primary hover:underline">travelrecs.com</a>
                </p>
              </div>
            </section>
          </div>

          {/* Acknowledgment */}
          <div className="mt-12 pt-8 border-t border-border bg-card rounded-xl p-6 shadow-sm">
            <p className="text-sm text-muted-foreground text-center">
              By using TravelRecs, you acknowledge that you have read, understood, and agree to this Disclaimer. If you do not agree with any part of this Disclaimer, please do not use our Service.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Disclaimer;
