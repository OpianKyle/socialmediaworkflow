import { useEffect, useState } from "react";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { useLeads, useUpdateLeadStatus } from "@/hooks/use-leads";
import { useCreateProfile, useUpdateProfile, useBrokers } from "@/hooks/use-brokers";
import { useLocation } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { 
  Users, 
  TrendingUp, 
  MessageSquare, 
  Loader2, 
  AlertCircle,
  Share2,
  Copy,
  Sparkles,
  Calendar,
  Globe,
  Palette,
  Linkedin,
  Facebook,
  Instagram,
  Twitter,
  ExternalLink,
  ShieldCheck,
  Briefcase,
  Star
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: leads, isLoading: isLeadsLoading } = useLeads();
  const updateStatus = useUpdateLeadStatus();
  const { data: brokers } = useBrokers();
  const createProfile = useCreateProfile();
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    slug: "",
    bio: "",
    experienceYears: 0,
    contactEmail: "",
    contactPhone: "",
    specialties: "", // comma separated
    serviceAreas: "", // comma separated
    photoUrl: "",
    landingHeroTitle: "",
    landingHeroSubtitle: "",
    landingStatsExperienceLabel: "Years Experience",
    landingStatsSpecialtiesLabel: "Specialized Areas",
    landingStatsSupportLabel: "Priority Support",
    landingStatsPrivacyLabel: "Client Privacy",
    socialLinkedIn: "",
    socialFacebook: "",
    socialInstagram: "",
    socialX: "",
    landingExpertiseTitle: "A Superior Standard of Service",
    landingExpertiseSubtitle: "",
    landingSpecialtiesTitle: "Specialized Ecosystems",
    landingSpecialtiesSubtitle: "",
    landingPhilosophyTitle: "The PrimeBroker Philosophy",
    landingPhilosophySubtitle: "",
    landingPhilosophyQuote: "",
    landingServicesTitle: "Tailored Wealth Ecosystems",
    landingServicesSubtitle: "Experience a frictionless journey toward your financial peak with our comprehensive service verticals.",
    landingContactTitle: "Ready to Start?",
    landingContactSubtitle: "Take the first step towards a more secure financial future with a personalized consultation.",
    layoutExpertiseImagePosition: "right" as "left" | "right",
    layoutPhilosophyImagePosition: "left" as "left" | "right",
    layoutServicesImagePosition: "right" as "left" | "right",
    expertiseImageUrl: "",
    philosophyImageUrl: "",
    servicesImageUrl: "",
  });

  const { data: socialPosts, isLoading: isPostsLoading } = useQuery({
    queryKey: [api.leads.getSocialPosts.path],
    enabled: !!user && user.role === "broker",
  });

  const generatePosts = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", api.leads.generateSocialPosts.path);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leads.getSocialPosts.path] });
      toast({ title: "Social posts generated successfully!" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to generate posts", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const { data: appointments, isLoading: isAppointmentsLoading } = useQuery<any[]>({
    queryKey: [api.appointments.list.path],
    enabled: !!user && user.role === "broker",
  });

  const updateAppointmentStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      const res = await apiRequest("PATCH", buildUrl(api.appointments.updateStatus.path, { id }), { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.appointments.list.path] });
      toast({ title: "Appointment updated" });
    }
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthLoading && !user) {
      setLocation("/login");
    }
  }, [user, isAuthLoading, setLocation]);

  // Find current broker profile
  const myProfile = brokers?.find(b => b.userId === user?.id);

  // Load profile data into form when available
  useEffect(() => {
    if (myProfile) {
      setProfileForm({
        fullName: myProfile.fullName,
        slug: myProfile.slug || "",
        bio: myProfile.bio,
        experienceYears: myProfile.experienceYears,
        contactEmail: myProfile.contactEmail,
        contactPhone: myProfile.contactPhone,
        specialties: myProfile.specialties?.join(", ") || "",
        serviceAreas: myProfile.serviceAreas?.join(", ") || "",
        photoUrl: myProfile.photoUrl || "",
        landingHeroTitle: myProfile.landingHeroTitle || "",
        landingHeroSubtitle: myProfile.landingHeroSubtitle || "",
        landingStatsExperienceLabel: myProfile.landingStatsExperienceLabel || "Years Experience",
        landingStatsSpecialtiesLabel: myProfile.landingStatsSpecialtiesLabel || "Specialized Areas",
        landingStatsSupportLabel: myProfile.landingStatsSupportLabel || "Priority Support",
        landingStatsPrivacyLabel: myProfile.landingStatsPrivacyLabel || "Client Privacy",
        socialLinkedIn: myProfile.socialLinkedIn || "",
        socialFacebook: myProfile.socialFacebook || "",
        socialInstagram: myProfile.socialInstagram || "",
        socialX: myProfile.socialX || "",
        landingExpertiseTitle: myProfile.landingExpertiseTitle || "A Superior Standard of Service",
        landingExpertiseSubtitle: myProfile.landingExpertiseSubtitle || "",
        landingSpecialtiesTitle: myProfile.landingSpecialtiesTitle || "Specialized Ecosystems",
        landingSpecialtiesSubtitle: myProfile.landingSpecialtiesSubtitle || "",
        landingPhilosophyTitle: myProfile.landingPhilosophyTitle || "The PrimeBroker Philosophy",
        landingPhilosophySubtitle: myProfile.landingPhilosophySubtitle || "",
        landingPhilosophyQuote: myProfile.landingPhilosophyQuote || "",
        landingServicesTitle: myProfile.landingServicesTitle || "Tailored Wealth Ecosystems",
        landingServicesSubtitle: myProfile.landingServicesSubtitle || "Experience a frictionless journey toward your financial peak with our comprehensive service verticals.",
        landingContactTitle: myProfile.landingContactTitle || "Ready to Start?",
        landingContactSubtitle: myProfile.landingContactSubtitle || "Take the first step towards a more secure financial future with a personalized consultation.",
        layoutExpertiseImagePosition: (myProfile.layoutExpertiseImagePosition as "left" | "right") || "right",
        layoutPhilosophyImagePosition: (myProfile.layoutPhilosophyImagePosition as "left" | "right") || "left",
        layoutServicesImagePosition: (myProfile.layoutServicesImagePosition as "left" | "right") || "right",
        expertiseImageUrl: myProfile.expertiseImageUrl || "",
        philosophyImageUrl: myProfile.philosophyImageUrl || "",
        servicesImageUrl: myProfile.servicesImageUrl || "",
      });
    }
  }, [myProfile]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const apiData = {
      ...profileForm,
      experienceYears: Number(profileForm.experienceYears),
      specialties: profileForm.specialties.split(",").map(s => s.trim()).filter(Boolean),
      serviceAreas: profileForm.serviceAreas.split(",").map(s => s.trim()).filter(Boolean),
    };
    
    if (myProfile) {
      updateProfile.mutate({ id: myProfile.id, ...apiData }, {
        onSuccess: () => toast({ title: "Profile updated successfully" })
      });
    } else {
      createProfile.mutate(apiData, {
        onSuccess: () => toast({ title: "Profile created successfully" })
      });
    }
  };

  if (isAuthLoading || isLeadsLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  // Filter leads for this broker (mock logic since backend returns all leads for simplicity in this demo)
  // In a real app, backend would filter by user context
  const myLeads = leads?.filter(l => l.brokerId === myProfile?.id) || [];
  
  // Dashboard Stats
  const totalLeads = myLeads.length;
  const newLeads = myLeads.filter(l => l.status === "New").length;
  const convertedLeads = myLeads.filter(l => l.status === "Converted").length;
  
  // Chart Data
  const chartData = [
    { name: 'New', count: newLeads },
    { name: 'In Progress', count: myLeads.filter(l => l.status === "In Progress").length },
    { name: 'Contacted', count: myLeads.filter(l => l.status === "Contacted").length },
    { name: 'Converted', count: convertedLeads },
    { name: 'Lost', count: myLeads.filter(l => l.status === "Lost").length },
  ];

  return (
    <Layout>
      <div className="bg-slate-50 border-b py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {user?.username}</p>
            </div>
            {!myProfile && (
              <div className="bg-amber-100 text-amber-800 px-4 py-2 rounded-lg text-sm flex items-center border border-amber-200">
                <AlertCircle className="w-4 h-4 mr-2" />
                Please complete your profile to appear in the directory.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leads">Leads Management</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="social">Social Media</TabsTrigger>
            <TabsTrigger value="landing">Landing Page</TabsTrigger>
            <TabsTrigger value="profile">Profile Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalLeads}</div>
                  <p className="text-xs text-muted-foreground">Lifetime inquiries</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">New Opportunities</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{newLeads}</div>
                  <p className="text-xs text-muted-foreground">Waiting for response</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">Leads turned clients</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Lead Status Distribution</CardTitle>
                </CardHeader>
                <CardContent className="pl-2">
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                        <Tooltip 
                          cursor={{ fill: 'rgba(0,0,0,0.05)' }} 
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} 
                        />
                        <Bar dataKey="count" fill="hsl(215 100% 35%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Recent Leads</CardTitle>
                  <CardDescription>Latest inquiries received.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {myLeads.slice(0, 5).map((lead) => (
                      <div key={lead.id} className="flex items-center justify-between pb-4 border-b last:border-0 last:pb-0">
                        <div>
                          <p className="font-medium text-sm">{lead.fullName}</p>
                          <p className="text-xs text-muted-foreground">{lead.interestedIn}</p>
                        </div>
                        <Badge variant="outline" className={
                          lead.status === "New" ? "bg-blue-50 text-blue-700 border-blue-200" : 
                          lead.status === "Converted" ? "bg-green-50 text-green-700 border-green-200" :
                          ""
                        }>
                          {lead.status}
                        </Badge>
                      </div>
                    ))}
                    {myLeads.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No leads yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="leads">
            <Card>
              <CardHeader>
                <CardTitle>All Leads</CardTitle>
                <CardDescription>Manage and track your client interactions.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Interest</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myLeads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.fullName}</TableCell>
                        <TableCell>
                          <div className="flex flex-col text-xs text-muted-foreground">
                            <span>{lead.email}</span>
                            <span>{lead.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell>{lead.interestedIn}</TableCell>
                        <TableCell>{lead.createdAt ? format(new Date(lead.createdAt), 'MMM d, yyyy') : '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={
                            lead.status === "New" ? "bg-blue-50 text-blue-700 border-blue-200" : 
                            lead.status === "Converted" ? "bg-green-50 text-green-700 border-green-200" :
                            lead.status === "Lost" ? "bg-red-50 text-red-700 border-red-200" :
                            "bg-slate-50"
                          }>
                            {lead.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm">Details</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>{lead.fullName}</DialogTitle>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label className="text-xs text-muted-foreground">Contact Method</Label>
                                    <p className="text-sm font-medium">{lead.contactMethod}</p>
                                  </div>
                                  <div>
                                    <Label className="text-xs text-muted-foreground">Interest</Label>
                                    <p className="text-sm font-medium">{lead.interestedIn}</p>
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-xs text-muted-foreground">Message</Label>
                                  <div className="bg-slate-50 p-3 rounded-md text-sm mt-1">
                                    {lead.message || "No message provided."}
                                  </div>
                                </div>
                                <div className="pt-4 border-t">
                                  <Label className="mb-2 block">Update Status</Label>
                                  <div className="flex flex-wrap gap-2">
                                    {["New", "Contacted", "In Progress", "Converted", "Lost"].map((status) => (
                                      <Button 
                                        key={status}
                                        size="sm" 
                                        variant={lead.status === status ? "default" : "outline"}
                                        onClick={() => updateStatus.mutate({ 
                                          id: lead.id, 
                                          status: status as any 
                                        })}
                                        disabled={lead.status === status || updateStatus.isPending}
                                      >
                                        {status}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                    {myLeads.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No leads found. Check back later!
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <CardTitle>Broker Appointments</CardTitle>
                <CardDescription>Manage your scheduled consultations.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appointments?.map((apt: any) => (
                      <TableRow key={apt.id}>
                        <TableCell className="font-medium">{apt.fullName}</TableCell>
                        <TableCell>{format(new Date(apt.date), 'MMM d, yyyy h:mm a')}</TableCell>
                        <TableCell>
                          <div className="text-xs">
                            <p>{apt.email}</p>
                            <p className="text-muted-foreground">{apt.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={
                            apt.status === "Pending" ? "bg-amber-50 text-amber-700 border-amber-200" :
                            apt.status === "Confirmed" ? "bg-green-50 text-green-700 border-green-200" :
                            apt.status === "Cancelled" ? "bg-red-50 text-red-700 border-red-200" :
                            "bg-slate-50"
                          }>
                            {apt.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {apt.status === "Pending" && (
                              <>
                                <Button size="sm" onClick={() => updateAppointmentStatus.mutate({ id: apt.id, status: "Confirmed" })}>Confirm</Button>
                                <Button size="sm" variant="outline" onClick={() => updateAppointmentStatus.mutate({ id: apt.id, status: "Cancelled" })}>Cancel</Button>
                              </>
                            )}
                            {apt.status === "Confirmed" && (
                               <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus.mutate({ id: apt.id, status: "Completed" })}>Mark Completed</Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!appointments || appointments.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No appointments found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

            <TabsContent value="social">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Social Media Manager</h2>
                  <p className="text-muted-foreground">Automate your social presence with AI and n8n.</p>
                </div>
                <Button 
                  onClick={() => generatePosts.mutate()} 
                  disabled={generatePosts.isPending || (!!socialPosts && Array.isArray(socialPosts) && socialPosts.length >= 3)}
                  className="hover-elevate active-elevate-2"
                >
                  {generatePosts.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  Generate Monthly Posts
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                  {socialPosts && Array.isArray(socialPosts) && socialPosts.length > 0 ? (
                    <div className="grid gap-6">
                      {socialPosts.map((post: any) => (
                        <Card key={post.id} className="flex flex-col">
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{post.platform}</CardTitle>
                            <Share2 className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          {post.imageUrl && (
                            <div className="px-6 pt-2">
                              <img 
                                src={post.imageUrl} 
                                alt={`${post.platform} post visual`} 
                                className="w-full h-48 object-cover rounded-md border"
                              />
                            </div>
                          )}
                          <CardContent className="flex-1 mt-2">
                            <p className="text-sm whitespace-pre-wrap">{post.content}</p>
                          </CardContent>
                          <CardContent className="pt-0 flex justify-end">
                            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(post.content)}>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card className="flex flex-col items-center justify-center py-12 text-center">
                      <Share2 className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                      <h3 className="text-lg font-semibold">No posts generated yet</h3>
                      <p className="text-muted-foreground max-w-xs mx-auto mb-6">
                        Generate your monthly 3 posts tailored to your broker profile and expertise.
                      </p>
                    </Card>
                  )}
                </div>

                <div className="space-y-8">
                  <Card className="border-primary/20 bg-white">
                    <CardHeader className="text-center">
                      <CardTitle className="text-2xl font-normal text-slate-700">workflows.diy</CardTitle>
                      <CardDescription className="space-y-4 pt-4">
                        <p className="text-slate-600 font-medium">Welcome to the workflows.diy AI-Powered Assistant!</p>
                        <p className="text-slate-500 text-sm leading-relaxed">
                          This tool is designed to streamline and enhance your social media content creation process.
                        </p>
                        <p className="text-slate-500 text-sm leading-relaxed">
                          Simply provide key inputs like a topic or title and an optional image, and our intelligent agent will generate engaging, platform-specific post descriptions tailored to your audience.
                        </p>
                        <p className="text-slate-500 text-sm leading-relaxed">
                          Whether you're a marketer, business owner, or influencer, this assistant saves you time while delivering professional-quality content optimized for maximum impact.
                        </p>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form 
                        className="space-y-6" 
                        onSubmit={async (e) => {
                          e.preventDefault();
                          setIsGenerating(true);
                          setGeneratedContent(null);

                          const formData = new FormData(e.currentTarget);
                          const data = Object.fromEntries(formData.entries()) as Record<string, string>;

                          try {
                            const response = await fetch("/api/n8n/replit", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify(data),
                            });

                            const result = await response.json();

                            if (!response.ok) {
                              throw new Error(result?.message || result?.error || "Failed to trigger workflow");
                            }

                            toast({ title: "Success", description: "Content generated!" });
                            setGeneratedContent(result.output);
                            console.log("n8n result:", result.output?.platform_posts);
                          } catch (err: any) {
                            toast({
                              title: "Error",
                              description: err?.message || "Could not connect to the webhook.",
                              variant: "destructive",
                            });
                          } finally {
                            setIsGenerating(false);
                          }
                        }}
                      >
                        <div className="space-y-2">
                          <Label htmlFor="topic" className="text-slate-700 font-bold">Topic *</Label>
                          <Input 
                            id="topic" 
                            name="topic" 
                            required 
                            placeholder="Provide a concise and clear title or main topic for your post"
                            className="bg-slate-50 border-slate-200"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="keywords" className="text-slate-700 font-bold">Keywords or Hashtags (optional)</Label>
                          <Input 
                            id="keywords" 
                            name="keywords" 
                            placeholder="Include any specific keywords or hashtags you'd like the AI to use"
                            className="bg-slate-50 border-slate-200"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="link" className="text-slate-700 font-bold">Link (optional)</Label>
                          <Input 
                            id="link" 
                            name="link" 
                            placeholder="Provide the URL of any product, service, form, support page"
                            className="bg-slate-50 border-slate-200"
                          />
                        </div>

                        <Button 
                          type="submit" 
                          disabled={isGenerating}
                          className="w-full bg-[#FF7F5E] hover:bg-[#FF7F5E]/90 text-white font-bold h-12 rounded-lg mt-4"
                        >
                          {isGenerating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            "Automatically Generate Social Media Content"
                          )}
                        </Button>
                      </form>

                      {generatedContent && (
                        <div className="space-y-6 mt-8">
                          <h2 className="text-xl font-semibold text-slate-700">{generatedContent.name}</h2>
                          <p className="text-slate-600">{generatedContent.description}</p>

                          {generatedContent.platform_posts && Object.entries(generatedContent.platform_posts).map(([platform, post]: [string, any]) => (
                            <Card key={platform} className="bg-white">
                              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                                <CardTitle className="text-lg capitalize">{platform}</CardTitle>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    navigator.clipboard.writeText(post.post || post.caption || "");
                                    toast({ title: "Copied to clipboard" });
                                  }}
                                  data-testid={`button-copy-${platform}`}
                                >
                                  <Copy className="h-4 w-4 mr-2" />
                                  Copy
                                </Button>
                              </CardHeader>
                              <CardContent className="space-y-2">
                                {"post" in post && <p className="text-slate-700 whitespace-pre-wrap">{post.post}</p>}
                                {"caption" in post && <p className="text-slate-700 whitespace-pre-wrap">{post.caption}</p>}
                                {post.hashtags && (
                                  <p className="text-slate-500">
                                    {Array.isArray(post.hashtags) ? post.hashtags.join(" ") : post.hashtags}
                                  </p>
                                )}
                                {post.call_to_action && (
                                  <p className="text-slate-600 font-medium">CTA: {post.call_to_action}</p>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Post Calendar</CardTitle>
                      <CardDescription>Scheduled visibility for your social presence.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-7 gap-1 text-center mb-2">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                          <div key={day} className="text-xs font-bold text-muted-foreground py-2 uppercase tracking-tighter">{day}</div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: 35 }).map((_, i) => {
                          const day = i - 2; // Simple offset for demo
                          const hasPost = [5, 12, 19].includes(day); // Mock post days
                          const randomPost = (socialPosts && Array.isArray(socialPosts) && socialPosts.length > 0) ? socialPosts[Math.floor(Math.random() * socialPosts.length)] : null;
                          return (
                            <div key={i} className={`h-24 border rounded-md p-1 ${day <= 0 || day > 31 ? 'bg-slate-50 opacity-50' : 'bg-white'}`}>
                              <span className="text-[10px] font-medium text-slate-400">{day > 0 && day <= 31 ? day : ''}</span>
                              {hasPost && randomPost && (
                                <div className="mt-1 p-1 bg-primary/10 rounded text-[9px] text-primary font-bold border border-primary/20 truncate">
                                  {randomPost.platform} Post
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

          <TabsContent value="landing">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Landing Page Customization</CardTitle>
                  <CardDescription>Personalize how your public profile looks to potential clients.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="landingHeroTitle">Hero Title</Label>
                        <Input 
                          id="landingHeroTitle" 
                          placeholder="e.g. Secure Your Financial Future"
                          value={profileForm.landingHeroTitle}
                          onChange={(e) => setProfileForm({...profileForm, landingHeroTitle: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="landingHeroSubtitle">Hero Subtitle</Label>
                        <Input 
                          id="landingHeroSubtitle" 
                          placeholder="Short description under the title"
                          value={profileForm.landingHeroSubtitle}
                          onChange={(e) => setProfileForm({...profileForm, landingHeroSubtitle: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 pt-4">
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold flex items-center gap-2">
                          <Palette className="w-4 h-4" />
                          Statistics Labels
                        </h4>
                        <div className="space-y-2">
                          <Label htmlFor="statsExp">Experience Label</Label>
                          <Input 
                            id="statsExp" 
                            value={profileForm.landingStatsExperienceLabel}
                            onChange={(e) => setProfileForm({...profileForm, landingStatsExperienceLabel: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="statsSpec">Specialties Label</Label>
                          <Input 
                            id="statsSpec" 
                            value={profileForm.landingStatsSpecialtiesLabel}
                            onChange={(e) => setProfileForm({...profileForm, landingStatsSpecialtiesLabel: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4" />
                          Trust Labels
                        </h4>
                        <div className="space-y-2">
                          <Label htmlFor="statsSupport">Support Label</Label>
                          <Input 
                            id="statsSupport" 
                            value={profileForm.landingStatsSupportLabel}
                            onChange={(e) => setProfileForm({...profileForm, landingStatsSupportLabel: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="statsPrivacy">Privacy Label</Label>
                          <Input 
                            id="statsPrivacy" 
                            value={profileForm.landingStatsPrivacyLabel}
                            onChange={(e) => setProfileForm({...profileForm, landingStatsPrivacyLabel: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" disabled={updateProfile.isPending}>
                        {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Customization
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Section Content & Layout</CardTitle>
                  <CardDescription>Customize specific sections of your landing page.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-8">
                    {/* Expertise Section */}
                    <div className="space-y-4 pb-6 border-b">
                      <h3 className="font-bold flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-primary" />
                        Expertise Section
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Section Title</Label>
                          <Input 
                            value={profileForm.landingExpertiseTitle}
                            onChange={(e) => setProfileForm({...profileForm, landingExpertiseTitle: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Image Position</Label>
                          <div className="flex gap-2">
                            <Button 
                              type="button" 
                              variant={profileForm.layoutExpertiseImagePosition === "left" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setProfileForm({...profileForm, layoutExpertiseImagePosition: "left"})}
                            >
                              Left
                            </Button>
                            <Button 
                              type="button" 
                              variant={profileForm.layoutExpertiseImagePosition === "right" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setProfileForm({...profileForm, layoutExpertiseImagePosition: "right"})}
                            >
                              Right
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Expertise Image URL</Label>
                        <Input 
                          placeholder="https://images.unsplash.com/..."
                          value={profileForm.expertiseImageUrl}
                          onChange={(e) => setProfileForm({...profileForm, expertiseImageUrl: e.target.value})}
                        />
                      </div>
                    </div>

                    {/* Philosophy Section */}
                    <div className="space-y-4 pb-6 border-b">
                      <h3 className="font-bold flex items-center gap-2">
                        <Star className="w-5 h-5 text-primary" />
                        Philosophy Section
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Philosophy Title</Label>
                          <Input 
                            value={profileForm.landingPhilosophyTitle}
                            onChange={(e) => setProfileForm({...profileForm, landingPhilosophyTitle: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Image Position</Label>
                          <div className="flex gap-2">
                            <Button 
                              type="button" 
                              variant={profileForm.layoutPhilosophyImagePosition === "left" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setProfileForm({...profileForm, layoutPhilosophyImagePosition: "left"})}
                            >
                              Left
                            </Button>
                            <Button 
                              type="button" 
                              variant={profileForm.layoutPhilosophyImagePosition === "right" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setProfileForm({...profileForm, layoutPhilosophyImagePosition: "right"})}
                            >
                              Right
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Philosophy Quote</Label>
                        <Textarea 
                          value={profileForm.landingPhilosophyQuote}
                          onChange={(e) => setProfileForm({...profileForm, landingPhilosophyQuote: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Philosophy Image URL</Label>
                        <Input 
                          placeholder="https://images.unsplash.com/..."
                          value={profileForm.philosophyImageUrl}
                          onChange={(e) => setProfileForm({...profileForm, philosophyImageUrl: e.target.value})}
                        />
                      </div>
                    </div>

                    {/* Services Section */}
                    <div className="space-y-4">
                      <h3 className="font-bold flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Services Section
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Services Title</Label>
                          <Input 
                            value={profileForm.landingServicesTitle}
                            onChange={(e) => setProfileForm({...profileForm, landingServicesTitle: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Image Position</Label>
                          <div className="flex gap-2">
                            <Button 
                              type="button" 
                              variant={profileForm.layoutServicesImagePosition === "left" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setProfileForm({...profileForm, layoutServicesImagePosition: "left"})}
                            >
                              Left
                            </Button>
                            <Button 
                              type="button" 
                              variant={profileForm.layoutServicesImagePosition === "right" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setProfileForm({...profileForm, layoutServicesImagePosition: "right"})}
                            >
                              Right
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Services Image URL</Label>
                        <Input 
                          placeholder="https://images.unsplash.com/..."
                          value={profileForm.servicesImageUrl}
                          onChange={(e) => setProfileForm({...profileForm, servicesImageUrl: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" disabled={updateProfile.isPending}>
                        Save All Sections
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Social Media Links</CardTitle>
                  <CardDescription>Connect your professional social profiles.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                          LinkedIn URL
                        </Label>
                        <Input 
                          placeholder="https://linkedin.com/in/username"
                          value={profileForm.socialLinkedIn}
                          onChange={(e) => setProfileForm({...profileForm, socialLinkedIn: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Facebook className="w-4 h-4 text-[#1877F2]" />
                          Facebook URL
                        </Label>
                        <Input 
                          placeholder="https://facebook.com/username"
                          value={profileForm.socialFacebook}
                          onChange={(e) => setProfileForm({...profileForm, socialFacebook: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Instagram className="w-4 h-4 text-[#E4405F]" />
                          Instagram URL
                        </Label>
                        <Input 
                          placeholder="https://instagram.com/username"
                          value={profileForm.socialInstagram}
                          onChange={(e) => setProfileForm({...profileForm, socialInstagram: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Twitter className="w-4 h-4" />
                          X (Twitter) URL
                        </Label>
                        <Input 
                          placeholder="https://x.com/username"
                          value={profileForm.socialX}
                          onChange={(e) => setProfileForm({...profileForm, socialX: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button type="submit" disabled={updateProfile.isPending}>
                        Save Social Links
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Public Profile</CardTitle>
                <CardDescription>
                  This information will be displayed to potential clients.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleProfileSubmit}>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input 
                        id="fullName" 
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({...profileForm, fullName: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="slug">Personalized URL Slug</Label>
                      <Input 
                        id="slug" 
                        value={profileForm.slug} 
                        onChange={(e) => setProfileForm({ ...profileForm, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                        placeholder="your-name"
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Link: /broker/{profileForm.slug || 'your-slug'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="years">Years Experience</Label>
                      <Input 
                        id="years" 
                        type="number"
                        value={profileForm.experienceYears}
                        onChange={(e) => setProfileForm({...profileForm, experienceYears: parseInt(e.target.value) || 0})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Contact Email</Label>
                      <Input 
                        id="email" 
                        type="email"
                        value={profileForm.contactEmail}
                        onChange={(e) => setProfileForm({...profileForm, contactEmail: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Contact Phone</Label>
                      <Input 
                        id="phone" 
                        value={profileForm.contactPhone}
                        onChange={(e) => setProfileForm({...profileForm, contactPhone: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Professional Bio</Label>
                    <Textarea 
                      id="bio" 
                      className="min-h-[100px]"
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({...profileForm, bio: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="specialties">Specialties (comma separated)</Label>
                    <Input 
                      id="specialties" 
                      placeholder="Wealth Management, Insurance, Retirement Planning"
                      value={profileForm.specialties}
                      onChange={(e) => setProfileForm({...profileForm, specialties: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="areas">Service Areas / Locations (comma separated)</Label>
                    <Input 
                      id="areas" 
                      placeholder="New York, Boston, Remote"
                      value={profileForm.serviceAreas}
                      onChange={(e) => setProfileForm({...profileForm, serviceAreas: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="photo">Profile Photo URL</Label>
                    <Input 
                      id="photo" 
                      placeholder="https://..."
                      value={profileForm.photoUrl}
                      onChange={(e) => setProfileForm({...profileForm, photoUrl: e.target.value})}
                    />
                    <p className="text-xs text-muted-foreground">Tip: Use a professional headshot hosted online.</p>
                  </div>
                </CardContent>
                <CardContent className="pt-0 flex justify-end">
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open(`/broker/${myProfile?.slug || myProfile?.id}`, '_blank')}
                        >
                          <Share2 className="h-4 w-4 mr-2" />
                          View Public Profile
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={createProfile.isPending || updateProfile.isPending}
                        >
                          {(createProfile.isPending || updateProfile.isPending) && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Save Profile
                        </Button>
                      </div>
                </CardContent>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
