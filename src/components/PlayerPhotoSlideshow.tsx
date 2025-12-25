import { useMemo } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Contact } from '@/hooks/useContacts';
import { Star } from 'lucide-react';

// Import player images
import colePalmerImg from '@/assets/players/cole-palmer.png';
import reeceJamesImg from '@/assets/players/reece-james.png';
import maloGustoImg from '@/assets/players/malo-gusto.png';
import marcCucurellaImg from '@/assets/players/marc-cucurella.png';

interface PlayerPhotoSlideshowProps {
  contacts: Contact[];
}

interface PlayerData {
  name: string;
  count: number;
  gradient: string;
  photoUrl: string;
}

// Map player names to their photos
const playerPhotos: Record<string, string> = {
  'Cole Palmer': colePalmerImg,
  'Reece James': reeceJamesImg,
  'Malo Gusto': maloGustoImg,
  'Marc Cucurella': marcCucurellaImg,
};

// Generate a unique gradient based on player name (fallback for players without photos)
const generateGradient = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const hue1 = Math.abs(hash % 360);
  const hue2 = (hue1 + 60) % 360;
  
  return `linear-gradient(135deg, hsl(${hue1}, 70%, 50%), hsl(${hue2}, 70%, 35%))`;
};

// Get player photo URL or fallback to placeholder
const getPlayerPhoto = (playerName: string): string => {
  const normalizedName = playerName.trim();
  
  // Return actual photo if we have it
  if (playerPhotos[normalizedName]) {
    return playerPhotos[normalizedName];
  }
  
  // Fallback to Chelsea-branded avatar
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(normalizedName)}&background=034694&color=fff&size=400&font-size=0.4&bold=true`;
};

const PlayerPhotoSlideshow = ({ contacts }: PlayerPhotoSlideshowProps) => {
  const playerData = useMemo(() => {
    const playerCounts: Record<string, number> = {};
    
    contacts.forEach(contact => {
      if (contact.favourite_player_present) {
        const player = contact.favourite_player_present.trim();
        playerCounts[player] = (playerCounts[player] || 0) + 1;
      }
    });

    const players: PlayerData[] = Object.entries(playerCounts)
      .map(([name, count]) => ({
        name,
        count,
        gradient: generateGradient(name),
        photoUrl: getPlayerPhoto(name)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10 players

    return players;
  }, [contacts]);

  if (playerData.length === 0) {
    return null;
  }

  return (
    <div className="mt-6">
      <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <Star className="h-4 w-4 text-primary" />
        Fan Favorite Players Gallery
      </h4>
      
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {playerData.map((player, index) => (
            <CarouselItem key={index} className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3">
              <div className="relative overflow-hidden rounded-lg border border-border group cursor-pointer transition-transform hover:scale-105">
                <div className="aspect-[4/3] relative overflow-hidden">
                  {/* Player Image */}
                  <img
                    src={player.photoUrl}
                    alt={player.name}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to gradient background if image fails to load
                      const target = e.currentTarget;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.style.background = player.gradient;
                      }
                    }}
                  />
                  
                  {/* Overlay gradient for better text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  
                  {/* Player name overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
                    <h5 className="font-bold text-lg line-clamp-2 mb-1">
                      {player.name}
                    </h5>
                    <p className="text-sm opacity-90">
                      {player.count} {player.count === 1 ? 'fan' : 'fans'}
                    </p>
                  </div>

                  {/* Chelsea FC watermark */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 text-white">
                    <svg 
                      viewBox="0 0 100 100" 
                      className="w-32 h-32 md:w-40 md:h-40"
                      fill="currentColor"
                    >
                      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" />
                      <text 
                        x="50" 
                        y="55" 
                        textAnchor="middle" 
                        fontSize="24" 
                        fontWeight="bold"
                        fill="currentColor"
                      >
                        CFC
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        
        <CarouselPrevious className="left-0 -translate-x-1/2" />
        <CarouselNext className="right-0 translate-x-1/2" />
      </Carousel>
    </div>
  );
};

export default PlayerPhotoSlideshow;
