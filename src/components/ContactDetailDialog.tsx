
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { User, Phone, MapPin, Users, Gift, Star, Calendar, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import BirthdayMessageGenerator from './BirthdayMessageGenerator';
import { Contact } from '@/hooks/useContacts';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';

interface ContactDetailDialogProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (contact: Contact) => void;
  onDelete?: (contact: Contact) => void;
  userRole: 'admin' | 'manager' | 'guest' | 'member';
}

const ContactDetailDialog = ({ 
  contact, 
  isOpen, 
  onClose, 
  onEdit, 
  onDelete, 
  userRole 
}: ContactDetailDialogProps) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  if (!contact) return null;

  const formatBirthday = (birthday?: string) => {
    if (!birthday) return '';
    const [month, day] = birthday.split('-');
    const date = new Date(2024, parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const isBirthdayToday = (birthday?: string) => {
    if (!birthday) return false;
    const [month, day] = birthday.split('-');
    const today = new Date();
    return today.getMonth() + 1 === parseInt(month) && today.getDate() === parseInt(day);
  };

  const getBirthdayCountdown = (birthday?: string) => {
    if (!birthday) return null;
    const [month, day] = birthday.split('-');
    const today = new Date();
    const thisYear = today.getFullYear();
    let birthdayThisYear = new Date(thisYear, parseInt(month) - 1, parseInt(day));
    
    if (birthdayThisYear < today) {
      birthdayThisYear = new Date(thisYear + 1, parseInt(month) - 1, parseInt(day));
    }
    
    const timeDiff = birthdayThisYear.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff === 0) return "Today! 🎉";
    if (daysDiff === 1) return "Tomorrow! 🎂";
    return `In ${daysDiff} days`;
  };

  const isAuthenticated = userRole && userRole !== 'guest';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-md mx-2 sm:mx-4 max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5" />
            {contact.name}
            {isBirthdayToday(contact.birthday) && (
              <Gift className="h-4 w-4 text-primary animate-pulse" />
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Birthday Section */}
          {contact.birthday && (
            <div className={`p-3 rounded-lg border ${
              isBirthdayToday(contact.birthday) 
                ? 'bg-primary/10 border-primary' 
                : 'bg-accent/50'
            }`}>
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Birthday</span>
              </div>
              <p className="text-sm">{formatBirthday(contact.birthday)}</p>
              <p className="text-xs text-muted-foreground">
                {getBirthdayCountdown(contact.birthday)}
              </p>
            </div>
          )}

          {/* Contact Info */}
          <div className="space-y-3">
            {contact.phone && isAuthenticated && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm">{contact.phone}</span>
              </div>
            )}
            
            {contact.location && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm">{contact.location}</span>
              </div>
            )}
            
            {contact.gender && (
              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm">{contact.gender}</span>
              </div>
            )}
          </div>

          {/* Chelsea Info */}
          {(contact.favourite_player_past || contact.favourite_player_present || contact.favourite_coach) && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Star className="h-4 w-4 text-primary" />
                Chelsea Preferences
              </h4>
              <div className="space-y-2">
                {contact.favourite_player_past && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Favourite Player (Past)</p>
                    <p className="text-sm">{contact.favourite_player_past}</p>
                  </div>
                )}
                {contact.favourite_player_present && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Favourite Player (Present)</p>
                    <p className="text-sm">{contact.favourite_player_present}</p>
                  </div>
                )}
                {contact.favourite_coach && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Favourite Coach</p>
                    <p className="text-sm">{contact.favourite_coach}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Stories */}
          {(contact.best_chelsea_moment || contact.how_became_chelsea_fan) && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Chelsea Stories</h4>
              <div className="space-y-3">
                {contact.best_chelsea_moment && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Best Chelsea Moment</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {contact.best_chelsea_moment}
                    </p>
                  </div>
                )}
                {contact.how_became_chelsea_fan && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">How Became Chelsea Fan</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {contact.how_became_chelsea_fan}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Birthday Message Generator */}
          {contact.birthday && (
            <BirthdayMessageGenerator contact={contact} userRole={userRole} />
          )}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-6">
          {isAuthenticated && onEdit && (
            <Button
              onClick={() => {
                onEdit(contact);
                onClose();
              }}
              variant="outline"
              size="sm"
              className="w-full touch-manipulation min-h-[44px]"
            >
              <Edit2 className="h-3 w-3 mr-2" />
              Edit
            </Button>
          )}
          
          {isAuthenticated && onDelete && (
            <Button
              onClick={() => setShowDeleteConfirm(true)}
              variant="outline"
              size="sm"
              className="w-full text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground touch-manipulation min-h-[44px]"
            >
              <Trash2 className="h-3 w-3 mr-2" />
              Delete
            </Button>
          )}
          
          <Button onClick={onClose} variant="outline" size="sm" className="w-full touch-manipulation min-h-[44px]">
            Close
          </Button>
        </div>

        <ConfirmationDialog
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={() => {
            if (onDelete) {
              onDelete(contact);
              onClose();
            }
            setShowDeleteConfirm(false);
          }}
          title="Delete Contact"
          description={`Are you sure you want to delete ${contact.name}? This action cannot be undone.`}
          confirmText="Delete Contact"
        />
      </DialogContent>
    </Dialog>
  );
};

export default ContactDetailDialog;
