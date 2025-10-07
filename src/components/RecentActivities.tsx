
import { Activity, Plus, Edit, Trash2, Eye } from 'lucide-react';
import { useActivityTracking } from '@/hooks/useActivityTracking';

interface RecentActivitiesProps {
  userRole: 'admin' | 'manager' | 'guest' | null;
}

const RecentActivities = ({ userRole }: RecentActivitiesProps) => {
  const { activities } = useActivityTracking();

  // Only show to admin users
  if (userRole !== 'admin') {
    return null;
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'create': return <Plus className="h-3 w-3 text-green-600" />;
      case 'update': return <Edit className="h-3 w-3 text-blue-600" />;
      case 'delete': return <Trash2 className="h-3 w-3 text-red-600" />;
      case 'view': return <Eye className="h-3 w-3 text-gray-600" />;
      default: return <Activity className="h-3 w-3" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'create': return 'text-green-600 bg-green-50';
      case 'update': return 'text-blue-600 bg-blue-50';
      case 'delete': return 'text-red-600 bg-red-50';
      case 'view': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="bg-card rounded-lg p-6 shadow-sm border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Activity className="h-5 w-5" />
        Recent Activities
        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">Admin Only</span>
      </h3>
      
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50">
            <div className={`p-1 rounded-full ${getActionColor(activity.action)}`}>
              {getActionIcon(activity.action)}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm">
                <span className="font-medium capitalize">{activity.user}</span>
                {' '}
                <span className="text-muted-foreground">
                  {activity.action}d {activity.target}
                </span>
                {' '}
                <span className="font-medium">{activity.targetName}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {formatTimeAgo(activity.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      {activities.length === 0 && (
        <p className="text-muted-foreground text-center py-4 text-sm">No recent activities</p>
      )}
    </div>
  );
};

export default RecentActivities;
