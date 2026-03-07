import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { usePeople, Person } from '@/hooks/usePeople';
import { Users } from 'lucide-react';

interface MentionTextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

interface MentionInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

interface MentionDropdownProps {
  people: Person[];
  query: string;
  position: { top: number; left: number };
  onSelect: (person: Person) => void;
  selectedIndex: number;
  visible: boolean;
}

function MentionDropdown({ people, query, position, onSelect, selectedIndex, visible }: MentionDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filtered = people.filter(p => {
    const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
    return fullName.includes(query.toLowerCase());
  });

  useEffect(() => {
    if (dropdownRef.current && selectedIndex >= 0) {
      const item = dropdownRef.current.children[selectedIndex + 1] as HTMLElement; // +1 for header
      if (item) {
        item.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!visible || filtered.length === 0) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute z-[100] w-64 max-h-48 overflow-y-auto rounded-xl border border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl shadow-primary/10 animate-in zoom-in-95 fade-in duration-150"
      style={{ top: position.top, left: position.left }}
    >
      <div className="px-3 py-2 border-b border-border/30">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
          <Users className="w-3 h-3" />
          Kişiler
        </p>
      </div>
      {filtered.map((person, index) => (
        <button
          key={person.id}
          type="button"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all duration-150 hover:bg-primary/10",
            index === selectedIndex && "bg-primary/15 text-foreground"
          )}
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(person);
          }}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-aurora flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {person.firstName[0]}{person.lastName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {person.firstName} {person.lastName}
            </p>
            <p className="text-[10px] text-muted-foreground capitalize">
              {person.relationship === 'friend' ? 'Arkadaş' :
               person.relationship === 'family' ? 'Aile' :
               person.relationship === 'partner' ? 'Partner' : 'Tanıdık'}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}

function useMention(value: string, onChange: (value: string) => void) {
  const { people } = usePeople();
  const [mentionState, setMentionState] = useState({
    active: false,
    query: '',
    startIndex: -1,
    selectedIndex: 0,
  });
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

  const handleInput = useCallback((
    e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>,
    inputRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    const newValue = e.target.value;
    onChange(newValue);

    const cursorPos = e.target.selectionStart || 0;
    const textBeforeCursor = newValue.slice(0, cursorPos);
    const atIndex = textBeforeCursor.lastIndexOf('@');

    if (atIndex >= 0 && (atIndex === 0 || textBeforeCursor[atIndex - 1] === ' ' || textBeforeCursor[atIndex - 1] === '\n')) {
      const query = textBeforeCursor.slice(atIndex + 1);
      if (!query.includes('\n')) {
        setMentionState({
          active: true,
          query,
          startIndex: atIndex,
          selectedIndex: 0,
        });

        if (inputRef.current) {
          const el = inputRef.current;
          const rect = el.getBoundingClientRect();
          const containerRect = el.offsetParent?.getBoundingClientRect() || rect;

          setDropdownPosition({
            top: rect.bottom - containerRect.top + 4,
            left: Math.min(Math.max(rect.left - containerRect.left, 0), rect.width - 260),
          });
        }
        return;
      }
    }

    setMentionState(prev => ({ ...prev, active: false }));
  }, [onChange]);

  const handleSelect = useCallback((person: Person, inputRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement>) => {
    const mention = `@${person.firstName} ${person.lastName}`;
    const before = value.slice(0, mentionState.startIndex);
    const cursorPos = inputRef.current?.selectionStart || value.length;
    const after = value.slice(cursorPos);
    const newValue = `${before}${mention} ${after}`;
    onChange(newValue);
    setMentionState({ active: false, query: '', startIndex: -1, selectedIndex: 0 });

    requestAnimationFrame(() => {
      if (inputRef.current) {
        const newPos = before.length + mention.length + 1;
        inputRef.current.selectionStart = newPos;
        inputRef.current.selectionEnd = newPos;
        inputRef.current.focus();
      }
    });
  }, [value, mentionState.startIndex, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, inputRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement>) => {
    if (!mentionState.active) return;

    const filtered = people.filter(p => {
      const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
      return fullName.includes(mentionState.query.toLowerCase());
    });

    if (filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setMentionState(prev => ({
        ...prev,
        selectedIndex: (prev.selectedIndex + 1) % filtered.length,
      }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setMentionState(prev => ({
        ...prev,
        selectedIndex: (prev.selectedIndex - 1 + filtered.length) % filtered.length,
      }));
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      const selected = filtered[mentionState.selectedIndex];
      if (selected) {
        handleSelect(selected, inputRef);
      }
    } else if (e.key === 'Escape') {
      setMentionState(prev => ({ ...prev, active: false }));
    }
  }, [mentionState, people, handleSelect]);

  const handleBlur = useCallback(() => {
    setTimeout(() => {
      setMentionState(prev => ({ ...prev, active: false }));
    }, 200);
  }, []);

  return {
    mentionState,
    dropdownPosition,
    people,
    handleInput,
    handleSelect,
    handleKeyDown,
    handleBlur,
  };
}

export function MentionTextarea({ value, onChange, className, ...props }: MentionTextareaProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null!);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    mentionState,
    dropdownPosition,
    people,
    handleInput,
    handleSelect,
    handleKeyDown,
    handleBlur,
  } = useMention(value, onChange);

  return (
    <div ref={containerRef} className="relative">
      <textarea
        ref={inputRef}
        value={value}
        onChange={(e) => handleInput(e, inputRef)}
        onKeyDown={(e) => handleKeyDown(e, inputRef)}
        onBlur={handleBlur}
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
      <MentionDropdown
        people={people}
        query={mentionState.query}
        position={dropdownPosition}
        onSelect={(person) => handleSelect(person, inputRef)}
        selectedIndex={mentionState.selectedIndex}
        visible={mentionState.active}
      />
    </div>
  );
}

export function MentionInput({ value, onChange, className, ...props }: MentionInputProps) {
  const inputRef = useRef<HTMLInputElement>(null!);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    mentionState,
    dropdownPosition,
    people,
    handleInput,
    handleSelect,
    handleKeyDown,
    handleBlur,
  } = useMention(value, onChange);

  return (
    <div ref={containerRef} className="relative">
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => handleInput(e, inputRef)}
        onKeyDown={(e) => handleKeyDown(e, inputRef)}
        onBlur={handleBlur}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
      <MentionDropdown
        people={people}
        query={mentionState.query}
        position={dropdownPosition}
        onSelect={(person) => handleSelect(person, inputRef)}
        selectedIndex={mentionState.selectedIndex}
        visible={mentionState.active}
      />
    </div>
  );
}

/**
 * Renders text content with @mentions highlighted as colored chips.
 * When a chip is clicked, onMentionClick is called with the person object.
 */
interface MentionTextProps {
  text: string;
  className?: string;
  onMentionClick?: (person: Person) => void;
}

export function MentionText({ text, className, onMentionClick }: MentionTextProps) {
  const { people } = usePeople();

  // Regex to find @FirstName LastName patterns
  const mentionRegex = /@(\S+\s\S+)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    const mentionName = match[1];
    const person = people.find(p =>
      `${p.firstName} ${p.lastName}`.toLowerCase() === mentionName.toLowerCase()
    );

    // Add text before the mention
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (person) {
      parts.push(
        <button
          key={`${person.id}-${match.index}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMentionClick?.(person);
          }}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/25 text-xs font-semibold hover:bg-primary/25 hover:border-primary/40 transition-all duration-200 cursor-pointer align-middle mx-0.5"
        >
          <span className="w-4 h-4 rounded-full bg-gradient-aurora flex items-center justify-center text-[8px] text-white font-bold flex-shrink-0">
            {person.firstName[0]}{person.lastName[0]}
          </span>
          {person.firstName} {person.lastName}
        </button>
      );
    } else {
      // Not a recognized person, render as plain text
      parts.push(match[0]);
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <span className={className}>{parts}</span>;
}
