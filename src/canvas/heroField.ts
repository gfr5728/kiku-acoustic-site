import { clamp, finePointer, mountCanvas, reducedMotion } from './frameClock';

const harmonics = [.28, .22, .17, .14, .11, .08].map((weight, j) => {
  const theta = j * Math.PI / 6 - Math.PI / 3;
  return { weight, x: Math.cos(theta), y: Math.sin(theta), spatial: 1.7 + .29 * j, temporal: .10 + .025 * j, phase: .5 * j };
});

export function startHeroField(canvas: HTMLCanvasElement, surface: HTMLElement) {
  const target = { x: 0, y: 0 };
  const position = { x: 0, y: 0 };
  const velocity = { x: 0, y: 0 };
  let time = 0;

  const drawing = mountCanvas(canvas, ({ ctx, width, height, dt, colors }) => {
    const length = Math.min(width, height);
    time += dt;
    for (const axis of ['x', 'y'] as const) {
      if (reducedMotion.matches || !finePointer.matches) {
        position[axis] = velocity[axis] = target[axis] = 0;
      }
      velocity[axis] += dt * (120 * (target[axis] - position[axis]) - 20 * velocity[axis]);
      position[axis] += dt * velocity[axis];
    }
    const lines = width < 700 ? 17 : 31;
    const segments = width < 700 ? 64 : 128;
    const projected = harmonics.map(h => h.x * position.x + h.y * position.y);
    ctx.lineWidth = 1;
    for (let i = 0; i < lines; i++) {
      const fraction = i / (lines - 1);
      const y0 = height * (.16 + .69 * fraction);
      const qy = (y0 - height / 2) / length;
      ctx.beginPath();
      for (let m = 0; m <= segments; m++) {
        const x = m * width / segments;
        const qx = (x - width / 2) / length;
        const influence = .85 * Math.exp(-((qx - position.x) ** 2 + (qy - position.y) ** 2) / .10);
        let field = 0;
        for (let j = 0; j < harmonics.length; j++) {
          const h = harmonics[j];
          field += h.weight * Math.sin(2 * Math.PI * (h.spatial * (h.x * qx + h.y * qy) - h.temporal * time) + h.phase + influence * projected[j]);
        }
        const y = y0 + .07 * length * field * Math.sin(Math.PI * m / segments);
        if (m === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = .1 + .26 * Math.sin(Math.PI * fraction);
      ctx.strokeStyle = colors.accent;
      ctx.strokeStyle = `color-mix(in srgb, ${colors.accent} ${100 * (1 - fraction)}%, ${colors.highlight})`;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });

  function move(event: PointerEvent) {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    const length = Math.min(rect.width, rect.height);
    target.x = clamp((event.clientX - rect.left - rect.width / 2) / length, -.5, .5);
    target.y = clamp((event.clientY - rect.top - rect.height / 2) / length, -.5, .5);
  }
  function leave() {
    target.x = target.y = 0;
  }
  surface.addEventListener('pointermove', move);
  surface.addEventListener('pointerleave', leave);
  return () => {
    surface.removeEventListener('pointermove', move);
    surface.removeEventListener('pointerleave', leave);
    drawing?.dispose();
  };
}
