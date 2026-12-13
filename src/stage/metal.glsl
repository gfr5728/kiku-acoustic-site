uniform vec4 iron; // centre, radius, tilt
uniform vec4 lift; // extruded depth, camera travel, return, dial mix
uniform sampler2D lastShot;

// Two elongated softboxes reflected in a brushed, tangentially wound surface.
float anisotropic(vec3 n, vec3 T, vec3 L, float roughness) {
  vec3 H = normalize(L+vec3(0.,0.,1.));
  vec3 B = normalize(cross(n,T));
  vec2 a = vec2(dot(H,T)*3., dot(H,B)/roughness);
  return exp(-dot(a,a) / max(.03,dot(H,n)*dot(H,n)));
}

vec3 toroid(vec3 base, vec2 q, float tilt, float height, float seed) {
  vec2 top = vec2(q.x,q.y/tilt);
  float d = length(top);
  float r = iron.z;
  float grain = hash(floor(q*1700.))-.5;
  vec2 side = vec2(q.x,max(q.y-height,0.)/tilt);
  float slab = q.y>0. ? length(side) : d;
  float occ = length(vec2(q.x+.065,(q.y-height-.04)/tilt));
  base *= .30+.70*smoothstep(.74,1.32,occ);
  if (slab>1. || (d<.345 && length(vec2(q.x,(q.y-height)/tilt))<.345)) return base;
  float sideY = sqrt(max(0.,1.-q.x*q.x));
  vec3 result;
  vec3 silver = vec3(.89,.85,.81);
  vec3 copper = vec3(.97,.625,.39);
  float weave = 1.-smoothstep(.64,.716,p);
  if (d>1. || d<.345) {
    bool inside = d<.345;
    float u = inside ? q.x/.345 : q.x;
    float a = asin(clamp(u,-1.,1.));
    float z = inside ? q.y+tilt*sqrt(max(0.,.345*.345-q.x*q.x)) : q.y-sideY*tilt;
    z /= max(height,.001);
    float braid = fract(a*11.46+seed);
    float shine = pow(max(.0,cos(a-.44)),14.);
    float seam = smoothstep(.0,.145,braid)*(1.-smoothstep(.92,1.,braid));
    result = mix(silver,copper,.38) * (.14+.33*shine+.07*cos(a*7.))* (.49+.51*seam);
    result += vec3(.96,.74,.51)*.18*exp(-abs(z-.15)*80.);
    result *= .9-.68*smoothstep(.13,.95,z);
    result *= .875+.09*cos(a*648.);
    if (inside) result *= .43;
  } else {
    vec2 radial = top/d;
    float a = atan(top.y,top.x);
    float bright = dot(radial,vec2(.72,-.694));
    float groove = fract(a * 11.459 + seed);
    float bands = smoothstep(.0,.105,groove)*(1.-smoothstep(.945,1.,groove));
    float bristle = cos(a*648.+4.*d);
    float roll = smoothstep(.82,1.,d)-1.+smoothstep(.345,.46,d);
    vec3 N = normalize(vec3(radial*roll*1.56,1.));
    vec3 T = vec3(-radial.y,radial.x,0.);
    float spec = anisotropic(N,T,normalize(vec3(.65,-.74,.49)),mix(.115,.34,metal));
    float lite = pow(abs(bright),5.);
    float turned = cos((d-.35)*mix(94.,1730.,lift.z));
    float wrap = (.68+.34*bands+.032*bristle)*(.93+.035*turned);
    float stripe = smoothstep(.53,.535,d)*(1.-smoothstep(.56,.57,d));
    float radialGroove = exp(-abs(d-.608)*205.)+exp(-abs(d-.65)*205.);
    float textureValue = mix(.9+.067*turned,wrap, weave);
    vec3 material = mix(silver,copper,.44*weave);
    result = material * (.168+.214*lite+.087*bright+.29*spec) * textureValue;
    result += material * .21*spec + silver * .2*max(0.,1.-groove*18.)*weave;
    result *= (1.-.46*stripe*weave-.49*radialGroove) * (1.-.64*abs(roll));
    result += mix(warm,rim(),.23)*(.16+.8*lite)*exp(-abs(d-.982)*155.);
    result += silver * (.22+.48*lite)*exp(-abs(d-.366)*174.);
    result += warm*.066*exp(-abs(d-.57)*310.);
    result += vec3(.09,.071,.064)*smoothstep(.64,.716,p);
  }
  return mix(base,result + grain*.045, smoothstep(0.,1.,(1.-slab)*r));
}

