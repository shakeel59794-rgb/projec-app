"use client";

import React, { useMemo } from 'react';
import { BookingWizard } from '@/components/customer/BookingWizard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Plus, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Job } from '@/types';

export default function CustomerDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const customerJobsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'jobs'),
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: jobs, loading } = useCollection<Job>(customerJobsQuery);

  const activeJobs = useMemo(() => (jobs || []).filter(j => j.status !== 'Completed' && j.status !== 'Cancelled'), [jobs]);
  const completedJobs = useMemo(() => (jobs || []).filter(j => j.status === 'Completed'), [jobs]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="font-headline text-4xl font-bold mb-2">Welcome Back{user?.displayName ? `, ${user.displayName}` : ''}!</h1>
            <p className="text-muted-foreground">Manage your properties and service requests.</p>
          </div>
          
          <Tabs defaultValue="book" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 bg-white/50 border shadow-sm">
              <TabsTrigger value="book" className="text-md font-semibold gap-2">
                <Plus className="h-4 w-4" /> New Booking
              </TabsTrigger>
              <TabsTrigger value="history" className="text-md font-semibold gap-2">
                <Clock className="h-4 w-4" /> Service History ({completedJobs.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="book">
              <BookingWizard />
            </TabsContent>
            
            <TabsContent value="history">
              <div className="grid gap-6">
                {loading && <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>}
                {!loading && completedJobs.length === 0 && (
                  <Card className="border-dashed py-20 text-center">
                    <p className="text-muted-foreground">No completed services yet.</p>
                  </Card>
                )}
                {completedJobs.map(job => (
                  <Card key={job.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row">
                      <div className="relative w-full md:w-48 h-48 md:h-auto">
                        <Image 
                          src={job.afterPhotos[0] || job.beforePhotos[0] || 'https://picsum.photos/seed/placeholder/400/300'} 
                          alt={job.serviceType} 
                          fill 
                          className="object-cover" 
                        />
                      </div>
                      <div className="flex-1 p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <Badge className="bg-primary mb-2">Completed</Badge>
                            <h3 className="font-headline text-xl font-bold">{job.serviceType}</h3>
                          </div>
                          <span className="font-bold text-lg text-primary">${job.price}</span>
                        </div>
                        <div className="space-y-2 text-muted-foreground text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" /> {new Date(job.scheduledFor).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> {job.address}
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

        <div className="space-y-8">
          <Card className="border-none shadow-lg bg-primary text-white">
            <CardHeader>
              <CardTitle className="font-headline font-bold">Active Jobs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading && <Loader2 className="h-6 w-6 animate-spin mx-auto opacity-50" />}
              {!loading && activeJobs.length === 0 ? (
                <p className="opacity-70">No active services. Schedule one now!</p>
              ) : (
                activeJobs.map(job => (
                  <div key={job.id} className="p-4 bg-white/10 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">{job.serviceType}</span>
                      <Badge variant="outline" className="border-white/20 text-white bg-white/5 uppercase text-[10px] tracking-widest">
                        {job.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-white/70 flex items-center gap-2">
                      <MapPin className="h-3 w-3" /> {job.address}
                    </div>
                    {job.providerName && (
                      <div className="pt-2 border-t border-white/10 text-xs flex justify-between items-center">
                        <span className="opacity-70">Assigned Provider:</span>
                        <span className="font-semibold">{job.providerName}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-headline font-bold">Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm border-l-4 border-secondary pl-4 py-1">
                <p className="font-bold mb-1">Upload Photos</p>
                <p className="text-muted-foreground italic">Clear photos of your lawn help providers give precise quotes.</p>
              </div>
              <div className="text-sm border-l-4 border-primary pl-4 py-1">
                <p className="font-bold mb-1">Secure Payments</p>
                <p className="text-muted-foreground italic">We hold your payment until you approve the after-photos.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
