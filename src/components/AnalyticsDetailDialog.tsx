import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Search, User, MapPin, Gift, Download, ChevronDown, AlertCircle } from 'lucide-react';
import { Contact } from '@/hooks/useContacts';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

interface AnalyticsDetailDialogProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'total' | 'birthdays' | 'countries' | 'complete' | null;
  contacts: Contact[];
  onContactClick?: (contact: Contact) => void;
}

export const AnalyticsDetailDialog = ({
  isOpen,
  onClose,
  type,
  contacts,
  onContactClick
}: AnalyticsDetailDialogProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const getTitle = () => {
    switch (type) {
      case 'total':
        return 'All Members';
      case 'birthdays':
        return 'Members with Birthdays';
      case 'countries':
        return 'Members by Location';
      case 'complete':
        return 'Profile Completion';
      default:
        return 'Details';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'birthdays':
        return <Gift className="h-5 w-5" />;
      case 'countries':
        return <MapPin className="h-5 w-5" />;
      case 'complete':
        return <AlertCircle className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const exportToCSV = () => {
    const headers = ['Name', 'Phone', 'Birthday', 'Location', 'Gender'];
    const rows = filteredContacts.map(contact => [
      contact.name,
      contact.phone || '',
      contact.birthday || '',
      contact.location || '',
      contact.gender || ''
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-members-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const groupedByCountry = type === 'countries'
    ? filteredContacts.reduce((acc, contact) => {
        const country = contact.location || 'Unknown';
        if (!acc[country]) acc[country] = [];
        acc[country].push(contact);
        return acc;
      }, {} as Record<string, Contact[]>)
    : {};

  const sortedCountries = Object.entries(groupedByCountry).sort(
    ([, a], [, b]) => b.length - a.length
  );

  const calculateCompleteness = (contact: Contact) => {
    const fields = [
      contact.name,
      contact.phone,
      contact.birthday,
      contact.location,
      contact.gender,
      contact.favourite_player_present,
      contact.favourite_player_past,
      contact.favourite_coach,
      contact.best_chelsea_moment,
      contact.how_became_chelsea_fan
    ];
    const filledFields = fields.filter(f => f && f.toString().trim()).length;
    return Math.round((filledFields / fields.length) * 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-3xl h-[90vh] sm:h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getIcon()}
            {getTitle()}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="sm" onClick={exportToCSV} className="touch-manipulation min-h-[40px]">
            <Download className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>

        <ScrollArea className="flex-1 h-full pr-4 overflow-y-auto">
          <div className="space-y-3">
            {type === 'countries' ? (
              sortedCountries.map(([country, countryMembers]) => (
                <Collapsible key={country} defaultOpen={sortedCountries.length <= 5}>
                  <CollapsibleTrigger className="w-full touch-manipulation">
                    <div className="flex items-center justify-between p-3 bg-accent/50 rounded-lg border border-border hover:bg-accent transition-colors min-h-[44px]">
                      <div className="flex items-center gap-2 md:gap-3 min-w-0">
                        <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                        <span className="font-medium text-sm md:text-base truncate">{country}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant="secondary">{countryMembers.length}</Badge>
                        <ChevronDown className="h-4 w-4 transition-transform ui-expanded:rotate-180" />
                      </div>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2 space-y-2 pl-2 md:pl-4">
                    {countryMembers.map((member) => (
                      <div
                        key={member.id}
                        onClick={() => onContactClick?.(member)}
                        className="p-3 bg-card rounded-lg border border-border hover:shadow-md transition-shadow cursor-pointer touch-manipulation min-h-[44px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm md:text-base truncate">{member.name}</p>
                            {member.birthday && (
                              <p className="text-xs md:text-sm text-muted-foreground flex items-center gap-1">
                                <Gift className="h-3 w-3 flex-shrink-0" />
                                {member.birthday}
                              </p>
                            )}
                          </div>
                          {member.gender && (
                            <Badge variant="outline" className="flex-shrink-0 text-xs">{member.gender}</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              ))
            ) : type === 'complete' ? (
              filteredContacts.map((contact) => {
                const completeness = calculateCompleteness(contact);
                return (
                  <div
                    key={contact.id}
                    onClick={() => onContactClick?.(contact)}
                    className="p-4 bg-card rounded-lg border border-border hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">{contact.name}</p>
                      <Badge
                        variant={completeness >= 80 ? 'default' : completeness >= 50 ? 'secondary' : 'destructive'}
                      >
                        {completeness}%
                      </Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${completeness}%` }}
                      />
                    </div>
                    {completeness < 100 && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Missing: {!contact.phone && 'Phone, '}
                        {!contact.birthday && 'Birthday, '}
                        {!contact.location && 'Location, '}
                        {!contact.favourite_player_present && 'Current Player'}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => onContactClick?.(contact)}
                  className="p-4 bg-card rounded-lg border border-border hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium">{contact.name}</p>
                      <div className="flex flex-wrap gap-2 mt-1 text-sm text-muted-foreground">
                        {contact.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {contact.location}
                          </span>
                        )}
                        {contact.birthday && (
                          <span className="flex items-center gap-1">
                            <Gift className="h-3 w-3" />
                            {contact.birthday}
                          </span>
                        )}
                      </div>
                    </div>
                    {contact.gender && (
                      <Badge variant="outline">{contact.gender}</Badge>
                    )}
                  </div>
                </div>
              ))
            )}

            {filteredContacts.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No members found</p>
            )}
          </div>
        </ScrollArea>

        <div className="text-sm text-muted-foreground text-center pt-2 border-t">
          Showing {filteredContacts.length} of {contacts.length} members
        </div>
      </DialogContent>
    </Dialog>
  );
};
