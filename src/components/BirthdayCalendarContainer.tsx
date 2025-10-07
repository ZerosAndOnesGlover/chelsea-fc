import { Gift, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Contact } from '@/hooks/useContacts';
import BirthdayCalendar from './BirthdayCalendar';

interface BirthdayCalendarContainerProps {
  contacts: Contact[];
  onContactClick: (contact: Contact) => void;
}

const BirthdayCalendarContainer = ({ contacts, onContactClick }: BirthdayCalendarContainerProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);

  const scrollToMonth = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const children = Array.from(container.children) as HTMLElement[];
    if (children.length === 0) return;

    const containerRect = container.getBoundingClientRect();
    const containerLeft = containerRect.left;
    const containerRight = containerRect.right;
    const containerCenter = (containerLeft + containerRight) / 2;

    // Find the currently centered card
    let currentIndex = 0;
    let minDistance = Infinity;
    
    children.forEach((child, index) => {
      const childRect = child.getBoundingClientRect();
      const childCenter = (childRect.left + childRect.right) / 2;
      const distance = Math.abs(childCenter - containerCenter);
      
      if (distance < minDistance) {
        minDistance = distance;
        currentIndex = index;
      }
    });

    // Calculate target index
    const targetIndex = direction === 'right' 
      ? Math.min(currentIndex + 1, children.length - 1)
      : Math.max(currentIndex - 1, 0);

    if (targetIndex !== currentIndex) {
      const targetChild = children[targetIndex];
      const targetRect = targetChild.getBoundingClientRect();
      const currentScroll = container.scrollLeft;
      const targetScroll = currentScroll + (targetRect.left - containerLeft);

      container.scrollTo({ left: targetScroll, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    setIsScrolling(true);
    setTimeout(() => setIsScrolling(false), 150);
  };

  return (
    <div className="space-y-4 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gift className="h-5 w-5 md:h-6 md:w-6 text-primary" />
          <h2 className="text-xl md:text-2xl font-bold">Birthday Calendar</h2>
        </div>
      </div>
      
      {/* Fixed viewport with external navigation */}
      <div className="relative h-[480px] md:h-[530px] overflow-hidden">
        {/* Navigation arrows - fixed in viewport */}
        <button
          onClick={() => scrollToMonth('left')}
          aria-label="Previous months"
          className={`absolute left-2 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full bg-background/95 border border-border shadow-lg hover:bg-accent/80 transition-all backdrop-blur-sm touch-manipulation ${isScrolling ? 'opacity-70' : 'opacity-90 hover:opacity-100'}`}
        >
          <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
        </button>

        <button
          onClick={() => scrollToMonth('right')}
          aria-label="Next months"
          className={`absolute right-2 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full bg-background/95 border border-border shadow-lg hover:bg-accent/80 transition-all backdrop-blur-sm touch-manipulation ${isScrolling ? 'opacity-70' : 'opacity-90 hover:opacity-100'}`}
        >
          <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
        </button>

        {/* Calendar component */}
        <BirthdayCalendar
          contacts={contacts}
          onContactClick={onContactClick}
          scrollContainerRef={scrollContainerRef}
          onScroll={handleScroll}
        />
      </div>
      
      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          Tap on any member to view details
        </p>
      </div>
    </div>
  );
};

export default BirthdayCalendarContainer;
