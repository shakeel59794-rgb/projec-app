import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Leaf, Shield, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://picsum.photos/seed/hero1/1200/600"
            alt="Lush green lawn"
            fill
            className="object-cover brightness-50"
            data-ai-hint="green lawn"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl text-white">
            <h1 className="font-headline text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Pristine Lawns. <br />
              Professional Care.
            </h1>
            <p className="text-xl mb-8 text-white/90 max-w-lg">
              The premier marketplace connecting homeowners with elite lawn care, 
              pressure washing, and maintenance professionals.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 h-14 rounded-full">
                <Link href="/customer">Get a Quote <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20 h-14 rounded-full">
                <Link href="/provider">Become a Provider</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-headline text-3xl md:text-4xl font-bold mb-4">Why Choose LawnLogic?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            We've simplified the process of home maintenance using smart matching and verified professional feeds.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Verified Experts",
              description: "Every provider undergoes a rigorous vetting process including license and insurance verification.",
              icon: Shield,
              color: "text-primary"
            },
            {
              title: "Real-time Tracking",
              description: "Monitor job progress in real-time with photo verification for peace of mind.",
              icon: Clock,
              color: "text-secondary"
            },
            {
              title: "AI Enhanced Scope",
              description: "Our AI ensures your job details are professionally specified for the best results.",
              icon: Leaf,
              color: "text-primary"
            }
          ].map((feature, idx) => (
            <Card key={idx} className="border-none shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-8">
                <div className={`${feature.color} bg-accent/10 w-12 h-12 rounded-xl flex items-center justify-center mb-6`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-headline text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary py-20 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Jobs Completed", val: "15,000+" },
              { label: "Verified Providers", val: "450+" },
              { label: "Customer Rating", val: "4.9/5" },
              { label: "Local Areas", val: "120+" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="font-headline text-4xl font-bold mb-2">{stat.val}</div>
                <div className="text-primary-foreground/70 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Previews */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="font-headline text-4xl font-bold">Manage Your Business Like a Pro</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Our provider portal gives you all the tools needed to scale. 
              View local leads, track route efficiency, and manage payouts—all in one place.
            </p>
            <ul className="space-y-4">
              {[
                "Instant local job notifications",
                "Automated payout processing",
                "High-res job proof storage",
                "Professional business profile"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-secondary" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="rounded-full">
              <Link href="/provider">Explore Provider Tools</Link>
            </Button>
          </div>
          <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
            <Image 
              src="https://picsum.photos/seed/dashboard/800/450" 
              alt="Provider Dashboard" 
              fill 
              className="object-cover"
              data-ai-hint="business dashboard"
            />
          </div>
        </div>
      </section>
    </div>
  );
}