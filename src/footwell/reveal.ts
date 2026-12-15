export type RevealPhase = 'dashboard' | 'pulling' | 'returning' | 'opening' | 'footwell' | 'closing';

/** Decides whether a new footer touch can claim a pull from the mounted scroll view. */
export function canLift(viewport: number, content: number, footer: number, scrollY: number, scrolling: boolean): boolean {
  'worklet';
  return !scrolling && footer > 0 && footer <= viewport && content >= footer
    && Math.abs(Math.max(0, content - viewport) - scrollY) <= 1;
}

/** Evaluates the net upward travel and release velocity before visual resistance. */
export function opensFootwell(up: number, upwardVelocity: number, viewport: number, canceled: boolean): boolean {
  'worklet';
  if (canceled || viewport <= 0) {
    return false;
  }
  const travel = up / viewport;
  return travel >= 0.5 || (travel >= 0.25 && upwardVelocity >= 1500);
}

/** Gives a half-height pull a quarter-height peek with increasing resistance. */
export function resistedLift(up: number, viewport: number): number {
  'worklet';
  const travel = Math.max(0, up / viewport);
  return (0.75 * travel) / (1 + travel);
}

/** Chooses the settled state when an interruption removes the animation. */
export function settledPhase(phase: RevealPhase): 'dashboard' | 'footwell' {
  'worklet';
  return phase === 'opening' || phase === 'footwell' ? 'footwell' : 'dashboard';
}

/** Routes Android Back to navigation or to one footwell action. */
export function backAction(phase: RevealPhase): 'navigate' | 'cancel' | 'close' | 'consume' {
  'worklet';
  switch (phase) {
    case 'dashboard': return 'navigate';
    case 'pulling': return 'cancel';
    case 'opening':
    case 'footwell': return 'close';
    case 'returning':
    case 'closing': return 'consume';
  }
}
