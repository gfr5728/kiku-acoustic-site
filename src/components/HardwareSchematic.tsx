import { useId } from 'react';
import { SITE_COPY } from '../content/catalog';
import type { HardwareSchematicId } from '../content/catalog';

const geometry = {
  'flagship-dac': { width: 320, height: 68, style: 'dac', rack: true },
  'studio-dac': { width: 248, height: 62, style: 'dac', rack: false },
  'mini-poly': { width: 154, height: 38, style: 'portable', rack: false },
  'flagship-amp': { width: 306, height: 85, style: 'amp', rack: true },
  'studio-amp': { width: 248, height: 62, style: 'amp', rack: false },
  'reference-lpsu': { width: 248, height: 71, style: 'power', rack: false },
};

export function HardwareSchematic({ id }: { id: HardwareSchematicId }) {
  const paint = useId();
  const { width, height, style, rack } = geometry[id];
  const left = (440 - width) / 2;
  const top = 128 - height;
  const right = left + width;
  const middle = top + height / 2;
  const depth = rack ? 24 : 17;
  return (
    <svg className="hardware-schematic" viewBox="0 0 440 220" role="img" aria-label={SITE_COPY.schematic}>
      <defs>
        <linearGradient id={`${paint}-face`} x2="0" y2="1">
          <stop stopColor="var(--glass-fill)" /><stop offset="1" stopColor="var(--canvas)" />
        </linearGradient>
        <pattern id={`${paint}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="var(--glass-edge)" strokeWidth=".45" />
        </pattern>
      </defs>
      <rect x="25" y="19" width="390" height="178" fill={`url(#${paint}-grid)`} />
      <g className="schematic-dim">
        <path d={`M${left} ${top - 25} V169 M${right} ${top - 25} V169 M${left - 12} 154 H${right + 12}
          M220 25 V180 M${left - 25} ${middle} H${right + 25}`} strokeDasharray="3 4" />
        <path d={`M${left} 150 l-4 8 m4 -4 H${right} m0 -4 l-4 8 M${left - 18} ${top} V128
          m-4 0 h8 M${left - 22} ${top} h8`} />
        {[34, 406].map(x => <path key={x} d={`M${x - 5} 29 h10 m-5 -5 v10 M${x - 5} 187 h10 m-5 -5 v10`} />)}
      </g>
      <g stroke="var(--soft)" strokeWidth=".8" strokeLinejoin="round">
        <path d={`M${left} ${top} l${depth} -${depth} h${width} l-${depth} ${depth} Z`}
          fill="var(--glass-fill)" />
        <path d={`M${right} ${top} l${depth} -${depth} v${height} l-${depth} ${depth} Z`}
          fill="var(--canvas)" />
        <rect x={left} y={top} width={width} height={height} rx="3" fill={`url(#${paint}-face)`} />
        <rect x={left + 4} y={top + 4} width={width - 8} height={height - 8} rx="2" fill="none" stroke="var(--glass-edge)" />
        {[left + 16, right - 31].map(x => <path key={x} d={`M${x} 128 v5 h15 v-5`} fill="var(--glass-fill)" />)}
        {[left + 10, right - 10].flatMap(x => [top + 9, 119].map(y =>
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" fill="var(--canvas)" />))}
        {Array.from({ length: rack ? 19 : 11 }, (_, i) => {
          const x = left + width * .24 + i * width * .028;
          return <path key={i} d={`M${x} ${top - 5} l${depth - 6} -${depth - 9}`} stroke="var(--glass-rim)" />;
        })}
      </g>
      <g fill="none" stroke="var(--highlight)" strokeWidth=".85">
        {style === 'dac' && <>
          <rect x="190" y={middle - 11} width="60" height="22" rx="2" fill="var(--canvas)" />
          <path d={`M200 ${middle + 3} h9 l4 -6 4 9 5 -11 5 8 h13`} />
          {[right - 45, right - 32, right - 20].map(x => <circle key={x} cx={x} cy={middle} r="2.6" />)}
        </>}
        {style === 'amp' && <>
          {[18, 14, 11].map(r => <circle key={r} cx={right - 48} cy={middle} r={r} />)}
          <path d={`M${right - 48} ${middle - 15} v8`} />
          {[left + 38, left + 62].map(x => <circle key={x} cx={x} cy={middle} r="6.5" />)}
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${193 + i * 4.4} ${middle + 1} v-3`} opacity={.4 + i / 22} />)}
        </>}
        {style === 'power' && <>
          {[193, 247].map(x => <g key={x}><circle cx={x} cy={middle} r="17" /><circle cx={x} cy={middle} r="13" />
            <path d={`M${x - 8} ${middle} h16 m-8 -8 v16`} stroke="var(--glass-rim)" />
            <circle cx={x} cy={middle} r="2" fill="var(--highlight)" /></g>)}
        </>}
        {style === 'portable' && <>
          <rect x="199" y={middle - 4} width="20" height="8" rx="3" />
          <circle cx="236" cy={middle} r="4" /><circle cx="250" cy={middle} r="4" />
        </>}
      </g>
      <path d="M164 180h112 M164 177v6 M276 177v6 M220 177v6" stroke="var(--glass-rim)" strokeWidth=".8" />
    </svg>
  );
}
