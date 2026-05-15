
"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Job } from '@/types';
import { MapPin, Calendar, DollarSign, ArrowRight, User, Info, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc, updateDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function JobFeed() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const pendingJobsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'jobs'),
      where('status', '==', 'Pending'),
      orderBy('createdAt', 'desc')
    );
  }, [db]);

  const { data: jobs, loading } = useCollection<Job>(pendingJobsQuery);

  const claimJob = (jobId: string) => {
    if (!db || !user) return;
    
    const jobRef = doc(db, 'jobs', jobId);
    const updateData = {
      status: 'In Progress' as const,
      providerId: user.uid,
      providerName: user.displayName || 'Anonymous Provider'
    };

    updateDoc(jobRef, updateData)
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: jobRef.path,
          operation: 'update',
          requestResourceData: updateData
        });
        errorEmitter.emit('permission-error', permissionError);
      });

    toast({
      title: "Job Claimed!",
      description: "Check your Active Jobs tab to start the workflow.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-2xl font-bold flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
          Available Leads
        </h2>
        <span className="text-sm font-medium text-muted-foreground">
          {loading ? 'Refreshing...' : `${jobs?.length || 0} jobs in your area`}
        </span>
      </div>

      <div className="grid gap-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 bg-white/40 rounded-3xl border border-dashed">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
            <p className="text-sm font-medium text-muted-foreground">Searching for new leads...</p>
          </div>
        )}
        
        {!loading && (!jobs || jobs.length === 0) && (
          <Card className="border-dashed py-32 rounded-3xl bg-white/50">
            <CardContent className="flex flex-col items-center justify-center text-center">
              <Info className="h-12 w-12 text-muted-foreground/30 mb-6" />
              <p className="text-xl font-bold mb-2">No new leads right now.</p>
              <p className="text-muted-foreground max-w-xs mx-auto">Check back shortly or update your service area to find more opportunities.</p>
            </CardContent>
          </Card>
        )}

        {!loading && jobs?.map(job => (
          <Card key={job.id} className="overflow-hidden border-none shadow-sm hover:shadow-xl transition-all duration-300 group rounded-3xl bg-white">
            <div className="flex flex-col md:flex-row">
              <div className="relative w-full md:w-64 h-48 md:h-auto overflow-hidden">
                <Image 
                  src={job.beforePhotos?.[0] || 'https://picsum.photos/seed/job-placeholder/400/300'} 
                  alt={job.serviceType} 
                  fill 
                  className="object-cover transition-transform group-hover:scale-105" 
                />
                <div className="absolute top-4 left-4">
                  <Badge className="bg-secondary/90 backdrop-blur border-none font-bold px-3">NEW LEAD</Badge>
                </div>
              </div>
              <CardContent className="flex-1 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-headline text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{job.serviceType}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground font-medium">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-primary/60" /> {job.address}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-primary/60" /> {new Date(job.scheduledFor).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1.5 font-bold text-secondary">
                        <DollarSign className="h-4 w-4" /> Payout: ${job.price - job.commission}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm line-clamp-2 mb-4 leading-relaxed italic border-l-2 border-primary/20 pl-4 bg-muted/20 py-2 rounded-r-lg">
                  "{job.description}"
                </p>
                <div className="flex items-center gap-2">
                   <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-3 w-3 text-primary" />
                   </div>
                   <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{job.customerName}</span>
                </div>
              </CardContent>
              <div className="p-6 bg-muted/10 md:w-48 flex flex-col justify-center items-center gap-4 border-l">
                 <div className="text-center">
                    <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Est. Time</div>
                    <div className="text-2xl font-headline font-bold">1.5 hrs</div>
                 </div>
                 <Button onClick={() => claimJob(job.id)} className="w-full font-bold h-12 rounded-xl group bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/10">
                   Claim Job <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                 </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
