"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Leaf, MapPin, Calendar, Camera, Sparkles, CheckCircle2, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { enhanceJobDetails } from '@/ai/flows/customer-job-detail-enhancer';
import { useToast } from '@/hooks/use-toast';
import { ServiceType } from '@/types';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useRouter } from 'next/navigation';

export function BookingWizard() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    serviceType: '' as ServiceType | '',
    address: '',
    description: '',
    detailedSpec: '',
    scheduledDate: '',
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleEnhance = async () => {
    if (!formData.description) return;
    setLoading(true);
    try {
      const result = await enhanceJobDetails({ briefDescription: formData.description });
      setFormData(prev => ({
        ...prev,
        detailedSpec: result.detailedSpecification,
        serviceType: result.serviceType as ServiceType
      }));
      toast({
        title: "Scope Enhanced",
        description: "AI has polished your job requirements.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not enhance description at this time.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!db || !user) {
      toast({ title: "Auth required", description: "Please sign in to post a lead.", variant: "destructive" });
      return;
    }

    setLoading(true);
    const jobData = {
      customerId: user.uid,
      customerName: user.displayName || 'James Wilson',
      serviceType: formData.serviceType,
      description: formData.description,
      detailedSpecification: formData.detailedSpec,
      address: formData.address,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      scheduledFor: new Date(formData.scheduledDate).toISOString(),
      price: 65, // Base price for MVP
      commission: 13,
      beforePhotos: ['https://picsum.photos/seed/job-new/400/300'],
      afterPhotos: []
    };

    addDoc(collection(db, 'jobs'), jobData)
      .then(() => {
        toast({ title: "Success!", description: "Your job lead has been posted." });
        setStep(1);
        setFormData({ serviceType: '', address: '', description: '', detailedSpec: '', scheduledDate: '' });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: 'jobs',
          operation: 'create',
          requestResourceData: jobData
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => setLoading(false));
  };

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl border-none">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="font-headline text-2xl font-bold flex items-center gap-2">
            <Leaf className="h-6 w-6 text-primary" />
            Book Your Service
          </CardTitle>
          <span className="text-sm font-medium text-muted-foreground">Step {step} of {totalSteps}</span>
        </div>
        <Progress value={progress} className="h-2" />
      </CardHeader>

      <CardContent className="min-h-[400px]">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="space-y-4">
              <Label className="text-lg font-semibold">What do you need help with?</Label>
              <Select 
                value={formData.serviceType} 
                onValueChange={(val) => setFormData({...formData, serviceType: val as ServiceType})}
              >
                <SelectTrigger className="h-14 text-lg">
                  <SelectValue placeholder="Select a service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard Mow & Edge">Standard Mow & Edge</SelectItem>
                  <SelectItem value="Gutter Cleaning (Single Story)">Gutter Cleaning (Single Story)</SelectItem>
                  <SelectItem value="Driveway Pressure Wash">Driveway Pressure Wash</SelectItem>
                  <SelectItem value="Other">Other Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-4">
              <Label className="text-lg font-semibold">Service Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-4 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Enter your street address" 
                  className="pl-10 h-14 text-lg" 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <Label className="text-lg font-semibold">Tell us about the job</Label>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-primary gap-1"
                  onClick={handleEnhance}
                  disabled={loading || !formData.description}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  AI Enhance Scope
                </Button>
              </div>
              <Textarea 
                placeholder="e.g. My front yard is about 0.25 acres, needs mowing and the edges trimmed near the sidewalk..." 
                className="min-h-[150px] text-lg p-4"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
              
              {formData.detailedSpec && (
                <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg text-sm italic text-muted-foreground">
                  <div className="flex items-center gap-2 mb-2 text-accent font-bold">
                    <Sparkles className="h-4 w-4" /> Professional Specification
                  </div>
                  {formData.detailedSpec}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="space-y-4">
              <Label className="text-lg font-semibold">Scheduling & Photos</Label>
              <div className="grid grid-cols-1 gap-6">
                <div className="relative">
                  <Calendar className="absolute left-3 top-4 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="date" 
                    className="pl-10 h-14" 
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})}
                  />
                </div>
                
                <div className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 bg-muted/30">
                  <div className="h-12 w-12 rounded-full bg-background flex items-center justify-center shadow-sm">
                    <Camera className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold">Upload "Before" Photos</p>
                    <p className="text-sm text-muted-foreground">High-res images help providers quote accurately</p>
                  </div>
                  <Button variant="outline" size="sm">Select Files</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <div className="text-center py-8">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-12 w-12 text-primary" />
              </div>
              <h3 className="font-headline text-2xl font-bold mb-2">Review Your Request</h3>
              <p className="text-muted-foreground">A lead will be generated for local providers once you confirm.</p>
            </div>
            
            <Card className="bg-muted/30 border-none shadow-none">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service:</span>
                  <span className="font-bold">{formData.serviceType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-bold">{formData.scheduledDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location:</span>
                  <span className="font-bold">{formData.address}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>

      <div className="p-6 border-t flex justify-between gap-4">
        {step > 1 && (
          <Button variant="outline" onClick={prevStep} size="lg" className="rounded-full px-8">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
        )}
        <div className="flex-1" />
        {step < 4 ? (
          <Button onClick={nextStep} size="lg" className="rounded-full px-8 font-semibold" disabled={step === 1 && (!formData.serviceType || !formData.address)}>
            Continue <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button 
            size="lg" 
            className="rounded-full px-8 font-bold bg-primary hover:bg-primary/90"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Confirm & Post Lead
          </Button>
        )}
      </div>
    </Card>
  );
}
