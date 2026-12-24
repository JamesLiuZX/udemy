// The picture of a stage: light, shadow and paint. ../stage3d.js is the part you talk to; this file only draws.
//
// One WebGL context serves every stage on the page (Chrome drops contexts after sixteen, and shaders compile only once).
// The studio renders on a CPU, so a frame is built from cheap steps and unchanged steps are kept:
//   1  the key light's depth map                                                          only when something moved
//   2  the floor: every shape is flattened on it once per light sample (48 across the softbox, 32 across the sky) and the
//      samples are averaged, which gives true penumbras, contact shadows and a hint of bounced colour   only when something moved
//   3  depth and normals at half size, from them soft shadow and occlusion on the objects, then a blur that respects edges
//   4  the picture, 4x multisampled, one light shader for every finish
//   5  a copy into the stage's own canvas that waits for the GPU, so a screenshot never catches half a frame
import * as THREE from 'three';

const { Vector2: V2, Vector3: V3, Vector4: V4, Matrix4: M4 } = THREE;
const COLS = 8, RK = 6, RD = 4, NK = COLS * RK, ND = COLS * RD, KT = 384, DT = 256;      // light samples (key, sky) and the size of a tile in their two atlases
export const QUALITY = {
  draft: { scale: 0.5, ks: 8, ao: 6, key: KT / 2 },             // half-size picture, coarser shadows: for timing a move
  film: { scale: 1, ks: 16, ao: 11, key: KT },
  still: { scale: 2, ks: 24, ao: 16, key: KT * 1.5 },           // drawn at twice the size and shrunk: thumbnails and covers, about four times the cost
};

// ------------------------------------------------------------------ shaders
const PLACE = `
attribute vec4 aCol; uniform vec3 uPal[4];
#ifdef USE_INSTANCING
vec4 inst(vec4 p){ return instanceMatrix*p; }
vec3 instN(vec3 n){ mat3 m = mat3(instanceMatrix); return m*(n/vec3(dot(m[0],m[0]), dot(m[1],m[1]), dot(m[2],m[2]))); }
#else
vec4 inst(vec4 p){ return p; }
vec3 instN(vec3 n){ return n; }
#endif
`;
const PAINT_V = PLACE + `
varying vec3 vW, vN, vO, vC; varying vec2 vUv; varying float vF;
void main(){
  vec4 w = modelMatrix*inst(vec4(position, 1.)); vW = w.xyz; vN = (vec4(normalMatrix*instN(normal), 0.)*viewMatrix).xyz; vUv = uv; vO = position;
  #ifdef USE_INSTANCING
    vO += instanceMatrix[3].xyz*1.7;
  #endif
  float c = mod(aCol.a, 2.); vF = floor(aCol.a*.5 + .01); vC = c > .5 ? aCol.rgb : uPal[int(aCol.r + .5)];
  #ifdef USE_INSTANCING_COLOR
    if (c < .5 && aCol.r < .5) vC = instanceColor;
  #endif
  gl_Position = projectionMatrix*viewMatrix*w;
}`;
const LIGHT = `
uniform vec3 uL, uKey, uSky, uBounce, uRim, uRimD, uBg; uniform vec4 uFill; uniform float uSoft, uTan; uniform vec4 uReg; uniform sampler2D tFloorK, tFloorD, tFloorE;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 enc(vec3 c){ c = max(c, 0.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
// Light that reaches the floor, 1 in the open. rgb, so that a red box warms the floor beside it.
vec3 floorLight(vec2 xz){ vec2 q = (xz - uReg.xy)/uReg.z; float m = 1. - smoothstep(.82, .99, max(abs(q.x), abs(q.y))); if (m <= 0.) return vec3(1.); vec2 u = q*.5 + .5;
  vec4 e = texture2D(tFloorE, u); vec3 w = 1. - e.rgb, o = 1. - texture2D(tFloorD, u).rgb; float t = max(w.r, max(w.g, w.b)), far = smoothstep(.10, .28, e.a/max(t, .004)*uReg.w/uReg.z)*(1. - smoothstep(.10, .34, t));
  o = mix(o, w*smoothstep(.0, .05, t), far);                     // the sky's shadow is sharp near a thing and under flat ones; far from tall ones it is a wide blur, or 32 samples would show as clouds
  return mix(vec3(1.), uKey*uL.y*texture2D(tFloorK, u).r + (1. - uKey*uL.y)*(1. - o), m); }`;
