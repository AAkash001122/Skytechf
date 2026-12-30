import { ArrowRight } from 'lucide-react';
import Seo from '../components/Seo';
import Section, { SectionHeading } from '../components/Section';
import Button from '../components/Button';
import CtaBanner from '../components/CtaBanner';
import Hero from '../components/home/Hero';
import ServicesNetwork from '../components/home/ServicesNetwork';
import Process from '../components/home/Process';
import TechStrip from '../components/home/TechStrip';
import SystemHub from '../components/home/SystemHub';
import Why from '../components/home/Why';
import Engagement from '../components/home/Engagement';
import Faq from '../components/home/Faq';
import WorkShowcase from '../components/home/WorkShowcase';
import CommandStrip from '../components/home/CommandStrip';
import SectionRail from '../components/home/SectionRail';
import DevConsole from '../components/home/DevConsole';
import { projects } from '../config/projects';
import { site } from '../config/site';

export default function Home() {
  return (
    <>
      <Seo
        description="SkyTech builds custom web apps, SaaS products, CRM/ERP software and e-commerce sites for startups and businesses in India and worldwide. Get a free quote."
        path="/"
      />
      <SectionRail />
      <div id="top"><Hero /></div>

      <CommandStrip command="cd ./services && ls" result={`${site.services.length} modules loaded`} />

      <Section id="services" className="bright-bg" bg="glow">
        <SectionHeading
          eyebrow="Services"
          title="Everything you need to launch and grow online"
          text="From a first MVP to business-critical software, we cover design, development and support."
        />
        <div className="mt-12"><ServicesNetwork /></div>
        <div className="mt-8">
          <Button to="/services" variant="secondary">All services <ArrowRight size={16} aria-hidden="true" /></Button>
        </div>
      </Section>

      <CommandStrip command="git log --live ./our-work" result={`${projects.length} deployments found`} />
      <WorkShowcase />
      <CommandStrip command="npm run build:your-idea" result={`${site.process.length} step pipeline ready`} />

      <Process />

      <CommandStrip command="cat stack.config" result="dependencies resolved" />
      <TechStrip />
      <SystemHub />
      <Why />
      <Engagement />
      <Faq />
      <CommandStrip command="ssh visitor@skytech" result="connection open" />
      <DevConsole />
      <CtaBanner />
    </>
  );
}
