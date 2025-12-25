import { Gift } from "lucide-react";
import { Contact } from "@/hooks/useContacts";
import BirthdayCalendar from "./BirthdayCalendar";

interface BirthdayCalendarContainerProps {
  contacts: Contact[];
  onContactClick: (contact: Contact) => void;
}

const BirthdayCalendarContainer = ({
  contacts,
  onContactClick,
}: BirthdayCalendarContainerProps) => {
  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-4">
        <Gift className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">Birthday Calendar</h2>
      </div>
      <BirthdayCalendar contacts={contacts} onContactClick={onContactClick} />
      <p className="text-lg text-muted-foreground mt-10 text-center italic">
        Click on a birthday to view contact details.
      </p>
    </div>
  );
};

export default BirthdayCalendarContainer;
