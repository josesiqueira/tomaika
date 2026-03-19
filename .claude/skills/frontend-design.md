# Frontend Design Skill

This skill provides knowledge and capabilities for working with the HTML/CSS frontend of the Tomaika Chrome Extension.

## Project Design System

### File Structure
- `css/common.css` - Shared styles (variables, resets, base components)
- `popup/popup.css` - Popup-specific styles
- `pages/settings.css` - Settings page styles
- `pages/history.css` - History page styles
- `pages/collection.css` - Collection page styles

### HTML Pages
- `popup/popup.html` - Main popup (timer, stats, challenges, navigation)
- `pages/settings.html` - Settings configuration
- `pages/history.html` - Session history view
- `pages/collection.html` - Reward collection gallery

## Design Principles

### Layout
- The popup uses a fixed-width container (~350-400px) appropriate for Chrome extension popups
- Pages use flexbox for vertical stacking of sections
- Each section (header, timer, stats, challenge, navigation) is a distinct `<section>` block

### Component Patterns
- **Buttons**: Use `.btn` base class with modifiers: `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-gold`, `.btn-small`, `.btn-large`
- **Hidden elements**: Use the `.hidden` class to toggle visibility (display: none)
- **Progress bars**: Container div with inner fill div, width set via inline `style` attribute
- **Modals**: Overlay with `.modal` class, toggled via `.hidden`
- **Stats**: Grid of `.stat-item` elements with icon, value, and label
- **Navigation**: Bottom nav bar with `.nav-btn` buttons

### Accessibility
- Use semantic HTML elements (`<header>`, `<section>`, `<nav>`, `<button>`)
- All interactive elements should have meaningful `id` attributes
- Navigation buttons include `title` attributes
- Use `aria-*` attributes where appropriate

## CSS Validation Checklist

When reviewing or testing CSS:

1. **Visual hierarchy** - Headers stand out, primary actions are prominent
2. **Spacing consistency** - Uniform padding/margins using CSS variables if defined
3. **Color contrast** - Text readable against backgrounds (WCAG AA minimum)
4. **Interactive states** - Buttons have hover/active/disabled styles
5. **Overflow handling** - Text truncation or wrapping where needed
6. **Animation** - Progress bars and transitions are smooth

## Common Tasks

### Verify Element Visibility
```js
// Check that .hidden class properly hides elements
const el = document.querySelector('#pauseBtn');
const isHidden = el.classList.contains('hidden');
const computedDisplay = getComputedStyle(el).display;
// computedDisplay should be 'none' when hidden
```

### Inspect Computed Styles
```js
// Verify CSS is applied correctly
const timer = document.querySelector('#timerDisplay');
const styles = getComputedStyle(timer);
console.log(styles.fontSize, styles.fontFamily, styles.color);
```

### Test Responsive Popup
The popup has a constrained width. Test at these dimensions:
- Minimum: 300px x 400px
- Default: 375px x 600px
- Maximum: 400px x 600px

### Validate Color Scheme
Read CSS custom properties from `common.css` for the design tokens (colors, spacing, fonts) used throughout the extension.
