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
  Calendar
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
      });
    }
  }, [myProfile]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const apiData = {
      ...profileForm,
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
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold">Social Media Assistant</h2>
                  <p className="text-sm text-muted-foreground">AI-generated content to help you stay active on social media.</p>
                </div>
                <Button 
                  onClick={() => generatePosts.mutate()} 
                  disabled={generatePosts.isPending || (socialPosts && socialPosts.length >= 3)}
                >
                  {generatePosts.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate Monthly Posts
                </Button>
              </div>

              {socialPosts && socialPosts.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-3">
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
                <Card className="bg-slate-50 border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                      <Sparkles className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle>No posts generated yet</CardTitle>
                    <CardDescription className="max-w-xs mt-2">
                      Click the button above to generate 3 professional posts tailored to your profile.
                    </CardDescription>
                  </CardContent>
                </Card>
              )}
              
              {socialPosts && socialPosts.length >= 3 && (
                <p className="text-center text-xs text-muted-foreground">
                  You have reached your monthly limit of 3 social media posts.
                </p>
              )}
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
