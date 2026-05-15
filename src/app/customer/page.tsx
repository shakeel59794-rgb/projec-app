
"use client";

import React from 'react';
import { BookingWizard } from '@/components/customer/BookingWizard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Plus, Loader2, Star, ShieldCheck, Info } from 'lucide-react';
import Image from 'next/image';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Job } from '@/types';

export default function CustomerDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const customerJobsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'jobs'),
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: jobs, loading } = useCollection<Job>(customerJobsQuery);

  const activeJobs = (jobs || []).filter(j => j.status !== 'Completed' && j.status !== 'Cancelled');
  const completedJobs = (jobs || []).filter(j => j.status === 'Completed');

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="outline" className="rounded-full px-4 py-1 text-xs font-bold uppercase tracking-widest bg-white border-primary/20 text-primary">Member Status: Gold</Badge>
              </div>
              <h1 className="text-5xl font-black mb-4 tracking-tight">Welcome back{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!</h1>
              <p className="text-xl text-muted-foreground">
                {loading ? 'Refreshing your dashboard...' : `You have ${activeJobs.length} active service requests.`}
              </p>
            </div>
            
            <Tabs defaultValue="book" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-10 h-16 bg-muted/50 p-2 rounded-2xl border shadow-inner">
                <TabsTrigger value="book" className="text-lg font-bold gap-3 rounded-xl data-[state=active]:shadow-lg data-[state=active]:bg-white">
                  <Plus className="h-5 w-5 text-primary" /> Request Service
                </TabsTrigger>
                <TabsTrigger value="history" className="text-lg font-bold gap-3 rounded-xl data-[state=active]:shadow-lg data-[state=active]:bg-white">
                  <Clock className="h-5 w-5 text-primary" /> History ({completedJobs.length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="book">
                <BookingWizard />
              </TabsContent>
              
              <TabsContent value="history">
                <div className="grid gap-8">
                  {loading && (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                      <p className="text-muted-foreground font-medium">Syncing with our service network...</p>
                    </div>
                  )}
                  {!loading && completedJobs.length === 0 && (
                    <Card className="border-dashed border-2 py-32 text-center rounded-3xl bg-white/50 border-muted">
                      <div className="bg-muted/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Clock className="h-10 w-10 text-muted-foreground/50" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2">No completed services</h3>
                      <p className="text-muted-foreground">Your project history will appear here once jobs are finished.</p>
                    </Card>
                  )}
                  {completedJobs.map(job => (
                    <Card key={job.id} className="overflow-hidden border-none shadow-xl hover:shadow-2xl transition-all duration-300 rounded-3xl group bg-white">
                      <div className="flex flex-col md:flex-row">
                        <div className="relative w-full md:w-64 h-64 md:h-auto overflow-hidden">
                          <Image 
                            src={job.afterPhotos?.[0] || job.beforePhotos?.[0] || 'https://picsum.photos/seed/placeholder/800/600'} 
                            alt={job.serviceType} 
                            fill 
                            className="object-cover transition-transform group-hover:scale-110" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          <div className="absolute bottom-4 left-4">
                            <Badge className="bg-white/20 backdrop-blur-md text-white border-white/30 px-3 py-1 font-bold">Verified Result</Badge>
                          </div>
                        </div>
                        <div className="flex-1 p-8">
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                <span className="text-sm font-bold text-amber-600">5.0 Star Service</span>
                              </div>
                              <h3 className="text-3xl font-bold tracking-tight">{job.serviceType}</h3>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-3xl text-primary">${job.price}</span>
                              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">Paid in Full</div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-muted-foreground font-medium border-t pt-6">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-5 w-5 text-primary/60" /> {new Date(job.scheduledFor).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-5 w-5 text-primary/60" /> {job.address.split(',')[0]}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-10">
            <Card className="border-none shadow-2xl bg-primary text-primary-foreground rounded-[2rem] overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full" />
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6" /> Live Feed
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                {loading ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin opacity-30" />
                  </div>
                ) : activeJobs.length === 0 ? (
                  <div className="p-8 bg-white/10 rounded-3xl text-center border border-white/10">
                    <p className="font-bold opacity-80">Ready to transform your home?</p>
                    <p className="text-sm opacity-60 mt-2 leading-relaxed">Schedule your first elite service today and watch the progress here.</p>
                  </div>
                ) : (
                  activeJobs.map(job => (
                    <div key={job.id} className="p-6 bg-white/10 rounded-3xl space-y-4 border border-white/10 hover:bg-white/20 transition-colors">
                      <div className="flex justify-between items-center">
                        <span className="font-black text-lg">{job.serviceType}</span>
                        <Badge variant="outline" className="border-white/30 text-white bg-white/10 uppercase text-[10px] font-black tracking-widest px-3 py-1">
                          {job.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-white/70 flex items-center gap-2">
                        <MapPin className="h-4 w-4 opacity-70" /> {job.address}
                      </div>
                      {job.providerName && (
                        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                             <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center font-black text-xs uppercase">
                               {job.providerName[0]}
                             </div>
                             <div className="text-xs">
                               <p className="opacity-60 uppercase font-bold text-[8px] tracking-widest">Provider Assigned</p>
                               <p className="font-bold">{job.providerName}</p>
                             </div>
                          </div>
                          <Badge className="bg-secondary/80 text-white border-none text-[10px] font-bold">ON ROUTE</Badge>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[2rem] bg-white overflow-hidden">
              <CardHeader className="p-8 bg-muted/30">
                <CardTitle className="text-xl font-black">LawnLogic Premium</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-amber-100 p-2 rounded-xl">
                    <Star className="h-6 w-6 text-amber-600 fill-amber-600" />
                  </div>
                  <div>
                    <p className="font-black text-lg">Next-Day Guarantee</p>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-1">Premium members get priority booking with our top 1% providers.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-emerald-100 p-2 rounded-xl">
                    <ShieldCheck className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-black text-lg">VIP Protection</p>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-1">Up to $5M in property protection insurance on every job.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
