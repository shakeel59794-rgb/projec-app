"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MOCK_JOBS } from '@/lib/mock-data';
import { Job } from '@/types';
import { MapPin, Calendar, DollarSign, ArrowRight, User, Info, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export function JobFeed() {
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS.filter(j => j.status === 'Pending'));
  const { toast } = useToast();

  const claimJob = (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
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
        <span className="text-sm font-medium text-muted-foreground">{jobs.length} jobs in your area</span>
      </div>

      <div className="grid gap-6">
        {jobs.length === 0 ? (
          <Card className="border-dashed py-20">
            <CardContent className="flex flex-col items-center justify-center text-center">
              <Info className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No new leads right now.</p>
              <p className="text-muted-foreground">Check back shortly or update your service area.</p>
            </CardContent>
          </Card>
        ) : (
          jobs.map(job => (
            <Card key={job.id} className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all group">
              <div className="flex flex-col md:flex-row">
                <div className="relative w-full md:w-64 h-48 md:h-auto">
                  <Image src={job.beforePhotos[0]} alt={job.serviceType} fill className="object-cover" />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-secondary/90 backdrop-blur border-none font-bold">New Lead</Badge>
                  </div>
                </div>
                <CardContent className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-headline text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{job.serviceType}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-primary" /> {job.address}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-primary" /> {new Date(job.scheduledFor).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1.5 font-semibold text-secondary">
                          <DollarSign className="h-4 w-4" /> Payout: ${job.price - job.commission}
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-4 leading-relaxed italic border-l-2 border-accent/20 pl-4">
                    "{job.description}"
                  </p>
                  <div className="flex items-center gap-2">
                     <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center">
                        <User className="h-3 w-3 text-accent" />
                     </div>
                     <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{job.customerName}</span>
                  </div>
                </CardContent>
                <div className="p-6 bg-muted/30 md:w-48 flex flex-col justify-center items-center gap-4">
                   <div className="text-center">
                      <div className="text-xs text-muted-foreground font-medium uppercase mb-1">Est. Time</div>
                      <div className="text-xl font-bold">1.5 hrs</div>
                   </div>
                   <Button onClick={() => claimJob(job.id)} className="w-full font-bold h-12 rounded-xl group">
                     Claim Job <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                   </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}