const PAINT_F = `
precision highp sampler3D;
varying vec3 vW, vN, vO, vC; varying vec2 vUv; varying float vF;
uniform sampler2D tVis, tLamp, tBehind; uniform sampler3D tGrain; uniform float uVisK, uUnit, uDim, uSpec, uOpacity;
#ifdef MAP
uniform sampler2D tMap;
#endif
#ifdef RELIEF
uniform sampler2D tRelief; uniform float uRelief; uniform vec4 uInlay;
#endif
${LIGHT}
//                 clay  paint metal paper screen wood  wood  wood
const float ROUGH[8] = float[8](.72, .40, .40, .92, .30, .55, .55, .55);
const float F0[8]    = float[8](.030,.045,.0,  .02, .03, .04, .04, .04);
const float BUMP[8]  = float[8](.070,.018,.022,.05, .0,  .04, .04, .04);
const float MOTT[8]  = float[8](.050,.018,.030,.03, .0,  .20, .20, .20);
vec2 vis(float d){                                              // soft shadow and occlusion from the half-size pass, taking only neighbours at this depth
  vec2 p = gl_FragCoord.xy*uVisK - .5, f = fract(p); ivec2 i = ivec2(floor(p)); vec4 a = texelFetch(tVis, i, 0), b = texelFetch(tVis, i + ivec2(1,0), 0), c = texelFetch(tVis, i + ivec2(0,1), 0), e = texelFetch(tVis, i + ivec2(1,1), 0);
  vec4 w = vec4((1.-f.x)*(1.-f.y), f.x*(1.-f.y), (1.-f.x)*f.y, f.x*f.y) + .01; w *= exp(-abs(vec4(a.b, b.b, c.b, e.b) - d)*(90./d)); float s = w.x + w.y + w.z + w.w; if (s < 1e-4) return vec2(1.); return (a.rg*w.x + b.rg*w.y + c.rg*w.z + e.rg*w.w)/s; }
vec3 room(vec3 r, float k){                                     // what a surface reflects: pale floor, darker horizon, bright ceiling and the softbox
  float up = smoothstep(-.10 - k*.8, .22 + k*.9, r.y); vec3 c = mix(uBounce*.9, uSky*1.7, up)*(1. - .42*(1. - k*.6)*exp(-r.y*r.y*22.)); return c + uKey*1.5*smoothstep(cos(.42 + k*.75), cos(max(.0, .30 - k*.28)), dot(r, uL)); }
// What is fading dissolves into the picture of everything that stays (tBehind), so it leaves no pale cut-out over the floor, over other things or over a drawing behind the set.
// A ghost lets solid things show through (alpha 1), but not the shadows on the floor (a veil, alpha below 1): those come through only at the very end.
vec4 leave(vec3 c, float al){ vec4 o = vec4(c, 1.); if (uDim > 0.) { vec4 b = texelFetch(tBehind, ivec2(gl_FragCoord.xy), 0); b *= mix(smoothstep(.75, 1., b.a), 1., smoothstep(.72, 1., uDim)); o = mix(o, b, enc(vec3(uDim)).r); } return o*al; }
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N; int f = int(vF + .5); vec3 alb = vC; float shade = 1., al = uOpacity;
  #ifdef MAP
    vec4 m = texture2D(tMap, vUv);
    #ifdef COAT
      alb = mix(alb, m.rgb, m.a);                               // a drawing on a solid thing: its own paint shows where the drawing is clear
    #else
    al *= m.a;
    #ifdef PREMUL
      vec3 q0 = min(m.rgb/max(m.a, .004), 1.); alb = mix(q0/12.92, pow((q0 + .055)/1.055, vec3(2.4)), step(.04045, q0));      // filtered while still premultiplied, so lettering has no dark fringe
    #elif !defined(MASK)
      alb = m.rgb;
    #endif
    #endif
  #endif
  #ifdef UNLIT
    gl_FragColor = leave(enc(alb), al); return;
  #endif
  if (f == 4) { vec3 c = alb*1.0 + room(reflect(-V, N), .1)*.02; gl_FragColor = leave(enc(c), al); return; }
  vec3 q = vO/uUnit; if (f == 5) q *= vec3(.10, 1.7, 1.7); if (f == 6) q *= vec3(1.7, .10, 1.7); if (f == 7) q *= vec3(1.7, 1.7, .10);
  vec4 g1 = texture(tGrain, q*1.45)*2. - 1., g2 = texture(tGrain, q*.17 + .3)*2. - 1.;
  #ifdef RELIEF
    vec4 e = texture2D(tRelief, vUv); vec3 px = dFdx(vW), py = dFdy(vW); vec2 ux = dFdx(vUv), uy = dFdy(vUv); vec3 T = px*uy.y - py*ux.y, B = py*ux.x - px*uy.x; float dt = ux.x*uy.y - ux.y*uy.x; vec2 sl = (e.rg*2. - 1. - .0039)*uRelief;
    if (abs(dt) > 1e-14 && dot(T, T) > 1e-20) { float sg = sign(dt); N = normalize(N + normalize(T)*sg*sl.x + normalize(B)*sg*sl.y); shade = mix(1., e.b, min(1., uRelief)); alb = mix(alb, uInlay.rgb, uInlay.a*e.a); }
  #endif
  N = normalize(N + (g1.xyz + g2.xyz*.18)*BUMP[f]); alb *= 1. + (g1.a*.45 + g2.a*.75)*MOTT[f];
  float d = 1./gl_FragCoord.w; vec2 v = vis(d); float ao = v.y*shade, nl = dot(N, uL), nv = max(dot(N, V), 1e-3);
  float dif = nl > uSoft ? nl : nl > -uSoft ? (nl + uSoft)*(nl + uSoft)/(4.*uSoft) : 0.;
  // The floor is a lamp too: look up how brightly it is lit just in front of this point.
  vec3 fl = uBounce*texture2D(tLamp, clamp((vW.xz + N.xz*max(vW.y, 0.)*1.1 - uReg.xy)/uReg.z*.5 + .5, 0., 1.)).rgb, amb = mix(fl, uSky, N.y*.5 + .5) + uRim*pow(max(dot(N, uRimD), 0.), 1.5) + uFill.w*max(dot(N, uFill.xyz), 0.);
  vec3 a3 = max(vec3(ao), ((ao*(2.0404*alb - .3324) + (-4.7951*alb + .6417))*ao + (2.7552*alb + .6903))*ao);   // occluded paint keeps its colour (Jimenez)
  float k = ROUGH[f], key = v.x; vec3 R = reflect(-V, N), c;
  if (f == 2) { float fr = pow(1. - nv, 5.); vec3 F = alb + (1. - alb)*fr*.5; float so = clamp(pow(nv + ao, 1.4) - 1. + ao, 0., 1.); c = F*(room(R, k)*so*.62*(.45 + .55*key)) + alb*(uKey*dif*key + amb*a3)*.42; }
  else {
    c = alb*(uKey*dif*key + amb*a3); vec3 H = normalize(uL + V); float nh = max(dot(N, H), 0.), a = k*k + uSoft*.18, a2 = a*a, D = a2/(3.1416*pow(nh*nh*(a2 - 1.) + 1., 2.)), fh = pow(1. - max(dot(V, H), 0.), 5.), fr = F0[f] + (1. - F0[f])*pow(1. - nv, 5.)*(1. - k)*.55;
    c += uSpec*(uKey*D*.25*(F0[f] + (1. - F0[f])*fh)*min(1., dif*3.)*key + room(R, k)*fr*ao*(.4 + .6*key)*.8);
  }
  float pk = max(c.r, max(c.g, c.b)); if (pk > .8) { float t = .8 + .2*(1. - exp(-(pk - .8)/.2)); c *= t/pk; c = mix(c, vec3(t), clamp((pk - 1.)*.35, 0., .5)); }   // only highlights are compressed, so theme colours survive
  gl_FragColor = leave(enc(c) + (ign(gl_FragCoord.xy) - .5)/255., al);
}`;
const FLOOR_F = `
varying vec3 vW; ${LIGHT} uniform vec3 uPage; uniform vec4 uFade; uniform vec2 uSize; uniform float uPool;
void main(){                                                    // shadow as a veil over the page, so the set has no edge and any page colour works
  vec3 E = floorLight(vW.xz); vec2 q = (vW.xz - uReg.xy)/uReg.z; float pool = max(0., 1. - dot(q, q)); pool *= pool*pool*uPool; vec3 o = enc((uBg + pool*mix(vec3(1.), uBg/max(uBg.r, max(uBg.g, uBg.b)), .85))*E) + (pool > 0. ? (ign(gl_FragCoord.xy) - .5)/255. : 0.), b = max(uPage, vec3(.004)), t = o/b; float a = clamp(1. - min(t.r, min(t.g, t.b)), 0., 1.); a = clamp(a + (ign(gl_FragCoord.xy) - .5)*min(a*2., 1./255.), 0., 1.);
  vec4 e = mix(vec4(1.), smoothstep(vec4(0.), max(uFade, vec4(1.)), vec4(gl_FragCoord.xy, uSize - gl_FragCoord.xy)), step(vec4(.5), uFade)); float m = e.x*e.y*e.z*e.w; gl_FragColor = vec4(clamp(o - b*(1. - a), 0., 1.), a)*m;
}`;
const FLAT_V = `
uniform vec4 uDir[LIGHTS]; uniform vec4 uReg; uniform vec4 uTile; attribute vec4 aCol; uniform vec3 uPal[4];
#ifdef CROWD
attribute mat4 aInst;
#endif
varying vec2 vQ; varying vec3 vC; varying float vY, vH;
void main(){
  int i = gl_InstanceID % LIGHTS; vec4 p = vec4(position, 1.);
  #ifdef CROWD
    p = aInst*p;
  #endif
  vec4 w = modelMatrix*p; vec3 l = uDir[i].xyz; vec2 q = (w.xz - l.xz*(max(w.y, 0.)/l.y) - uReg.xy)/uReg.z; vQ = q; vY = w.y; vH = w.y/uReg.w;
  vC = mod(aCol.a, 2.) > .5 ? aCol.rgb : uPal[int(aCol.r + .5)];
  vec2 j = (fract(vec2(.7548777, .5698403)*float(i)) - .5)*2.*uTile.w;       // each sample sits a fraction of a pixel away from the last: free anti-aliasing
  vec2 t = vec2(float(i % int(uTile.x)), float(i / int(uTile.x))); gl_Position = vec4(((t + (q + j)*.5 + .5)/uTile.xy)*2. - 1., clamp(w.y/uReg.w, 0., 1.)*1.9 - .95, 1.);
}`;
const FLAT_F = `varying vec2 vQ; varying vec3 vC; varying float vY, vH; uniform float uSolid; void main(){ if (max(abs(vQ.x), abs(vQ.y)) > 1. || vY < -.002) discard; gl_FragColor = LIT ? vec4(uSolid, uSolid*clamp(vH, 0., 1.), 0., 1.) : vec4(vC, (floor(uSolid*15. + .5)*16. + floor(clamp(vH, 0., 1.)*15. + .5))/255.); }`;       // the sky's atlas holds colour, and in alpha how solid (4 bits) and how high (4 bits)
const QUAD_V = `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`;
const MEAN_F = `uniform sampler2D tA; uniform int uSize; uniform float uBleed;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec4 s = vec4(0.); for (int j = 0; j < ROWS; j++) for (int i = 0; i < ${COLS}; i++) { vec4 c = texelFetch(tA, p + ivec2(i, j)*uSize, 0);
  #ifdef COLOUR
    float A = floor(c.a*255. + .5), v = floor(A/16.)/15.; s += vec4(mix(vec3(1.), c.rgb*uBleed, v), v*mod(A, 16.)/15.);
  #else
    s.rg += vec2(1. - c.r, c.g);
  #endif
} gl_FragColor = s/float(ROWS*${COLS}); }`;
const SOFT_F = `uniform sampler2D tA; uniform vec2 uStep;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), hi = textureSize(tA, 0) - 1; vec4 s = vec4(0.); float w = 0.; for (int i = -4; i <= 4; i++) { float g = exp(-float(i*i)*.12); s += g*texelFetch(tA, clamp(p + ivec2(uStep*float(i)), ivec2(0), hi), 0); w += g; } gl_FragColor = s/w; }`;
// The floor as a lamp for the objects: both maps in one, shrunk and blurred, so that nothing reads as a mirror image.
const LAMP_F = `uniform sampler2D tK, tD; uniform vec3 uK, uS; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec3 k = vec3(0.), d = vec3(0.); int r = textureSize(tK, 0).x/64, q = textureSize(tD, 0).x/64; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { k += texelFetch(tK, p*r + (ivec2(i, j)*r)/4, 0).rrr; d += texelFetch(tD, p*q + (ivec2(i, j)*q)/4, 0).rgb; } gl_FragColor = vec4(mix(vec3(1.), (uK*k + uS*d)/16./(uK + uS), .8), 1.); }`;
// 48 pictures of the light leave faint steps in a wide penumbra. The higher the thing that throws the shadow, the wider the steps, so the blur follows
// its height: nothing at the foot, where the shadow must stay crisp, and wide where it is soft anyway.
const HIGH_F = `uniform sampler2D tA; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); int r = textureSize(tA, 0).x/64; vec3 s = vec3(0.); for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) { vec4 c = texelFetch(tA, p*r + (ivec2(i, j)*r)/3, 0); s += vec3(1. - c.r, c.g, 0.); } gl_FragColor = vec4(s/9., 1.); }`;
const SMALL_F = `uniform sampler2D tA; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); int r = textureSize(tA, 0).x/64; vec4 s = vec4(0.); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) s += texelFetch(tA, p*r + (ivec2(i, j)*r)/4, 0); gl_FragColor = s/16.; }`;
const FEATHER_F = `uniform sampler2D tA, tH; uniform vec2 uStep; uniform float uK;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), S = textureSize(tA, 0); vec2 h = texture2D(tH, gl_FragCoord.xy/vec2(S)).rg; float r = clamp(uK*h.g/max(h.r, .002), .55, 14.); vec2 a = texelFetch(tA, p, 0).rg*1.; float w = 1.; for (int i = 1; i <= 5; i++) { float g = exp(-float(i*i)*.11), o = float(i)*.42*r; vec2 d = uStep*o; a += g*(texture2D(tA, (gl_FragCoord.xy + d)/vec2(S)).rg + texture2D(tA, (gl_FragCoord.xy - d)/vec2(S)).rg); w += 2.*g; } gl_FragColor = vec4(a/w, 0., 1.); }`;
const DEPTH_V = PLACE + `varying float vD; void main(){ gl_Position = projectionMatrix*viewMatrix*modelMatrix*inst(vec4(position, 1.)); vD = gl_Position.z*.5 + .5; }`;
const DEPTH_F = `varying float vD; uniform float uDim; void main(){ if (uDim > 0. && fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) < uDim) discard; gl_FragColor = vec4(vD, 0., 0., 1.); }`;      // what is fading throws a thinner shadow
const SHAPE_V = PLACE + `varying vec3 vN; varying float vD; void main(){ vec4 v = viewMatrix*modelMatrix*inst(vec4(position, 1.)); vN = (vec4(normalMatrix*instN(normal), 0.)*viewMatrix).xyz; vD = -v.z; gl_Position = projectionMatrix*v; }`;
const SHAPE_F = `varying vec3 vN; varying float vD; void main(){ gl_FragColor = vec4(normalize(gl_FrontFacing ? vN : -vN), vD); }`;
const VIS_F = `
uniform sampler2D tG, tSh; uniform mat4 uCamW, uLM; uniform vec4 uProj, uSh; uniform vec3 uL, uLX, uLY; uniform vec2 uInv; uniform float uSoft, uTan, uAoR, uFocal, uPhase;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
float depthAt(vec2 u){ return max(abs(u.x - .5), abs(u.y - .5)) >= .5 ? 1. : texelFetch(tSh, ivec2(u*vec2(textureSize(tSh, 0))), 0).r; }
vec2 spin(int i, float n, float a){ float r = sqrt((float(i) + .5)/n), t = float(i)*2.399963 + a; return r*vec2(cos(t), sin(t)); }
void main(){
  ivec2 px = ivec2(gl_FragCoord.xy); vec4 g = texelFetch(tG, px, 0); if (g.w <= 0.) { gl_FragColor = vec4(1., 1., 0., 1.); return; }
  vec3 Pv = vec3((gl_FragCoord.xy*uInv*2. - 1. + uProj.zw)*uProj.xy, -1.)*g.w, P = (uCamW*vec4(Pv, 1.)).xyz, N = g.xyz; float turn = fract(ign(gl_FragCoord.xy) + uPhase)*6.2832, nl = dot(N, uL), key = 1.;
  if (nl > -uSoft) {
    vec3 q = (uLM*vec4(P + N*uSh.w*1.5, 1.)).xyz; vec2 sl = clamp(vec2(dot(N, uLX), dot(N, uLY))/max(nl, .12), -4., 4.)*uSh.z; float r = clamp(uTan/(uSh.z)*q.z, uSh.w*2., 1.1*uAoR/.34), s = 0., n = 0., bias = uSh.w*1.1*uSh.z;
    for (int i = 0; i < 10; i++) { vec2 o = spin(i, 10., turn); o *= length(o)*r; float d = depthAt(q.xy + o*uSh.xy); if (d < q.z + dot(o, sl) - bias) { s += d; n += 1.; } }
    if (n > 0.) { float w = clamp((q.z - s/n)/uSh.z*uTan, uSh.w*1.2, r); s = 0.; for (int i = 0; i < KS; i++) { vec2 o = spin(i, float(KS), turn)*w; s += step(q.z + dot(o, sl) - bias, depthAt(q.xy + o*uSh.xy)); } key = s/float(KS); }
  }
  vec3 Nv = (vec4(N, 0.)*uCamW).xyz; float R = uAoR, rp = min(R*uFocal/g.w, 120.), occ = 0.; ivec2 hi = textureSize(tG, 0) - 1;
  for (int i = 0; i < AO; i++) { float a = (float(i) + .5)/float(AO), t = float(i)*2.399963 + turn; ivec2 c = clamp(px + ivec2(vec2(cos(t), sin(t))*a*rp), ivec2(0), hi); float h = texelFetch(tG, c, 0).w; if (h <= 0.) continue; vec3 v = vec3((vec2(c) + .5)*uInv*2. - 1. + uProj.zw, -1.); v.xy *= uProj.xy; v = v*h - Pv; float vv = dot(v, v), f = max(1. - vv/(R*R), 0.); occ += f*max(dot(v, Nv)/sqrt(vv + 1e-6) - .10, 0.); }
  gl_FragColor = vec4(key, pow(clamp(1. - occ*2.5/float(AO), 0., 1.), 1.25), g.w, 1.);
}`;
const BLUR_F = `uniform sampler2D tA; uniform vec2 uStep;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), hi = textureSize(tA, 0) - 1; vec4 c = texelFetch(tA, p, 0); if (c.b <= 0.) { gl_FragColor = c; return; } vec2 s = c.rg; float w = 1., k = 70./c.b; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec4 q = texelFetch(tA, clamp(p + ivec2(uStep)*i, ivec2(0), hi), 0); float g = exp(-float(i*i)*.10 - abs(q.b - c.b)*k); if (q.b <= 0.) g = 0.; s += q.rg*g; w += g; } gl_FragColor = vec4(s/w, c.b, 1.); }`;

