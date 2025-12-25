import { BarChart3, Users, Calendar, MapPin, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useIsMobile } from '@/hooks/use-mobile';
import { Contact } from '@/hooks/useContacts';
import { useState } from 'react';
import { AnalyticsDetailDialog } from '@/components/AnalyticsDetailDialog';

interface AnalyticsProps {
  contacts: Contact[];
}


const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const Analytics = ({ contacts }: AnalyticsProps) => {
  const isMobile = useIsMobile();
  const chartHeight = isMobile ? 200 : 280;
  const [activeDialog, setActiveDialog] = useState<'total' | 'birthdays' | 'countries' | 'complete' | null>(null);
  const [selectedContactForDetail, setSelectedContactForDetail] = useState<Contact | null>(null);

  // Birthday distribution by month
  const birthdaysByMonth = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const count = contacts.filter(contact => {
      if (!contact.birthday) return false;
      const [monthStr] = contact.birthday.split('-');
      return parseInt(monthStr) === month;
    }).length;
    
    return {
      month: new Date(2024, index, 1).toLocaleDateString('en-US', { month: 'short' }),
      count
    };
  });

  // Location distribution with mobile-friendly formatting
  const locationStats = contacts.reduce((acc, contact) => {
    if (contact.location) {
      acc[contact.location] = (acc[contact.location] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const locationData = Object.entries(locationStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, isMobile ? 5 : 8)
    .map(([name, value]) => ({ 
      name: isMobile && name.length > 8 ? name.substring(0, 8) + '...' : name, 
      fullName: name,
      value 
    }));

  // Favorite players statistics
  const playerStats = contacts.reduce((acc, contact) => {
    if (contact.favourite_player_present) {
      acc[contact.favourite_player_present] = (acc[contact.favourite_player_present] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const playerData = Object.entries(playerStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  // Custom tooltip for pie chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg p-2 shadow-lg">
          <p className="text-sm font-medium">{data.fullName || data.name}</p>
          <p className="text-sm text-muted-foreground">
            {data.value} contact{data.value !== 1 ? 's' : ''} ({((data.value / contacts.length) * 100).toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom label for pie chart
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null; // Hide labels for very small slices
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * (isMobile ? 1.2 : 1.4);
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="hsl(var(--foreground))" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={isMobile ? 10 : 12}
        className="font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="p-3 md:p-6 space-y-3 md:space-y-6">
      <div className="flex items-center gap-3 mb-3 md:mb-6">
        <BarChart3 className="h-5 w-5 md:h-6 md:w-6 text-primary" />
        <h2 className="text-lg md:text-2xl font-bold">Analytics Dashboard</h2>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <div 
          onClick={() => setActiveDialog('total')}
          className="bg-card rounded-lg p-3 md:p-4 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View all members"
        >
          <div className="flex items-center gap-1 md:gap-2">
            <Users className="h-3 w-3 md:h-4 md:w-4 text-primary" />
            <span className="text-xs md:text-sm text-muted-foreground">Total</span>
          </div>
          <p className="text-lg md:text-2xl font-bold mt-1 md:mt-2">{contacts.length}</p>
        </div>
        
        <div 
          onClick={() => setActiveDialog('birthdays')}
          className="bg-card rounded-lg p-3 md:p-4 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View members with birthdays"
        >
          <div className="flex items-center gap-1 md:gap-2">
            <Calendar className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            <span className="text-xs md:text-sm text-muted-foreground">Birthdays</span>
          </div>
          <p className="text-lg md:text-2xl font-bold mt-1 md:mt-2">
            {contacts.filter(c => c.birthday).length}
          </p>
        </div>
        
        <div 
          onClick={() => setActiveDialog('countries')}
          className="bg-card rounded-lg p-3 md:p-4 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View members by location"
        >
          <div className="flex items-center gap-1 md:gap-2">
            <MapPin className="h-3 w-3 md:h-4 md:w-4 text-green-600" />
            <span className="text-xs md:text-sm text-muted-foreground">Countries</span>
          </div>
          <p className="text-lg md:text-2xl font-bold mt-1 md:mt-2">
            {Object.keys(locationStats).length}
          </p>
        </div>
        
        <div 
          onClick={() => setActiveDialog('complete')}
          className="bg-card rounded-lg p-3 md:p-4 shadow-sm border cursor-pointer hover:shadow-lg transition-shadow touch-manipulation"
          role="button"
          tabIndex={0}
          aria-label="View profile completion rate"
        >
          <div className="flex items-center gap-1 md:gap-2">
            <TrendingUp className="h-3 w-3 md:h-4 md:w-4 text-purple-600" />
            <span className="text-xs md:text-sm text-muted-foreground">Complete</span>
          </div>
          <p className="text-lg md:text-2xl font-bold mt-1 md:mt-2">
            {contacts.length > 0 ? Math.round((contacts.filter(c => c.birthday && c.location).length / contacts.length) * 100) : 0}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
        {/* Birthday Distribution */}
        <div className="bg-card rounded-lg p-3 md:p-6 shadow-sm border">
          <h3 className="text-sm md:text-lg font-semibold mb-2 md:mb-4">Birthday Distribution</h3>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={birthdaysByMonth} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="month" 
                fontSize={isMobile ? 10 : 12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                fontSize={isMobile ? 10 : 12}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Location Distribution */}
        <div className="bg-card rounded-lg p-3 md:p-6 shadow-sm border">
          <h3 className="text-sm md:text-lg font-semibold mb-2 md:mb-4">Members by Country</h3>
          {locationData.length > 0 ? (
            <div className="h-[200px] md:h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={locationData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomLabel}
                    outerRadius={isMobile ? 50 : 70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {locationData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  {!isMobile && (
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      iconType="circle"
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>
              {isMobile && locationData.length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
                  {locationData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1">
                      <div 
                        className="w-2 h-2 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="truncate">{item.fullName || item.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="h-[200px] md:h-[280px] flex items-center justify-center text-muted-foreground">
              <p className="text-sm">No location data available</p>
            </div>
          )}
        </div>

        {/* Favorite Players */}
        <div className="bg-card rounded-lg p-4 md:p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-3 md:mb-4">Most Popular Current Players</h3>
          {playerData.length > 0 ? (
            <ResponsiveContainer width="100%" height={chartHeight}>
              <BarChart data={playerData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={isMobile ? 80 : 100} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-2))" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] md:h-[300px] flex items-center justify-center text-muted-foreground">
              <p>No player data available</p>
            </div>
          )}
        </div>

        {/* Monthly Birthday Summary */}
        <div className="bg-card rounded-lg p-4 md:p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-3 md:mb-4">Birthday Summary</h3>
          <div className="space-y-3">
            {birthdaysByMonth
              .filter(month => month.count > 0)
              .sort((a, b) => b.count - a.count)
              .slice(0, 6)
              .map(month => (
                <div key={month.month} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{month.month}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 md:w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(month.count / Math.max(...birthdaysByMonth.map(m => m.count))) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-6 text-right">{month.count}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Analytics Detail Dialog */}
      <AnalyticsDetailDialog
        isOpen={activeDialog !== null}
        onClose={() => setActiveDialog(null)}
        type={activeDialog}
        contacts={
          activeDialog === 'birthdays' 
            ? contacts.filter(c => c.birthday)
            : activeDialog === 'countries'
            ? contacts.filter(c => c.location)
            : contacts
        }
        onContactClick={(contact) => {
          setSelectedContactForDetail(contact);
        }}
      />
    </div>
  );
};

export default Analytics;
