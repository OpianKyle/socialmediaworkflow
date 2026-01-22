import { Layout } from "@/components/layout";
import { useBrokers } from "@/hooks/use-brokers";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, Briefcase, Mail } from "lucide-react";
import { Link } from "wouter";

export default function BrokersPage() {
  const { data: brokers, isLoading, error } = useBrokers();

  return (
    <Layout>
      <div className="bg-slate-50 py-12 border-b">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Find Your Financial Partner
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Browse our curated list of experienced brokers. Filter by specialty or location to find the perfect match for your unique financial situation.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-destructive">
            <p>Error loading brokers. Please try again later.</p>
          </div>
        ) : brokers?.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-xl border border-dashed">
            <h3 className="text-xl font-bold text-muted-foreground">No brokers found</h3>
            <p className="text-sm text-muted-foreground mt-2">Check back soon as we add more experts.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {brokers?.map((broker) => (
              <Card key={broker.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-slate-200">
                <div className="h-32 bg-gradient-to-r from-slate-800 to-slate-900 relative">
                  <div className="absolute -bottom-10 left-6">
                    <div className="h-20 w-20 rounded-xl border-4 border-white bg-slate-200 overflow-hidden shadow-sm">
                      {broker.photoUrl ? (
                        <img src={broker.photoUrl} alt={broker.fullName} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-slate-100 text-slate-400 font-bold text-xl">
                          {broker.fullName.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <CardHeader className="pt-12 pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-foreground">{broker.fullName}</h3>
                      <div className="flex items-center text-sm text-muted-foreground mt-1">
                        <Briefcase className="h-3 w-3 mr-1" />
                        <span>{broker.experienceYears} Years Experience</span>
                      </div>
                    </div>
                    {broker.isVerified && (
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                        Verified
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">{broker.bio}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      {broker.specialties?.slice(0, 3).map((spec, i) => (
                        <Badge key={i} variant="outline" className="text-xs bg-slate-50 font-normal">
                          {spec}
                        </Badge>
                      ))}
                      {(broker.specialties?.length || 0) > 3 && (
                        <Badge variant="outline" className="text-xs bg-slate-50 text-muted-foreground font-normal">
                          +{(broker.specialties?.length || 0) - 3} more
                        </Badge>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3 mr-1" />
                        {broker.serviceAreas?.[0] || "Remote"}
                      </div>
                      <Link href={`/broker/${broker.slug || broker.id}`}>
                        <Button size="sm" className="group-hover:bg-primary">
                          View Profile
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