// ------------------------------------------------------------------ the shared context
let G = null;
function noise3() {                                             // tileable noise with its slope: one fetch gives plaster bumps and mottling
  const n = 32, m = 8, v = new Float32Array(n ** 3),
    r = (i, j, k, s) => { const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + s * 53.3) * 43758.5453; return x - Math.floor(x); }, S = t => t * t * (3 - 2 * t),
    at = (x, y, z, q, s) => {
      const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = S(x - i), b = S(y - j), c = S(z - k),
        g = (p, o, l) => r((i + p) % q, (j + o) % q, (k + l) % q, s), L = (p, o, t) => p + (o - p) * t;
      return L(L(L(g(0, 0, 0), g(1, 0, 0), a), L(g(0, 1, 0), g(1, 1, 0), a), b), L(L(g(0, 0, 1), g(1, 0, 1), a), L(g(0, 1, 1), g(1, 1, 1), a), b), c);
    };
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) v[(k * n + j) * n + i] = at(i * m / n, j * m / n, k * m / n, m, 1) * 0.6 + at(i * 16 / n, j * 16 / n, k * 16 / n, 16, 2) * 0.4;
  const d = new Uint8Array(n ** 3 * 4), g = (i, j, k) => v[(((k + n) % n) * n + (j + n) % n) * n + (i + n) % n], c = x => Math.max(0, Math.min(255, 127.5 + x * 127.5));
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const o = ((k * n + j) * n + i) * 4; d[o] = c((g(i - 1, j, k) - g(i + 1, j, k)) * 2); d[o + 1] = c((g(i, j - 1, k) - g(i, j + 1, k)) * 2);
    d[o + 2] = c((g(i, j, k - 1) - g(i, j, k + 1)) * 2); d[o + 3] = c((g(i, j, k) - 0.5) * 2.4);
  }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const target = (w, h, type = THREE.UnsignedByteType, format = THREE.RGBAFormat, filter = THREE.NearestFilter, o = {}) => new THREE.WebGLRenderTarget(w, h, { type, format, minFilter: filter, magFilter: filter, generateMipmaps: false, depthBuffer: false, ...o });
