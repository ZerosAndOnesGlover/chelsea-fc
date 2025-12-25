import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Download, Filter, Calendar as CalendarIcon } from 'lucide-react';
import { useAuditTrail, AuditLog } from '@/hooks/useAuditTrail';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserActivityDialogProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  userName?: string;
}

export const UserActivityDialog = ({ isOpen, onClose, userId, userName }: UserActivityDialogProps) => {
  const { activities, loading, fetchUserActivities, getActivityIcon, getActivityColor, formatActivityDetails, formatMetadataForDisplay } = useAuditTrail();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    if (isOpen) {
      fetchUserActivities(userId);
    }
  }, [isOpen, userId]);

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = 
      activity.activity_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.activity_description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterType === 'all' || activity.activity_type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const activityTypes = Array.from(new Set(activities.map(a => a.activity_type)));

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Activity Type', 'Description', 'Details'];
    const rows = filteredActivities.map(activity => [
      format(new Date(activity.created_at), 'yyyy-MM-dd HH:mm:ss'),
      activity.activity_type,
      activity.activity_description || '',
      JSON.stringify(activity.metadata || {})
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activity-log-${userId || 'all'}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const formatActivityType = (type: string) => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-4xl h-[90vh] sm:h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            {userName ? `Activity History - ${userName}` : 'All User Activities'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 rounded-md border border-input bg-background text-sm"
            >
              <option value="all">All Types</option>
              {activityTypes.map(type => (
                <option key={type} value={type}>
                  {formatActivityType(type)}
                </option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={exportToCSV}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 h-full pr-4 overflow-y-auto">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading activities...</div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No activities found</div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.map((activity) => {
                const Icon = getActivityIcon(activity.activity_type);
                const colorClass = getActivityColor(activity.activity_type);
                
                return (
                  <div
                    key={activity.id}
                    className="p-4 bg-card border border-border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn("mt-0.5", colorClass)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <Badge variant="outline" className="text-xs">
                            {formatActivityType(activity.activity_type)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(activity.created_at), 'MMM dd, yyyy HH:mm:ss')}
                          </span>
                        </div>
                        <p className="text-sm text-foreground mb-2">
                          {formatActivityDetails(activity)}
                        </p>
                        {(() => {
                          const details = formatMetadataForDisplay(activity.metadata);
                          return details.length > 0 && (
                            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded mt-2">
                              <ul className="list-disc list-inside space-y-1">
                                {details.map((detail, idx) => (
                                  <li key={idx}>{detail}</li>
                                ))}
                              </ul>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        <div className="text-sm text-muted-foreground text-center pt-2 border-t">
          Showing {filteredActivities.length} of {activities.length} activities
        </div>
      </DialogContent>
    </Dialog>
  );
};
