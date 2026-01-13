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
  Calendar
} from "lucide-react";
import { useState } from "react";

export default function BrokerDetail() {
  const [match, params] = useRoute("/brokers/:id");
  const id = parseInt(params?.id || "0");
  const { data: broker, isLoading, error } = useBroker(id);
  const [dialogOpen, setDialogOpen] = useState(false);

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
      <div className="bg-slate-900 text-white pb-24 pt-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="h-32 w-32 md:h-40 md:w-40 rounded-xl border-4 border-white/20 overflow-hidden shrink-0 bg-slate-800">
              {broker.photoUrl ? (
                <img src={broker.photoUrl} alt={broker.fullName} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-4xl font-bold text-slate-500">
                  {broker.fullName.charAt(0)}
                </div>
              )}
            </div>
            
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl md:text-4xl font-display font-bold">{broker.fullName}</h1>
                {broker.isVerified && (
                  <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-none">
                    <CheckCircle className="w-3 h-3 mr-1" /> Verified Broker
                  </Badge>
                )}
              </div>
              
              <div className="flex flex-wrap gap-6 text-slate-300 text-sm">
                <div className="flex items-center">
                  <Briefcase className="w-4 h-4 mr-2 opacity-70" />
                  {broker.experienceYears} Years Experience
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2 opacity-70" />
                  {broker.serviceAreas?.join(", ") || "Remote"}
                </div>
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-2 opacity-70" />
                  {broker.contactEmail}
                </div>
              </div>
            </div>

            <div className="w-full md:w-auto mt-4 md:mt-0">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full md:w-auto bg-primary text-white hover:bg-primary/90 text-lg py-6 shadow-lg shadow-primary/25">
                    Contact Broker
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Contact {broker.fullName}</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">
                    <p className="text-sm text-muted-foreground mb-6">
                      Fill out the form below to request a consultation. {broker.fullName} typically responds within 24 hours.
                    </p>
                    <LeadCaptureForm 
                      brokerId={broker.id} 
                      onSuccess={() => setDialogOpen(false)} 
                    />
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-16 pb-20">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-8">
            <Card className="shadow-lg border-none">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold font-display mb-4 text-foreground">About</h2>
                <div className="prose prose-slate text-muted-foreground">
                  <p className="leading-relaxed whitespace-pre-wrap">{broker.bio}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold font-display mb-6 text-foreground">Specialties</h2>
                <div className="flex flex-wrap gap-3">
                  {broker.specialties?.map((spec, i) => (
                    <div key={i} className="flex items-center bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                      <Award className="w-4 h-4 mr-2 text-primary" />
                      <span className="text-sm font-medium text-foreground">{spec}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="shadow-md border-slate-100">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Availability</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Calendar className="w-5 h-5 mr-3 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Accepting New Clients</p>
                      <p className="text-xs text-muted-foreground mt-1">Usually responds in 24h</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Phone className="w-5 h-5 mr-3 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">{broker.contactPhone}</p>
                      <p className="text-xs text-muted-foreground mt-1">Business Hours: 9am - 5pm</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="bg-primary/5 rounded-xl p-6 border border-primary/10">
              <h3 className="font-bold text-primary mb-2">Did you know?</h3>
              <p className="text-sm text-muted-foreground">
                Working with a verified broker can improve your long-term investment returns by up to 3% annually compared to self-managed portfolios.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
