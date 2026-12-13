// The photo plane, the optical axis and the ray integrator share CSS coordinates.
float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}
float fbm(vec2 p) {
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  return .57*noise(p) + .28*noise(m*p+3.) + .15*noise(m*m*p+9.);
}

#ifdef VOLUME
uniform int steps;
out vec4 field;
void main() {
  vec2 q = (uv*size - bevel)/unit;
  vec2 axis = normalize(vec2(.67,-1.));
  float along = dot(q,axis), across = dot(q,vec2(-axis.y,axis.x));
  float width = .021 + .16*abs(along);
  float aperture = smoothstep(-.02,.09,along) * (1.-smoothstep(.22,.64,along));
  float integral = 0.;
  if (aperture > 0. && abs(across)<width*2.8) {
    // Stop the sight ray at the sloped top surface of the aluminium.
    float depth = clamp(.50 + (.157*q.x-q.y)*2.8, .31, 1.);
    float stride = depth / float(steps);
    float z = stride*(.35 + .3*hash(gl_FragCoord.xy));
    for (int i=0; i<10; ++i) {
      if (i>=steps) break;
      vec2 radial = vec2(across, (z-.5)*.19)/width;
      float density = fbm(vec2(radial.x*1.9+z,along*4.6-z*2.+p*1.7));
      integral += exp(-dot(radial,radial)*1.53) * density * stride;
      z += stride;
    }
  }
  field = vec4(integral*aperture,0.,0.,1.);
}
#endif

#ifdef NEGATIVE
uniform sampler2D photo, volume;
uniform vec4 plate;
layout(location=0) out vec4 echo;
layout(location=1) out vec4 focused;

float specks(vec2 q, float scale, float seed) {
  vec2 g = (q+seed+vec2(.11,-.08)*p)*scale;
  vec2 i = floor(g);
  float z = hash(i+seed);
  vec2 d = (fract(g)-.12-.76*vec2(hash(i),hash(i+17.))) * unit/scale;
  float blur = 1. + 8.*abs(z-.43);
  return exp(-dot(d,d)/(blur*blur)) * .68/(blur*blur);
}

float stringY(float x, float k) {
  float t = x + k*.022;
  float ringing = sin(t*22. - k*.19) * exp(-t*t*17.);
  float pulse = sin(6.283185*smoothstep(.012,.195,p));
  return -.151*t - (.079 + .038*pulse + .012*k)*ringing - k*.006;
}

void main() {
  vec2 pixel = uv*size;
  vec2 coords = (pixel - plate.xy) / plate.zw;
  vec2 q = (pixel - bevel) / unit;
  vec3 al = texture(photo,coords).rgb;
  float vertical = smoothstep(.0,.125,coords.y)*(1.-smoothstep(.89,1.,coords.y));
  float horizontal = smoothstep(0.,.09,coords.x);
  float coverage = vertical*horizontal;
  float portrait = step(size.x,size.y);
  float boundary = mix(uv.x,uv.y,portrait);
  float voidSpace = mix(smoothstep(.12,.68,boundary), 1., opening);
  // Trace the machined silhouette in the original 1344 x 756 negative.
  // The black level of the object is independent of the surrounding paper.
  vec2 mm = coords*vec2(1344.,756.)-vec2(872.,368.);
  float roof = max(-.657*mm.x, -214.+.121*(mm.x-324.));
  float bottom = 229.+.197*mm.x;
  float outline = min(min(mm.x,mm.y-roof),bottom-mm.y);
  outline = min(outline, 17.-length(max(vec2(17.-mm.x,mm.y-bottom+17.),0.)));
  float face = smoothstep(-1.,1.,outline);
  float shadow = exp(-length((mm-vec2(184.,273.))/vec2(325.,125.))*1.35);
  float contact = smoothstep(-136.,128.,mm.x)*exp(-abs(bottom-mm.y+13.)*.021);
  vec3 onPaper = vec3(.961,.949,.922) - vec3(.44,.43,.41)*shadow - .53*contact;
  vec3 col = mix(mix(vec3(.043,.043,.055),al,coverage*voidSpace),mix(onPaper,al*1.09,face),ivory);
  float pale = (1.-face)*ivory;
  float air = texture(volume,uv).r;
  float particles = specks(q, 32., 3.7) + specks(q, 64., .32)*.45;
  col += mix(warm,vec3(.015,-.13,-.39),pale)*(air*1.18 + particles*exp(-dot(q,q)*9.));
  col += vec3(.91,.66,.4)*exp(-length(q)*14.)*.25*(1.-pale);
  col += mix(rim(),vec3(-.46,-.61,-.13),pale)*exp(-length(q*vec2(.94,1.9))*5.)*.082;
  float entry = mix(.212, .69, opening);
  float fade = smoothstep(-entry, -.046, q.x) * (1.-smoothstep(.23,.76,q.x));
  float body = max(.3,unit/1150.);
  vec3 diffuse = col, clearLine = col;
  if (fade > .0) {
    for (int i=3; i>=0; --i) {
      float k = float(i);
      float dy = abs(q.y - stringY(q.x,k)) * unit;
      float width = i==0 ? .72 + body*.33 : 1.2 + k*.73;
      float halo = exp(-dy/(6. + 2.*k));
      float ray = exp(-dy*dy/(width*width));
      vec3 lit = i==0 ? mix(vec3(1.,.90,.74),vec3(.77,.71,1.),smoothstep(.04,.23,q.x)) : rim();
      lit = mix(lit,vec3(-.59,-.67,-.31),pale);
      diffuse += fade*lit*((i==0 ? .91 : .23/k)*ray + (i==0 ? .16 : .043)*halo);
    }
    float rise = smoothstep(-.003,.003,q.x);
    float stepY = .036 - .083*rise - .018*q.x;
    float slope = 1. + 19.*(1.-smoothstep(.0,.003,abs(q.x)));
    float d = abs(q.y-stepY)*unit/slope;
    clearLine += mix(vec3(1.,.93,.82),vec3(-.64,-.66,-.63),pale)*fade*(exp(-d*d/.58) + .11*exp(-d/4.));
  }
  echo = vec4(diffuse,1.);
  focused = vec4(clearLine,1.);
}
#endif

