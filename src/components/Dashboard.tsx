import { useState } from 'react';
import { Users, Calendar, Gift, MapPin, Star, TrendingUp, Activity } from 'lucide-react';
import RecentActivities from './RecentActivities';
import MemberDetailsDialog from './MemberDetailsDialog';
import { Contact } from '@/hooks/useContacts';
import { useOnlinePresence } from '@/hooks/useOnlinePresence';

interface NewsItem {
  id: number;
  title: string;
  content: string;
  summary: string;
  image?: string;
  isBigNews: boolean;
  author: string;
  date: string;
  time: string;
  category: string;
}

interface DashboardProps {
  contacts: Contact[];
  bigNews?: NewsItem | null;
  userRole: 'admin' | 'manager' | 'member';
  guestCount?: number;
  currentUser?: string;
  onContactClick?: (contact: Contact) => void;
}

const Dashboard = ({ contacts, bigNews, userRole, guestCount = 0, currentUser, onContactClick }: DashboardProps) => {
  const { adminCount, memberCount, onlineUsers } = useOnlinePresence();
  const [activeDialog, setActiveDialog] = useState<'total' | 'birthdaysMonth' | 'birthdaysToday' | 'countries' | 'online' | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 22) return 'Good evening';
    return 'Good night';
  };

  const getUserGreeting = () => {
    const greeting = getGreeting();
    if (currentUser) {
      // Try to get firstName from localStorage if available, otherwise use first word of username
      const storedProfile = localStorage.getItem('userProfile');
      let firstName = currentUser.split(' ')[0];
      
      if (storedProfile) {
        try {
          const parsed = JSON.parse(storedProfile);
          firstName = parsed.firstName || firstName;
        } catch (e) {
          // Use fallback if JSON parsing fails
        }
      }
      
      return `${greeting}, ${firstName}`;
    }
    return `${greeting}, member`;
  };

  const getBirthdayGreeting = () => {
    const birthdayMembers = contacts.filter(contact => {
      if (!contact.birthday) return false;
      const [month, day] = contact.birthday.split('-');
      const today = new Date();
      return parseInt(month) === today.getMonth() + 1 && parseInt(day) === today.getDate();
    });
    
    if (birthdayMembers.length === 0) {
      return "Ready to explore what's happening in the Chelsea community today?";
    }
    
    if (birthdayMembers.length === 1) {
      return `🎉 It's ${birthdayMembers[0].name}'s birthday today! Let's celebrate! 🎂`;
    }
    
    if (birthdayMembers.length === 2) {
      return `🎉 It's ${birthdayMembers[0].name} and ${birthdayMembers[1].name}'s birthdays today! 🎂`;
    }
    
    // 3 or more birthdays
    const names = birthdayMembers.slice(0, 2).map(m => m.name).join(', ');
    const remaining = birthdayMembers.length - 2;
    return `🎉 It's ${names}, and ${remaining} other${remaining > 1 ? 's' : ''} birthdays today! 🎂`;
  };

  const totalContacts = contacts.length;
  
  const birthdaysThisMonth = contacts.filter(contact => {
    if (!contact.birthday) return false;
    const [month] = contact.birthday.split('-');
    const currentMonth = new Date().getMonth() + 1;
    return parseInt(month) === currentMonth;
  }).length;

  const birthdaysToday = contacts.filter(contact => {
    if (!contact.birthday) return false;
    const [month, day] = contact.birthday.split('-');
    const today = new Date();
    return parseInt(month) === today.getMonth() + 1 && parseInt(day) === today.getDate();
  }).length;

  const topLocations = contacts.reduce((acc, contact) => {
    if (contact.location) {
      acc[contact.location] = (acc[contact.location] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const topLocationsList = Object.entries(topLocations)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  const upcomingBirthdays = contacts
    .filter(contact => contact.birthday)
    .map(contact => {
      const [month, day] = contact.birthday!.split('-');
      const today = new Date();
      const thisYear = today.getFullYear();
      let birthdayThisYear = new Date(thisYear, parseInt(month) - 1, parseInt(day));
      
      if (birthdayThisYear < today) {
        birthdayThisYear = new Date(thisYear + 1, parseInt(month) - 1, parseInt(day));
      }
      
      return {
        ...contact,
        nextBirthday: birthdayThisYear,
        daysUntil: Math.ceil((birthdayThisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 5);

  const popularPlayers = contacts.reduce((acc, contact) => {
    if (contact.favourite_player_present) {
      acc[contact.favourite_player_present] = (acc[contact.favourite_player_present] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const topPlayers = Object.entries(popularPlayers)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);

  const getChelseaFallbackImage = () => {
    return "data:image/svg+xml,%3Csvg width='400' height='300' viewBox='0 0 400 300' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='400' height='300' fill='%23034694'/%3E%3Ccircle cx='200' cy='150' r='80' fill='white'/%3E%3Ctext x='200' y='160' text-anchor='middle' fill='%23034694' font-family='Arial, sans-serif' font-size='24' font-weight='bold'%3EFC%3C/text%3E%3Ctext x='200' y='220' text-anchor='middle' fill='white' font-family='Arial, sans-serif' font-size='16'%3EChelsea FC Reloaded%3C/text%3E%3C/svg%3E";
  };

  return (
    <div className="p-4 md:p-6 space-y-6 md:space-y-8">
      <div className="space-y-3 md:space-y-4">
        <div className="flex items-center gap-2 md:gap-3 mb-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-primary-foreground font-bold text-sm">FC</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-xl md:text-3xl font-bold text-primary truncate">Chelsea FC Reloaded!</h1>
            <p className="text-xs md:text-sm text-muted-foreground">Welcome to your fan community dashboard</p>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-primary/5 to-blue-50 dark:from-primary/10 dark:to-primary/5 border border-primary/10 rounded-lg p-3 md:p-4">
          <h2 className="text-base md:text-xl font-semibold text-primary">{getUserGreeting()}! 👋</h2>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">
            {getBirthdayGreeting()}
          </p>
        </div>
      </div>

      {bigNews && (
        <div className="bg-gradient-to-r from-primary/10 to-blue-100 border-2 border-primary/20 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-5 w-5 text-yellow-500" />
            <h2 className="text-lg font-bold">Big News</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-3">
              <h3 className="text-xl font-bold text-primary mb-2">{bigNews.title}</h3>
              <p className="text-muted-foreground mb-3">{bigNews.summary}</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(bigNews.date).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <span>By {bigNews.author}</span>
                </div>
                <span>{bigNews.time}</span>
              </div>
            </div>
            <div className="aspect-video bg-accent rounded-lg overflow-hidden">
              <img 
                src={bigNews.image || getChelseaFallbackImage()} 
                alt={bigNews.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = getChelseaFallbackImage();
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-4">
        <div 
          onClick={() => setActiveDialog('total')}
          className="bg-card rounded-lg p-3 md:p-6 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View all members"
        >
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Users className="h-4 w-4 md:h-5 md:w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-muted-foreground truncate">Total Members</p>
              <p className="text-lg md:text-2xl font-bold">{totalContacts}</p>
            </div>
          </div>
        </div>

        <div 
          onClick={() => setActiveDialog('birthdaysMonth')}
          className="bg-card rounded-lg p-3 md:p-6 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View birthdays this month"
        >
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <Calendar className="h-4 w-4 md:h-5 md:w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-muted-foreground truncate">This Month</p>
              <p className="text-lg md:text-2xl font-bold">{birthdaysThisMonth}</p>
            </div>
          </div>
        </div>

        <div 
          onClick={() => setActiveDialog('birthdaysToday')}
          className="bg-card rounded-lg p-3 md:p-6 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View birthdays today"
        >
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-pink-100 dark:bg-pink-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <Gift className="h-4 w-4 md:h-5 md:w-5 text-pink-600 dark:text-pink-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-muted-foreground truncate">Today</p>
              <p className="text-lg md:text-2xl font-bold text-pink-600 dark:text-pink-400">{birthdaysToday}</p>
            </div>
          </div>
        </div>

        <div 
          onClick={() => setActiveDialog('countries')}
          className="bg-card rounded-lg p-3 md:p-6 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View members by country"
        >
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <MapPin className="h-4 w-4 md:h-5 md:w-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-muted-foreground truncate">Countries</p>
              <p className="text-lg md:text-2xl font-bold">{Object.keys(topLocations).length}</p>
            </div>
          </div>
        </div>

        <div 
          onClick={() => setActiveDialog('online')}
          className="bg-card rounded-lg p-3 md:p-6 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation col-span-2 md:col-span-1"
          role="button"
          tabIndex={0}
          aria-label="View online users"
        >
          <div className="flex md:flex-col gap-3 md:gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                <Activity className="h-4 w-4 md:h-5 md:w-5 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-xs md:text-sm text-muted-foreground font-medium">Online Now</p>
            </div>
            <div className="flex md:flex-col gap-4 md:gap-2 ml-auto md:ml-0">
              <div className="flex items-center gap-2 md:justify-between">
                <span className="text-xs text-muted-foreground">Admin</span>
                <span className="text-base md:text-lg font-bold text-green-600 dark:text-green-400">{adminCount}</span>
              </div>
              <div className="flex items-center gap-2 md:justify-between">
                <span className="text-xs text-muted-foreground">Members</span>
                <span className="text-base md:text-lg font-bold">{memberCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Member Details Dialogs */}
      <MemberDetailsDialog
        isOpen={activeDialog === 'total'}
        onClose={() => setActiveDialog(null)}
        title={`All Members (${totalContacts})`}
        members={contacts}
        onMemberClick={(member) => onContactClick?.(member)}
        type="total"
      />
      <MemberDetailsDialog
        isOpen={activeDialog === 'birthdaysMonth'}
        onClose={() => setActiveDialog(null)}
        title={`Birthdays This Month (${birthdaysThisMonth})`}
        members={contacts.filter(c => {
          if (!c.birthday) return false;
          const [month] = c.birthday.split('-');
          return parseInt(month) === new Date().getMonth() + 1;
        })}
        onMemberClick={(member) => onContactClick?.(member)}
        type="birthdaysMonth"
      />
      <MemberDetailsDialog
        isOpen={activeDialog === 'birthdaysToday'}
        onClose={() => setActiveDialog(null)}
        title={`Birthdays Today (${birthdaysToday})`}
        members={contacts.filter(c => {
          if (!c.birthday) return false;
          const [month, day] = c.birthday.split('-');
          const today = new Date();
          return parseInt(month) === today.getMonth() + 1 && parseInt(day) === today.getDate();
        })}
        onMemberClick={(member) => onContactClick?.(member)}
        type="birthdaysToday"
      />
      <MemberDetailsDialog
        isOpen={activeDialog === 'countries'}
        onClose={() => {
          setActiveDialog(null);
          setSelectedCountry(null);
        }}
        title={selectedCountry ? `Members from ${selectedCountry}` : `Members by Country (${Object.keys(topLocations).length} countries)`}
        members={selectedCountry ? contacts.filter(c => c.location === selectedCountry) : contacts}
        onMemberClick={(member) => onContactClick?.(member)}
        type="countries"
        selectedCountry={selectedCountry}
      />
      <MemberDetailsDialog
        isOpen={activeDialog === 'online'}
        onClose={() => setActiveDialog(null)}
        title={`Online Now (${adminCount + memberCount})`}
        members={[]}
        onMemberClick={() => {}}
        type="online"
        onlineUsers={onlineUsers}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-card rounded-lg p-4 md:p-6 shadow-sm border">
          <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 flex items-center gap-2">
            <Gift className="h-4 w-4 md:h-5 md:w-5" />
            Upcoming Birthdays
          </h3>
          <div className="space-y-2 md:space-y-3">
            {upcomingBirthdays.length > 0 ? (
              upcomingBirthdays.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-2 md:p-3 bg-accent/50 rounded-lg gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm md:text-base truncate">{contact.name}</p>
                    {contact.location && (
                      <p className="text-xs md:text-sm text-muted-foreground truncate">📍 {contact.location}</p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs md:text-sm font-medium">
                      {contact.daysUntil === 0 ? 'Today! 🎉' : 
                       contact.daysUntil === 1 ? 'Tomorrow' : 
                       `${contact.daysUntil} days`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(`2024-${contact.birthday}`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4 text-sm">No upcoming birthdays</p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-lg p-4 md:p-6 shadow-sm border">
          <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 md:h-5 md:w-5" />
            Popular Current Players
          </h3>
          <div className="space-y-2 md:space-y-3">
            {topPlayers.length > 0 ? (
              topPlayers.map(([player, count]) => (
                <div key={player} className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm md:text-base truncate">{player}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="w-16 md:w-20 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(count / totalContacts) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs md:text-sm text-muted-foreground w-6 md:w-8 text-right">{count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4 text-sm">No player preferences yet</p>
            )}
          </div>
        </div>
      </div>

          {userRole === 'admin' && (
            <RecentActivities userRole={userRole} />
          )}

      {topLocationsList.length > 0 && (
        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Member Distribution by Country
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {topLocationsList.map(([location, count]) => (
              <div 
                key={location} 
                onClick={() => {
                  setSelectedCountry(location);
                  setActiveDialog('countries');
                }}
                className="flex items-center justify-between p-3 bg-accent/50 rounded-lg cursor-pointer hover:bg-accent transition-colors touch-manipulation"
                role="button"
                tabIndex={0}
                aria-label={`View members from ${location}`}
              >
                <span className="font-medium">{location}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${(count / totalContacts) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-8 text-right">{count}</span>
                </div>
              </div>
              ))}
            </div>

          </div>
      )}

      {birthdaysToday > 0 && (
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-pink-800">
            <Gift className="h-5 w-5" />
            🎉 Birthday Celebrations Today!
          </h3>
          <div className="grid md:grid-cols-2 gap-3">
            {contacts
              .filter(contact => {
                if (!contact.birthday) return false;
                const [month, day] = contact.birthday.split('-');
                const today = new Date();
                return parseInt(month) === today.getMonth() + 1 && parseInt(day) === today.getDate();
              })
              .map(contact => (
                <div key={contact.id} className="bg-white/60 rounded-lg p-3 border border-pink-200">
                  <p className="font-semibold text-pink-800">{contact.name}</p>
                  {contact.location && (
                    <p className="text-sm text-pink-600">📍 {contact.location}</p>
                  )}
                  {contact.gender && (
                    <p className="text-sm text-pink-600">👤 {contact.gender}</p>
                  )}
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
