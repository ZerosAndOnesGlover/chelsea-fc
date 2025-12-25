import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, RefreshCw, Copy, Check } from 'lucide-react';
import { showToast } from '@/components/ui/custom-toast';
import { Contact } from '@/hooks/useContacts';

interface BirthdayMessageGeneratorProps {
  contact: Contact;
  userRole: 'admin' | 'manager' | 'guest' | 'member';
}

const BirthdayMessageGenerator = ({ contact, userRole }: BirthdayMessageGeneratorProps) => {
  const [currentMessage, setCurrentMessage] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const isAuthenticated = userRole !== 'guest';

  const birthdayMessages = [
    // Original Messages
    `Happy Birthday ${contact.name}! 🎂 May your day be as legendary as Drogba's header in Munich! Keep the Blue flag flying high! 💙`,
    `${contact.name}, on your special day, we celebrate you just like we celebrated that Champions League trophy! Have a fantastic birthday! ⚽🎉`,
    `Wishing ${contact.name} a birthday filled with as much joy as a last-minute winner at Stamford Bridge! Come on you Blues! 💙`,
    `Happy Birthday to one of our finest supporters, ${contact.name}! ${contact.gender === 'Female' ? 'She' : 'He'} bleeds blue and we're proud to have ${contact.gender === 'Female' ? 'her' : 'him'} in our Chelsea family! 🎂⚽`,
    `${contact.name} is celebrating another year of supporting the greatest club in London! ${contact.location ? `All the way from ${contact.location}!` : ''} Happy Birthday Blue! 💙`,
    `To ${contact.name}, whose loyalty to Chelsea is as unwavering as John Terry's! Have a brilliant birthday celebration! 🎉`,
    `Happy Birthday ${contact.name}! ${contact.favourite_player_present ? `May your year be as exciting as watching ${contact.favourite_player_present} play!` : 'May your year be filled with Chelsea victories!'} 💙⚽`,
    `Celebrating ${contact.name} today! ${contact.how_became_chelsea_fan ? `From ${contact.how_became_chelsea_fan} to now, what a journey it's been!` : 'A true Blue through and through!'} Have an amazing birthday! 🎂`,
    `${contact.name}, you're aging like Frank Lampard's legacy - becoming more legendary with every year! Happy Birthday! 💙`,
    `Wishing ${contact.name} a birthday as memorable as ${contact.best_chelsea_moment || 'that Champions League final'}! Enjoy your special day! 🎉⚽`,
    `Happy Birthday to ${contact.name}! ${contact.favourite_coach ? `Just like ${contact.favourite_coach} led us to glory, may you lead a victorious year ahead!` : 'May the year ahead bring you many victories!'} 💙`,
    `${contact.name}, another year older and still bleeding blue! ${contact.favourite_player_past ? `You've got the wisdom of ${contact.favourite_player_past}!` : 'Keep supporting our beloved Blues!'} Happy Birthday! 🎂`,
    `To our incredible supporter ${contact.name} ${contact.location ? `in ${contact.location}` : ''}, wishing you a birthday filled with Chelsea goals and victories! 💙⚽`,
    `Happy Birthday ${contact.name}! May your celebration be as grand as the atmosphere at the Bridge on a European night! 🎉`,
    `${contact.name}, you're not getting older, you're becoming a Chelsea classic! Have a wonderful birthday! 💙`,
    `Wishing ${contact.name} a birthday as spectacular as a Hazard solo goal! Enjoy every moment! ⚽🎂`,
    `Happy Birthday to ${contact.name}! The Blue family is lucky to have you. Here's to another year of keeping the Blue flag flying high! 💙`,
    `${contact.name}, may your birthday be filled with as much passion as a derby day at Stamford Bridge! Have a brilliant one! 🎉⚽`,

    // Classic Chelsea Moments
    `Happy Birthday ${contact.name}! 🎂 On this day, we remember that just like Munich 2012, the best victories come when you least expect them. ${contact.gender === 'Female' ? 'She' : 'He'} embodies that same never-say-die spirit! May your year be filled with dramatic last-minute wins! 💙⚽`,
    `${contact.name}, your birthday is as special as that night in Baku 2019! Just like we conquered Europe again, may you conquer all your goals this year! Have a champion's celebration! 🏆`,
    `Wishing ${contact.name} a birthday as unforgettable as Ramires' chip in the Camp Nou! Some moments are pure magic, and today is one of them! ✨💙`,
    `Happy Birthday ${contact.name}! Like Terry's slip that didn't stop us from winning it all in 2012, setbacks are just setups for comebacks! Here's to your comeback year! 🎉`,
    `${contact.name}, celebrating you today like we celebrated at Wembley in 2012! FA Cup glory and birthday joy - what could be better? 💙🏆`,
    `To ${contact.name}, whose spirit matches that iconic Ivanovic header against Benfica! Keep rising above the rest! Happy Birthday! ⚽`,
    `Happy Birthday ${contact.name}! May your year be as dominant as our 2014-15 Premier League campaign - pure excellence from start to finish! 💙`,
    `${contact.name}, like Cech's historic clean sheets, you keep getting better with age! Have a shutout of a birthday celebration! 🧤🎂`,

    // Player-Specific Messages
    `Happy Birthday ${contact.name}! ${contact.favourite_player_present ? `${contact.favourite_player_present} would be proud to have a fan like you!` : 'Our current squad would love your birthday energy!'} Keep that Blue passion burning! 💙⚽`,
    `${contact.name}, ${contact.favourite_player_past ? `you've got the class of ${contact.favourite_player_past} and the energy of our young guns!` : 'you represent the perfect blend of Chelsea past and present!'} Have an amazing birthday! 🎂`,
    `To ${contact.name}, who ${contact.favourite_player_present ? `supports ${contact.favourite_player_present} with the same passion we all share!` : 'bleeds Chelsea blue through and through!'} Happy Birthday, superfan! 💙`,
    `Happy Birthday ${contact.name}! ${contact.favourite_player_past && contact.favourite_player_present ? `From ${contact.favourite_player_past} to ${contact.favourite_player_present}, you've witnessed greatness - and you ARE greatness!` : 'You are part of Chelsea greatness!'} 🎉⚽`,
    `${contact.name}, ${contact.favourite_coach ? `${contact.favourite_coach} built champions, and you are a champion supporter!` : 'you are a champion in our Chelsea family!'} Have a tactical masterclass of a birthday! 💙`,
    `Wishing ${contact.name} a birthday celebration! ${contact.favourite_player_present ? `May you celebrate like ${contact.favourite_player_present} after scoring a winner!` : 'Celebrate like you just scored at the Bridge!'} 🎂⚽`,
    `Happy Birthday ${contact.name}! ${contact.favourite_player_past ? `The legacy of ${contact.favourite_player_past} lives on in fans like you!` : 'You carry the Chelsea legacy forward!'} Keep the faith! 💙`,
    `${contact.name}, you're the MVP of our supporter family! ${contact.favourite_player_present ? `${contact.favourite_player_present} has nothing on your dedication!` : 'Your dedication is unmatched!'} Happy Birthday! 🎉`,

    // Location-Based Messages
    `Birthday wishes flying from Stamford Bridge all the way to ${contact.location || 'wherever you are'}! 🌍 ${contact.name}, the sun never sets on the Chelsea empire, and today it shines brightest on you! ${contact.favourite_player_present ? `Celebrate like ${contact.favourite_player_present} just scored from your hometown!` : 'Have a globally magnificent birthday!'} 🎉💙`,
    `${contact.name}, from London to ${contact.location || 'around the world'}, Chelsea fans unite to wish you the happiest of birthdays! We're one global Blue family! 🌎⚽`,
    `Happy Birthday ${contact.name}! ${contact.location ? `Making ${contact.location} proud with your Chelsea passion!` : 'Representing the Blues with pride wherever you are!'} The Bridge may be far, but you're always close to our hearts! 💙`,
    `To ${contact.name} ${contact.location ? `in ${contact.location}` : 'wherever you may be'}, your birthday is a worldwide celebration! Chelsea fans everywhere are singing happy birthday in Blue! 🎂🌍`,
    `${contact.name}, distance means nothing when you bleed Blue! ${contact.location ? `From ${contact.location} to SW6,` : 'From wherever you are to Stamford Bridge,'} we're celebrating you today! Happy Birthday! 💙`,
    `Wishing ${contact.name} a birthday that transcends borders! ${contact.location ? `${contact.location} has never looked more Blue!` : 'Your location glows Blue today!'} Keep flying that flag! 🎉⚽`,

    // Age & Wisdom Messages
    `Happy Birthday ${contact.name}! Like a classic Chelsea kit, you're becoming a vintage collector's item! 👕 ${contact.favourite_player_past ? `You've got the wisdom of ${contact.favourite_player_past} and the energy of the youth squad!` : 'Aging like fine wine and legendary Chelsea moments!'} Cheers to another year of class! 🥂💙`,
    `${contact.name}, you're not aging - you're becoming a limited edition! Like our historic trophies, you're timeless and priceless! Have a legendary birthday! 🏆`,
    `To ${contact.name}, whose Chelsea knowledge grows richer each year! You're like the club archives - full of precious memories and wisdom! Happy Birthday! 📚💙`,
    `Happy Birthday ${contact.name}! Another year means another season of Chelsea memories to cherish! Your collection of experiences is worth more than any trophy cabinet! 🎂`,
    `${contact.name}, like our legendary defenders, you get stronger with every year! Age is just a number, but loyalty is forever! Happy Birthday, Blue veteran! 💙⚽`,
    `Wishing ${contact.name} a birthday as timeless as Chelsea Football Club itself! 118+ years of excellence, and you're part of that legacy! 🎉`,

    // Matchday Themed Messages  
    `Happy Birthday ${contact.name}! Today's match is all about YOU! May your day have the excitement of a 5-0 victory and the joy of a trophy lift! 🎂⚽`,
    `${contact.name}, it's your birthday matchday! You're the star player today, and we're all here to cheer for you! Come on ${contact.name}! 💙🎉`,
    `Wishing ${contact.name} a birthday with the atmosphere of a Champions League night at the Bridge! May the celebration be electric! ⚡💙`,
    `Happy Birthday ${contact.name}! Today you're Man/Woman of the Match! ${contact.favourite_player_present ? `Even ${contact.favourite_player_present} would applaud your performance!` : 'Take a bow, champion!'} 🏆`,
    `${contact.name}, your birthday is the final we've all been waiting for! And just like Chelsea, you're going to win it! Have a glorious day! 🎂⚽`,
    `To ${contact.name}, on your special derby day! Every birthday is a chance to show you're the best - and you are! Happy Birthday, winner! 💙`,

    // Trophy & Achievement Messages
    `Happy Birthday ${contact.name}! You've collected another year like we collect trophies - with pride and excellence! Here's to adding more achievements to your cabinet! 🏆💙`,
    `${contact.name}, celebrating your birthday is like celebrating another trophy! You ARE silverware in human form! Keep shining! ✨🎂`,
    `Wishing ${contact.name} a birthday worthy of a parade down King's Road! Your year will be filled with victories! 🎉⚽`,
    `Happy Birthday ${contact.name}! Like our 2 Champions League trophies, 6 Premier League titles, and 8 FA Cups, you're a winner! 🏆💙`,
    `${contact.name}, may your birthday be the start of a trophy-laden year! You've got the mindset of a champion! Celebrate like we won the treble! 🎂`,
    `To ${contact.name}, whose achievements in life mirror Chelsea's historic success! Here's to your legendary year ahead! Happy Birthday! 💙`,

    // Fan Journey Messages
    `Happy Birthday ${contact.name}! ${contact.how_became_chelsea_fan ? `Your journey from "${contact.how_became_chelsea_fan}" to today has been incredible!` : 'Your journey as a Blue has been remarkable!'} Here's to many more years in the Chelsea family! 💙🎂`,
    `${contact.name}, ${contact.how_became_chelsea_fan ? `since ${contact.how_became_chelsea_fan}, you have been one of us!` : 'you have been part of our story!'} Every year, your Blue spirit shines brighter! Happy Birthday! ⚽`,
    `Wishing ${contact.name} a birthday filled with the same passion that brought you to Chelsea! ${contact.how_became_chelsea_fan || 'Your loyalty'} is what makes our family special! 💙`,
    `Happy Birthday ${contact.name}! Through highs and lows, victories and setbacks, you've stood by the Blues! ${contact.gender === 'Female' ? 'She is' : 'He is'} a true champion! 🎉⚽`,
    `${contact.name}, your Chelsea story gets better every year! ${contact.best_chelsea_moment ? `From ${contact.best_chelsea_moment} to this birthday,` : 'From past glories to future triumphs,'} what a journey! 💙🎂`,
    `To ${contact.name}, who's been through every season with unwavering faith! Your dedication deserves a standing ovation! Happy Birthday! 👏💙`,

    // Seasonal Messages
    `Happy Birthday ${contact.name}! ${new Date().getMonth() >= 5 && new Date().getMonth() <= 7 ? 'Summer birthdays mean transfer window excitement! May your year bring as many surprises as deadline day!' : 'Your birthday timing is perfect for the season run-in!'} 🎂⚽`,
    `${contact.name}, celebrating you ${new Date().getMonth() >= 11 || new Date().getMonth() <= 1 ? 'in the heart of the season - when every match matters!' : 'as we build towards glory!'} Have a championship-worthy birthday! 💙`,
    `Wishing ${contact.name} a birthday as bright as our future! ${new Date().getMonth() >= 5 && new Date().getMonth() <= 7 ? 'New season, new dreams, new year for you!' : 'Every match brings us closer to glory, just like every year brings you more wisdom!'} 🎉`,
    `Happy Birthday ${contact.name}! ${new Date().getMonth() >= 5 && new Date().getMonth() <= 7 ? 'Pre-season excitement meets birthday celebration!' : 'Mid-season magic and birthday joy combined!'} What a perfect combination! 💙⚽`,

    // Extra Special Messages
    `${contact.name}, on your birthday we celebrate not just another year, but another year of Blue loyalty! ${contact.best_chelsea_moment ? `Your favorite moment (${contact.best_chelsea_moment}) is just one of many to come!` : 'Many more magical Chelsea moments await!'} 🎂💙`,
    `Happy Birthday to ${contact.name}! The Pride of London salutes you today! May your year be as magnificent as the Shed End in full voice! 🎉⚽`,
    `${contact.name}, you're living proof that once you're Blue, you're Blue forever! Have a birthday as eternal as our love for this club! 💙`,
    `Wishing ${contact.name} a birthday that Abramovich would be proud to sponsor! May it be as luxurious as our trophy cabinet! 🏆🎂`,
    `Happy Birthday ${contact.name}! ${contact.gender === 'Female' ? 'She is' : 'He is'} one in a million, just like a 94th minute winner! Pure magic! ✨💙`,
    `To ${contact.name}, whose Blue heart beats as loud as 40,000 fans at the Bridge! Have an absolutely roaring birthday! 🎉⚽`,
    `${contact.name}, may your birthday be filled with more happiness than Stamford Bridge on a Saturday afternoon! Come on you Blues! 💙🎂`,
    `Happy Birthday ${contact.name}! Today, YOU are the Special One! ${contact.favourite_coach || 'Every great manager'} would pick you for their team! 🎉`,
  ];

  const generateMessage = () => {
    setIsGenerating(true);
    setIsCopied(false);
    
    // Simulate generation delay for better UX
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * birthdayMessages.length);
      setCurrentMessage(birthdayMessages[randomIndex]);
      setIsGenerating(false);
    }, 500);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentMessage);
      setIsCopied(true);
      showToast.success('Message copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      showToast.error('Failed to copy message');
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="border-t pt-4">
      <div className="flex items-center gap-2 mb-3">
        <MessageSquare className="h-4 w-4 text-primary" />
        <h4 className="font-medium">Birthday Message Generator</h4>
      </div>
      
      {!currentMessage ? (
        <Button
          onClick={generateMessage}
          disabled={isGenerating}
          className="w-full"
          size="sm"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <MessageSquare className="h-3 w-3 mr-2" />
              Generate Birthday Message
            </>
          )}
        </Button>
      ) : (
        <div className="space-y-3">
          <Card>
            <CardContent className="p-3">
              <p className="text-sm leading-relaxed">{currentMessage}</p>
            </CardContent>
          </Card>
          
          <div className="flex gap-2">
            <Button
              onClick={generateMessage}
              disabled={isGenerating}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              {isGenerating ? (
                <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3 mr-2" />
              )}
              Regenerate
            </Button>
            
            <Button
              onClick={copyToClipboard}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              {isCopied ? (
                <>
                  <Check className="h-3 w-3 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BirthdayMessageGenerator;