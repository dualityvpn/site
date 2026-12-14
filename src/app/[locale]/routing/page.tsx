import TitleBlurredText from '@/components/TitleBlurredText/TitleBlurredText';
import ExperienceTheNextLevelSection from './sections/experience-the-next-level';
import { getPageMetadata } from '@/lib/metadata';

export const generateMetadata = () => getPageMetadata('routing');

export default function Routing() {
  return (
    <>
      <TitleBlurredText
        text={'duality.vpn'}
        startIndex={1}
        maxBlur={10}
        easing={'cubic'}
        isHeading={false}
      />
      <ExperienceTheNextLevelSection />
    </>
  );
}
