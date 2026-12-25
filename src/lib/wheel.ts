/** A point on a circle around 0,0. Angles run clockwise in degrees and start at the top. */
export function pointAt(angle: number, radius: number): { x: number; y: number } {
  const radians = (angle * Math.PI) / 180;
  const round = (value: number) => Math.round(value * 100) / 100 + 0;
  return { x: round(radius * Math.sin(radians)), y: round(-radius * Math.cos(radians)) };
}

/** The SVG path of one slice of a wheel with this many equal slices. */
export function slicePath(index: number, count: number, radius: number): string {
  const size = 360 / count;
  const from = pointAt(index * size, radius);
  const to = pointAt((index + 1) * size, radius);
  const large = size > 180 ? 1 : 0;
  return `M0 0L${from.x} ${from.y}A${radius} ${radius} 0 ${large} 1 ${to.x} ${to.y}Z`;
}

export function sliceMiddle(index: number, count: number): number {
  return ((index + 0.5) * 360) / count;
}

/** How far to turn the wheel so that the middle of a slice ends up under the pointer on top. */
export function landingAngle(index: number, count: number, turns = 0): number {
  return turns * 360 + 360 - sliceMiddle(index, count);
}
