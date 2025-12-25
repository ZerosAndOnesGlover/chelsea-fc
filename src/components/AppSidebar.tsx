
import { Calendar, BarChart3, Users, Settings, UserCog, Home, Activity, LogIn, LogOut } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { ThemeToggle } from "./ThemeToggle";
import type { User } from "@supabase/supabase-js";

interface AppSidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  userRole: 'admin' | 'manager' | 'member' | null;
  onLogout: () => void;
  onSignIn?: () => void;
  user?: User | null;
  userProfile?: any;
}

const navigation = [
  {
    title: "Dashboard",
    icon: Home,
    key: "dashboard"
  },
  {
    title: "Members",
    icon: Users,
    key: "contacts"
  },
  {
    title: "Birthday Calendar",
    icon: Calendar,
    key: "birthdays"
  },
  {
    title: "Analytics",
    icon: BarChart3,
    key: "analytics"
  },
  {
    title: "Activities",
    icon: Activity,
    key: "activities",
    requiresAuth: true,
    requiresAdmin: true
  }
];

const settingsNavigation = [
  {
    title: "Settings",
    icon: Settings,
    key: "settings"
  }
];

const adminNavigation = [
  {
    title: "User Management",
    icon: UserCog,
    key: "users"
  }
];

export function AppSidebar({ currentView, setCurrentView, userRole, onLogout, onSignIn, user, userProfile }: AppSidebarProps) {
  const { state, setOpenMobile } = useSidebar();
  const isMobile = useIsMobile();

  const handleNavigation = (view: string) => {
    setCurrentView(view);
    // Auto-close sidebar on mobile after navigation
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const getUserDisplayName = () => {
    if (!userProfile) return "User";
    return userProfile.first_name || userProfile.last_name || userProfile.email?.split('@')[0] || "User";
  };

  const filteredNavigation = navigation.filter(item => {
    if (item.requiresAuth && !user) return false;
    if (item.requiresAdmin && userRole !== 'admin') return false;
    return true;
  });

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">FC</span>
          </div>
          {state === "expanded" && (
            <div>
              <h1 className="font-bold text-lg text-primary">Chelsea FC</h1>
              <p className="text-xs text-muted-foreground">Reloaded!</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavigation.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton 
                    onClick={() => handleNavigation(item.key)}
                    isActive={currentView === item.key}
                    tooltip={state === "collapsed" ? item.title : undefined}
                    className="min-h-[44px] touch-manipulation"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {(userRole === 'admin' || userRole === 'manager') && (
          <SidebarGroup>
            <SidebarGroupLabel>Account</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {settingsNavigation.map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton 
                      onClick={() => handleNavigation(item.key)}
                      isActive={currentView === item.key}
                      tooltip={state === "collapsed" ? item.title : undefined}
                      className="min-h-[44px] touch-manipulation"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {userRole === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminNavigation.map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton 
                      onClick={() => handleNavigation(item.key)}
                      isActive={currentView === item.key}
                      tooltip={state === "collapsed" ? item.title : undefined}
                      className="min-h-[44px] touch-manipulation"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-center">
            <ThemeToggle />
          </div>
          
          {userRole ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 px-2 py-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  {getUserDisplayName().charAt(0).toUpperCase()}
                </div>
                {state === "expanded" && (
                  <div className="flex-1">
                    <p className="text-sm font-medium">{getUserDisplayName()}-{userRole}</p>
                  </div>
                )}
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors touch-manipulation min-h-[44px]"
              >
                <LogOut className="h-4 w-4" />
                {state === "expanded" && <span>Sign Out</span>}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {state === "expanded" ? (
                <button 
                  onClick={onSignIn}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors touch-manipulation min-h-[44px]"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In
                </button>
              ) : (
                <button 
                  onClick={onSignIn}
                  className="flex items-center justify-center w-full p-2 hover:bg-muted rounded-md transition-colors touch-manipulation min-h-[44px]"
                >
                  <LogIn className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
