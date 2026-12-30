import SectionHeader from '../components/SectionHeader';
import BadgeGallery from '../components/BadgeGallery';
export default function AchievementsPage() {
  return (
    <>
      <SectionHeader
        eyebrow="MILESTONES"
        title="Achievements"
        description="Small proofs of the time and care you put into learning."
      />
      <BadgeGallery unlockedOnly={false} />
    </>
  );
}
