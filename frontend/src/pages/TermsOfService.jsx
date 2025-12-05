import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FileText, Calendar, Shield } from "lucide-react";

const TermsOfService = () => {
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
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">Terms of Service</h1>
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

          {/* Disclaimer Notice */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border-l-4 border-primary rounded-xl p-6 mb-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Shield className="w-6 h-6 text-primary flex-shrink-0" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2 text-lg">Important Disclaimer</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  <strong>TravelRecs is not affiliated with, endorsed by, or connected to Reddit, Inc.</strong> We are an independent platform that aggregates and analyzes publicly available travel discussions from Reddit communities. All Reddit-related trademarks and logos are the property of Reddit, Inc.
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">1</span>
                Acceptance of Terms
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                By accessing and using TravelRecs ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">2</span>
                Description of Service
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                TravelRecs is a travel recommendation platform that aggregates and analyzes travel-related discussions from Reddit communities. We provide data-driven insights, rankings, and recommendations based on publicly available Reddit content.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our service includes:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4 mt-2">
                <li>Travel destination recommendations based on Reddit discussions</li>
                <li>Hotel, airline, and activity rankings</li>
                <li>Travel insights and analytics</li>
                <li>Blog content related to travel</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">3</span>
                User Responsibilities
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You agree to use the Service only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else's use and enjoyment of the Service.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-2">You agree not to:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Use the Service for any illegal or unauthorized purpose</li>
                <li>Attempt to gain unauthorized access to any portion of the Service</li>
                <li>Interfere with or disrupt the Service or servers connected to the Service</li>
                <li>Reproduce, duplicate, copy, sell, or exploit any portion of the Service without express written permission</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">4</span>
                Intellectual Property
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                The Service and its original content, features, and functionality are owned by TravelRecs and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Content from Reddit communities is used in accordance with Reddit's Terms of Service and API Terms. We do not claim ownership of Reddit content and attribute all source material appropriately.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">5</span>
                Disclaimer of Warranties
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                The Service is provided "as is" and "as available" without any warranties of any kind, either express or implied. We do not warrant that:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>The Service will be uninterrupted, timely, secure, or error-free</li>
                <li>The results obtained from using the Service will be accurate or reliable</li>
                <li>The quality of any products, services, information, or other material obtained through the Service will meet your expectations</li>
              </ul>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">6</span>
                Limitation of Liability
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                In no event shall TravelRecs, its directors, employees, partners, agents, suppliers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the Service.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">7</span>
                Travel Recommendations Disclaimer
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Our travel recommendations are based on aggregated data from Reddit discussions and should be used for informational purposes only. We do not guarantee the accuracy, completeness, or reliability of any travel information provided.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                <strong>Always conduct your own research</strong> before making travel decisions. Travel conditions, prices, availability, and regulations change frequently. We are not responsible for any decisions made based on our recommendations.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">8</span>
                Third-Party Links
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Our Service may contain links to third-party websites or services that are not owned or controlled by TravelRecs. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third-party websites or services.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">9</span>
                Changes to Terms
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days notice prior to any new terms taking effect.
              </p>
            </section>

            <section className="mb-10 bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">10</span>
                Contact Information
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about these Terms of Service, please contact us at:
              </p>
              <p className="text-muted-foreground mt-2">
                <strong>Email:</strong> legal@travelrecs.com<br />
                <strong>Website:</strong> <a href="/" className="text-primary hover:underline">travelrecs.com</a>
              </p>
            </section>
          </div>

          {/* Footer Note */}
          <div className="mt-12 pt-8 border-t border-border bg-card rounded-xl p-6 text-center">
            <p className="text-sm text-muted-foreground">By using TravelRecs, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TermsOfService;

