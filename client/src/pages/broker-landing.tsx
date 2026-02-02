import { Layout } from "@/components/layout";
import { useBroker } from "@/hooks/use-brokers";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LeadCaptureForm } from "@/components/lead-capture-form";
import { 
  Loader2, 
  MapPin, 
  Briefcase, 
  CheckCircle, 
  Mail, 
  Calendar,
  Star,
  Quote,
  TrendingUp,
  ShieldCheck,
  PieChart,
  ArrowRight,
  Phone,
  Linkedin,
  Facebook,
  Instagram,
  Twitter,
  Users
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAppointmentSchema } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function BrokerLanding() {
  const [match, params] = useRoute("/broker/:id");
  const idOrSlug = params?.id || "0";
  const { data: broker, isLoading, error } = useBroker(idOrSlug);
  const [leadDialogOpen, setLeadDialogOpen] = useState(false);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertAppointmentSchema),
    defaultValues: {
      brokerId: broker?.id || 0,
      fullName: "",
      email: "",
      phone: "",
      date: new Date().toISOString().slice(0, 16),
      notes: ""
    }
  });

  const bookMutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await apiRequest("POST", api.appointments.create.path, {
        ...values,
        brokerId: broker?.id,
        date: new Date(values.date)
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Appointment requested successfully!" });
      setBookingDialogOpen(false);
      form.reset();
    },
    onError: (err: any) => {
      toast({ title: "Booking failed", description: err.message, variant: "destructive" });
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !broker) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <h2 className="text-2xl font-bold text-foreground mb-2">Broker Not Found</h2>
          <p className="text-muted-foreground">The broker profile you are looking for does not exist.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-slate-950 pt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] animate-pulse [animation-delay:2s]" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-sm font-medium">
                <span className="flex h-2 w-2 rounded-full bg-primary animate-ping" />
                Verified Financial Expert: {broker.fullName}
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold text-white leading-[1.1] tracking-tight">
                {broker.landingHeroTitle || "Secure Your Financial Future"}
              </h1>
              <p className="text-xl text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {broker.landingHeroSubtitle || `${broker.bio.split('.')[0]}. Partner with ${broker.fullName.split(' ')[0]} to navigate complex markets with confidence and clarity.`}
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
                <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="h-14 px-8 bg-primary hover:bg-primary/90 text-white text-lg font-semibold rounded-xl shadow-2xl shadow-primary/20 transition-all hover:-translate-y-1">
                      Book Consultation
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit((data) => bookMutation.mutate(data))} className="space-y-4 pt-4">
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl><Input placeholder="Your name" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl><Input placeholder="email@example.com" type="email" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone</FormLabel>
                                <FormControl><Input placeholder="Phone number" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name="date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Preferred Date & Time</FormLabel>
                              <FormControl><Input type="datetime-local" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Notes (Optional)</FormLabel>
                              <FormControl><Textarea placeholder="What would you like to discuss?" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full h-12 rounded-xl" disabled={bookMutation.isPending}>
                          {bookMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calendar className="mr-2 h-4 w-4" />}
                          Confirm Booking
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
                
                <Dialog open={leadDialogOpen} onOpenChange={setLeadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" variant="outline" className="h-14 px-8 border-white/10 text-white hover:bg-white/5 text-lg font-semibold rounded-xl transition-all">
                      Quick Inquiry
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <LeadCaptureForm brokerId={broker.id} onSuccess={() => setLeadDialogOpen(false)} />
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-75 transition duration-500" />
              <div className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
                {broker.photoUrl ? (
                  <img src={broker.photoUrl} alt={broker.fullName} className="w-full h-auto object-cover aspect-square" />
                ) : (
                  <div className="w-full aspect-square bg-slate-900 flex items-center justify-center text-8xl font-bold text-slate-700">
                    {broker.fullName.charAt(0)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="bg-slate-950 py-12 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-white mb-1">{broker.experienceYears}+</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">{broker.landingStatsExperienceLabel || "Years Experience"}</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white mb-1">{broker.specialties?.length || 0}</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">{broker.landingStatsSpecialtiesLabel || "Specialized Areas"}</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white mb-1">24/7</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">{broker.landingStatsSupportLabel || "Priority Support"}</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white mb-1">100%</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">{broker.landingStatsPrivacyLabel || "Client Privacy"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Expertise Section */}
      <section className="py-32 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6 tracking-tight">
              {broker.landingExpertiseTitle || "A Superior Standard of Service"}
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {broker.landingExpertiseSubtitle || `With over ${broker.experienceYears} years of dedicated financial expertise, ${broker.fullName} provides high-net-worth individuals with sophisticated wealth strategies.`}
            </p>
          </div>

          <div className={`grid md:grid-cols-2 gap-16 items-center mb-20 ${broker.layoutExpertiseImagePosition === 'left' ? '' : 'md:flex-row-reverse'}`}>
             <div className={`${broker.layoutExpertiseImagePosition === 'left' ? 'order-1' : 'order-2'}`}>
                <div className="grid gap-8">
                  <Card className="group border-white/5 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-background transition-all duration-500 shadow-none hover:shadow-2xl">
                    <CardHeader className="p-8">
                      <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary transition-all">
                        <ShieldCheck className="h-7 w-7 text-primary group-hover:text-white" />
                      </div>
                      <CardTitle className="text-2xl font-bold mb-3">Vetted Excellence</CardTitle>
                      <p className="text-muted-foreground">Certified expertise across {broker.serviceAreas?.join(', ') || 'multiple regions'}.</p>
                    </CardHeader>
                  </Card>

                  <Card className="group border-white/5 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-background transition-all duration-500 shadow-none hover:shadow-2xl">
                    <CardHeader className="p-8">
                      <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-accent transition-all">
                        <TrendingUp className="h-7 w-7 text-accent group-hover:text-white" />
                      </div>
                      <CardTitle className="text-2xl font-bold mb-3">Strategic Growth</CardTitle>
                      <p className="text-muted-foreground">Tailored investment strategies focused on {broker.specialties?.[0] || 'long-term success'}.</p>
                    </CardHeader>
                  </Card>
                </div>
             </div>
             <div className={`${broker.layoutExpertiseImagePosition === 'left' ? 'order-2' : 'order-1'} relative group`}>
                <div className="absolute -inset-4 bg-primary/10 rounded-[2rem] blur-3xl opacity-0 group-hover:opacity-100 transition duration-1000" />
                <img 
                  src={broker.expertiseImageUrl || "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"} 
                  alt="Expertise" 
                  className="relative rounded-3xl shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
                />
             </div>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-32 bg-slate-50 dark:bg-slate-950 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className={`grid lg:grid-cols-2 gap-20 items-center ${broker.layoutPhilosophyImagePosition === 'left' ? '' : 'lg:flex-row-reverse'}`}>
            <div className={`space-y-10 ${broker.layoutPhilosophyImagePosition === 'left' ? 'order-2' : 'order-1'}`}>
              <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight">
                {broker.landingPhilosophyTitle || "The PrimeBroker Philosophy"}
              </h2>
              <div className="grid gap-6">
                {broker.specialties?.map((spec, idx) => (
                  <div key={idx} className="group flex gap-6 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5">
                    <div className="shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-all">
                        <Star className="h-6 w-6 text-primary group-hover:text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-xl mb-1">{spec}</h3>
                      <p className="text-muted-foreground leading-relaxed">Advanced strategies tailored specifically for {spec.toLowerCase()} in your region.</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className={`relative ${broker.layoutPhilosophyImagePosition === 'left' ? 'order-1' : 'order-2'}`}>
              <img 
                src={broker.philosophyImageUrl || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"} 
                alt="Philosophy" 
                className="rounded-3xl shadow-2xl"
              />
              <div className={`absolute -bottom-8 ${broker.layoutPhilosophyImagePosition === 'left' ? '-right-8' : '-left-8'} bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-100 dark:border-white/5 max-w-xs`}>
                <Quote className="w-10 h-10 text-primary opacity-20 mb-4" />
                <p className="text-lg font-medium italic leading-relaxed mb-4">"{broker.landingPhilosophyQuote || broker.bio.slice(0, 100) + '...'}"</p>
                <p className="text-sm font-bold">{broker.fullName}</p>
                <p className="text-xs text-muted-foreground">Advisor</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-32 bg-background">
        <div className="container mx-auto px-4">
          <div className={`grid lg:grid-cols-2 gap-20 items-center ${broker.layoutServicesImagePosition === 'left' ? '' : 'lg:flex-row-reverse'}`}>
            <div className={`space-y-10 ${broker.layoutServicesImagePosition === 'left' ? 'order-2' : 'order-1'}`}>
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight">
                  {broker.landingServicesTitle || "Tailored Wealth Ecosystems"}
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {broker.landingServicesSubtitle || "Experience a frictionless journey toward your financial peak with our comprehensive service verticals."}
                </p>
              </div>
              <div className="grid gap-6">
                {[
                  { icon: Briefcase, title: "Wealth Accumulation", desc: "Aggressive growth strategies for capital expansion." },
                  { icon: ShieldCheck, title: "Asset Protection", desc: "Bulletproof shielding for your hard-earned assets." },
                  { icon: Users, title: "Legacy Planning", desc: "Intergenerational wealth wealth transfer and estate logic." }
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
            </div>
            <div className={`relative group ${broker.layoutServicesImagePosition === 'left' ? 'order-1' : 'order-2'}`}>
              <div className="absolute -inset-4 bg-accent/10 rounded-[2rem] blur-3xl opacity-0 group-hover:opacity-100 transition duration-1000" />
              <img 
                src={broker.servicesImageUrl || "https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"} 
                alt="Services" 
                className="relative rounded-[2.5rem] shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-32 bg-background border-t border-slate-100 dark:border-white/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-8">{broker.landingContactTitle || "Ready to Start?"}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">{broker.landingContactSubtitle || "Take the first step towards a more secure financial future with a personalized consultation."}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
             <Button size="lg" className="h-14 px-12 text-lg font-bold rounded-2xl shadow-xl" onClick={() => setBookingDialogOpen(true)}>
               Book Consultation
             </Button>
             <Button size="lg" variant="outline" className="h-14 px-12 text-lg font-bold rounded-2xl" onClick={() => setLeadDialogOpen(true)}>
               Send Message
             </Button>
          </div>
          
          <div className="mt-16 flex flex-wrap justify-center gap-12 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              <span>{broker.contactEmail}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-primary" />
              <span>{broker.contactPhone}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              <span>{broker.serviceAreas?.join(', ')}</span>
            </div>
          </div>

          {(broker.socialLinkedIn || broker.socialFacebook || broker.socialInstagram || broker.socialX) && (
            <div className="mt-12 flex justify-center gap-6">
              {broker.socialLinkedIn && (
                <a href={broker.socialLinkedIn} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-slate-100 dark:bg-slate-900 hover:text-primary transition-colors">
                  <Linkedin className="w-6 h-6" />
                </a>
              )}
              {broker.socialFacebook && (
                <a href={broker.socialFacebook} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-slate-100 dark:bg-slate-900 hover:text-primary transition-colors">
                  <Facebook className="w-6 h-6" />
                </a>
              )}
              {broker.socialInstagram && (
                <a href={broker.socialInstagram} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-slate-100 dark:bg-slate-900 hover:text-primary transition-colors">
                  <Instagram className="w-6 h-6" />
                </a>
              )}
              {broker.socialX && (
                <a href={broker.socialX} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-slate-100 dark:bg-slate-900 hover:text-primary transition-colors">
                  <Twitter className="w-6 h-6" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
