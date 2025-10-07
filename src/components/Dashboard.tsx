import { Users, Calendar, Gift, MapPin, Star, TrendingUp, Activity } from 'lucide-react';
import RecentActivities from './RecentActivities';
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
  userRole: 'admin' | 'manager' | 'member';
  guestCount?: number;
  currentUser?: string;
}

const Dashboard = ({ contacts, userRole, guestCount = 0, currentUser }: DashboardProps) => {
  const { adminCount, memberCount } = useOnlinePresence();
  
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
    <div className="p-6 space-y-8">
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">FC</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-primary">Chelsea FC Reloaded!</h1>
            <p className="text-muted-foreground">Welcome to your fan community dashboard</p>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-primary/5 to-blue-50 border border-primary/10 rounded-lg p-4">
          <h2 className="text-xl font-semibold text-primary">{getUserGreeting()}!</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Here is your chelsea community space
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Members</p>
              <p className="text-2xl font-bold">{totalContacts}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Birthdays This Month</p>
              <p className="text-2xl font-bold">{birthdaysThisMonth}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
              <Gift className="h-5 w-5 text-pink-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Birthdays Today</p>
              <p className="text-2xl font-bold text-pink-600">{birthdaysToday}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <MapPin className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Countries</p>
              <p className="text-2xl font-bold">{Object.keys(topLocations).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Activity className="h-5 w-5 text-green-600" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">Online Now</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Admin</span>
                <span className="text-lg font-bold text-green-600">{adminCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Members</span>
                <span className="text-lg font-bold">{memberCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Upcoming Birthdays
          </h3>
          <div className="space-y-3">
            {upcomingBirthdays.length > 0 ? (
              upcomingBirthdays.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    {contact.location && (
                      <p className="text-sm text-muted-foreground">📍 {contact.location}</p>
                    )}
                    {contact.gender && (
                      <p className="text-sm text-muted-foreground">👤 {contact.gender}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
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
              <p className="text-muted-foreground text-center py-4">No upcoming birthdays</p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Popular Current Players
          </h3>
          <div className="space-y-3">
            {topPlayers.length > 0 ? (
              topPlayers.map(([player, count]) => (
                <div key={player} className="flex items-center justify-between">
                  <span className="font-medium">{player}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(count / totalContacts) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-8 text-right">{count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">No player preferences yet</p>
            )}
          </div>
        </div>
      </div>

      <RecentActivities userRole={userRole === 'member' ? 'guest' : userRole} />

      {topLocationsList.length > 0 && (
        <div className="bg-card rounded-lg p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Member Distribution by Country
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {topLocationsList.map(([location, count]) => (
              <div key={location} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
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
