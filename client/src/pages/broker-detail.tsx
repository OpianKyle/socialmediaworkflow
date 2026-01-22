import { Layout } from "@/components/layout";
import { useBroker } from "@/hooks/use-brokers";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LeadCaptureForm } from "@/components/lead-capture-form";
import { 
  Loader2, 
  MapPin, 
  Briefcase, 
  CheckCircle, 
  Mail, 
  Phone, 
  Award,
  Calendar,
  ShieldCheck,
  Star,
  Quote,
  Clock
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAppointmentSchema } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function BrokerDetail() {
  const [match, params] = useRoute("/broker/:id");
  const idStr = params?.id || "0";
  const { data: broker, isLoading, error } = useBroker(idStr);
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
        brokerId: broker.id,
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
      <div className="relative overflow-hidden bg-slate-950 pb-32 pt-20">
        {/* Decorative background elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[120px]" />
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-12 items-center lg:items-start text-center lg:text-left">
            <div className="relative group shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-tr from-primary to-accent rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-500" />
              <div className="relative h-40 w-40 md:h-48 md:w-48 rounded-2xl border border-white/10 overflow-hidden bg-slate-900 shadow-2xl">
                {broker.photoUrl ? (
                  <img src={broker.photoUrl} alt={broker.fullName} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-5xl font-bold text-slate-700">
                    {broker.fullName.charAt(0)}
                  </div>
                )}
              </div>
              {broker.isVerified && (
                <div className="absolute -bottom-3 -right-3 bg-emerald-500 text-white p-2 rounded-xl shadow-lg border-4 border-slate-950">
                  <CheckCircle className="w-5 h-5" />
                </div>
              )}
            </div>
            
            <div className="flex-1 space-y-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <h1 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">{broker.fullName}</h1>
                </div>
                <p className="text-xl text-primary font-medium">Professional Financial Advisor</p>
              </div>
              
              <div className="flex flex-wrap justify-center lg:justify-start gap-y-4 gap-x-8 text-slate-400">
                <div className="flex items-center group">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mr-3 group-hover:bg-primary/20 transition-colors">
                    <Briefcase className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{broker.experienceYears} Years Experience</span>
                </div>
                <div className="flex items-center group">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mr-3 group-hover:bg-primary/20 transition-colors">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{broker.serviceAreas?.join(", ") || "Remote"}</span>
                </div>
                <div className="flex items-center group">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mr-3 group-hover:bg-primary/20 transition-colors">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{broker.contactEmail}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-2">
                <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl shadow-xl shadow-primary/20 transition-all hover:-translate-y-0.5 active:translate-y-0">
                      Book Consultation
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-display font-bold text-center">Schedule Consultation</DialogTitle>
                    </DialogHeader>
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
                    <Button variant="outline" size="lg" className="h-12 px-8 border-white/10 text-white hover:bg-white/5 rounded-xl transition-all">
                      Quick Inquiry
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-display font-bold">Contact {broker.fullName.split(' ')[0]}</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                      <LeadCaptureForm 
                        brokerId={broker.id} 
                        onSuccess={() => setLeadDialogOpen(false)} 
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-20 pb-24 relative z-20">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-8 space-y-8">
            <Card className="shadow-2xl border-white/5 bg-background/95 backdrop-blur-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-50" />
              <CardContent className="p-8 md:p-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Award className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold font-display tracking-tight">Professional Profile</h2>
                </div>
                <div className="prose prose-slate max-w-none text-muted-foreground">
                  <p className="leading-relaxed text-lg whitespace-pre-wrap">{broker.bio}</p>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
              <Card className="shadow-xl border-white/5 bg-background/95 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-accent" />
                    </div>
                    <h2 className="text-xl font-bold font-display tracking-tight">Core Expertise</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {broker.specialties?.map((spec, i) => (
                      <Badge key={i} variant="secondary" className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium border-none">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-xl border-white/5 bg-background/95 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold font-display tracking-tight">Regions Served</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {broker.serviceAreas?.map((area, i) => (
                      <Badge key={i} variant="outline" className="px-4 py-2 rounded-lg text-sm border-slate-200 dark:border-slate-700">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="shadow-xl border-white/5 bg-background/95 backdrop-blur-sm sticky top-24">
              <CardContent className="p-8">
                <h3 className="font-bold text-xl font-display mb-6 tracking-tight">Contact Information</h3>
                <div className="space-y-6">
                  <div className="flex items-start group">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center mr-4 group-hover:bg-primary/10 transition-colors">
                      <Calendar className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Consultation Hours</p>
                      <p className="text-sm text-muted-foreground mt-0.5">Mon - Fri: 9am - 5pm</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start group">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center mr-4 group-hover:bg-primary/10 transition-colors">
                      <Phone className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Direct Line</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{broker.contactPhone}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                    <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 relative overflow-hidden group">
                      <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-primary/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
                      <h3 className="font-bold text-primary mb-2 flex items-center">
                        <Award className="w-4 h-4 mr-2" />
                        Broker Insight
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Top-tier brokers can help optimize your tax strategy, potentially saving high-net-worth clients up to 15% in annual tax liabilities.
                      </p>
                    </div>
                  </div>

                  <Button className="w-full h-12 rounded-xl mt-4" variant="outline" onClick={() => setBookingDialogOpen(true)}>
                    Check Availability
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
