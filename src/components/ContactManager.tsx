import { useState, useMemo } from "react";
import {
  User,
  Phone,
  MapPin,
  Users,
  Star,
  Plus,
  Edit2,
  Trash2,
  X,
} from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { showToast } from "@/components/ui/custom-toast";
import { useClickOutside } from "@/hooks/use-click-outside";
import { format } from "date-fns";
import ContactSearch from "./ContactSearch";
import { Contact } from "@/hooks/useContacts";
import { SmartInput } from "@/components/ui/smart-input";
import { useFieldSuggestions } from "@/hooks/useFieldSuggestions";
import { trimFormData } from "@/lib/formUtils";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

interface ContactManagerProps {
  contacts: Contact[];
  onAddContact: (
    contact: Omit<Contact, "id" | "created_at" | "updated_at" | "created_by">
  ) => Promise<any>;
  onUpdateContact: (id: string, updates: Partial<Contact>) => Promise<any>;
  onDeleteContact: (id: string) => Promise<any>;
  userRole: "admin" | "manager" | "guest" | "member";
}

const ContactManager = ({
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  userRole,
}: ContactManagerProps) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    birthday: "",
    location: "",
    gender: "Male" as "Male" | "Female",
    favourite_player_past: "",
    favourite_player_present: "",
    favourite_coach: "",
    best_chelsea_moment: "",
    how_became_chelsea_fan: "",
  });

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name-asc");
  const [filters, setFilters] = useState({
    gender: "",
    hasBirthday: null as boolean | null,
    hasPhone: null as boolean | null,
    location: "",
  });

  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    contactIndex: number | null;
    contactName: string;
  }>({ isOpen: false, contactIndex: null, contactName: "" });

  // Field suggestions hooks
  const locationSuggestions = useFieldSuggestions({
    tableName: "contacts",
    fieldName: "location",
  });
  const playerPresentSuggestions = useFieldSuggestions({
    tableName: "contacts",
    fieldName: "favourite_player_present",
  });
  const playerPastSuggestions = useFieldSuggestions({
    tableName: "contacts",
    fieldName: "favourite_player_past",
  });
  const coachSuggestions = useFieldSuggestions({
    tableName: "contacts",
    fieldName: "favourite_coach",
  });

  const isAuthenticated = userRole && userRole !== "guest";

  // Filtered and sorted contacts
  const filteredContacts = useMemo(() => {
    let result = [...contacts];

    // Apply search filter - search across ALL fields
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (contact) =>
          contact.name.toLowerCase().includes(query) ||
          (contact.phone && contact.phone.toLowerCase().includes(query)) ||
          (contact.location &&
            contact.location.toLowerCase().includes(query)) ||
          (contact.gender && contact.gender.toLowerCase().includes(query)) ||
          (contact.favourite_player_present &&
            contact.favourite_player_present.toLowerCase().includes(query)) ||
          (contact.favourite_player_past &&
            contact.favourite_player_past.toLowerCase().includes(query)) ||
          (contact.favourite_coach &&
            contact.favourite_coach.toLowerCase().includes(query)) ||
          (contact.best_chelsea_moment &&
            contact.best_chelsea_moment.toLowerCase().includes(query)) ||
          (contact.how_became_chelsea_fan &&
            contact.how_became_chelsea_fan.toLowerCase().includes(query))
      );
    }

    // Apply filters
    if (filters.gender) {
      result = result.filter((contact) => contact.gender === filters.gender);
    }
    if (filters.hasBirthday !== null) {
      result = result.filter((contact) =>
        filters.hasBirthday ? !!contact.birthday : !contact.birthday
      );
    }
    if (filters.hasPhone !== null) {
      result = result.filter((contact) =>
        filters.hasPhone ? !!contact.phone : !contact.phone
      );
    }
    if (filters.location) {
      result = result.filter(
        (contact) => contact.location === filters.location
      );
    }

    // Apply sorting
    switch (sortBy) {
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "birthday":
        result.sort((a, b) => {
          if (!a.birthday && !b.birthday) return 0;
          if (!a.birthday) return 1;
          if (!b.birthday) return -1;
          const [monthA, dayA] = a.birthday.split("-").map(Number);
          const [monthB, dayB] = b.birthday.split("-").map(Number);
          const today = new Date();
          const currentMonth = today.getMonth() + 1;
          const currentDay = today.getDate();

          const getNextBirthdayDistance = (month: number, day: number) => {
            if (month > currentMonth) return (month - currentMonth) * 31 + day;
            if (month === currentMonth)
              return day >= currentDay
                ? day - currentDay
                : 365 + day - currentDay;
            return 365 + (month - currentMonth) * 31 + day;
          };

          return (
            getNextBirthdayDistance(monthA, dayA) -
            getNextBirthdayDistance(monthB, dayB)
          );
        });
        break;
      case "recent":
        result.sort((a, b) => {
          const aTime = a.updated_at ? new Date(a.updated_at).getTime() : 0;
          const bTime = b.updated_at ? new Date(b.updated_at).getTime() : 0;
          return bTime - aTime;
        });
        break;
    }

    return result;
  }, [contacts, searchQuery, sortBy, filters]);

  const handleInputChange = (field: string, value: any) => {
    if (field === "birthday" && value instanceof Date) {
      const formattedDate = format(value, "MM-dd");
      setFormData({ ...formData, [field]: formattedDate });
      setSelectedDate(value);
    } else {
      setFormData({ ...formData, [field]: value });
    }
  };

  const saveContact = async () => {
    if (!formData.name.trim()) {
      showToast.error("Name is required", "Please enter a contact name");
      return;
    }

    if (
      formData.phone &&
      !/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone.replace(/\s/g, ""))
    ) {
      showToast.warning(
        "Invalid phone number",
        "Please enter a valid phone number"
      );
      return;
    }

    // Trim all form data before saving
    const trimmedData = trimFormData(formData);

    if (editingIndex !== null) {
      const contactToEdit = contacts[editingIndex];
      await onUpdateContact(contactToEdit.id, {
        name: trimmedData.name,
        phone: trimmedData.phone || undefined,
        birthday: trimmedData.birthday || undefined,
        location: trimmedData.location || undefined,
        gender: trimmedData.gender,
        favourite_player_past: trimmedData.favourite_player_past || undefined,
        favourite_player_present:
          trimmedData.favourite_player_present || undefined,
        favourite_coach: trimmedData.favourite_coach || undefined,
        best_chelsea_moment: trimmedData.best_chelsea_moment || undefined,
        how_became_chelsea_fan: trimmedData.how_became_chelsea_fan || undefined,
      });
      showToast.success(
        "Contact updated",
        "The contact has been updated successfully"
      );
    } else {
      await onAddContact({
        name: trimmedData.name,
        phone: trimmedData.phone || undefined,
        birthday: trimmedData.birthday || undefined,
        location: trimmedData.location || undefined,
        gender: trimmedData.gender,
        favourite_player_past: trimmedData.favourite_player_past || undefined,
        favourite_player_present:
          trimmedData.favourite_player_present || undefined,
        favourite_coach: trimmedData.favourite_coach || undefined,
        best_chelsea_moment: trimmedData.best_chelsea_moment || undefined,
        how_became_chelsea_fan: trimmedData.how_became_chelsea_fan || undefined,
      });
      showToast.success(
        "Contact added",
        "The contact has been added successfully"
      );
    }

    resetForm();
  };

  const editContact = (index: number) => {
    const contact = contacts[index];
    setFormData({
      name: contact.name,
      phone: contact.phone || "",
      birthday: contact.birthday || "",
      location: contact.location || "",
      gender: contact.gender || "Male",
      favourite_player_past: contact.favourite_player_past || "",
      favourite_player_present: contact.favourite_player_present || "",
      favourite_coach: contact.favourite_coach || "",
      best_chelsea_moment: contact.best_chelsea_moment || "",
      how_became_chelsea_fan: contact.how_became_chelsea_fan || "",
    });

    if (contact.birthday) {
      const [month, day] = contact.birthday.split("-");
      const date = new Date(2024, parseInt(month) - 1, parseInt(day));
      setSelectedDate(date);
    } else {
      setSelectedDate(undefined);
    }

    setEditingIndex(index);
    setShowAddForm(true);
  };

  const deleteContact = async (index: number) => {
    const contact = contacts[index];
    await onDeleteContact(contact.id);
    showToast.success(
      "Contact deleted",
      `${contact.name} has been removed from your contacts`
    );
    setDeleteConfirmation({
      isOpen: false,
      contactIndex: null,
      contactName: "",
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      birthday: "",
      location: "",
      gender: "Male",
      favourite_player_past: "",
      favourite_player_present: "",
      favourite_coach: "",
      best_chelsea_moment: "",
      how_became_chelsea_fan: "",
    });
    setSelectedDate(undefined);
    setShowAddForm(false);
    setEditingIndex(null);
  };

  const formatBirthday = (birthday?: string) => {
    if (!birthday) return "";
    const [month, day] = birthday.split("-");
    const date = new Date(2024, parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
    });
  };

  const modalRef = useClickOutside<HTMLDivElement>(() => {
    if (showAddForm) {
      resetForm();
    }
  });

  const detailModalRef = useClickOutside<HTMLDivElement>(() => {
    if (detailIndex !== null) {
      setDetailIndex(null);
    }
  });

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-4 md:mb-6">
        <div className="flex items-center gap-3">
          <User className="h-6 w-6 text-primary" />
          <h2 className="text-xl md:text-2xl font-bold">Members Contact</h2>
        </div>
        {isAuthenticated && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary text-primary-foreground px-3 py-2 md:px-4 md:py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors text-sm md:text-base"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Contact</span>
            <span className="sm:hidden">Add</span>
          </button>
        )}
      </div>

      {/* Search and Filter Component */}
      <div className="mb-6">
        <ContactSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          filters={filters}
          onFiltersChange={setFilters}
          totalContacts={contacts.length}
          filteredCount={filteredContacts.length}
        />
      </div>

      {filteredContacts.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>
            {contacts.length === 0
              ? "No contacts added yet"
              : "No contacts match your search"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 md:gap-4">
          {filteredContacts.map((contact, originalIndex) => {
            const actualIndex = contacts.findIndex((c) => c.id === contact.id);
            return (
              <div
                key={contact.id}
                className="bg-card border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer min-h-[120px] touch-manipulation"
                onClick={() => setDetailIndex(actualIndex)}
              >
                <div className="p-3 md:p-4">
                  <h3 className="font-semibold text-base md:text-lg line-clamp-1">
                    {contact.name}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-1">
                    {formatBirthday(contact.birthday) || "No birthday added"}
                  </p>
                  {isAuthenticated && (
                    <div className="flex items-center gap-2 text-xs mt-3 text-muted-foreground">
                      <Phone className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">
                        {contact.phone || "No phone"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Contact Modal */}
      {showAddForm && isAuthenticated && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div
            ref={modalRef}
            className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">
                  {editingIndex !== null ? "Edit Contact" : "Add Contact"}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2"
                    placeholder="Enter contact name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="w-full border border-border rounded-lg px-3 py-2"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <SmartInput
                    label="Location"
                    value={formData.location}
                    onChange={(value) => handleInputChange("location", value)}
                    suggestions={locationSuggestions.suggestions}
                    placeholder="Enter location"
                    showFrequency={true}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) =>
                      handleInputChange("gender", e.target.value)
                    }
                    className="w-full border border-border rounded-lg px-3 py-2"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Birthday
                  </label>
                  <DatePicker
                    date={selectedDate}
                    onSelect={(date) => handleInputChange("birthday", date)}
                    placeholder="Select birthday"
                    disabled={(date) => date > new Date()}
                  />
                  {formData.birthday && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Selected: {formData.birthday}
                    </p>
                  )}
                </div>

                <div>
                  <SmartInput
                    label="Favourite Player (Past)"
                    value={formData.favourite_player_past}
                    onChange={(value) =>
                      handleInputChange("favourite_player_past", value)
                    }
                    suggestions={playerPastSuggestions.suggestions}
                    placeholder="e.g., Frank Lampard, Didier Drogba"
                    showFrequency={true}
                  />
                </div>

                <div>
                  <SmartInput
                    label="Favourite Player (Present)"
                    value={formData.favourite_player_present}
                    onChange={(value) =>
                      handleInputChange("favourite_player_present", value)
                    }
                    suggestions={playerPresentSuggestions.suggestions}
                    placeholder="e.g., Cole Palmer, Enzo Fernandez"
                    showFrequency={true}
                  />
                </div>

                <div>
                  <SmartInput
                    label="Favourite Coach"
                    value={formData.favourite_coach}
                    onChange={(value) =>
                      handleInputChange("favourite_coach", value)
                    }
                    suggestions={coachSuggestions.suggestions}
                    placeholder="e.g., Jose Mourinho, Carlo Ancelotti"
                    showFrequency={true}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Best Chelsea Moment
                  </label>
                  <textarea
                    value={formData.best_chelsea_moment}
                    onChange={(e) =>
                      handleInputChange("best_chelsea_moment", e.target.value)
                    }
                    className="w-full border border-border rounded-lg px-3 py-2"
                    rows={3}
                    placeholder="Enter best Chelsea moment"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    How Became Chelsea Fan
                  </label>
                  <textarea
                    value={formData.how_became_chelsea_fan}
                    onChange={(e) =>
                      handleInputChange(
                        "how_became_chelsea_fan",
                        e.target.value
                      )
                    }
                    className="w-full border border-border rounded-lg px-3 py-2"
                    rows={3}
                    placeholder="Enter how became Chelsea fan"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={saveContact}
                  className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {editingIndex !== null ? "Update" : "Save"}
                </button>
                <button
                  onClick={resetForm}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact Detail Modal */}
      {detailIndex !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div
            ref={detailModalRef}
            className="bg-card rounded-lg max-w-md w-full p-4 md:p-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg md:text-xl font-bold">
                {contacts[detailIndex].name}
              </h2>
              <button
                onClick={() => setDetailIndex(null)}
                className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors min-w-[32px] min-h-[32px] flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {contacts[detailIndex].phone && isAuthenticated && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{contacts[detailIndex].phone}</span>
                </div>
              )}
              {contacts[detailIndex].location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{contacts[detailIndex].location}</span>
                </div>
              )}
              {contacts[detailIndex].gender && (
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{contacts[detailIndex].gender}</span>
                </div>
              )}
              {contacts[detailIndex].birthday && (
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Birthday: {formatBirthday(contacts[detailIndex].birthday)}
                  </span>
                </div>
              )}
              {contacts[detailIndex].favourite_player_past && (
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Favourite Player (Past):{" "}
                    {contacts[detailIndex].favourite_player_past}
                  </span>
                </div>
              )}
              {contacts[detailIndex].favourite_player_present && (
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Favourite Player (Present):{" "}
                    {contacts[detailIndex].favourite_player_present}
                  </span>
                </div>
              )}
              {contacts[detailIndex].favourite_coach && (
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Favourite Coach: {contacts[detailIndex].favourite_coach}
                  </span>
                </div>
              )}
              {contacts[detailIndex].best_chelsea_moment && (
                <div>
                  <p className="text-sm font-medium">Best Chelsea Moment:</p>
                  <p className="text-muted-foreground">
                    {contacts[detailIndex].best_chelsea_moment}
                  </p>
                </div>
              )}
              {contacts[detailIndex].how_became_chelsea_fan && (
                <div>
                  <p className="text-sm font-medium">How Became Chelsea Fan:</p>
                  <p className="text-muted-foreground">
                    {contacts[detailIndex].how_became_chelsea_fan}
                  </p>
                </div>
              )}
            </div>

            {isAuthenticated && (
              <div className="flex flex-col sm:flex-row justify-end gap-2 mt-6">
                <button
                  onClick={() => {
                    editContact(detailIndex);
                    setDetailIndex(null);
                  }}
                  className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors min-h-[40px]"
                >
                  Edit Contact
                </button>
                <button
                  onClick={() => {
                    setDeleteConfirmation({
                      isOpen: true,
                      contactIndex: detailIndex,
                      contactName: contacts[detailIndex].name,
                    });
                    setDetailIndex(null);
                  }}
                  className="bg-destructive text-white py-2 px-4 rounded-lg hover:bg-destructive/80 transition-colors min-h-[40px]"
                >
                  Delete Contact
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={deleteConfirmation.isOpen}
        onClose={() =>
          setDeleteConfirmation({
            isOpen: false,
            contactIndex: null,
            contactName: "",
          })
        }
        onConfirm={() => {
          if (deleteConfirmation.contactIndex !== null) {
            deleteContact(deleteConfirmation.contactIndex);
          }
        }}
        title="Delete Contact"
        description={`Are you sure you want to delete ${deleteConfirmation.contactName}? This action cannot be undone.`}
        confirmText="Delete Contact"
      />
    </div>
  );
};

export default ContactManager;
