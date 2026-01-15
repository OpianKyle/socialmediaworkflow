import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  TrendingUp, 
  ShieldCheck, 
  Users, 
  ArrowRight,
  PieChart,
  Briefcase
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-slate-900 py-24 md:py-32 overflow-hidden">
        {/* Abstract background pattern */}
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
          </svg>
        </div>
        
        <div className="container relative z-10 mx-auto px-4 text-center md:text-left">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-6xl font-display font-bold text-white leading-tight">
                Expert Financial Guidance for Your Future
              </h1>
              <p className="text-lg text-slate-300 max-w-lg">
                Connect with verified top-tier brokers who understand your goals. 
                Whether it's retirement, investment, or insurance - we have the expertise you need.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/brokers">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8">
                    Find a Broker
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                    Join as Broker
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="hidden md:block">
              {/* Abstract Graphic / Illustration Placeholder */}
              <div className="relative">
                <div className="absolute -top-10 -left-10 w-24 h-24 bg-accent/20 rounded-full blur-xl"></div>
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-xl"></div>
                {/* Unsplash image with credit */}
                {/* Business meeting finance */}
                <img 
                  src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                  alt="Financial Consultation" 
                  className="rounded-2xl shadow-2xl border border-slate-700 relative z-10"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">
              Why Choose PrimeBroker?
            </h2>
            <p className="text-muted-foreground">
              We vet every professional on our platform to ensure you receive only the highest standard of financial advice.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Verified Experts</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Every broker undergoes a rigorous background check and verification process before joining our network.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Proven Track Record</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  View experience, specialties, and client success stories to find the perfect match for your financial needs.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                  <PieChart className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Comprehensive Planning</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  From estate planning to aggressive growth portfolios, find specialists for every aspect of your wealth.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 relative">
              {/* Unsplash image with credit */}
              {/* Team working together */}
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                alt="Our Team" 
                className="rounded-2xl shadow-xl"
              />
              <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-lg max-w-xs">
                <p className="font-display font-bold text-xl text-primary mb-1">10+ Years</p>
                <p className="text-sm text-muted-foreground">Of excellence in financial matching and broker support.</p>
              </div>
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-3xl font-display font-bold text-foreground mb-6">
                About PrimeBroker
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Founded on the principle of transparency, PrimeBroker was created to bridge the gap between discerning clients and elite financial professionals. We believe that everyone deserves access to high-quality, un-biased financial guidance.
              </p>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Our platform uses advanced matching technology combined with a rigorous vetting process to ensure you're paired with a broker who truly understands your unique financial landscape and long-term aspirations.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="border-l-4 border-primary pl-4">
                  <p className="font-bold text-2xl">500+</p>
                  <p className="text-sm text-muted-foreground">Verified Brokers</p>
                </div>
                <div className="border-l-4 border-accent pl-4">
                  <p className="font-bold text-2xl">15k+</p>
                  <p className="text-sm text-muted-foreground">Happy Clients</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-display font-bold text-foreground mb-6">
                Tailored Services for Every Stage of Life
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="mt-1">
                    <Briefcase className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Wealth Accumulation</h3>
                    <p className="text-muted-foreground">Strategies designed to grow your capital efficiently over time.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Asset Protection</h3>
                    <p className="text-muted-foreground">Safeguard your hard-earned wealth against unforeseen risks.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Legacy Planning</h3>
                    <p className="text-muted-foreground">Ensure your wealth is passed on to future generations exactly as you intend.</p>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <Link href="/brokers">
                  <Button className="group">
                    Explore Services <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              {/* Unsplash image with credit */}
              {/* Handshake business */}
              <img 
                src="https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                alt="Professional Agreement" 
                className="rounded-2xl shadow-xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-lg max-w-xs">
                <p className="font-display font-bold text-xl text-primary mb-1">98%</p>
                <p className="text-sm text-muted-foreground">Client satisfaction rate across our broker network.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
            Ready to secure your financial future?
          </h2>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto mb-10">
            Browse our directory of verified brokers and take the first step towards your financial goals today.
          </p>
          <Link href="/brokers">
            <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90">
              Get Started Now
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