const shader = (vertexShader, fragmentShader, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: THREE.DoubleSide, ...o });

export function context() {
  if (G) return G;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); R.autoClear = false;
  R.setPixelRatio(1); R.info.autoReset = false;
  G = { R, canvas, w: 16, h: 16, views: new Set(), grain: noise3(), half: new Map(), quadScene: new THREE.Scene(), quadCam: new THREE.Camera() };
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  G.quad = new THREE.Mesh(tri); G.quad.frustumCulled = false; G.quadScene.add(G.quad);
  const q = (f, u, d = {}) => shader(QUAD_V, f, u, { depthTest: false, depthWrite: false, defines: d });
  G.atlasK = null; G.atlasD = target(COLS * DT, RD * DT, THREE.UnsignedByteType, THREE.RGBAFormat, THREE.NearestFilter, { depthBuffer: true });
  G.tmpD = target(DT, DT, THREE.HalfFloatType);
  G.m = {
    meanK: q(MEAN_F, { tA: {}, uSize: { value: KT }, uBleed: { value: 0 } }, { ROWS: RK }),
    meanD: q(MEAN_F, { tA: { value: G.atlasD.texture }, uSize: { value: DT }, uBleed: { value: 0.3 } }, { ROWS: RD, COLOUR: '' }),
    lamp: q(LAMP_F, { tK: {}, tD: {}, uK: { value: new V3() }, uS: { value: new V3() } }), high: q(HIGH_F, { tA: {} }), small: q(SMALL_F, { tA: {} }),
    feather: q(FEATHER_F, { tA: {}, tH: {}, uStep: { value: new V2() }, uK: { value: 1 } }), soft: q(SOFT_F, { tA: {}, uStep: { value: new V2() } }),
    blur: q(BLUR_F, { tA: {}, uStep: { value: new V2() } }), depth: shader(DEPTH_V, DEPTH_F, { uDim: { value: 0 } }), shape: shader(SHAPE_V, SHAPE_F)
  };
  return G;
}
/** The depth map is drawn with one material for everything, so each thing has to say how far it has faded. */
function thin(r, s, c, g, m) {
  if (m !== G.m.depth) return; const d = this.material.uniforms.uDim?.value || 0, u = m.uniforms.uDim; if (u.value !== d) { u.value = d; m.uniformsNeedUpdate = true; }
}
const px1 = new Float32Array(4);
export const tick = name => {
  if (!G.prof) return; const g = G.R.getContext(); g.finish(); const rt = G.R.getRenderTarget();
  if (!rt) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); else {
    const t = rt.texture.type;
    g.readPixels(0, 0, 1, 1, rt.texture.format === THREE.RedFormat ? g.RED : rt.texture.format === THREE.RGFormat ? g.RG : g.RGBA, t === THREE.UnsignedByteType ? g.UNSIGNED_BYTE : g.FLOAT, t === THREE.UnsignedByteType ? new Uint8Array(4) : px1);
  }
  const n = performance.now(); G.prof[name] = (G.prof[name] || 0) + n - (G.last || n); G.last = n;
};
const pass = (mat, rt, clear) => { G.quad.material = mat; G.R.setRenderTarget(rt); if (clear) G.R.clear(); G.R.render(G.quadScene, G.quadCam); };
/** Forget the pictures of scenes that have left the page. */
export function sweep() { if (G) for (const v of G.views) if (!v.alive()) v.dispose(); }

