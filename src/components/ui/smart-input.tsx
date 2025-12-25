import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trimStringValue } from '@/lib/formUtils';

interface Suggestion {
  value: string;
  count: number;
}

interface SmartInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: Suggestion[];
  showFrequency?: boolean;
  fuzzyMatch?: boolean;
}

export const SmartInput = React.forwardRef<HTMLInputElement, SmartInputProps>(
  ({ label, value, onChange, suggestions, showFrequency = true, fuzzyMatch = true, className, ...props }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Combine refs
    useEffect(() => {
      if (ref) {
        if (typeof ref === 'function') {
          ref(inputRef.current);
        } else {
          ref.current = inputRef.current;
        }
      }
    }, [ref]);

    // Filter suggestions based on input
    const filteredSuggestions = suggestions.filter(s => {
      if (!value.trim()) return true;
      const query = value.toLowerCase();
      const suggestionLower = s.value.toLowerCase();
      
      if (fuzzyMatch) {
        // Simple fuzzy matching: all characters must appear in order
        let queryIndex = 0;
        for (const char of suggestionLower) {
          if (char === query[queryIndex]) {
            queryIndex++;
          }
          if (queryIndex === query.length) return true;
        }
        return false;
      } else {
        return suggestionLower.includes(query);
      }
    }).slice(0, 10); // Limit to 10 suggestions

    // Handle click outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handle keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen && filteredSuggestions.length > 0 && (e.key === 'ArrowDown' || e.ctrlKey && e.key === ' ')) {
        e.preventDefault();
        setIsOpen(true);
        setSelectedIndex(0);
        return;
      }

      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => (prev < filteredSuggestions.length - 1 ? prev + 1 : prev));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedIndex >= 0 && selectedIndex < filteredSuggestions.length) {
            selectSuggestion(filteredSuggestions[selectedIndex].value);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          setSelectedIndex(-1);
          break;
      }
    };

    const selectSuggestion = (suggestion: string) => {
      onChange(suggestion);
      setIsOpen(false);
      setSelectedIndex(-1);
      inputRef.current?.focus();
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      onChange(newValue);
      
      if (newValue.trim() && filteredSuggestions.length > 0) {
        setIsOpen(true);
        setSelectedIndex(-1);
      } else {
        setIsOpen(false);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Trim the value on blur
      if (value && value !== trimStringValue(value)) {
        onChange(trimStringValue(value));
      }
    };

    return (
      <div ref={containerRef} className="relative">
        {label && <Label className="mb-2 block">{label}</Label>}
        <div className="relative">
          <Input
            ref={inputRef}
            value={value}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => value.trim() && filteredSuggestions.length > 0 && setIsOpen(true)}
            onBlur={handleBlur}
            className={cn("pr-8", className)}
            {...props}
          />
          {filteredSuggestions.length > 0 && (
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
            </button>
          )}
        </div>

        {isOpen && filteredSuggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-lg">
            <ScrollArea className="max-h-60">
              <div className="p-1">
                {filteredSuggestions.map((suggestion, index) => (
                  <button
                    key={suggestion.value}
                    type="button"
                    onClick={() => selectSuggestion(suggestion.value)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-sm text-sm flex items-center justify-between gap-2 transition-colors",
                      index === selectedIndex ? "bg-accent text-accent-foreground" : "hover:bg-accent/50",
                      value === suggestion.value && "font-medium"
                    )}
                  >
                    <span className="flex-1 truncate">{suggestion.value}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {showFrequency && (
                        <span className="text-xs text-muted-foreground">
                          ({suggestion.count})
                        </span>
                      )}
                      {value === suggestion.value && (
                        <Check className="h-3 w-3" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    );
  }
);

SmartInput.displayName = 'SmartInput';
