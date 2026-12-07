import { MotionConfig } from 'framer-motion';
import { expressions } from './content/copy';
import { PixelField } from './components/PixelField';
import { Expressions } from './components/Expressions';
import { SiteHeader } from './components/SiteHeader';
import { Hero } from './components/Hero';
import { Manifesto } from './components/Manifesto';
import { Voices } from './components/Voices';
import { Closing } from './components/Closing';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate">
        <PixelField />
        <Expressions phrases={expressions} />
        <SiteHeader />
        <main>
          <Hero />
          <Manifesto />
          <Voices />
          <Closing />
        </main>
      </div>
    </MotionConfig>
  );
}
