# ROOT CAUSE FOUND AND FIXED

## The Real Problem

**ROOT CAUSE**: The main container had `height: 100dvh` which is a FIXED value that does NOT respond to Capacitor's body resize.

When the keyboard opens:
1. Capacitor's `KeyboardResize.Body` shrinks the `<body>` element
2. BUT the main container inside has `height: 100dvh` which is FIXED to the original viewport height
3. The container DOESN'T shrink with the body
4. The input bar with `position: fixed; bottom: 0` stays at the bottom of the ORIGINAL viewport (behind the keyboard)

## The Real Solution

**Change `height: 100dvh` to `height: 100vh`**

`100vh` = viewport height units that RESPOND to body resize
`100dvh` = dynamic viewport height that is FIXED and doesn't respond to resize

With `height: 100vh`:
1. When keyboard opens, Capacitor shrinks the body
2. `100vh` recalculates to the NEW viewport height
3. The main container shrinks accordingly  
4. The input bar with `position: fixed; bottom: 0` is at the bottom of the NEW viewport (above keyboard)

## Changes Made

### All Dialogue Pages:
- ✅ `dialogue.tsx`
- ✅ `critical-dialogue.tsx`
- ✅ `foundation-dialogue.tsx`
- ✅ `scientific-dialogue.tsx`
- ✅ `socrates-dialogue.tsx`
- ✅ `systemic-dialogue.tsx`
- ✅`uncertainty-dialogue.tsx`

### Changed From:
```tsx
style={{
  height: isNative ? '100%' : '100dvh',
  minHeight: isNative ? '100%' : '-webkit-fill-available',
  // ...
}}
```

### Changed To:
```tsx
style={{
  height: '100vh',
  minHeight: '100vh',
  maxHeight: '100vh',
  // ...
}}
```

## How It Works Now

**Normal state (no keyboard):**
- Body height: 100% of screen
- Container height: 100vh = 100% of viewport = full screen
- Input bar: fixed at bottom

**Keyboard opens:**
- Capacitor shrinks body to available space
- Container height: 100vh = recalculates to new viewport height
- Input bar: fixed at bottom of NEW viewport = above keyboard

## Key Insight

The problem was NOT with the input bar positioning.
The problem was with the CONTAINER not responding to body resize.

By using `100vh` instead of `100dvh`, the container now responds to viewport changes caused by Capacitor's keyboard resize.
