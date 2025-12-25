import { User, Gift, ChevronLeft, ChevronRight } from "lucide-react";
import { Contact } from "@/hooks/useContacts";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface BirthdayCalendarProps {
  contacts: Contact[];
  onContactClick: (contact: Contact) => void;
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const BirthdayCalendar = ({
  contacts,
  onContactClick,
}: BirthdayCalendarProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
    containScroll: "trimSnaps",
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi]
  );

  useEffect(() => {
    if (!emblaApi) return;

    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());

    emblaApi.on("select", () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    });
  }, [emblaApi]);

  const contactsByMonth = months.map((month, index) => {
    const monthContacts = contacts.filter((contact) => {
      if (!contact.birthday) return false;
      const [monthStr] = contact.birthday.split("-");
      return parseInt(monthStr) === index + 1;
    });

    return {
      month,
      contacts: monthContacts.sort((a, b) => {
        const dayA = parseInt(a.birthday?.split("-")[1] || "0");
        const dayB = parseInt(b.birthday?.split("-")[1] || "0");
        return dayA - dayB;
      }),
    };
  });

  const formatBirthday = (birthday?: string) => {
    if (!birthday) return "";
    const [month, day] = birthday.split("-");
    const date = new Date(2024, parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  };

  const isBirthdayToday = (birthday?: string) => {
    if (!birthday) return false;
    const [month, day] = birthday.split("-");
    const today = new Date();
    return (
      today.getMonth() + 1 === parseInt(month) &&
      today.getDate() === parseInt(day)
    );
  };

  return (
    <div className="w-full max-w-[85vw] sm:max-w-3xl lg:max-w-4xl xl:max-w-6xl mx-auto relative px-1">
      {/* Left navigation arrow */}
      <Button
        variant="ghost"
        size="icon"
        onClick={scrollPrev}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-7 w-7 sm:h-8 sm:w-8 bg-muted/80 backdrop-blur-sm border-0"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {/* Right navigation arrow */}
      <Button
        variant="ghost"
        size="icon"
        onClick={scrollNext}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-7 w-7 sm:h-8 sm:w-8 bg-muted/80 backdrop-blur-sm border-0"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Carousel with fade edges */}
      <div className="relative mx-7 sm:mx-9">
        {/* Left fade */}
        <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-background to-transparent z-[1] pointer-events-none" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-background to-transparent z-[1] pointer-events-none" />

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-2">
            {contactsByMonth.map(({ month, contacts: monthContacts }) => (
              <div key={month} className="flex-none w-[70%] sm:w-[32%]">
                <div className="bg-card border border-border rounded-lg p-2 h-[260px] sm:h-[300px] flex flex-col">
                  <div className="text-sm font-semibold text-foreground mb-1">
                    {month}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {monthContacts.length} birthday
                    {monthContacts.length !== 1 ? "s" : ""}
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {monthContacts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <User className="h-5 w-5 mb-1 opacity-50" />
                        <p className="text-xs text-center">No birthdays</p>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {monthContacts.map((contact) => (
                          <div
                            key={contact.id}
                            onClick={() => onContactClick(contact)}
                            className={`p-1.5 rounded-lg border transition-all cursor-pointer hover:shadow-md ${
                              isBirthdayToday(contact.birthday)
                                ? "bg-primary/10 border-primary ring-2 ring-primary/20"
                                : "bg-accent/50 border-border hover:bg-accent/70"
                            }`}
                          >
                            <div className="space-y-0.5">
                              <h4 className="font-semibold text-xs flex items-center gap-1">
                                <span className="truncate">{contact.name}</span>
                                {isBirthdayToday(contact.birthday) && (
                                  <Gift className="h-3 w-3 text-primary flex-shrink-0" />
                                )}
                              </h4>
                              <p className="text-[10px] text-muted-foreground">
                                {formatBirthday(contact.birthday)}
                                {isBirthdayToday(contact.birthday) && (
                                  <span className="ml-1 font-semibold text-primary">
                                    🎉
                                  </span>
                                )}
                              </p>
                              {contact.location && (
                                <p className="text-[10px] text-muted-foreground truncate">
                                  📍 {contact.location}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dot indicators */}
      <div className="flex justify-center gap-1.5 mt-3">
        {scrollSnaps.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={`w-2 h-2 rounded-full transition-all duration-200 ${
              index === selectedIndex
                ? "bg-primary w-4"
                : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default BirthdayCalendar;
