import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Trash2, Search, Calendar as CalendarIcon, FilterX } from 'lucide-react';
import { showToast } from '@/components/ui/custom-toast';
import { format } from 'date-fns';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';

interface ActivityLog {
  id: string;
  user: string;
  action: 'create' | 'update' | 'delete' | 'view';
  target: 'member' | 'news';
  targetName: string;
  timestamp: Date;
}

interface ActivitiesProps {
  userRole: 'admin' | 'manager' | 'member' | null;
}

const Activities: React.FC<ActivitiesProps> = ({ userRole }) => {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivities, setSelectedActivities] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    type: 'single' | 'bulk';
    activityId: string | null;
    count: number;
  }>({ isOpen: false, type: 'single', activityId: null, count: 0 });

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedActivities: ActivityLog[] = (data || []).map((event) => {
        const eventData = event.event_data as any;
        return {
          id: event.id,
          user: eventData?.userName || 'Unknown',
          action: eventData?.action || 'view',
          target: eventData?.target || 'member',
          targetName: eventData?.targetName || 'Unknown',
          timestamp: new Date(event.created_at),
        };
      });

      setActivities(formattedActivities);
      setFilteredActivities(formattedActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
      showToast.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('analytics-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'analytics_events',
        },
        () => {
          fetchActivities();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    // Apply filters
    let filtered = [...activities];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (activity) =>
          activity.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.targetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.action.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date range filter
    if (startDate) {
      filtered = filtered.filter(
        (activity) => activity.timestamp >= startDate
      );
    }
    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filtered = filtered.filter(
        (activity) => activity.timestamp <= endOfDay
      );
    }

    setFilteredActivities(filtered);
  }, [searchTerm, startDate, endDate, activities]);

  const handleSelectAll = () => {
    if (selectedActivities.size === filteredActivities.length) {
      setSelectedActivities(new Set());
    } else {
      setSelectedActivities(new Set(filteredActivities.map((a) => a.id)));
    }
  };

  const handleSelectActivity = (id: string) => {
    const newSelected = new Set(selectedActivities);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedActivities(newSelected);
  };

  const handleDeleteSelected = async () => {
    if (userRole !== 'admin') {
      showToast.error('Only admins can delete activities');
      return;
    }

    if (selectedActivities.size === 0) {
      showToast.error('No activities selected');
      return;
    }

    try {
      const { error } = await supabase
        .from('analytics_events')
        .delete()
        .in('id', Array.from(selectedActivities));

      if (error) throw error;

      showToast.success(`Deleted ${selectedActivities.size} activit${selectedActivities.size === 1 ? 'y' : 'ies'}`);
      setSelectedActivities(new Set());
      setDeleteConfirmation({ isOpen: false, type: 'single', activityId: null, count: 0 });
      fetchActivities();
    } catch (error) {
      console.error('Error deleting activities:', error);
      showToast.error('Failed to delete activities');
    }
  };

  const handleDeleteSingle = async (id: string) => {
    if (userRole !== 'admin') {
      showToast.error('Only admins can delete activities');
      return;
    }

    try {
      const { error } = await supabase
        .from('analytics_events')
        .delete()
        .eq('id', id);

      if (error) throw error;

      showToast.success('Activity deleted');
      setDeleteConfirmation({ isOpen: false, type: 'single', activityId: null, count: 0 });
      fetchActivities();
    } catch (error) {
      console.error('Error deleting activity:', error);
      showToast.error('Failed to delete activity');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStartDate(undefined);
    setEndDate(undefined);
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'create':
        return 'text-green-600 dark:text-green-400';
      case 'update':
        return 'text-blue-600 dark:text-blue-400';
      case 'delete':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-3xl font-bold tracking-tight">Activity Log</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          Complete history of all actions performed in the app
        </p>
      </div>

      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-base md:text-lg">Filters</CardTitle>
          <CardDescription className="text-sm">Search and filter activities</CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 md:pt-0 space-y-4">
          <div className="flex flex-col gap-3 md:gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <DatePicker
                date={startDate}
                onSelect={setStartDate}
                placeholder="Start date"
              />
              <DatePicker
                date={endDate}
                onSelect={setEndDate}
                placeholder="End date"
              />
              <Button
                variant="outline"
                onClick={clearFilters}
                disabled={!searchTerm && !startDate && !endDate}
                className="touch-manipulation min-h-[44px]"
              >
                <FilterX className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base md:text-lg">All Activities</CardTitle>
              <CardDescription className="text-sm">
                {filteredActivities.length} activit{filteredActivities.length === 1 ? 'y' : 'ies'} found
              </CardDescription>
            </div>
            {userRole === 'admin' && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAll}
                  disabled={filteredActivities.length === 0}
                  className="touch-manipulation min-h-[40px] text-xs md:text-sm"
                >
                  {selectedActivities.size === filteredActivities.length ? 'Deselect' : 'Select All'}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteConfirmation({
                    isOpen: true,
                    type: 'bulk',
                    activityId: null,
                    count: selectedActivities.size
                  })}
                  disabled={selectedActivities.size === 0}
                  className="touch-manipulation min-h-[40px] text-xs md:text-sm"
                >
                  <Trash2 className="h-4 w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Delete</span> ({selectedActivities.size})
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
          {filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No activities found
            </div>
          ) : (
            <div className="space-y-2">
              {filteredActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start md:items-center gap-3 p-3 md:p-4 border rounded-lg hover:bg-muted/50 transition-colors touch-manipulation"
                >
                  {userRole === 'admin' && (
                    <Checkbox
                      checked={selectedActivities.has(activity.id)}
                      onCheckedChange={() => handleSelectActivity(activity.id)}
                      className="mt-1 md:mt-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1 md:gap-2 text-sm">
                      <span className="font-medium">{activity.user}</span>
                      <span className={`font-semibold ${getActionColor(activity.action)}`}>
                        {activity.action}d
                      </span>
                      <span className="text-muted-foreground">{activity.target}</span>
                      <span className="font-medium truncate max-w-[150px] md:max-w-none">{activity.targetName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground mt-1">
                      <CalendarIcon className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{format(activity.timestamp, 'PPpp')}</span>
                    </div>
                  </div>
                  {userRole === 'admin' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmation({
                        isOpen: true,
                        type: 'single',
                        activityId: activity.id,
                        count: 1
                      })}
                      className="touch-manipulation min-h-[40px] min-w-[40px] flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmationDialog
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ isOpen: false, type: 'single', activityId: null, count: 0 })}
        onConfirm={() => {
          if (deleteConfirmation.type === 'bulk') {
            handleDeleteSelected();
          } else if (deleteConfirmation.activityId) {
            handleDeleteSingle(deleteConfirmation.activityId);
          }
        }}
        title={deleteConfirmation.type === 'bulk' ? 'Delete Multiple Activities' : 'Delete Activity'}
        description={
          deleteConfirmation.type === 'bulk'
            ? `Are you sure you want to delete ${deleteConfirmation.count} activit${deleteConfirmation.count === 1 ? 'y' : 'ies'}? This action cannot be undone.`
            : 'Are you sure you want to delete this activity? This action cannot be undone.'
        }
        confirmText={deleteConfirmation.type === 'bulk' ? `Delete ${deleteConfirmation.count}` : 'Delete'}
      />
    </div>
  );
};

export default Activities;
