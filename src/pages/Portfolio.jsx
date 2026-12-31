import { projects } from '../config/projects';
import Seo from '../components/Seo';
import Section, { SectionHeading } from '../components/Section';
import ProjectCase from '../components/ProjectCase';
import CtaBanner from '../components/CtaBanner';

export default function Portfolio() {
  return (
    <>
      <Seo
        title="Founder’s Experience"
        description="Products SkyTech’s founder has built or worked on, solo, in teams and at work: features, technologies and websites."
        path="/portfolio"
      />
      <Section className="pb-10 sm:pb-12">
        <SectionHeading
          eyebrow="Founder’s experience"
          title="Projects I have worked on"
          text="I am Akash Singh, founder of SkyTech. I built or contributed to these products before starting the company: some solo, some in a team and some as part of a job."
        />
      </Section>
      <Section className="pt-0 sm:pt-0">
        <div className="space-y-20 sm:space-y-28">
          {projects.map((p, i) => <ProjectCase key={p.slug} project={p} index={i} />)}
        </div>
      </Section>
      <CtaBanner />
    </>
  );
}
