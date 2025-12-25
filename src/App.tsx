import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContactManager from "./components/ContactManager";
import BirthdayCalendarContainer from "./components/BirthdayCalendarContainer";
import UserManagement from "./components/UserManagement";
import ContactDetailDialog from "./components/ContactDetailDialog";
import { AppSidebar } from "./components/AppSidebar";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import Analytics from "./components/Analytics";
import Dashboard from "./components/Dashboard";
import Settings from "./components/Settings";
import Activities from "./components/Activities";
import { Toaster } from "sonner";
import { useAuth } from "./hooks/useAuth";
import { useContacts, Contact } from "./hooks/useContacts";

const App: React.FC = () => {
  const {
    user,
    userRole,
    userProfile,
    loading: authLoading,
    signOut,
  } = useAuth();
  const {
    contacts,
    loading: contactsLoading,
    addContact,
    updateContact,
    deleteContact,
  } = useContacts();
  const [currentView, setCurrentView] = useState<
    | "contacts"
    | "birthdays"
    | "users"
    | "analytics"
    | "dashboard"
    | "settings"
    | "activities"
  >("dashboard");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const navigate = useNavigate();

  const handleContactClick = (contact: Contact) => {
    setSelectedContact(contact);
    setIsContactDialogOpen(true);
  };

  const handleContactEdit = async (contact: Contact) => {
    if (selectedContact) {
      await updateContact(selectedContact.id, contact);
      setSelectedContact(null);
      setIsContactDialogOpen(false);
    }
  };

  const handleContactDelete = async (contact: Contact) => {
    await deleteContact(contact.id);
    setSelectedContact(null);
    setIsContactDialogOpen(false);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case "contacts":
        return (
          <ContactManager
            userRole={
              userRole === "admin" || userRole === "manager"
                ? userRole
                : "guest"
            }
            contacts={contacts}
            onAddContact={addContact}
            onUpdateContact={updateContact}
            onDeleteContact={deleteContact}
          />
        );
      case "birthdays":
        return (
          <BirthdayCalendarContainer
            contacts={contacts}
            onContactClick={handleContactClick}
          />
        );
      case "users":
        return (
          <UserManagement
            currentUser={
              userProfile?.first_name + " " + userProfile?.last_name ||
              user?.email ||
              "Guest"
            }
          />
        );
      case "analytics":
        return <Analytics contacts={contacts} />;
      case "dashboard":
        return (
          <Dashboard
            contacts={contacts}
            userRole={userRole === "guest" ? "member" : userRole}
            currentUser={
              userProfile?.first_name || user?.email?.split("@")[0] || "Member"
            }
            onContactClick={handleContactClick}
          />
        );
      case "settings":
        return (
          <Settings
            userRole={userRole === "guest" ? "member" : userRole}
            currentUser={
              userProfile?.first_name + " " + userProfile?.last_name ||
              user?.email ||
              "Guest"
            }
          />
        );
      case "activities":
        return (
          <Activities userRole={userRole === "guest" ? "member" : userRole} />
        );
      default:
        return <div>Select a view from the sidebar.</div>;
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (_) {
      // Ignore sign out errors (e.g., session_not_found)
    } finally {
      setCurrentView("dashboard");
    }
  };

  const handleViewChange = (view: string) => {
    setCurrentView(
      view as
        | "contacts"
        | "birthdays"
        | "users"
        | "analytics"
        | "dashboard"
        | "settings"
        | "activities"
    );
  };

  // Show loading while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show sign in prompt for unauthenticated users with guest access
  if (!user) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AppSidebar
            currentView={currentView}
            setCurrentView={handleViewChange}
            userRole={null}
            onLogout={handleLogout}
            onSignIn={() => navigate("/auth")}
            user={null}
            userProfile={null}
          />
          <SidebarInset>
            <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 px-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <SidebarTrigger className="-ml-1" />
              <div className="flex items-center gap-2 flex-1">
                <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-xs">
                    FC
                  </span>
                </div>
                <h1 className="font-semibold text-lg">Chelsea FC Reloaded!</h1>
              </div>
            </header>
            <main className="flex-1 overflow-auto h-[calc(100vh-4rem)]">
              <div className="p-4">
                {contactsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">
                      Loading contacts...
                    </p>
                  </div>
                ) : (
                  renderCurrentView()
                )}
              </div>
            </main>
          </SidebarInset>

          <ContactDetailDialog
            contact={selectedContact}
            isOpen={isContactDialogOpen}
            onClose={() => {
              setIsContactDialogOpen(false);
              setSelectedContact(null);
            }}
            onEdit={handleContactEdit}
            onDelete={handleContactDelete}
            userRole={userRole}
          />

          <Toaster position="top-right" expand={true} richColors closeButton />
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar
          currentView={currentView}
          setCurrentView={handleViewChange}
          userRole={userRole === "guest" ? "member" : userRole}
          onLogout={handleLogout}
          user={user}
          userProfile={userProfile}
        />
        <SidebarInset>
          <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 px-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 flex-1">
              <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">
                  FC
                </span>
              </div>
              <h1 className="font-semibold text-lg">Chelsea FC Reloaded!</h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Welcome,{" "}
                {userProfile?.first_name ||
                  user?.email?.split("@")[0] ||
                  "Member"}
              </span>
            </div>
          </header>
          <main className="flex-1 overflow-auto h-[calc(100vh-4rem)]">
            <div className="p-4">
              {contactsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-2 text-muted-foreground">
                    Loading contacts...
                  </p>
                </div>
              ) : (
                renderCurrentView()
              )}
            </div>
          </main>
        </SidebarInset>

        <ContactDetailDialog
          contact={selectedContact}
          isOpen={isContactDialogOpen}
          onClose={() => {
            setIsContactDialogOpen(false);
            setSelectedContact(null);
          }}
          onEdit={handleContactEdit}
          onDelete={handleContactDelete}
          userRole={userRole}
        />

        <Toaster position="top-right" expand={true} richColors closeButton />
      </div>
    </SidebarProvider>
  );
};

export default App;
