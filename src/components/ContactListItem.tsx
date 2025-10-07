
import { Phone, MapPin, Calendar, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Contact } from '@/hooks/useContacts';

interface ContactListItemProps {
  contact: Contact;
  userRole: 'admin' | 'manager' | 'guest' | 'member';
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onView: (contact: Contact) => void;
}

const ContactListItem = ({ contact, userRole, onEdit, onDelete, onView }: ContactListItemProps) => {
  const formatBirthday = (birthday?: string) => {
    if (!birthday) return '';
    const [month, day] = birthday.split('-');
    const date = new Date(2024, parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const canEdit = userRole !== 'guest';
  const canDelete = userRole !== 'guest';

  return (
    <div className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-all touch-manipulation">
      <div className="flex items-start justify-between gap-4">
        {/* Contact Info */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg truncate">{contact.name}</h3>
            {contact.gender && (
              <span className="text-xs bg-accent px-2 py-1 rounded-full text-muted-foreground flex-shrink-0">
                {contact.gender}
              </span>
            )}
          </div>
          
          <div className="space-y-1">
            {contact.phone && userRole !== 'guest' && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{contact.phone}</span>
              </div>
            )}
            
            {contact.location && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{contact.location}</span>
              </div>
            )}
            
            {contact.birthday && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-3 w-3 flex-shrink-0" />
                <span>Birthday: {formatBirthday(contact.birthday)}</span>
              </div>
            )}
          </div>

          {/* Additional Info */}
          <div className="space-y-1">
            {contact.favourite_player_present && (
              <p className="text-xs text-muted-foreground">
                <span className="font-medium">Favorite Player:</span> {contact.favourite_player_present}
              </p>
            )}
            
            {contact.favourite_coach && (
              <p className="text-xs text-muted-foreground">
                <span className="font-medium">Favorite Coach:</span> {contact.favourite_coach}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(contact)}
            className="w-full min-h-[44px] touch-manipulation"
          >
            <Eye className="h-4 w-4" />
            <span className="sr-only">View details</span>
          </Button>
          
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(contact)}
              className="w-full min-h-[44px] touch-manipulation"
            >
              <Edit className="h-4 w-4" />
              <span className="sr-only">Edit contact</span>
            </Button>
          )}
          
          {canDelete && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(contact)}
              className="w-full min-h-[44px] touch-manipulation text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete contact</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactListItem;
