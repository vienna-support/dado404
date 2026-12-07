import { MotionConfig } from 'framer-motion';
import { ShadowBackground } from './components/ShadowBackground';
import { Hero } from './components/Hero';

/** Single-screen experience: everything lives in <Hero/>. */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ShadowBackground />
      <Hero />
    </MotionConfig>
  );
}
