

## Fix: Profile Page Avatar/Banner Overlap

**Problem**: The avatar + name section uses `-mt-10 sm:-mt-12` to overlap onto the banner, but the flex layout (`flex-col sm:flex-row`) causes the name/email text to sit too high on mobile, visually colliding with the banner edge. On mobile, the centered vertical stack doesn't leave enough clearance.

**Solution**: Increase the banner height slightly and add top padding to the content area below the avatar on mobile so text doesn't crowd the banner boundary.

### Changes to `src/pages/ProfilePage.tsx`:

1. **Increase banner height on mobile**: Change `h-24 sm:h-28` to `h-28 sm:h-32` — gives more visual breathing room.

2. **Adjust negative margin**: Change `-mt-10 sm:-mt-12` to `-mt-12 sm:-mt-14` so the avatar still sits half-in the banner with the taller banner.

3. **Add top padding on mobile for the name section**: Add `pt-2 sm:pt-0` to the name/email container (line 254) so on mobile (stacked layout) there's a gap between avatar and text.

These are minimal, targeted fixes that preserve the existing design language while eliminating the visual overlap.

