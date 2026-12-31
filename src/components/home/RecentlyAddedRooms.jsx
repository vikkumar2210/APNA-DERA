import { ArrowRight } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import DemoNoticeBanner from '../common/DemoNoticeBanner';
import Button from '../common/Button';
import RoomCard from '../rooms/RoomCard';
import { DEMO_ROOMS } from '../../data/demoRooms';
import { getPubliclyVisibleRooms } from '../../utils/location';
import { useLanguage } from '../../context/LanguageContext';

export default function RecentlyAddedRooms() {
  const { language, t } = useLanguage();
  const visibleRooms = getPubliclyVisibleRooms(DEMO_ROOMS);
  const previewRooms = visibleRooms.slice(0, 6);

  return (
    <section className="border-y border-[#E2E9F0] bg-white py-16 lg:py-20">
      <div className="container-app">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow={t.recentRooms.eyebrow}
            title={t.recentRooms.heading}
            subtitle={t.recentRooms.subheading}
          />
          <Button
            to="/find-room"
            variant="secondary"
            size="md"
            className="shrink-0 self-start sm:self-auto"
          >
            {language === 'hi'
              ? `सभी ${visibleRooms.length} डेमो कमरे देखें`
              : `Explore All ${visibleRooms.length} Demo Rooms`}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <DemoNoticeBanner
          compact
          badge={t.recentRooms.demoBadge}
          message={t.recentRooms.disclaimer}
          className="mt-6"
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {previewRooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </div>
    </section>
  );
}