#ifdef PRINT
uniform sampler2D negative, sharp;
vec3 glassAt(vec2 pixel) {
  vec2 g = (pixel-glass.xy)/glass.z;
  float rho = length(g);
  vec3 col = texture(negative,uv).rgb;
  float light = clamp(dot(g,vec2(.72,-.694)), -1., 1.);
  float arc = exp(-abs(rho-1.)*glass.z*.76);
  float ripple = smoothstep(.142,.198,p)*(1.-smoothstep(.197,.244,p));
  col += rim()*ripple*arc*smoothstep(-.85,.53,light)*.81;
  if (grow <= 0.) return col;
  float crescent = exp(-abs(length(g-vec2(.07,-.05))-1.014)*42.)*pow(max(light,0.),4.);
  col += mix(warm,rim(),.31)*crescent*.52*grow;
  if (rho > 1.) return col * (1.-.26*grow*exp(-(rho-1.)*13.)*max(-light,0.));

  // Intersect both spherical caps of a biconvex lens of unit clear radius.
  const float R = 1.99;
  const float eta = 1.46;
  float offset = sqrt(R*R-1.);
  vec3 C1 = vec3(0.,0.,offset), C2 = -C1;
  vec3 I = vec3(0.,0.,1.);
  vec3 front = vec3(g,offset-sqrt(R*R-rho*rho));
  vec3 N1 = normalize(front-C1);
  vec3 through = refract(I,N1,1./eta);
  vec3 oc = front-C2;
  float b = dot(oc,through);
  float distanceInside = -b+sqrt(max(0.,b*b-dot(oc,oc)+R*R));
  vec3 rear = front + distanceInside*through;
  vec3 N2 = normalize(C2-rear);
  vec3 exitRay = refract(through,N2,eta);
  vec2 hit = rear.xy + exitRay.xy * ((.72-rear.z)/max(.08,exitRay.z));
  vec2 sampleUV = (glass.xy+hit*glass.z)/size;
  vec3 centre = texture(sharp,sampleUV).rgb;
  if (rho>.84) {
    vec2 dispersion = g * (1.45 * smoothstep(.84,1.,rho)) / size;
    centre.r = texture(sharp,sampleUV+dispersion).r;
    centre.b = texture(sharp,sampleUV-dispersion).b;
  }
  float cosine = clamp(dot(-through,N2),0.,1.);
  float fresnel = .035+.965*pow(1.-cosine,5.);
  float edge = smoothstep(.87,1.,rho);
  float catchLight = pow(abs(light),7.);
  float line = exp(-abs(rho-.971)*175.);
  vec3 reflection = mix(rim(),vec3(1.,.94,.82),pow(max(light,0.),3.));
  centre *= 1.08 - .51*edge - ivory*(.12+.24*edge);
  centre += reflection * (fresnel + .44*edge + .32*line)*(.37+.91*catchLight);
  centre += vec3(.79,.70,.54)*pow(max(light,0.),6.)*exp(-abs(rho-.925)*32.)*.48;
  centre += reflection*arc*(.64+.45*catchLight);
  return mix(col,centre,smoothstep(.0,.84,grow)*smoothstep(0.,1.,(1.-rho)*glass.z));
}
#endif
