# Fix All Dialogue Pages

## Changes needed for each file:

1. Remove tablet detection code (lines with `isTablet`, `setIsTablet`, `useEffect` for tablet)
2. Change input bar from `position: fixed` with `bottom: isTablet...` to normal flow with `flex-shrink-0`
3. Remove `z-50`, `left-0`, `right-0` from className
4. Remove `bottom:` from style, keep only `paddingBottom`

## Files to fix:
- critical-dialogue.tsx
- foundation-dialogue.tsx  
- scientific-dialogue.tsx
- socrates-dialogue.tsx
- systemic-dialogue.tsx
- uncertainty-dialogue.tsx
- journal.tsx
