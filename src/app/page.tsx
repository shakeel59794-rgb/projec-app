import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Leaf, Shield, Clock, TrendingUp, ArrowRight, Star, CheckCircle } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col gap-24 pb-24">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[700px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://picsum.photos/seed/hero-luxe/1920/1080"
            alt="Lush green lawn"
            fill
            className="object-cover brightness-75 scale-105 animate-pulse-slow"
            priority
            data-ai-hint="lush lawn"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent z-10" />
        </div>
        <div className="container mx-auto px-4 relative z-20">
          <div className="max-w-3xl">
            <Badge className="mb-6 bg-secondary/20 text-secondary border-secondary/30 px-4 py-1.5 text-sm backdrop-blur-md">
              <Star className="h-3.5 w-3.5 mr-2 fill-current" /> Rated #1 in Home Services
            </Badge>
            <h1 className="text-6xl md:text-8xl font-extrabold mb-8 leading-[1.1] tracking-tighter">
              The <span className="text-primary">Gold Standard</span> <br />
              of Exterior Care.
            </h1>
            <p className="text-xl md:text-2xl mb-12 text-muted-foreground max-w-xl leading-relaxed">
              Experience a meticulously maintained property with our elite marketplace of verified professionals.
            </p>
            <div className="flex flex-wrap gap-6">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-10 h-16 rounded-2xl text-lg shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
                <Link href="/customer">Get Started <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/50 backdrop-blur-xl border-border hover:bg-white h-16 rounded-2xl px-10 text-lg font-semibold shadow-lg transition-all hover:shadow-xl">
                <Link href="/provider">Become a Provider</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="container mx-auto px-4 -mt-32 relative z-30">
        <div className="bg-card rounded-3xl p-10 shadow-2xl border flex flex-wrap justify-between items-center gap-8">
           {[
             { label: "Premium Quality", icon: CheckCircle },
             { label: "Verified Pros", icon: Shield },
             { label: "On-Time Service", icon: Clock },
             { label: "Eco-Friendly", icon: Leaf }
           ].map((item, i) => (
             <div key={i} className="flex items-center gap-3">
               <div className="bg-primary/10 p-2 rounded-full">
                 <item.icon className="h-6 w-6 text-primary" />
               </div>
               <span className="font-bold text-lg">{item.label}</span>
             </div>
           ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">Everything you need.</h2>
          <p className="text-muted-foreground text-xl max-w-3xl mx-auto leading-relaxed">
            We've automated the friction out of home maintenance, giving you more time to enjoy your outdoor living space.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {[
            {
              title: "Smart Matching",
              description: "Our algorithm connects you with the highest-rated provider available in your specific neighborhood.",
              icon: Shield,
              color: "bg-emerald-500/10 text-emerald-600"
            },
            {
              title: "Visual Verification",
              description: "Every job requires multi-angle before and after photos, verified by our AI for compliance.",
              icon: Clock,
              color: "bg-blue-500/10 text-blue-600"
            },
            {
              title: "Enterprise Tools",
              description: "Providers get access to route optimization and automated financial reporting from day one.",
              icon: TrendingUp,
              color: "bg-amber-500/10 text-amber-600"
            }
          ].map((feature, idx) => (
            <Card key={idx} className="group border-none shadow-sm hover:shadow-2xl transition-all duration-500 bg-white hover:-translate-y-2 rounded-3xl overflow-hidden">
              <CardContent className="p-10">
                <div className={`${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-8 transition-transform group-hover:rotate-6`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Role Comparison */}
      <section className="bg-slate-950 py-32 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 blur-[120px] rounded-full" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-tight">Scale your business <br />without the overhead.</h2>
              <p className="text-xl text-white/70 mb-12 leading-relaxed">
                Stop chasing leads and focus on what you do best. We handle the billing, marketing, and customer support.
              </p>
              <div className="grid grid-cols-2 gap-8 mb-12">
                {[
                  { val: "20%", label: "Average Growth" },
                  { val: "2-Day", label: "Payout Cycles" },
                  { val: "Free", label: "Business Tools" },
                  { val: "24/7", label: "Expert Support" }
                ].map((stat, i) => (
                  <div key={i}>
                    <div className="text-3xl font-bold text-primary mb-1">{stat.val}</div>
                    <div className="text-sm text-white/50 font-medium uppercase tracking-widest">{stat.label}</div>
                  </div>
                ))}
              </div>
              <Button asChild size="lg" className="rounded-2xl h-14 px-8 font-bold">
                <Link href="/provider">Explore the Provider Portal</Link>
              </Button>
            </div>
            <div className="relative aspect-square">
               <div className="absolute inset-0 bg-primary/30 rounded-[3rem] rotate-3 scale-95" />
               <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border border-white/10">
                 <Image 
                   src="https://picsum.photos/seed/dashboard-dark/1000/1000" 
                   alt="Provider Dashboard" 
                   fill 
                   className="object-cover"
                   data-ai-hint="business analytics"
                 />
               </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>
      {children}
    </div>
  );
}