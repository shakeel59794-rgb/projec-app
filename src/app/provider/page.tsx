"use client";

import React, { useMemo } from 'react';
import { JobFeed } from '@/components/provider/JobFeed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, CheckCircle2, Navigation, Play, Image as ImageIcon, Briefcase, TrendingUp, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, where, doc, updateDoc } from 'firebase/firestore';
import { Job } from '@/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

export default function ProviderDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const activeJobsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'jobs'),
      where('providerId', '==', user.uid),
      where('status', 'in', ['In Progress', 'En Route'])
    );
  }, [db, user]);

  const { data: activeJobs, loading: activeLoading } = useCollection<Job>(activeJobsQuery);

  const handleUpdateStatus = (jobId: string, newStatus: Job['status']) => {
    if (!db) return;
    const jobRef = doc(db, 'jobs', jobId);
    
    updateDoc(jobRef, { status: newStatus })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: jobRef.path,
          operation: 'update',
          requestResourceData: { status: newStatus }
        });
        errorEmitter.emit('permission-error', permissionError);
      });

    toast({
      title: "Status Updated",
      description: `Job is now ${newStatus}.`,
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-4 gap-8 mb-12">
        <Card className="bg-primary text-white border-none shadow-lg col-span-1 lg:col-span-2">
           <CardContent className="p-8 flex items-center gap-6">
              <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-white/20">
                 <Image 
                   src={user?.photoURL || 'https://picsum.photos/seed/person1/200'} 
                   alt="Avatar" 
                   fill 
                   className="object-cover"
                 />
              </div>
              <div>
                 <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-headline text-3xl font-bold">{user?.displayName || 'Service Provider'}</h2>
                    <CheckCircle2 className="h-5 w-5 text-secondary fill-secondary text-white" />
                 </div>
                 <div className="flex gap-4 text-white/70 font-medium">
                    <span>Verified Provider</span>
                    <span>Ready to Work</span>
                 </div>
              </div>
           </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm">
           <CardContent className="p-8 text-center">
              <div className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-2">Weekly Earnings</div>
              <div className="text-4xl font-headline font-bold text-primary">$0.00</div>
              <div className="text-xs text-secondary font-bold mt-2">Start a job to earn</div>
           </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
           <CardContent className="p-8 text-center">
              <div className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-2">Platform Rank</div>
              <div className="text-4xl font-headline font-bold text-muted-foreground">New</div>
              <div className="text-xs font-bold mt-2 text-primary">0 Jobs Completed</div>
           </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <Tabs defaultValue="feed">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 bg-white/50 border shadow-sm">
              <TabsTrigger value="feed" className="text-md font-semibold gap-2">
                <Briefcase className="h-4 w-4" /> Available Leads
              </TabsTrigger>
              <TabsTrigger value="active" className="text-md font-semibold gap-2">
                <Navigation className="h-4 w-4" /> Active Jobs ({activeJobs?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="feed">
              <JobFeed />
            </TabsContent>

            <TabsContent value="active">
              <div className="space-y-6">
                {activeLoading && <div className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>}
                {!activeLoading && activeJobs?.length === 0 && (
                  <Card className="border-dashed py-20 text-center">
                    <p className="text-muted-foreground">No active jobs. Claim a lead from the feed!</p>
                  </Card>
                )}
                {activeJobs?.map(job => (
                  <Card key={job.id} className="overflow-hidden border-none shadow-md">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <Badge variant="secondary" className="mb-2 uppercase text-[10px] tracking-widest px-3 py-1">
                            {job.status}
                          </Badge>
                          <h3 className="font-headline text-2xl font-bold">{job.serviceType}</h3>
                          <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">
                            <MapPin className="h-4 w-4" /> {job.address}
                          </div>
                        </div>
                        <div className="text-right">
                           <div className="text-2xl font-bold text-primary">${job.price - job.commission}</div>
                           <div className="text-xs text-muted-foreground">Estimated Payout</div>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <Button 
                          onClick={() => handleUpdateStatus(job.id, 'In Progress')}
                          disabled={job.status === 'In Progress'}
                          className="h-12 font-bold gap-2"
                        >
                          <Play className="h-4 w-4" /> Start Job
                        </Button>
                        <Button variant="outline" className="h-12 font-bold gap-2">
                          <ImageIcon className="h-4 w-4" /> Upload Proof
                        </Button>
                        <Button 
                          onClick={() => handleUpdateStatus(job.id, 'Completed')}
                          variant="secondary" 
                          className="h-12 font-bold gap-2"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Mark Complete
                        </Button>
                      </div>
                    </div>
                    <div className="bg-muted/30 p-4 border-t flex items-center justify-between text-xs font-medium text-muted-foreground">
                       <span>Customer: {job.customerName}</span>
                       <span className="flex items-center gap-1">
                          <div className="h-1.5 w-1.5 rounded-full bg-secondary" /> 
                          Contact customer for access if needed
                       </span>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-headline font-bold">Tools & Equipment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground italic">Add your equipment to qualify for specialized jobs.</p>
              </div>
              <Button variant="outline" className="w-full mt-4 text-xs font-bold uppercase tracking-wider">
                Manage Equipment
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-accent text-accent-foreground">
             <CardContent className="p-8">
                <h3 className="font-headline text-xl font-bold mb-4">Elite Status Track</h3>
                <p className="text-sm opacity-90 mb-6">Complete jobs to unlock commission discounts and priority job access.</p>
                <div className="h-2 bg-white/20 rounded-full mb-2 overflow-hidden">
                   <div className="h-full bg-white w-[5%]" />
                </div>
                <div className="flex justify-between text-xs font-bold uppercase">
                   <span>0/10 Jobs</span>
                   <span>0%</span>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
