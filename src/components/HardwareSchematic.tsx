import { useId } from 'react';
import type { HardwareProduct } from '../content/catalog';

// Shared orthographic drawing. One SVG unit is one millimetre of the catalogue envelope.
export function HardwareSchematic({ product }: { product: HardwareProduct }) {
  const id = useId();
  const { widthMm: w, heightMm: h, category, schematicId } = product;
  const mini = schematicId === 'mini-poly';
  const mid = h / 2;
  const radius = Math.min(h * .33, 20);
  const fill = (part: string) => `url(#${id}-${part})`;

  return <svg className="hardware-schematic" viewBox={`0 0 ${w} ${h}`} width={w} height={h}
    aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id + '-face'} x2=".96" y2=".25">
        <stop stopColor="#252429" />
        <stop offset=".4" stopColor="#39383c" />
        <stop offset=".8" stopColor="#474545" />
        <stop offset="1" stopColor="#302e30" />
      </linearGradient>
      <linearGradient id={id + '-fall'} x2="0" y2="1">
        <stop stopColor="#08070b" stopOpacity="0" />
        <stop offset=".86" stopColor="#08070b" stopOpacity=".54" />
        <stop offset="1" stopColor="#08070b" stopOpacity=".72" />
      </linearGradient>
      <linearGradient id={id + '-cut'}>
        <stop stopColor="#655f70" />
        <stop offset=".6" stopColor="#b5ada4" />
        <stop offset=".92" stopColor="#f7dab9" />
        <stop offset="1" stopColor="#8f8479" />
      </linearGradient>
      <linearGradient id={id + '-rim'} x1="0" y1="1" x2=".86" y2="0">
        <stop stopColor="#837e84" />
        <stop offset=".32" stopColor="#222025" />
        <stop offset=".7" stopColor="#474449" />
        <stop offset="1" stopColor="#e6d8c7" />
      </linearGradient>
    </defs>
    <rect width={w} height={h} rx={mini ? 3 : 1.8} fill={fill('face')} />
    <rect width={w} height={h} rx={mini ? 3 : 1.8} fill={fill('fall')} />
    <path d={`M.7 ${h - 1}V2Q.7 .7 2 .7H${w - 2}Q${w - .7} .7 ${w - .7} 2V${h - 1}`}
      fill="none" stroke={fill('cut')} strokeWidth="1.2" />
    <path d={`M2 ${h - 2}H${w - 2}`} stroke="#aaa09a" opacity=".28" strokeWidth=".65" />
    <g fill="#0b0b0e" stroke={fill('rim')} strokeWidth="1" transform={`translate(0 ${mid})`}>
      {mini && <>
        <rect x={w * .23} y="-3" width="17" height="6" rx="2" />
        <circle cx={w * .68} r="4" />
      </>}
      {!mini && category === 'dac' && <>
        <rect x={w * .36} y="-9" width={w * .28} height="18" rx="2" stroke="#514e52" />
        <path d={`M${w * .4} 0h10l4 -3 4 6 4 -3h${w * .2 - 22}`} fill="none" stroke="#d6c7ba" />
        <path d={`M${w - 42} 0h22`} stroke="#b0a89d" />
      </>}
      {category === 'amp' && <>
        <circle cx="28" r="6" />
        <circle cx="49" r="6" />
        <g transform={`translate(${w - 36} 0)`}>
          <circle r={radius} fill={fill('face')} strokeWidth="1.5" />
          <circle r={radius - 3} fill={fill('fall')} strokeWidth=".6" />
          <path d={`M0 ${6 - radius}v5`} stroke="#ede6d9" strokeWidth="1.4" />
        </g>
      </>}
      {category === 'power' && <>
        <rect x={w * .35} y="-6" width="26" height="12" rx="1" />
        <rect x={w * .65 - 26} y="-6" width="26" height="12" rx="1" />
        <path d={`M${w / 2} -11v22`} stroke="#d7b693" />
      </>}
    </g>
  </svg>;
}
