import { projects } from '../config/projects';
import Seo from '../components/Seo';
import Section, { SectionHeading } from '../components/Section';
import ProjectCase from '../components/ProjectCase';
import CtaBanner from '../components/CtaBanner';

export default function Portfolio() {
  return (
    <>
      <Seo
        title="Portfolio"
        description="Projects by SkyTech: music platforms, online stores and company websites. See the features, tech and live sites."
        path="/portfolio"
      />
      <Section className="pb-10 sm:pb-12">
        <SectionHeading
          eyebrow="Portfolio"
          title="Our work"
          text="Real products for real businesses, from music platforms to online stores."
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
