// Framer Motion transitions take plain numbers/arrays, not CSS custom
// properties — these mirror design-tokens.css's --motion-*/--ease-*/
// --stagger-step values and must be kept in sync with that file by hand.
export const motionFast = 0.15; // --motion-fast
export const motionBase = 0.28; // --motion-base
export const motionSlow = 0.48; // --motion-slow

export const easeLuxury = [0.22, 1, 0.36, 1] as const; // --ease-luxury
export const easeOut = [0.16, 1, 0.3, 1] as const; // --ease-out
export const easeInOut = [0.65, 0, 0.35, 1] as const; // --ease-in-out

export const staggerStep = 0.06; // --stagger-step
