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
    // Formal messages
    `Dear ${contact.name}, on this special day, we celebrate not just your birthday but your unwavering loyalty to Chelsea FC. ${contact.favourite_player_present ? `May your year be as brilliant as ${contact.favourite_player_present}'s performances!` : 'May this year bring you as much joy as Chelsea brings to Stamford Bridge!'} Wishing you a wonderful birthday filled with blue celebrations! 💙`,
    
    `Happy Birthday, ${contact.name}! ${contact.gender === 'Female' ? 'She' : 'He'} who bleeds blue deserves the very best on ${contact.gender === 'Female' ? 'her' : 'his'} special day. ${contact.favourite_coach ? `Like ${contact.favourite_coach}, may you lead your year with wisdom and success.` : 'May your leadership shine as bright as Chelsea\'s legacy.'} Have a magnificent birthday! 🎂`,

    // Casual messages
    `Happy Birthday ${contact.name}! 🎉 Hope your day is as amazing as ${contact.favourite_player_present || contact.favourite_player_past || 'Hazard\'s'} best goal! ${contact.location ? `Sending Chelsea birthday vibes all the way to ${contact.location}!` : 'Sending you Chelsea birthday vibes!'} Have an incredible day, Blue! 💙`,
    
    `Another year older, another year of believing Chelsea will win everything! 😄 Happy Birthday ${contact.name}! ${contact.best_chelsea_moment ? `Hope this year brings moments as special as: "${contact.best_chelsea_moment}"` : 'May this year create your new favorite Chelsea memory!'} Keep the blue flag flying high! 🏳️`,

    // Funny messages
    `Happy Birthday ${contact.name}! 🎂 You're now officially older than some of Chelsea's transfer targets! ${contact.favourite_player_present ? `At least you age better than ${contact.favourite_player_present}'s hairline! 😂` : 'But hey, like fine wine and Chelsea legends, you only get better with age!'} Have a laugh-filled birthday! 🤣`,
    
    `Another year around the sun, another year of ${contact.gender === 'Female' ? 'her' : 'his'} unwavering Chelsea support! Happy Birthday ${contact.name}! ${contact.how_became_chelsea_fan ? 'Remember when you first became a Blue? Now look at you - older, wiser, but still cheering like it\'s your first match!' : 'You\'ve survived another year of transfer windows and VAR decisions!'} Celebrate like we just won the Champions League! 🏆`,

    // Heartfelt messages
    `Wishing our beloved Chelsea fan ${contact.name} the happiest of birthdays! 💙 ${contact.favourite_player_past ? `Like ${contact.favourite_player_past}, you bring magic to everyone around you.` : 'You bring the same passion to life that you bring to supporting Chelsea.'} ${contact.gender === 'Female' ? 'She' : 'He'} is truly special, and today we celebrate ${contact.gender === 'Female' ? 'her' : 'him'}! Have a beautiful birthday! ✨`,
    
    `On your special day, ${contact.name}, we celebrate the wonderful person you are! ${contact.best_chelsea_moment ? `Just like your favorite Chelsea moment, you light up every room you enter.` : 'Your loyalty and passion inspire everyone around you.'} ${contact.location ? `From ${contact.location} to Stamford Bridge, your spirit shines bright!` : 'Your spirit shines as bright as the Stamford Bridge lights!'} Happy Birthday! 🌟`,

    // Chelsea-themed messages
    `From Stamford Bridge to your heart, Happy Birthday ${contact.name}! 🏟️ May your day be filled with Chelsea magic and birthday joy! ${contact.favourite_coach ? `Channel your inner ${contact.favourite_coach} and make this year legendary!` : 'Make this year as legendary as our greatest seasons!'} KTBFFH! 💙`,
    
    `GOAL! It's ${contact.name}'s birthday! ⚽ ${contact.favourite_player_present ? `Celebrate like ${contact.favourite_player_present} just scored the winner!` : 'Celebrate like we just scored in the Champions League final!'} ${contact.gender === 'Female' ? 'She' : 'He'} deserves all the happiness today and always. Come on you Blues! 🎉`,

    // Motivational messages
    `Happy Birthday to a true Blue, ${contact.name}! 🎂 Like Chelsea's never-give-up spirit, may you tackle every challenge this year with determination! ${contact.how_became_chelsea_fan ? 'Your journey as a fan shows your loyalty - now let that same dedication guide your new year!' : 'Channel that Chelsea fighting spirit into achieving all your dreams!'} Have an inspiring birthday! 💪`,
    
    `Another year of being absolutely brilliant, just like our beloved Chelsea! Happy Birthday ${contact.name}! ${contact.favourite_player_past && contact.favourite_player_present ? `From ${contact.favourite_player_past} to ${contact.favourite_player_present}, you appreciate greatness - and you ARE greatness!` : 'You embody the best of what it means to be a Chelsea fan!'} Make this year count! 🌟`,

    // Nostalgic messages
    `Happy Birthday ${contact.name}! 🎂 ${contact.favourite_player_past ? `Remember when ${contact.favourite_player_past} was tearing up the pitch? Those were the days!` : 'Remember those magical Stamford Bridge nights that gave us goosebumps?'} ${contact.how_became_chelsea_fan ? `Just like the story of how you became a Blue, your birthday marks another beautiful chapter!` : 'Your birthday marks another chapter in your beautiful Chelsea story!'} Here's to making new memories! 📚`,
    
    `On your birthday, ${contact.name}, we're reminded of all the incredible Chelsea moments we've shared! ${contact.best_chelsea_moment ? `"${contact.best_chelsea_moment}" - what a memory!` : 'From victories to heartbreaks, we\'ve been through it all together!'} ${contact.location ? `No matter where you are in ${contact.location}, the Chelsea family is with you!` : 'The Chelsea family celebrates with you today!'} Happy Birthday, Blue! 💙`,

    // Energetic messages
    `BIRTHDAY CELEBRATION TIME! 🎉 It's ${contact.name}'s special day and we're going ALL OUT! ${contact.favourite_player_present ? `Party like ${contact.favourite_player_present} just scored a hat-trick!` : 'Party like we just won the Premier League!'} ${contact.gender === 'Female' ? 'She' : 'He'} brings the same energy to life that ${contact.gender === 'Female' ? 'she' : 'he'} brings to supporting Chelsea! Let's GOOO! 🚀`,
    
    `HAPPY BIRTHDAY ${contact.name.toUpperCase()}! 🎂🎉 Today we celebrate ${contact.gender === 'Female' ? 'her' : 'his'} awesomeness with the same passion ${contact.gender === 'Female' ? 'she' : 'he'} shows for Chelsea! ${contact.favourite_coach ? `Channel that ${contact.favourite_coach} energy and make today LEGENDARY!` : 'Make today as legendary as our Champions League victories!'} BLUE IS THE COLOUR! 💙⚡`,

    // Personal touch messages
    `Dear ${contact.name}, your birthday is as special as you are to the Chelsea family! 💙 ${contact.gender === 'Female' ? 'Her' : 'His'} dedication to the Blues is matched only by ${contact.gender === 'Female' ? 'her' : 'his'} wonderful personality. ${contact.location ? `From all of us to you in ${contact.location}, have the most amazing birthday!` : 'From all of us in the Chelsea family, have the most amazing birthday!'} You deserve the world! 🌍`,
    
    `Celebrating ${contact.name} today - a true Chelsea legend in ${contact.gender === 'Female' ? 'her' : 'his'} own right! 🏆 ${contact.best_chelsea_moment && contact.how_became_chelsea_fan ? 'Your Chelsea journey is as inspiring as your character!' : 'Your passion for Chelsea reflects your incredible spirit!'} May this birthday be the start of your most amazing year yet! Happy Birthday! 🎈`,

    // Playful messages
    `Roses are red, violets are blue, Chelsea is awesome, and so are you! 🌹💙 Happy Birthday ${contact.name}! ${contact.favourite_player_past ? `Hope your day is as smooth as ${contact.favourite_player_past}'s best touches!` : 'Hope your day flows as beautifully as our best football!'} Keep being amazing! 🌟`,
    
    `Breaking News: It's ${contact.name}'s birthday and ${contact.gender === 'Female' ? 'she\'s' : 'he\'s'} officially the most awesome Chelsea fan today! 📰 ${contact.favourite_player_present ? `${contact.favourite_player_present} wishes ${contact.gender === 'Female' ? 'her' : 'him'} a happy birthday too! (probably)` : 'The whole squad is celebrating with you! (in spirit)'} Have a fantastic day! 🎊`,

    // Sophisticated messages
    `On this auspicious occasion of your birthday, dear ${contact.name}, we extend our warmest felicitations! 🎩 ${contact.favourite_coach ? `Like ${contact.favourite_coach}'s tactical brilliance, may your year be filled with strategic victories!` : 'May your year be filled with tactical brilliance and strategic successes!'} ${contact.location ? `Your elegance graces ${contact.location} just as it graces Stamford Bridge!` : 'Your elegance graces every room just as it graces Stamford Bridge!'} A very distinguished birthday to you! 🥂`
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