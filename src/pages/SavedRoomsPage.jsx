import { Heart, Search } from 'lucide-react';
import { DEMO_ROOMS } from '../data/demoRooms';
import { getPubliclyVisibleRooms } from '../utils/location';
import { useFavourites } from '../context/FavouritesContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import RoomCard from '../components/rooms/RoomCard';
import Button from '../components/common/Button';

export default function SavedRoomsPage() {
  return (
    <ProtectedRoute
      title="Sign in to view Saved Rooms"
      message="Log in with your APNA DERA account to save, remove, and synchronize your favourite Patna rooms across sessions."
    >
      <SavedRoomsContent />
    </ProtectedRoute>
  );
}

function SavedRoomsContent() {
  const { favouriteIds } = useFavourites();
  const savedRooms = getPubliclyVisibleRooms(DEMO_ROOMS).filter((room) =>
    favouriteIds.includes(room.id)
  );

  return (
    <div className="py-10 lg:py-14">
      <div className="container-app">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0E7A68]">
              <Heart className="h-3.5 w-3.5 fill-current" />
              Synchronized Favourites
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-[#0B2A44]">
              Saved Rooms ({savedRooms.length})
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Duplicate favourites are prevented automatically on the backend.
            </p>
          </div>
          <Button to="/find-room" variant="secondary" size="sm">
            <Search className="h-4 w-4" />
            Browse More Rooms
          </Button>
        </div>

        {savedRooms.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#CBD6E2] bg-white px-6 py-16 text-center">
            <Heart className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-lg font-extrabold text-[#0B2A44]">
              No saved rooms yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Tap the heart icon on any Patna room card to save it here for quick comparison.
            </p>
            <Button to="/find-room" variant="primary" size="md" className="mt-6">
              <Search className="h-4 w-4" />
              Discover Rooms
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedRooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
