import { BarChart3, MapPin, Hotel, Plane } from "lucide-react";

const stats = [
  { icon: BarChart3, value: "250K+", label: "Reddit Posts Analyzed" },
  { icon: MapPin, value: "1,500+", label: "Destinations Listed" },
  { icon: Hotel, value: "3,200+", label: "Hotels & Activities" },
  { icon: Plane, value: "450+", label: "Airlines Reviewed" },
];

export default function StatsSection() {
  return (
    <section className="relative py-8 sm:py-10 md:py-12 overflow-hidden">
      {/* Background with soft gradient to match Hero */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-white/60 to-white/30" />

      {/* Soft pattern overlay (optional) */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(255,200,120,0.2),transparent_60%)]" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-left">
        {/* Heading */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-neutral-900 tracking-tight">
          Powered by Real Reddit Data
        </h2>
        <p className="mt-1.5 text-neutral-600 max-w-xl text-sm md:text-base mb-8 sm:mb-10 md:mb-12">
          Millions of genuine traveler experiences processed into clean, unbiased insights.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 md:gap-10">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="
                group relative p-6 sm:p-7 md:p-8 rounded-2xl 
                bg-white/70 backdrop-blur-md
                border border-white/40 shadow-[0_4px_18px_rgba(0,0,0,0.05)]
                transition-all duration-500 
                hover:shadow-[0_8px_28px_rgba(0,0,0,0.12)]
                hover:-translate-y-2 hover:bg-white/90
              "
            >
              {/* Animated Glow Ring */}
              <div className="
                absolute -inset-0.5 rounded-2xl opacity-0 
                bg-gradient-to-r from-primary/40 to-amber-400/40 
                blur-xl transition-opacity duration-500
                group-hover:opacity-40
              " />

              {/* Icon Badge */}
              <div className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-4 sm:mb-5 md:mb-6 rounded-xl 
                              bg-gradient-to-br from-primary/10 to-amber-300/15 border border-white/50">
                <stat.icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
              </div>

              {/* Value */}
              <div className="text-3xl sm:text-4xl font-bold text-foreground text-center">
                {stat.value}
              </div>

              {/* Label */}
              <p className="text-muted-foreground mt-1 text-xs sm:text-sm font-medium text-center">
                {stat.label}
              </p>

              {/* Accent Bar */}
              <div className="
                mt-6 h-[3px] w-0 bg-gradient-to-r from-primary to-amber-500 
                rounded-full transition-all duration-500 mx-auto
                group-hover:w-20
              "></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
