
import { useState } from 'react';
import ContactManager from '@/components/ContactManager';

const Index = () => {
  const [contacts, setContacts] = useState<any[]>([]);
  const noop = async () => ({ data: null, error: null } as any);
  return (
    <ContactManager 
      contacts={contacts as any} 
      onAddContact={noop} 
      onUpdateContact={noop as any}
      onDeleteContact={noop as any}
      userRole="guest" 
    />
  );
};

export default Index;
