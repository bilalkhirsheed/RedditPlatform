import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, Linkedin, Mail } from "lucide-react";

const Footer = () => {
  return (
    <footer className="backdrop-blur-md bg-black/10 border-t border-white/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14">
        
        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Brand */}
          <div>
            <a href="/" className="text-2xl font-bold inline-block mb-4">
              <span className="text-gray-700">Travel</span>
              <span className="bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Recs
              </span>
            </a>

            <p className="text-gray-500 text-sm mb-5 leading-relaxed">
              Data-driven travel insights derived from real Reddit discussions.
            </p>

            {/* Social Icons */}
            <div className="flex space-x-3">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-all text-gray-600 hover:text-primary"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-600 mb-4 text-lg">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { label: "Home", href: "/" },
                { label: "Categories", href: "/Categories" },
                { label: "Blog", href: "/Blogs" },
                { label: "About Us", href: "#" },
              ].map((item, i) => (
                <li key={i}>
                  {item.href === "#" ? (
                    <a
                      href={item.href}
                      className="text-gray-600 hover:text-primary text-sm transition-colors"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      to={item.href}
                      className="text-gray-600 hover:text-primary text-sm transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold text-gray-600 mb-4 text-lg">Categories</h3>
            <ul className="space-y-2">
              {["Destinations", "Hotels", "Airlines", "Activities"].map((item, i) => (
                <li key={i}>
                  <a
                    href="#"
                    className="text-gray-600 hover:text-primary text-sm transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Contact */}
          <div>
            <h3 className="font-semibold text-gray-600 mb-4 text-lg">Legal & Contact</h3>
            <ul className="space-y-2">
              {[
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms of Service", href: "/terms-of-service" },
                { label: "Cookie Policy", href: "/cookie-policy" },
                { label: "GDPR Compliance", href: "/gdpr" },
                { label: "Disclaimer", href: "/disclaimer" },
              ].map((item, i) => (
                <li key={i}>
                  <Link
                    to={item.href}
                    className="text-gray-600 hover:text-primary text-sm transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  onClick={() => {
                    // Trigger cookie banner to show
                    const event = new CustomEvent("showCookieBanner");
                    window.dispatchEvent(event);
                  }}
                  className="text-gray-600 hover:text-primary text-sm transition-colors text-left"
                >
                  Manage Cookie Preferences
                </button>
              </li>

              <li className="flex items-center text-gray-600 text-sm mt-3">
                <Mail className="h-4 w-4 mr-2" />
                hello@travelrecs.com
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-6">
          <p className="text-center text-sm text-gray-400 mb-2">
            © {new Date().getFullYear()} TravelRecs. All rights reserved.  
            Data sourced from Reddit communities.
          </p>
          <p className="text-center text-xs text-gray-500">
            TravelRecs is not affiliated with Reddit, Inc. | 
            <Link to="/disclaimer" className="hover:text-primary transition-colors ml-1">Disclaimer</Link>
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
