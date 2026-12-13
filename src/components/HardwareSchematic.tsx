import { useId } from 'react';
import { SITE_COPY } from '../content/catalog';
import type { HardwareProduct } from '../content/catalog';

export function HardwareSchematic({ product, elevation = false }: {
  product: HardwareProduct;
  elevation?: boolean;
}) {
  const paint = useId();
  const { widthMm: width, heightMm: height, schematicId, category } = product;
  const portable = schematicId === 'mini-poly';
  const mid = height / 2;
  const depth = portable ? 10 : 19;
  const knob = width - 36;
  const knobRadius = Math.min(height * .33, 20);

  return (
    <svg className="hardware-schematic"
      viewBox={elevation ? `0 0 ${width} ${height}` : `-31 -${depth + 26} ${width + 75} ${height + depth + 68}`}
      role={elevation ? undefined : 'img'} aria-hidden={elevation || undefined}
      aria-label={elevation ? undefined : `${SITE_COPY.schematicCaption}，${width} × ${height} mm`}>
      <defs>
        <linearGradient id={paint} x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--canvas)" />
        </linearGradient>
      </defs>
      {!elevation && (
        <g fill="none" stroke="var(--silver)" strokeWidth=".85">
          <path d={`M0 0 l${depth} -${depth} h${width} l-${depth} ${depth} Z`} fill="var(--surface)" />
          <path d={`M${width} 0 l${depth} -${depth} v${height} l-${depth} ${depth} Z`} fill="var(--canvas)" />
          <path className="schematic-dim" d={`M0 ${height + 5} v16 M${width} ${height + 5} v16
            M-4 ${height + 15} H${width + 4} M-20 0 h14 M-20 ${height} h14 M-15 -4 V${height + 4}`} />
          <text x={width / 2} y={height + 33} fill="var(--muted)" stroke="none" textAnchor="middle"
            fontSize="10">{width} mm</text>
          <text transform={`translate(-21 ${mid}) rotate(-90)`} fill="var(--muted)" stroke="none"
            textAnchor="middle" fontSize="10">{height} mm</text>
        </g>
      )}
      <rect x=".6" y=".6" width={width - 1.2} height={height - 1.2} rx={portable ? 3 : 2}
        fill={`url(#${paint})`} stroke="var(--silver)" strokeWidth="1.2" />
      <path d={`M4 4 H${width - 4} M4 ${height - 4} H${width - 4}`}
        fill="none" stroke="var(--border)" />
      <g fill="none" stroke="var(--silver)" strokeWidth="1.25">
        {portable && <>
          <rect x={width * .23} y={mid - 3} width="17" height="6" rx="2" />
          <circle cx={width * .68} cy={mid} r="4" />
        </>}
        {!portable && category === 'dac' && <>
          <rect x={width * .36} y={mid - 9} width={width * .28} height="18" rx="2" fill="var(--canvas)" />
          <path d={`M${width * .40} ${mid} h10 l4 -3 4 6 4 -3 h${width * .2 - 22}`} stroke="var(--accent)" />
          <path d={`M${width - 42} ${mid} h22`} />
        </>}
        {category === 'amp' && <>
          <circle cx={knob} cy={mid} r={knobRadius} />
          <circle cx={knob} cy={mid} r={knobRadius - 4} />
          <path d={`M${knob} ${mid - knobRadius + 6} v6`} stroke="var(--accent)" />
          <circle cx="28" cy={mid} r="6" />
          <circle cx="49" cy={mid} r="6" />
        </>}
        {category === 'power' && <>
          <rect x={width * .35} y={mid - 6} width="26" height="12" rx="1" />
          <rect x={width * .65 - 26} y={mid - 6} width="26" height="12" rx="1" />
          <path d={`M${width / 2} ${mid - 11} v22`} stroke="var(--accent)" />
        </>}
      </g>
    </svg>
  );
}
