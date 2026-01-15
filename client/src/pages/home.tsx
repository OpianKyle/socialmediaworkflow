import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  TrendingUp, 
  ShieldCheck, 
  Users, 
  ArrowRight,
  PieChart,
  Briefcase,
  Star,
  Quote
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-slate-950 pt-20 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] animate-pulse [animation-delay:2s]" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-sm font-medium">
                <span className="flex h-2 w-2 rounded-full bg-primary animate-ping" />
                Trusted by 15,000+ clients worldwide
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold text-white leading-[1.1] tracking-tight">
                Master Your <span className="text-primary">Financial</span> Destiny
              </h1>
              <p className="text-xl text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Elite wealth management starts with the right partner. We connect you with verified, top-tier brokers tailored to your unique financial aspirations.
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
                <Link href="/brokers">
                  <Button size="lg" className="h-14 px-8 bg-primary hover:bg-primary/90 text-white text-lg font-semibold rounded-xl shadow-2xl shadow-primary/20 transition-all hover:-translate-y-1">
                    Find Your Broker
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="h-14 px-8 border-white/10 text-white hover:bg-white/5 text-lg font-semibold rounded-xl transition-all">
                    Partner With Us
                  </Button>
                </Link>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-8 pt-8 opacity-50 grayscale transition-all hover:grayscale-0">
                <div className="text-white font-bold text-xl tracking-tighter">FINANCE<span className="text-primary">CORE</span></div>
                <div className="text-white font-bold text-xl tracking-tighter">WEALTH<span className="text-primary">PLUS</span></div>
                <div className="text-white font-bold text-xl tracking-tighter">ELITE<span className="text-primary">CAPITAL</span></div>
              </div>
            </div>
            
            <div className="relative group perspective-1000">
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-75 transition duration-500" />
              <div className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl transform-gpu transition-all duration-700 group-hover:rotate-y-2 group-hover:rotate-x-2">
                <img 
                  src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                  alt="Financial Consultation" 
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-8 left-8 right-8 p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 overflow-hidden">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="Client" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="flex gap-0.5 text-amber-400">
                        {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-current" />)}
                      </div>
                      <p className="text-xs text-white font-medium">Joined PrimeBroker today</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <div className="bg-slate-950 py-12 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-white mb-1">98.4%</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Client Satisfaction</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white mb-1">24/7</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Expert Support</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white mb-1">$2.4B+</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Assets Managed</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white mb-1">500+</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Verified Brokers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-32 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] -mr-48 -mt-48" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6 tracking-tight">
              A Superior Standard of <span className="text-primary">Wealth</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              We've re-engineered the financial matching experience to prioritize your peace of mind and long-term prosperity.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="group border-white/5 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-background transition-all duration-500 shadow-none hover:shadow-2xl hover:-translate-y-2">
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:rotate-6 transition-all duration-500">
                  <ShieldCheck className="h-7 w-7 text-primary group-hover:text-white transition-colors" />
                </div>
                <CardTitle className="text-2xl font-bold mb-3">Vetted Excellence</CardTitle>
                <p className="text-muted-foreground leading-relaxed">
                  Our multi-stage verification process ensures every broker meets stringent regulatory and performance standards.
                </p>
              </CardHeader>
            </Card>

            <Card className="group border-white/5 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-background transition-all duration-500 shadow-none hover:shadow-2xl hover:-translate-y-2">
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-accent group-hover:-rotate-6 transition-all duration-500">
                  <TrendingUp className="h-7 w-7 text-accent group-hover:text-white transition-colors" />
                </div>
                <CardTitle className="text-2xl font-bold mb-3">Strategic Insights</CardTitle>
                <p className="text-muted-foreground leading-relaxed">
                  Access deep-market expertise and data-driven strategies designed to outperform standard market benchmarks.
                </p>
              </CardHeader>
            </Card>

            <Card className="group border-white/5 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-background transition-all duration-500 shadow-none hover:shadow-2xl hover:-translate-y-2">
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-500 group-hover:rotate-6 transition-all duration-500">
                  <PieChart className="h-7 w-7 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <CardTitle className="text-2xl font-bold mb-3">Holistic Planning</CardTitle>
                <p className="text-muted-foreground leading-relaxed">
                  Beyond simple investments, we facilitate end-to-end planning from tax optimization to estate legacies.
                </p>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-32 bg-slate-50 dark:bg-slate-950 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative group">
              <div className="absolute -inset-4 bg-primary/20 rounded-[2rem] blur-3xl opacity-0 group-hover:opacity-100 transition duration-1000" />
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                alt="Our Team" 
                className="relative rounded-3xl shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute -bottom-8 -right-8 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-100 dark:border-white/5 max-w-xs transform group-hover:translate-x-2 transition-transform duration-500">
                <Quote className="w-10 h-10 text-primary opacity-20 mb-4" />
                <p className="text-lg font-medium italic leading-relaxed mb-4">"We don't just match brokers; we forge lifelong financial partnerships."</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800" />
                  <div>
                    <p className="text-sm font-bold">Marcus Chen</p>
                    <p className="text-xs text-muted-foreground">Founder, PrimeBroker</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-primary font-bold uppercase tracking-widest text-sm">Our Legacy</h3>
                <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight">
                  The PrimeBroker <span className="text-primary">Philosophy</span>
                </h2>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We believe that elite financial guidance should not be a privilege of the few, but a standard for the ambitious. Our mission is to democratize access to the world's most capable financial minds.
              </p>
              <div className="grid sm:grid-cols-2 gap-6 pt-4">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-white/5">
                  <p className="font-bold text-3xl text-primary mb-1">500+</p>
                  <p className="text-sm font-medium text-muted-foreground">Certified Professionals</p>
                </div>
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-white/5">
                  <p className="font-bold text-3xl text-accent mb-1">100%</p>
                  <p className="text-sm font-medium text-muted-foreground">Transparency Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-32 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight">
                  Tailored Wealth <span className="text-primary">Ecosystems</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Experience a frictionless journey toward your financial peak with our comprehensive service verticals.
                </p>
              </div>
              <div className="grid gap-6">
                {[
                  { icon: Briefcase, title: "Wealth Accumulation", desc: "Aggressive growth strategies for capital expansion." },
                  { icon: ShieldCheck, title: "Asset Protection", desc: "Bulletproof shielding for your hard-earned assets." },
                  { icon: Users, title: "Legacy Planning", desc: "Intergenerational wealth transfer and estate logic." }
                ].map((service, idx) => (
                  <div key={idx} className="group flex gap-6 p-6 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-white/5">
                    <div className="mt-1 shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                        <service.icon className="h-6 w-6 text-primary group-hover:text-white transition-colors" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-xl mb-1">{service.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{service.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/brokers">
                <Button size="lg" className="group rounded-xl h-14 px-8 mt-4">
                  Explore Full Services <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-2" />
                </Button>
              </Link>
            </div>
            <div className="relative group">
              <div className="absolute -inset-4 bg-accent/10 rounded-[2rem] blur-3xl opacity-0 group-hover:opacity-100 transition duration-1000" />
              <img 
                src="https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
                alt="Professional Agreement" 
                className="relative rounded-[2.5rem] shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute -bottom-10 -left-10 bg-primary p-10 rounded-[2rem] shadow-2xl border-4 border-background max-w-xs hidden md:block group-hover:-translate-x-2 transition-transform duration-500">
                <p className="font-display font-bold text-5xl text-white mb-2 tracking-tighter">98%</p>
                <p className="text-sm text-primary-foreground font-medium opacity-90 leading-relaxed">Customer loyalty rate exceeding industry standards for a decade.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[160px]" />
        </div>
        <div className="container relative z-10 mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-8 tracking-tight">
            Elevate Your <span className="text-primary">Standard</span> Today
          </h2>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            Don't leave your financial future to chance. Join the network of high-net-worth individuals who trust PrimeBroker for elite professional matching.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link href="/brokers">
              <Button size="lg" className="h-16 px-12 bg-white text-slate-950 hover:bg-slate-100 text-xl font-bold rounded-2xl shadow-2xl transition-all hover:-translate-y-1">
                Begin Your Search
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