vec3 arm(vec3 base, vec2 q, float side, float depth) {
  float z = (q.y-.62)/(1.22+lift.z*1.7);
  float u = q.x-side*(.387+.203*z);
  float width = .237+.024*z;
  float edge = abs(u)-width;
  float dist = max(edge, max(-z,z-1.));
  float shadow = max(abs(u+.093)-width, max(.02-z,z-1.-depth*.29));
  base *= .29+.71*smoothstep(-.01,.154,shadow);
  // Thick front fascia and side facets below the milled plane.
  if (edge<.016 && z>=0. && z<1.+depth*.24)
    base = vec3(.073,.068,.067)*(.93+.32*u);
  if (dist>.0) return base;
  float brush = hash(vec2(floor(u*1900.),floor(z*18.)));
  float facet = 1.-smoothstep(-.025,-.019,dist);
  float spec = anisotropic(normalize(vec3(sign(u)*facet*.77,0.,1.)),vec3(0.,1.,0.),
    normalize(vec3(.88,-.21,.46)),.21);
  float key = exp(-abs(u-.163)*4.8);
  vec3 metalFace = vec3(.165,.16,.16)*(.66+.73*key+.12*brush);
  metalFace += vec3(.43,.4,.36)*facet*(.18+spec+.31*u);
  metalFace += vec3(.24,.22,.2)*exp(-abs(dist+.009)*322.);
  metalFace *= .78+.22*cos(3.7*z);
  metalFace += warm*.138*key*exp(-pow(abs(z-lift.y*.7)*3.,2.));
  metalFace *= 1.-.48*exp(-abs(abs(u)-.151)*235.);
  return metalFace;
}

vec3 foundry(vec2 pixel) {
  vec2 q = (pixel-iron.xy)/iron.z;
  float tilt = iron.w;
  float height = lift.x/iron.z;
  vec2 centre = q-vec2(1.115,.68);
  float falloff = exp(-dot(centre,centre)*.19);
  vec3 stage = background()+mix(vec3(.135,.119,.105),vec3(-.24,-.222,-.209),ivory)*falloff;
  stage += (hash(pixel)-.5)*.022;
  float travel = smoothstep(.503,.573,p);
  float spacing = 2.23+.65*lift.z;
  for (int i=1;i>=0;--i) {
    vec2 local = q-vec2(spacing*float(i),0.);
    vec2 trail = local - vec2(0.,.94);
    stage += warm*exp(-trail.x*trail.x*7.-trail.y*trail.y*.92)*.236*travel;
    vec3 ribs = arm(stage,local,-1.,height);
    ribs = arm(ribs,local,1.,height);
    stage = mix(stage,ribs,travel);
    stage = toroid(stage,local,tilt,height,float(i)*.43);
  }
  return stage;
}

out vec4 result;
void main() {
  vec2 pixel = uv * size;
  vec3 light = vec3(0.);
  if (metal < 1.) light = glassAt(pixel);
  if (metal > 0. && lift.w < 1.) {
    float d = length((pixel-iron.xy)/iron.z);
    // The bright arc takes on metal first. The rest follows around the annulus.
    float bind = smoothstep(.0,.99,metal + metal*(1.-metal)*2.1*exp(-abs(d-.92)*8.));
    light = mix(light,foundry(pixel),bind);
  }
  if (lift.w>0.) {
    float d = length((pixel-iron.xy)/iron.z);
    float cut = smoothstep(0.,1.,lift.w + lift.w*(1.-lift.w)*1.8*cos(3.14159*d));
    light = mix(light,texture(lastShot,uv).rgb,cut);
  }
  // Roll off the arc and bevel before clipping. Reserve the last highlights
  // for the leather, which is graded separately in the photographic pass.
  float ceiling = mix(.946,.962,ivory);
  vec3 peak = max(light-.76,0.);
  vec3 rolled = min(light,vec3(.76)) + (ceiling-.76)*(1.-exp(-peak/(ceiling-.76)));
  light = mix(light, mix(rolled,min(light,vec3(ceiling)),ivory),1.-lift.w);
  result = vec4(light,1.);
}
