import { usePeople as usePeopleContext } from '@/contexts/PeopleContext';

export { type Person, type CustomAttribute, type Media, type PersonNote, type Folder } from '@/contexts/PeopleContext';

/**
 * Proxy hook to use the global PeopleContext.
 * This ensures all components share the same people state.
 */
export function usePeople() {
  return usePeopleContext();
}
