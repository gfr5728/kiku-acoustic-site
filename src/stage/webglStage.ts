import optics from './optics.glsl?raw';
import metal from './metal.glsl?raw';
import { closingShot, resize, surface } from './photography';
import type { Renderer, Scene } from './cinemaState';

const vertex = `#version 300 es
out vec2 uv;
uniform bool present;
void main() {
  vec2 v = vec2(gl_VertexID==1 ? 2. : 0., gl_VertexID==2 ? 2. : 0.);
  uv = present ? vec2(v.x, 1.-v.y) : v;
  gl_Position = vec4(v*2.-1.,0.,1.);
}`;

const header = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
uniform vec2 size, bevel;
uniform vec4 shot;
uniform vec3 glass;
uniform float p, ivory;
#define unit min(size.x,size.y)
#define opening shot.x
#define grow shot.y
#define metal shot.w
const vec3 warm = vec3(.898,.722,.529);
vec3 rim() { return mix(vec3(.616,.525,.969),vec3(.404,.31,.761),ivory); }
vec3 background() { return mix(vec3(11.,11.,14.),vec3(245.,242.,235.),ivory)/255.; }
`;

export function createWebGLStage(canvas: HTMLCanvasElement, lost: () => void): Renderer {
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  });
  if (!gl) throw Error('WebGL2 unavailable');
  function contextLost(event: Event) {
    event.preventDefault();
    lost();
  }
  const resources: (() => void)[] = [];
  const dispose = () => {
    canvas.removeEventListener('webglcontextlost', contextLost);
    while (resources.length) resources.pop()!();
  };
  function shader(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    resources.push(() => gl!.deleteShader(shader));
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw Error(gl!.getShaderInfoLog(shader) || 'GLSL');
    return shader;
  }
  function program(pass: string, samplers: Record<string, number>) {
    const id = gl!.createProgram()!;
    resources.push(() => gl!.deleteProgram(id));
    gl!.attachShader(id, shader(gl!.VERTEX_SHADER, vertex));
    gl!.attachShader(id, shader(gl!.FRAGMENT_SHADER, header + '#define ' + pass + '\n' + optics + (pass === 'PRINT' ? metal : '')));
    gl!.linkProgram(id);
    if (!gl!.getProgramParameter(id, gl!.LINK_STATUS)) throw Error(gl!.getProgramInfoLog(id) || 'GLSL link');
    gl!.useProgram(id);
    const locations = new Map<string, WebGLUniformLocation | null>();
    const loc = (name: string) => {
      if (!locations.has(name)) locations.set(name, gl!.getUniformLocation(id, name));
      return locations.get(name)!;
    };
    for (const [name, unit] of Object.entries(samplers)) gl!.uniform1i(loc(name), unit);
    gl!.uniform1i(loc('present'), Number(pass === 'PRINT'));
    return (s: Scene) => {
      gl!.useProgram(id);
      gl!.uniform2f(loc('size'), s.w, s.h);
      gl!.uniform2f(loc('bevel'), s.bevelX, s.bevelY);
      gl!.uniform4fv(loc('plate'), s.plate);
      gl!.uniform4f(loc('shot'), s.opening, s.grow, s.push, s.metal);
      gl!.uniform1f(loc('p'), s.p);
      gl!.uniform1f(loc('ivory'), s.paper);
      gl!.uniform3f(loc('glass'), s.lens.x, s.lens.y, s.lens.r);
      gl!.uniform4f(loc('iron'), s.tx, s.ty, s.rad, s.tilt);
      gl!.uniform4f(loc('lift'), s.depth, s.glide, s.rise, s.dial);
      return loc;
    };
  }

  try {
    const volume = program('VOLUME', {});
    const negative = program('NEGATIVE', { photo: 0, volume: 1 });
    const print = program('PRINT', { negative: 2, sharp: 3, lastShot: 4 });
    const textures = Array.from({ length: 5 }, (_, i) => {
      const tex = gl.createTexture()!;
      resources.push(() => gl.deleteTexture(tex));
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      return tex;
    });
    function target(units: number[]) {
      const fbo = gl!.createFramebuffer()!;
      resources.push(() => gl!.deleteFramebuffer(fbo));
      let width = 0, height = 0;
      return (w: number, h: number) => {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
        if (width !== w || height !== h) {
          width = w;
          height = h;
          const buffers = units.map((unit, i) => {
            gl!.activeTexture(gl!.TEXTURE0 + unit);
            gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, w, h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
            const attachment = gl!.COLOR_ATTACHMENT0 + i;
            gl!.framebufferTexture2D(gl!.FRAMEBUFFER, attachment, gl!.TEXTURE_2D, textures[unit], 0);
            return attachment;
          });
          gl!.drawBuffers(buffers);
          if (gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) !== gl!.FRAMEBUFFER_COMPLETE) throw Error('Incomplete target');
        }
        gl!.viewport(0, 0, w, h);
      };
    }

    const mist = target([1]), scenes = target([2, 3]);
    const closing = surface();
    let bevel: HTMLImageElement | undefined;
    let previous = 0, slow = 0, steps = 9, fieldScale = .5;
    let plateKey = '';
    canvas.addEventListener('webglcontextlost', contextLost);
    return {
      draw(s, plates, dpr) {
        const width = Math.round(s.w * dpr), height = Math.round(s.h * dpr);
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const now = performance.now();
        const interval = now - previous;
        previous = now;
        if (interval > 23 && interval < 120) slow++;
        else slow = Math.max(0, slow - 1);
        if (slow > 9) {
          if (steps > 5) steps -= 2;
          else fieldScale = .32;
          slow = 0;
        }

        // A horizontal drag at a fixed camera position only needs the optical pass.
        const key = [width, height, s.p, s.paper, s.bevelX, s.bevelY].join('/');
        if (s.metal < 1 && (plateKey !== key || bevel !== plates.a)) {
          if (plates.a && plates.a !== bevel) {
            bevel = plates.a;
            gl.activeTexture(gl.TEXTURE0);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bevel);
          }
          plateKey = key;
          mist(Math.max(1, Math.round(width * fieldScale)), Math.max(1, Math.round(height * fieldScale)));
          gl.uniform1i(volume(s)('steps'), steps);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          scenes(width, height);
          negative(s);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        if (s.dial > 0) {
          resize(closing, s, dpr);
          closingShot(closing, s, plates, dpr);
          gl.activeTexture(gl.TEXTURE4);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, closing.canvas);
        }
        gl.viewport(0, 0, width, height);
        print(s);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose,
    };
  } catch (e) {
    dispose();
    throw e;
  }
}