// ------------------------------------------------------------------ one view
/** Direction from azimuth (0 = towards the viewer, positive = right) and elevation, in degrees. */
export const dir = (az, el) => {
  const a = az * Math.PI / 180, e = el * Math.PI / 180; return new V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
};

export class View {
  /** w, h: canvas size in css px. ratio: device pixels per css px. page: the page colour behind the canvas (THREE.Color).
   *  fade: over how many css px the shade on the floor dies away at the left, bottom, right and top edge. */
  constructor({ w, h, ratio = 1, quality = 'film', page, alive = () => true, fade = [0, 0, 0, 0], light = {} }) {
    context(); G.views.add(this); this.alive = alive; this.q = QUALITY[quality] || QUALITY.film; this.w = Math.round(w * ratio * this.q.scale);
    this.h = Math.round(h * ratio * this.q.scale);
    this.scene = new THREE.Scene(); this.top = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, w / h, 0.1, 100); this.unit = 1; this.stats = {};
    this.sig = this.sigC = null; this.list = []; this.flat = new Map(); this.version = 0;
    const L = { az: -28, el: 50, soft: 0.30, key: 0.62, fill: 0.16, warm: 1, rim: 0.20, ...light }, l = dir(L.az, L.el),
      warm = new V3(1, 1 - 0.035 * L.warm, 1 - 0.085 * L.warm), key = warm.multiplyScalar(L.key), fd = dir(L.az + 62, 18),
      sky = new V3(1, 1, 1).addScaledVector(key, -l.y).addScalar(-L.fill * fd.y);        // key, fill and sky add up to 1 on the floor, so the set is exactly the page colour
    const bg = page.clone(), lum = bg.r * 0.2126 + bg.g * 0.7152 + bg.b * 0.0722, enc = page.clone().convertLinearToSRGB(), b = 0.10 + 0.42 * Math.min(1, lum * 1.15);
    this.light = L; this.lum = lum;
    const u = this.u = {
      uL: { value: l }, uKey: { value: key }, uSky: { value: sky }, uSoft: { value: L.soft }, uTan: { value: L.soft * 0.92 }, uBg: { value: bg },
      uPage: { value: new V3(enc.r, enc.g, enc.b) }, uBounce: { value: new V3(bg.r, bg.g, bg.b).multiplyScalar(0.62).addScalar(b * 0.18) },
      uRim: { value: new V3(1, 0.93, 0.86).multiplyScalar(L.rim) }, uRimD: { value: dir(L.az + 196, 28) }, uFill: { value: new V4(fd.x, fd.y, fd.z, L.fill) },
      uReg: { value: new V4(0, 0, 4, 1) }, tFloorK: { value: null }, tFloorD: { value: null }, tVis: { value: null }, tBehind: { value: null }, uVisK: { value: 0.5 }, uUnit: { value: 1 },
      tGrain: { value: G.grain }
    };
    this.shadow = target(1024, 1024, THREE.FloatType, THREE.RedFormat, THREE.NearestFilter, { depthBuffer: true }); const kt = this.q.key;
    this.floorK = target(kt, kt, THREE.UnsignedByteType, THREE.RedFormat, THREE.LinearFilter);
    this.floorD = target(DT, DT, THREE.HalfFloatType, THREE.RGBAFormat, THREE.LinearFilter);
    this.lamp = target(64, 64, THREE.HalfFloatType, THREE.RGBAFormat, THREE.LinearFilter);
    this.floorE = target(64, 64, THREE.HalfFloatType, THREE.RGBAFormat, THREE.LinearFilter); u.tFloorE = { value: this.floorE.texture };
    u.tLamp = { value: this.lamp.texture }; u.tFloorK.value = this.floorK.texture; u.tFloorD.value = this.floorD.texture;
    this.lcam = new THREE.Camera(); this.lcam.matrixWorldAutoUpdate = this.lcam.matrixAutoUpdate = false;
    const z = l.clone(), x = new V3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x); this.axes = [x, y, z];
    const spread = (n, r, f) => Array.from({ length: n }, (_, i) => f(Math.sqrt((i + 0.5) / n) * r, i * 2.399963)),
      key4 = spread(NK, L.soft * 0.92, (r, a) => {
        const v = l.clone().addScaledVector(x, r * Math.cos(a)).addScaledVector(y, r * Math.sin(a)).normalize(); return new V4(v.x, v.y, v.z, 0);
      }),
      dome = spread(ND, 0.93, (r, a) => new V4(r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a), 0));
    const flat = (n, dirs, grid, size) => ({ defines: { LIGHTS: n, LIT: dirs === key4 ? 'true' : 'false' }, uniforms: {
      uDir: { value: dirs }, uReg: u.uReg, uTile: { value: new V4(grid[0], grid[1], 0, 1 / size) }, uPal: { value: null }, uSolid: { value: 1 }
    } });
    this.fk = flat(NK, key4, [COLS, RK], kt); this.fd = flat(ND, dome, [COLS, RD], DT); this.flatK = new THREE.Scene(); this.flatD = new THREE.Scene();
    for (const s of [this.flatK, this.flatD]) s.matrixWorldAutoUpdate = false;
    this.vis = shader(QUAD_V, VIS_F, {
      tG: {}, tSh: { value: this.shadow.texture }, uCamW: { value: this.cam.matrixWorld }, uLM: { value: new M4() }, uProj: { value: new V4() }, uSh: { value: new V4() },
      uL: u.uL, uLX: { value: x }, uLY: { value: y }, uInv: { value: new V2() }, uSoft: u.uSoft, uTan: u.uTan, uAoR: { value: 0.34 }, uFocal: { value: 1 },
      uPhase: { value: 0 }
    }, { depthTest: false, depthWrite: false, defines: { KS: this.q.ks, AO: this.q.ao } });
    const plane = new THREE.PlaneGeometry(2, 2); plane.rotateX(-Math.PI / 2);
    this.floor = new THREE.Mesh(plane, shader(`varying vec3 vW; uniform vec4 uReg; void main(){ vW = vec3(position.x*uReg.z + uReg.x, 0., position.z*uReg.z + uReg.y); gl_Position = projectionMatrix*viewMatrix*vec4(vW, 1.); }`, FLOOR_F, {
      ...u, uFade: { value: new V4(...fade).multiplyScalar(ratio * this.q.scale) }, uSize: { value: new V2(this.w, this.h) }, uPool: { value: L.pool ?? 0.075 * Math.max(0, 1 - lum / 0.10) }
    }, { transparent: true, premultipliedAlpha: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
    this.floor.frustumCulled = false; this.floor.renderOrder = -1; this.top.add(this.floor);
  }
  /** One paint. pal: up to four THREE.Colors (slots 0 to 3). map: a drawing laid over a surface (decals). relief: embossing. */
  paint({ pal = [], map, relief, depth = 1, inlay, decal = false, spec = 1, side = THREE.FrontSide, premul = false, mask = false, unlit = false } = {}) {
    const P = [0, 1, 2, 3].map(i => new THREE.Color().copy(pal[i] || pal[0] || new THREE.Color(1, 1, 1))), defines = {};
    if (map) { defines.MAP = ''; if (!decal) defines.COAT = ''; else if (mask) defines.MASK = ''; else if (premul) defines.PREMUL = ''; } if (relief) defines.RELIEF = '';
    if (unlit) defines.UNLIT = '';
    const m = shader(PAINT_V, PAINT_F, {
      ...this.u, uPal: { value: P }, uDim: { value: 0 }, uSpec: { value: spec }, uOpacity: { value: 1 }, ...(map && { tMap: { value: map } }),
      ...(relief && { tRelief: { value: relief }, uRelief: { value: depth }, uInlay: { value: inlay ? new V4(inlay.r, inlay.g, inlay.b, 1) : new V4(0, 0, 0, 0) } })
    }, {
      side, defines,
      ...(decal && { transparent: true, premultipliedAlpha: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    });
    m.pal = P; return m;
  }
  /** Everything visible that throws a shadow, with a fingerprint of where it is. */
  collect() {
    this.scene.updateMatrixWorld(); const out = [], H = [17 + this.version, 5, 7]; let at = 0; this.pale = [];
    const mix = v => { H[at] = (Math.imul(H[at], 31) + Math.round(v * 8192)) | 0; };      // where things stand, how they look, which colours they throw on the floor
    this.scene.traverseVisible(o => {
      if (!o.isMesh || o.count === 0 || !o.material.visible) return;
      const U = o.material.uniforms, e = o.matrixWorld.elements, P = o.geometry, flat = o.material.transparent; at = flat ? 1 : 0;
      for (let i = 0; i < 16; i++) mix(e[i]); mix(o.id); mix(o.count || 0); mix(o.instanceMatrix ? o.instanceMatrix.version : 0); mix(P.attributes.position.version);
      mix(P.drawRange.count === Infinity ? -1 : P.drawRange.count); if (U.uDim) { mix(U.uDim.value); if (U.uDim.value > 0) this.pale.push(o); }
      if (U.uOpacity) mix(U.uOpacity.value);
      at = 1; mix(U.tMap?.value ? U.tMap.value.version : 0); mix(o.instanceColor ? o.instanceColor.version : 0);
      if (!flat) { out.push(o); o.onBeforeRender = thin; at = 2; }
      for (const c of o.material.pal || []) { mix(c.r); mix(c.g); mix(c.b); }
    });
    this.list = out; return H;
  }
  /** A crowd costs what is on the frame: whoever the camera cannot see is left out, the nearest come first, because what they hide is then never painted,
   *  and those that are large on the frame get a finer body. Returns a function that puts all of them back. */
  cull() {
    const back = [], cam = this.cam, F = new THREE.Frustum().setFromProjectionMatrix(new M4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)),
      c = new V3(), m = new M4(), zoom = cam.projectionMatrix.elements[5] * this.h / 2, slot = n => ({ M: new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16), K: null });
    const lay = (o, Q, on, a, K) => {
      if (K && !Q.K) Q.K = new THREE.InstancedBufferAttribute(new Float32Array(Q.M.count * 3), 3);
      on.forEach(([, i], k) => { Q.M.array.set(a.subarray(i * 16, i * 16 + 16), k * 16); if (K) Q.K.array.set(K.array.subarray(i * 3, i * 3 + 3), k * 3); });
      Q.M.needsUpdate = true; o.instanceMatrix = Q.M; if (K) { Q.K.needsUpdate = true; o.instanceColor = Q.K; } o.count = on.length;
    };
    for (const o of this.list) {
      if (!o.isInstancedMesh || !o.crowd || o.count < 40 || Object.values(o.geometry.attributes).some(q => q.isInstancedBufferAttribute)) continue;      // things that carry something of their own keep their order
      const n = o.count, A = o.instanceMatrix, K = o.instanceColor, P = o.geometry, W = o.matrixWorld, big = W.getMaxScaleOnAxis(), a = A.array, on = [];
      P.boundingSphere || P.computeBoundingSphere(); const S = P.boundingSphere; let near = 0;
      for (let i = 0; i < n; i++) {
        const q = i * 16, sc = Math.hypot(a[q], a[q + 1], a[q + 2]); if (!sc) continue; c.copy(S.center).applyMatrix4(m.fromArray(a, q)).applyMatrix4(W);
        const r = S.radius * sc * big * 1.05, d = c.distanceTo(cam.position); let seen = true;
        for (let f = 0; f < 4 && seen; f++) seen = F.planes[f].distanceToPoint(c) > -r;
        if (seen) { on.push([d, i]); if (r / d * zoom > 60) near++; }
      }
      on.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      if (near && o.fine) {
        if (typeof o.fine === 'function') {
          const g = o.fine(), tri = q => (q.index || q.attributes.position).count / 3, max = Math.max(1, Math.floor(1.4e5 / tri(g))),
            f = new THREE.InstancedMesh(g, o.material, max);
          f.max = tri(g) > tri(P) ? max : 0;
          f.near = slot(max); f.frustumCulled = false; f.visible = false; f.matrixAutoUpdate = f.matrixWorldAutoUpdate = false; f.matrixWorld = W; o.fine = f;
          this.scene.add(f);
        }
        near = Math.min(near, o.fine.max); o.fine.layers.mask = o.layers.mask;
        if (near) { lay(o.fine, o.fine.near, on.splice(0, near), a, K); o.fine.visible = true; back.push(() => { o.fine.visible = false; }); }
      }
      lay(o, o.near ||= slot(a.length / 16), on, a, K); back.push(() => { o.instanceMatrix = A; o.instanceColor = K; o.count = n; });
    }
    return () => back.forEach(f => f());
  }
  bounds(list = this.list) {
    const b = new THREE.Box3(), q = new THREE.Box3();
    for (const o of list) {
      const s = o.box || (o.isInstancedMesh ? (o.computeBoundingBox(), o.boundingBox) : o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox));
      b.union(q.copy(s).applyMatrix4(o.matrixWorld));
    }
    return b;
  }
  corners(b) { return [0, 1, 2, 3, 4, 5, 6, 7].map(i => new V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); }
  /** The key light's depth map and the light on the floor. dye: only colours changed, so only the coloured light that things throw back is new. */
  bake(dye) {
    if (!dye) this.bakeShadow(); this.bakeSky();
  }
  bakeShadow() {
    const { R } = G, [X, Y, Z] = this.axes, b = this.box, C = this.corners(b), u = this.u, soft = u.uTan.value;
    const span = a => { const v = C.map(c => c.dot(a)); return [Math.min(...v), Math.max(...v)]; }, [x0, x1] = span(X), [y0, y1] = span(Y), [z0, z1] = span(Z),
      W = Math.max(x1 - x0, y1 - y0, 0.01) * 1.04 + 0.02, D = z1 - z0 + 0.02 * this.unit, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    // world -> (u, v, distance from the light), all 0 to 1
    const M = this.vis.uniforms.uLM.value.set(X.x / W, X.y / W, X.z / W, 0.5 - cx / W, Y.x / W, Y.y / W, Y.z / W, 0.5 - cy / W, -Z.x / D, -Z.y / D, -Z.z / D, (z1 + 0.01 * this.unit) / D, 0, 0, 0, 1);
    this.lcam.projectionMatrix.set(2, 0, 0, -1, 0, 2, 0, -1, 0, 0, 2, -1, 0, 0, 0, 1).multiply(M);
    this.lcam.projectionMatrixInverse.copy(this.lcam.projectionMatrix).invert(); this.vis.uniforms.uSh.value.set(1 / W, 1 / W, 1 / D, W / this.shadow.width);
    this.scene.overrideMaterial = G.m.depth; R.setRenderTarget(this.shadow); R.setClearColor(0xffffff, 1); R.clear(); R.render(this.scene, this.lcam);
    this.scene.overrideMaterial = null; R.setClearColor(0, 0); tick('depth map');
    // the floor: how far does the shadow reach?
    const l = u.uL.value, hi = Math.max(b.max.y, 0.02),
      reach = c => { const y = Math.max(0, c.y), px = c.x - l.x * y / l.y, pz = c.z - l.z * y / l.y, m = soft * 1.5 * y; return [px - m, px + m, pz - m, pz + m]; };
    let ax = b.min.x, bx = b.max.x, az = b.min.z, bz = b.max.z;
    for (const c of C) { const [p, q, r, s] = reach(c); ax = Math.min(ax, p); bx = Math.max(bx, q); az = Math.min(az, r); bz = Math.max(bz, s); }
    const pad = 0.55 * this.unit + hi * 0.45, need = Math.max(bx - ax, bz - az) / 2 + pad, rr = Math.pow(1.08, Math.ceil(Math.log(need) / Math.log(1.08))),
      snap = 2 * rr / DT;
    u.uReg.value.set(Math.round((ax + bx) / 2 / snap) * snap, Math.round((az + bz) / 2 / snap) * snap, rr, hi * 1.02);
    const kt = this.q.key;
    if (!G.atlasK || G.atlasK.width < kt * COLS) { G.atlasK?.dispose(); G.atlasK = target(kt * COLS, kt * RK, THREE.UnsignedByteType, THREE.RGFormat); }
    G.atlasK.viewport.set(0, 0, kt * COLS, kt * RK);       // a stage of another quality may have left a larger one
    this.proxies(); R.setRenderTarget(G.atlasK); R.clear(); R.render(this.flatK, this.lcam); tick('floor key'); G.m.meanK.uniforms.tA.value = G.atlasK.texture;
    G.m.meanK.uniforms.uSize.value = kt;
    if (!G.tmpK || G.tmpK[0].width !== kt) {
      G.tmpK?.forEach(q => q.dispose()); G.tmpK = [0, 1].map(() => target(kt, kt, THREE.UnsignedByteType, THREE.RGFormat, THREE.LinearFilter));
    }
    G.tmpL ||= [0, 1].map(() => target(64, 64, THREE.HalfFloatType, THREE.RGBAFormat, THREE.LinearFilter));
    G.tmpH ||= target(64, 64, THREE.HalfFloatType, THREE.RGBAFormat, THREE.LinearFilter);
    pass(G.m.meanK, G.tmpK[0]); G.m.high.uniforms.tA.value = G.tmpK[0].texture; pass(G.m.high, G.tmpL[0]); this.blur(G.tmpL[0], G.tmpL[1], G.tmpH);
    const F = G.m.feather.uniforms; F.tH.value = G.tmpH.texture; F.uK.value = 0.088 * soft / 0.276 * hi * 1.02 / (2 * rr / kt); F.tA.value = G.tmpK[0].texture;
    F.uStep.value.set(1, 0); pass(G.m.feather, G.tmpK[1]); F.tA.value = G.tmpK[1].texture; F.uStep.value.set(0, 1); pass(G.m.feather, this.floorK);
    tick('floor key mean');
  }
  bakeSky() {
    const { R } = G, u = this.u, l = u.uL.value; this.proxies();
    R.setRenderTarget(G.atlasD); R.clear(); R.render(this.flatD, this.lcam); tick('floor sky'); pass(G.m.meanD, G.tmpD); G.tmpE ||= target(DT, DT, THREE.HalfFloatType);
    this.blur(G.tmpD, G.tmpE, this.floorD); G.m.small.uniforms.tA.value = G.tmpD.texture; pass(G.m.small, G.tmpL[0]); this.blur(G.tmpL[0], G.tmpL[1], G.tmpH);
    this.blur(G.tmpH, G.tmpL[1], this.floorE); const L = G.m.lamp.uniforms; L.tK.value = this.floorK.texture; L.tD.value = this.floorD.texture;
    L.uK.value.copy(u.uKey.value).multiplyScalar(l.y); L.uS.value.set(1, 1, 1).sub(L.uK.value); pass(G.m.lamp, G.tmpL[0]); this.blur(G.tmpL[0], G.tmpL[1], this.lamp);
    tick('floor sky mean');
  }
  blur(a, tmp, b) {
    const u = G.m.soft.uniforms; u.tA.value = a.texture; u.uStep.value.set(1, 0); pass(G.m.soft, tmp); u.tA.value = tmp.texture; u.uStep.value.set(0, 1);
    pass(G.m.soft, b);
  }
  /** For the floor every shape is drawn once per light sample; its instances are the lights. */
  proxies() {
    for (const p of this.flat.values()) p.k.visible = p.d.visible = false;
    for (const o of this.list) {
      let p = this.flat.get(o); if (!p) {
        const src = o.low || o.geometry.low || o.geometry,
          make = (cfg, n) => {
            const g = new THREE.InstancedBufferGeometry(); g.index = src.index; g.setAttribute('position', src.attributes.position);
            g.setAttribute('aCol', src.attributes.aCol);
            if (o.isInstancedMesh) g.setAttribute('aInst', new THREE.InstancedBufferAttribute(o.instanceMatrix.array, 16, false, n)); else g.setAttribute('aOne', new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
            const m = new THREE.Mesh(g, shader(FLAT_V, FLAT_F, { ...cfg.uniforms, uPal: o.material.uniforms.uPal, uSolid: { value: 1 } }, {
              defines: { ...cfg.defines, ...(o.isInstancedMesh && { CROWD: '' }) }, blending: THREE.NoBlending, depthTest: cfg === this.fd, depthWrite: cfg === this.fd
            }));
            m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrixWorld = o.matrixWorld; return m;
          };
        p = { k: make(this.fk, NK), d: make(this.fd, ND) }; this.flatK.add(p.k); this.flatD.add(p.d); this.flat.set(o, p);
      }
      p.k.visible = p.d.visible = true;
      if (o.geometry.drawRange.count !== Infinity) for (const q of [p.k, p.d]) q.geometry.setDrawRange(o.geometry.drawRange.start, o.geometry.drawRange.count);
      const c = o.isInstancedMesh ? o.count : 1; p.k.geometry.instanceCount = c * NK; p.d.geometry.instanceCount = c * ND;
      p.k.material.uniforms.uSolid.value = p.d.material.uniforms.uSolid.value = 1 - o.material.uniforms.uDim.value;
      p.k.renderOrder = 1 - o.material.uniforms.uDim.value;      // the light on the floor has no depth: the last one drawn wins, so what is solid comes after glass and after what is fading, in whichever order they came on stage
      if (o.isInstancedMesh) for (const q of [p.k, p.d]) if (q.v !== o.instanceMatrix.version) {
        q.v = o.instanceMatrix.version; q.geometry.attributes.aInst.needsUpdate = true;
      }
    }
  }
  /** Soft shadow and occlusion at half size, for the things the camera sees now. Every surface then looks them up. */
  soften(H, w2, h2) {
    const { R } = G, cam = this.cam, v = this.vis.uniforms, e = cam.projectionMatrix.elements, b = G.m.blur, u = b.uniforms;
    this.scene.overrideMaterial = G.m.shape; R.setRenderTarget(H.g); R.setClearColor(0, 0); R.clear(); R.render(this.scene, cam); this.scene.overrideMaterial = null;
    tick('shape'); v.tG.value = H.g.texture; v.uInv.value.set(1 / w2, 1 / h2); v.uProj.value.set(1 / e[0], 1 / e[5], e[8], e[9]); v.uFocal.value = e[5] * h2 / 2;
    pass(this.vis, H.a); tick('soft shadow'); u.tA.value = H.a.texture; u.uStep.value.set(1, 0); pass(b, H.b); u.tA.value = H.b.texture; u.uStep.value.set(0, 1);
    pass(b, H.a); tick('blur'); this.u.tVis.value = H.a.texture; this.u.uVisK.value = w2 / this.w;
  }
  /** Does anything that is fading stand in front of or behind something that stays? Then each of them needs its own soft shadows. */
  meet() {
    const box = o => {
      const q = [1e9, 1e9, -1e9, -1e9]; for (const p of this.corners(this.bounds([o]))) {
        p.project(this.cam); q[0] = Math.min(q[0], p.x); q[1] = Math.min(q[1], p.y); q[2] = Math.max(q[2], p.x); q[3] = Math.max(q[3], p.y);
      }
      return q;
    }, fades = new Set(this.pale), A = this.list.filter(o => fades.has(o)).map(box), B = this.list.filter(o => !fades.has(o)).map(box);
    return A.some(a => B.some(b => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]));
  }
  /** Draw one picture on the shared canvas. Returns false when nothing changed since the last one. */
  draw(extra = '') {
    const { R } = G, t0 = performance.now(), [sc, look, dye] = this.collect(), cam = this.cam; cam.updateMatrixWorld(); this.top.updateMatrixWorld();
    const sig = [sc, look, dye, extra, ...cam.matrixWorld.elements.map(v => +v.toFixed(6)), ...cam.projectionMatrix.elements.map(v => +v.toFixed(6))].join();
    if (sig === this.sig) return false; this.sig = sig;
    if (G.w < this.w || G.h < this.h) { G.w = Math.max(G.w, this.w); G.h = Math.max(G.h, this.h); R.setSize(G.w, G.h, false); }
    this.u.uUnit.value = this.unit; this.vis.uniforms.uAoR.value = 0.34 * this.unit; const moved = sc !== this.sigC;
    if (this.list.length) { if (moved) this.box = this.bounds(); if (moved || dye !== this.sigD) { this.bake(!moved); this.sigC = sc; this.sigD = dye; } }
    this.floor.visible = this.list.length > 0;
    const c = this.box ? this.box.getCenter(new V3()) : new V3(), rad = this.box ? this.box.getSize(new V3()).length() / 2 + 0.1 : 1, dist = cam.position.distanceTo(c);
    cam.near = Math.max(dist * 0.02, dist - rad * 1.6); cam.far = dist + rad * 6 + 10 * this.unit; const P = cam.projectionMatrix, n = cam.near, f = cam.far;
    P.elements[10] = -(f + n) / (f - n); P.elements[14] = -2 * f * n / (f - n); cam.projectionMatrixInverse.copy(P).invert();
    const w2 = Math.ceil(this.w / 2), h2 = Math.ceil(this.h / 2), kk = w2 + 'x' + h2; let H = G.half.get(kk);
    if (!H) G.half.set(kk, H = {
      g: target(w2, h2, THREE.FloatType, THREE.RGBAFormat, THREE.NearestFilter, { depthBuffer: true }), a: target(w2, h2, THREE.HalfFloatType),
      b: target(w2, h2, THREE.HalfFloatType)
    });
    const pale = this.pale, was = pale.map(o => o.layers.mask); for (const o of pale) o.layers.set(o.material.transparent ? 3 : 2);
    const whole = this.cull(), apart = pale.length > 0 && this.meet(), see = (...q) => { cam.layers.disableAll(); for (const k of q) cam.layers.enable(k); };
    see(0, ...(apart ? [] : [2])); this.soften(H, w2, h2);
    R.setRenderTarget(null); R.setViewport(0, 0, this.w, this.h); R.setScissor(0, 0, this.w + 4, this.h + 4); R.setScissorTest(true); R.clear();
    R.setScissor(0, 0, this.w, this.h); see(0, 1); R.render(this.scene, cam); tick('picture'); R.render(this.top, cam); tick('floor');
    if (pale.length) {      // what is fading comes last and dissolves into a copy of the picture so far
      if (H.back?.image.width !== this.w || H.back.image.height !== this.h) { H.back?.dispose(); H.back = new THREE.FramebufferTexture(this.w, this.h); }
      R.copyFramebufferToTexture(H.back); this.u.tBehind.value = H.back; if (apart) { see(0, 2); this.soften(H, w2, h2); R.setRenderTarget(null); }
      see(2, 3); R.render(this.scene, cam); pale.forEach((o, i) => { o.layers.mask = was[i]; }); tick('fading');
    }
    whole(); see(0, 1); R.setScissorTest(false);
    this.stats = { ms: performance.now() - t0, baked: moved, tris: R.info.render.triangles, calls: R.info.render.calls }; R.info.reset(); return true;
  }
  /** Copy the picture into a 2D canvas and wait until it is really there. */
  blit(ctx) {
    const t = performance.now(); ctx.globalCompositeOperation = 'copy'; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(G.canvas, 0, G.h - this.h, this.w, this.h, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'source-over';
    ctx.getImageData(0, 0, 1, 1); this.stats.copy = performance.now() - t;
  }
  dispose() {
    G.views.delete(this); for (const t of [this.shadow, this.floorK, this.floorD, this.floorE, this.lamp]) t.dispose();
    this.scene.traverse(o => {
      if (o.isMesh) {
        if (!o.geometry.keep) o.geometry.dispose();
        for (const u of Object.values(o.material.uniforms || {})) if (u.value?.isTexture && u.value !== G.grain && !u.value.isRenderTargetTexture && !u.value.keep) u.value.dispose();
      }
    });
    for (const p of this.flat.values()) { p.k.geometry.dispose(); p.d.geometry.dispose(); } this.flat.clear(); this.scene.clear();
  }
}
