import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Search, User, MapPin, Gift, Globe, Activity, ChevronDown } from 'lucide-react';
import { Contact } from '@/hooks/useContacts';

interface MemberDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  members: Contact[];
  onMemberClick: (member: Contact) => void;
  type: 'total' | 'birthdaysMonth' | 'birthdaysToday' | 'countries' | 'online';
  onlineUsers?: any[];
  selectedCountry?: string | null;
}

const MemberDetailsDialog = ({
  isOpen,
  onClose,
  title,
  members,
  onMemberClick,
  type,
  onlineUsers = [],
  selectedCountry = null,
}: MemberDetailsDialogProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMembers = members.filter((member) =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedByCountry =
    type === 'countries'
      ? filteredMembers.reduce((acc, member) => {
          const country = member.location || 'Unknown';
          if (!acc[country]) acc[country] = [];
          acc[country].push(member);
          return acc;
        }, {} as Record<string, Contact[]>)
      : {};

  const sortedCountries = Object.entries(groupedByCountry).sort(
    ([, a], [, b]) => b.length - a.length
  );

  const getIcon = () => {
    switch (type) {
      case 'birthdaysToday':
      case 'birthdaysMonth':
        return <Gift className="h-5 w-5" />;
      case 'countries':
        return <Globe className="h-5 w-5" />;
      case 'online':
        return <Activity className="h-5 w-5 text-green-600" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            {getIcon()}
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <ScrollArea className="flex-1 pr-4 overflow-y-auto">
          <div className="space-y-3">
            {type === 'online' ? (
              <>
                {onlineUsers.map((presence, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-accent/50 rounded-lg border border-border flex items-center gap-3"
                  >
                    <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">
                        {presence.user_name || presence.browser || 'Anonymous User'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {presence.isAuthenticated ? 'Admin' : 'Member'}
                      </p>
                    </div>
                  </div>
                ))}
                {onlineUsers.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No users online</p>
                )}
              </>
            ) : type === 'countries' ? (
              sortedCountries.map(([country, countryMembers]) => (
                <Collapsible key={country} defaultOpen={selectedCountry ? true : sortedCountries.length <= 3}>
                  <CollapsibleTrigger className="w-full flex items-center justify-between gap-2 p-3 bg-accent/30 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold text-sm">
                        {country} ({countryMembers.length})
                      </h3>
                    </div>
                    <ChevronDown className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2 space-y-2 pl-6">
                    {countryMembers.map((member) => (
                      <div
                        key={member.id}
                        onClick={() => {
                          onMemberClick(member);
                          onClose();
                        }}
                        className="p-3 bg-accent/50 rounded-lg border border-border cursor-pointer hover:bg-accent transition-colors touch-manipulation min-h-[44px]"
                      >
                        <p className="font-medium text-sm">{member.name}</p>
                        {member.birthday && (
                          <p className="text-xs text-muted-foreground">
                            🎂 {member.birthday}
                          </p>
                        )}
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              ))
            ) : (
              filteredMembers.map((member) => (
                <div
                  key={member.id}
                  onClick={() => {
                    onMemberClick(member);
                    onClose();
                  }}
                  className="p-4 bg-accent/50 rounded-lg border border-border cursor-pointer hover:bg-accent transition-colors touch-manipulation min-h-[44px]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{member.name}</p>
                      {member.location && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {member.location}
                        </p>
                      )}
                    </div>
                    {member.birthday && (
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs text-muted-foreground">
                          {type === 'birthdaysToday' ? '🎉 Today!' : member.birthday}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {filteredMembers.length === 0 && type !== 'online' && (
              <p className="text-center text-muted-foreground py-8">No members found</p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default MemberDetailsDialog;
