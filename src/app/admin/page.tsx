
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { summarizeProviderApplication } from '@/ai/flows/admin-provider-application-summarizer';
import { ShieldCheck, Users, BarChart3, AlertCircle, FileText, CheckCircle2, XCircle, Loader2, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { Job, ProviderApplication } from '@/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminDashboard() {
  const db = useFirestore();
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [appSummaries, setAppSummaries] = useState<Record<string, { summary: string; keyDetails: string[] }>>({});

  const appsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
  }, [db]);
  const { data: applications, loading: appsLoading } = useCollection<ProviderApplication>(appsQuery);

  const jobsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'jobs'), orderBy('createdAt', 'desc'));
  }, [db]);
  const { data: jobs, loading: jobsLoading } = useCollection<Job>(jobsQuery);

  const handleSummarize = async (app: ProviderApplication) => {
    setAnalyzing(app.id);
    try {
      const result = await summarizeProviderApplication({
        applicationDescription: app.description,
        documents: app.documents
      });
      setAppSummaries(prev => ({ ...prev, [app.id]: result }));
    } catch (error) {
      toast({
        title: "AI Analysis Failed",
        description: "Could not generate summary.",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(null);
    }
  };

  const updateAppStatus = (id: string, status: 'Approved' | 'Rejected') => {
    if (!db) return;
    const appRef = doc(db, 'applications', id);
    updateDoc(appRef, { status })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: appRef.path,
          operation: 'update',
          requestResourceData: { status }
        });
        errorEmitter.emit('permission-error', permissionError);
      });

    toast({ 
      title: status === 'Approved' ? "Provider Approved" : "Application Rejected", 
      description: status === 'Approved' ? "They now have access to the job feed." : "Notification sent to the provider." 
    });
  };

  const totalRevenue = useMemo(() => (jobs || []).reduce((acc, job) => acc + (job.status === 'Completed' ? job.commission : 0), 0), [jobs]);
  const completedJobsCount = useMemo(() => (jobs || []).filter(j => j.status === 'Completed').length, [jobs]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
        <div>
          <h1 className="font-headline text-4xl font-bold mb-2 text-primary">Marketplace Control</h1>
          <p className="text-muted-foreground">Monitor performance, verify providers, and manage disputes.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="gap-2 rounded-xl">
            <BarChart3 className="h-4 w-4" /> Download Report
          </Button>
          <Button className="gap-2 bg-primary rounded-xl">
            <AlertCircle className="h-4 w-4" /> View Alerts
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-6 mb-12">
        <Card className="border-none shadow-sm rounded-2xl bg-white">
           <CardContent className="p-6">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Revenue</div>
              <div className="text-3xl font-headline font-bold text-primary">${totalRevenue.toFixed(2)}</div>
           </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-2xl bg-white">
           <CardContent className="p-6">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Completed Jobs</div>
              <div className="text-3xl font-headline font-bold">{completedJobsCount}</div>
           </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-2xl bg-white">
           <CardContent className="p-6">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Active Providers</div>
              <div className="text-3xl font-headline font-bold">--</div>
           </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-2xl bg-white">
           <CardContent className="p-6">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Platform Margin</div>
              <div className="text-3xl font-headline font-bold text-secondary">20%</div>
           </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="approvals">
        <TabsList className="mb-8 h-12 bg-white/50 border shadow-sm p-1 rounded-xl">
          <TabsTrigger value="approvals" className="px-6 font-semibold gap-2 rounded-lg">
            <ShieldCheck className="h-4 w-4" /> Provider Vetting
          </TabsTrigger>
          <TabsTrigger value="jobs" className="px-6 font-semibold gap-2 rounded-lg">
            <Users className="h-4 w-4" /> All Jobs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="approvals">
          <div className="grid gap-6">
            {appsLoading && (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
                <p className="text-sm font-medium text-muted-foreground">Checking application queue...</p>
              </div>
            )}
            {!appsLoading && (!applications || applications.length === 0) && (
              <Card className="border-dashed py-32 text-center rounded-3xl bg-white/40">
                <Info className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No pending applications</h3>
                <p className="text-muted-foreground">When new businesses apply, they will appear here for review.</p>
              </Card>
            )}
            {applications?.map(app => (
              <Card key={app.id} className="border-none shadow-md overflow-hidden rounded-3xl bg-white">
                <div className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-3">
                        <Badge variant={app.status === 'Pending' ? 'outline' : app.status === 'Approved' ? 'secondary' : 'destructive'} className="uppercase text-[10px] tracking-widest px-3">
                          {app.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-medium">{new Date(app.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="font-headline text-2xl font-bold">{app.businessName}</h3>
                      <div className="flex items-center gap-4 text-sm font-medium">
                        <span className="text-muted-foreground">Owner: <span className="text-foreground">{app.ownerName}</span></span>
                        <span className="text-muted-foreground">Email: <span className="text-foreground">{app.email}</span></span>
                      </div>
                      <div className="p-4 bg-muted/30 rounded-xl text-sm italic leading-relaxed">
                        "{app.description}"
                      </div>
                      
                      {appSummaries[app.id] && (
                        <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl space-y-4 animate-in fade-in duration-500">
                           <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                              <FileText className="h-4 w-4" /> AI Analysis Result
                           </div>
                           <p className="text-sm leading-relaxed">{appSummaries[app.id].summary}</p>
                           <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {appSummaries[app.id].keyDetails.map((detail, idx) => (
                                <li key={idx} className="text-xs flex items-center gap-2">
                                  <CheckCircle2 className="h-3 w-3 text-secondary" /> {detail}
                                </li>
                              ))}
                           </ul>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-3 md:w-56">
                      <Button 
                        variant="outline" 
                        onClick={() => handleSummarize(app)}
                        disabled={analyzing === app.id}
                        className="h-12 font-bold gap-2 rounded-xl"
                      >
                        {analyzing === app.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                        AI Summarize Docs
                      </Button>
                      <Button 
                        onClick={() => updateAppStatus(app.id, 'Approved')} 
                        className="h-12 font-bold bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl shadow-lg shadow-primary/20"
                        disabled={app.status !== 'Pending'}
                      >
                        <CheckCircle2 className="h-4 w-4" /> Approve
                      </Button>
                      <Button 
                        onClick={() => updateAppStatus(app.id, 'Rejected')} 
                        variant="destructive" 
                        className="h-12 font-bold gap-2 rounded-xl"
                        disabled={app.status !== 'Pending'}
                      >
                        <XCircle className="h-4 w-4" /> Reject
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="jobs">
          <Card className="border-none shadow-sm overflow-hidden rounded-3xl bg-white">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-bold">Service</TableHead>
                  <TableHead className="font-bold">Customer</TableHead>
                  <TableHead className="font-bold">Provider</TableHead>
                  <TableHead className="font-bold">Price</TableHead>
                  <TableHead className="font-bold">Platform Fee</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobsLoading && <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary opacity-40" /></TableCell></TableRow>}
                {!jobsLoading && (!jobs || jobs.length === 0) && <TableRow><TableCell colSpan={6} className="text-center py-20 text-muted-foreground">No jobs found in the platform.</TableCell></TableRow>}
                {jobs?.map((job) => (
                  <TableRow key={job.id} className="hover:bg-muted/10">
                    <TableCell className="font-bold">{job.serviceType}</TableCell>
                    <TableCell>{job.customerName}</TableCell>
                    <TableCell>{job.providerName || <span className="text-muted-foreground italic">Unassigned</span>}</TableCell>
                    <TableCell className="font-bold">${job.price}</TableCell>
                    <TableCell className="text-secondary font-bold">${job.commission}</TableCell>
                    <TableCell>
                      <Badge variant={job.status === 'Completed' ? 'secondary' : 'outline'} className="text-[10px] tracking-widest uppercase px-2">
                        {job.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
