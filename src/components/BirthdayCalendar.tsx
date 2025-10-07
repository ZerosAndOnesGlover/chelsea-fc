import { User } from 'lucide-react';
import { useState } from 'react';
import { Contact } from '@/hooks/useContacts';

interface BirthdayCalendarProps {
  contacts: Contact[];
  onContactClick: (contact: Contact) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  onScroll: () => void;
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const BirthdayCalendar = ({ contacts, onContactClick, scrollContainerRef, onScroll }: BirthdayCalendarProps) => {
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Group contacts by month
  const contactsByMonth = months.map((month, index) => {
    const monthContacts = contacts.filter(contact => {
      if (!contact.birthday) return false;
      const [monthStr] = contact.birthday.split('-');
      return parseInt(monthStr) === index + 1;
    });
    
    return {
      month,
      contacts: monthContacts.sort((a, b) => {
        const dayA = parseInt(a.birthday?.split('-')[1] || '0');
        const dayB = parseInt(b.birthday?.split('-')[1] || '0');
        return dayA - dayB;
      })
    };
  });

  const formatBirthday = (birthday?: string) => {
    if (!birthday) return '';
    const [month, day] = birthday.split('-');
    const date = new Date(2024, parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const isBirthdayToday = (birthday?: string) => {
    if (!birthday) return false;
    const [month, day] = birthday.split('-');
    const today = new Date();
    return today.getMonth() + 1 === parseInt(month) && today.getDate() === parseInt(day);
  };


  // Touch gesture handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    // Touch gestures handled but scrolling managed by parent
    if (!touchStart || !touchEnd) return;
    setTouchStart(null);
    setTouchEnd(null);
  };

  return (
    <div 
      ref={scrollContainerRef}
      className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scroll-smooth scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border touch-pan-x h-full"
      style={{ 
        scrollSnapType: 'x mandatory',
        WebkitOverflowScrolling: 'touch'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onScroll={onScroll}
    >
      {contactsByMonth.map(({ month, contacts: monthContacts }) => (
        <div key={month} className="flex-shrink-0 w-64 sm:w-72 md:w-80 snap-start">
          <div className="bg-card border border-border rounded-lg p-4 h-[400px] md:h-[450px] flex flex-col">
            <div className="text-lg font-semibold text-foreground mb-2">
              {month}
            </div>
            <div className="text-sm text-muted-foreground mb-4">
              {monthContacts.length} birthday{monthContacts.length !== 1 ? 's' : ''}
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {monthContacts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <User className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-sm text-center">No birthdays this month</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {monthContacts.map(contact => (
                    <div 
                      key={contact.id} 
                      onClick={() => onContactClick(contact)}
                      className={`p-3 rounded-lg border transition-all cursor-pointer hover:shadow-md touch-manipulation min-h-[60px] ${
                        isBirthdayToday(contact.birthday) 
                          ? 'bg-primary/10 border-primary ring-2 ring-primary/20' 
                          : 'bg-accent/50 border-border hover:bg-accent/70'
                      }`}
                    >
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                          <span className="truncate">{contact.name}</span>
                          {isBirthdayToday(contact.birthday) && (
                            <span className="h-3 w-3 text-primary flex-shrink-0">🎁</span>
                          )}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {formatBirthday(contact.birthday)}
                          {isBirthdayToday(contact.birthday) && (
                            <span className="ml-2 font-semibold text-primary">Today! 🎉</span>
                          )}
                        </p>
                        {contact.location && (
                          <p className="text-xs text-muted-foreground truncate">
                            📍 {contact.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BirthdayCalendar;
