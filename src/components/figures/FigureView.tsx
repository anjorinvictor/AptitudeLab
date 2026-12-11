import { useId } from 'react';
import type { AreaShape, Figure, Fill, Shape } from '../../types';

const INK = '#17191e';
const GREY = '#9ea2a9';

function points(list: [number, number][]) {
  return list.map(([x, y]) => `${round(x)},${round(y)}`).join(' ');
}
const round = (n: number) => Math.round(n * 100) / 100;

function regular(x: number, y: number, r: number, n: number, offsetDeg: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((offsetDeg + (360 / n) * i - 90) * Math.PI) / 180;
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
}

function AreaShapeView({ s, hatchId }: { s: AreaShape; hatchId: string }) {
  const fill = fillFor(s.fill, hatchId);
  const common = { fill, stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const };
  const transform = s.rotate ? `rotate(${s.rotate} ${s.x} ${s.y})` : undefined;
  const { x, y, size: r } = s;

  switch (s.kind) {
    case 'circle':
      return <circle cx={x} cy={y} r={r} {...common} />;
    case 'square': {
      const h = r * 0.86;
      return <rect x={x - h} y={y - h} width={h * 2} height={h * 2} transform={transform} {...common} />;
    }
    case 'diamond':
      return <polygon points={points([[x, y - r], [x + r * 0.8, y], [x, y + r], [x - r * 0.8, y]])} transform={transform} {...common} />;
    case 'triangle':
      // Centred on its centroid so rotations stay in place.
      return <polygon points={points(regular(x, y + r * 0.12, r * 1.05, 3, 0))} transform={transform} {...common} />;
    case 'polygon': {
      const n = s.sides ?? 5;
      return <polygon points={points(regular(x, y, r, n, n % 2 === 0 ? 180 / n : 0))} transform={transform} {...common} />;
    }
    case 'star': {
      const outer = regular(x, y, r, 5, 0);
      const inner = regular(x, y, r * 0.45, 5, 36);
      return <polygon points={points(outer.flatMap((p, i) => [p, inner[i]]))} transform={transform} {...common} />;
    }
    case 'cross': {
      const w = r * 0.32;
      return (
        <polygon
          points={points([
            [x - w, y - r], [x + w, y - r], [x + w, y - w], [x + r, y - w], [x + r, y + w], [x + w, y + w],
            [x + w, y + r], [x - w, y + r], [x - w, y + w], [x - r, y + w], [x - r, y - w], [x - w, y - w],
          ])}
          transform={transform}
          {...common}
        />
      );
    }
    case 'arrow': {
      const shaft = r * 0.2;
      const head = r * 0.62;
      const neck = y - r * 0.1;
      return (
        <polygon
          points={points([
            [x, y - r], [x + head, neck], [x + shaft, neck], [x + shaft, y + r],
            [x - shaft, y + r], [x - shaft, neck], [x - head, neck],
          ])}
          transform={transform}
          {...common}
        />
      );
    }
    case 'quadrant':
      return <path d={`M ${x} ${y} L ${x} ${y - r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`} transform={transform} {...common} strokeWidth={0} />;
  }
}

function fillFor(f: Fill, hatchId: string) {
  switch (f) {
    case 'solid':
      return INK;
    case 'grey':
      return GREY;
    case 'hatched':
      return `url(#${hatchId})`;
    case 'white':
      return '#ffffff';
    default:
      return 'none';
  }
}

function ShapeView({ s, hatchId }: { s: Shape; hatchId: string }) {
  if (s.kind === 'line') {
    return <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={INK} strokeWidth={s.width ?? 3} strokeLinecap="round" />;
  }
  return <AreaShapeView s={s} hatchId={hatchId} />;
}

interface Props {
  figure: Figure;
  /** Accessible name, e.g. "Figure B" or "Figure 3 of the sequence". */
  label: string;
  className?: string;
}

/** Draws an abstract-reasoning figure. Black and white, as in the printed test. */
export function FigureView({ figure, label, className = '' }: Props) {
  const hatchId = `hatch-${useId().replace(/:/g, '')}`;
  if (figure.type === 'image') {
    return <img src={figure.src} alt={figure.alt || label} className={`block h-full w-full object-contain ${className}`} />;
  }
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label} className={`block h-full w-full ${className}`}>
      <defs>
        <pattern id={hatchId} patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" className="hatch-line" />
        </pattern>
      </defs>
      {figure.shapes.map((s, i) => (
        <ShapeView key={i} s={s} hatchId={hatchId} />
      ))}
    </svg>
  );
}
