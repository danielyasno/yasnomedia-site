// YASNO MEDIA · the camera (hero) and the butter ribbon (contact). Real-time WebGL with Three.js.
(function () {
const THREE = window.THREE;
if (!THREE) return;

const YM = window.YM || (window.YM = { heroP: 0, intro: 0 });
const doc = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const COL = { paper: '#F5F2EB', wine: '#883E53', wineDeep: '#78002E', wineLight: '#D06A84', butter: '#F3DFA2' };

function glOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

const ptr = { x: 0, y: 0, tx: 0, ty: 0, cx: -1, cy: -1 };
// phone-only page: the camera and the ribbon don't follow a mouse

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// A studio matcap: base gradient, a soft box highlight and a coloured rim.
function matcap(stops, rim, rimA) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = stops[stops.length - 1][1]; x.fillRect(0, 0, w, h);
    const g = x.createRadialGradient(94, 82, 4, 128, 128, 132);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    x.fillStyle = g; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill();
    const r = x.createRadialGradient(178, 182, 30, 128, 128, 128);
    r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(0.78, 'rgba(0,0,0,0)'); r.addColorStop(1, rim);
    x.globalAlpha = rimA; x.fillStyle = r; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
    x.save(); x.translate(90, 66); x.rotate(-0.55);
    const s = x.createLinearGradient(-46, 0, 46, 0);
    s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.5, 'rgba(255,255,255,.6)'); s.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = s; x.fillRect(-46, -7, 92, 14); x.restore();
  });
}

/* ---------------- the butter ribbon: the brand wave, alive in 3D ---------------- */
const ribbonVert = `
uniform float uTime; uniform float uAmp; uniform float uFreq; uniform float uTwist; uniform vec3 uBump;
varying float vShade; varying vec2 vUv;
void main(){
  float x = position.x; float w = position.y; float t = uTime;
  float y = sin(x*uFreq + t*0.35)*uAmp + sin(x*uFreq*2.3 - t*0.27)*uAmp*0.22;
  float z = cos(x*uFreq*0.8 + t*0.3)*uAmp*0.9;
  float tw = sin(x*uFreq*0.6 + t*0.25)*uTwist;
  float bd = x - uBump.x; y += exp(-bd*bd*0.5)*uBump.z;
  vec3 p = vec3(x, y + w*cos(tw), z + w*sin(tw));
  vShade = 0.6 + 0.4*cos(tw);
  vUv = uv;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0);
}`;
const ribbonFrag = `
uniform vec3 uColor; uniform vec3 uShadow; uniform float uOpacity; uniform float uSoft;
varying float vShade; varying vec2 vUv;
void main(){
  float e = smoothstep(0.0, mix(0.06,0.5,uSoft), vUv.y) * smoothstep(1.0, 1.0-mix(0.06,0.5,uSoft), vUv.y);
  float fx = smoothstep(0.0,0.06,vUv.x)*smoothstep(1.0,0.94,vUv.x);
  vec3 c = mix(uShadow, uColor, vShade);
  if(!gl_FrontFacing) c *= 0.84;
  gl_FragColor = vec4(c, uOpacity*e*fx);
}`;
function makeRibbon({ len = 18, width = 0.34, seg = 360, amp = 0.55, freq = 0.55, twist = 1.2, color = COL.butter, shadow = '#B8945A', opacity = 1, glow = true }) {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 }, uAmp: { value: amp }, uFreq: { value: freq }, uTwist: { value: twist }, uBump: { value: new THREE.Vector3(0, 0, 0) },
    uColor: { value: new THREE.Color(color) }, uShadow: { value: new THREE.Color(shadow) }, uOpacity: { value: opacity }, uSoft: { value: 0 }
  };
  const geo = new THREE.PlaneGeometry(len, width, seg, 1);
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: ribbonVert, fragmentShader: ribbonFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  group.add(new THREE.Mesh(geo, mat));
  let glowU = null;
  if (glow) {
    glowU = THREE.UniformsUtils.clone(uniforms);
    glowU.uSoft.value = 1; glowU.uOpacity.value = 0.22 * opacity; glowU.uShadow.value = new THREE.Color(color);
    const gm = new THREE.ShaderMaterial({ uniforms: glowU, vertexShader: ribbonVert, fragmentShader: ribbonFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.Mesh(new THREE.PlaneGeometry(len, width * 4, seg, 1), gm));
  }
  return {
    group,
    set(t, bumpX, bumpZ, op) {
      uniforms.uTime.value = t; uniforms.uBump.value.set(bumpX, 0, bumpZ);
      if (op !== undefined) uniforms.uOpacity.value = op * opacity;
      if (glowU) { glowU.uTime.value = t; glowU.uBump.value.set(bumpX, 0, bumpZ); if (op !== undefined) glowU.uOpacity.value = 0.22 * op * opacity; }
    }
  };
}

/* ---------------- the lens ---------------- */
/* ---------------- realistic materials, lit by a virtual photo studio ---------------- */
function makeStudio(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#2a0814'), side: THREE.BackSide })));
  const panel = (w, h, hex, k, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(10, 7, '#ffffff', 6.5, -8, 8, 9);     // big key softbox, front top-left
  panel(8, 6, '#fff6ea', 3.2, 9, 3, 10);      // fill softbox, front right
  panel(2.4, 13, '#fff2e0', 5.5, 11, 1, 3);   // strip light right
  panel(2.4, 13, '#ffffff', 4.0, -12, 0, -5); // rim strip back-left
  panel(14, 3, '#ffffff', 4.0, 0, 11, -2);    // top light
  panel(16, 5, '#F3DFA2', 0.5, 0, -10, 6);    // warm bounce from below
  panel(8, 8, '#D06A84', 0.35, 6, -2, -12);   // wine spill from the backdrop
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.03).texture; pm.dispose();
  return env;
}
let P = null;
function makeMats() {
  const grain = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(40,40,40,.5)' : 'rgba(230,230,230,.5)'; const s = 1 + Math.random() * 2.2; x.fillRect(Math.random() * w, Math.random() * h, s, s); }
  });
  grain.colorSpace = THREE.NoColorSpace; grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(7, 10);
  const fine = grain.clone(); fine.repeat.set(9, 9); fine.needsUpdate = true;
  P = {
    body: new THREE.MeshPhysicalMaterial({ color: '#0e0e10', envMapIntensity: 1.05, roughness: 0.48, metalness: 0.1, clearcoat: 0.14, clearcoatRoughness: 0.5, bumpMap: fine, bumpScale: 0.3 }),
    grip: new THREE.MeshPhysicalMaterial({ color: '#0e0e10', envMapIntensity: 1.1, roughness: 0.86, metalness: 0, bumpMap: grain, bumpScale: 2.4, sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color('#2a2a2e') }),
    rubber: new THREE.MeshStandardMaterial({ color: '#111113', envMapIntensity: 1.25, roughness: 0.8, metalness: 0 }),
    barrel: new THREE.MeshPhysicalMaterial({ color: '#111114', envMapIntensity: 1.15, roughness: 0.3, metalness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.35 }),
    gloss: new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 }),
    inner: new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.95, metalness: 0, side: THREE.BackSide }),
    chrome: new THREE.MeshStandardMaterial({ color: '#dcdee3', roughness: 0.16, metalness: 1 }),
    steel: new THREE.MeshStandardMaterial({ color: '#9fa1a8', roughness: 0.32, metalness: 1 }),
    gunmetal: new THREE.MeshStandardMaterial({ color: '#3b3c41', roughness: 0.38, metalness: 1 }),
    wine: new THREE.MeshStandardMaterial({ color: '#a7a8ae', roughness: 0.26, metalness: 1 }),
    red: new THREE.MeshPhysicalMaterial({ color: '#b3202f', roughness: 0.35, metalness: 0, clearcoat: 0.6 })
  };
  return P;
}
// A rubber ring with real ribs (flat-topped), for focus rings and dials.
function ribbed(r1, r2, h, ribs, capped) {
  const seg = ribs * 4, geo = new THREE.CylinderGeometry(r1, r1, h, seg, 1, !capped);
  const pos = geo.attributes.position, k = r2 / r1, n = (seg + 1) * 2;
  for (let i = 0; i < n; i++) { const c = i % (seg + 1); if (c % 4 >= 2) { pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k); } }
  geo.computeVertexNormals();
  return geo;
}
const printed = (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
// (basic and shader materials are skipped when shadows are assigned)

function buildLens() {
  const g = new THREE.Group();
  const axis = (geo) => { geo.rotateX(Math.PI / 2); return geo; };

  // barrel, outside and a dark inside
  g.add(new THREE.Mesh(axis(new THREE.CylinderGeometry(1.25, 1.25, 1.6, 128, 1, true)), P.barrel));
  g.add(new THREE.Mesh(axis(new THREE.CylinderGeometry(1.235, 1.235, 1.6, 128, 1, true)), P.inner));

  // ribbed rubber focus ring with its edges
  const focus = new THREE.Mesh(axis(ribbed(1.345, 1.305, 0.62, 96)), P.rubber);
  focus.position.z = 0.16; g.add(focus);
  [0.16 - 0.32, 0.16 + 0.32].forEach((z) => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.028, 12, 160), P.barrel); r.position.z = z; g.add(r); });

  // aperture ring with f-stop engraving
  const stops = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
  const apTex = canvasTex(2048, 96, (x, w, h) => {
    x.fillStyle = '#141416'; x.fillRect(0, 0, w, h);
    x.font = '700 40px Montserrat, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let k = 0; k < 2; k++) {
      stops.forEach((s, i) => {
        const cx = (k * 0.5 + (i + 0.5) / stops.length * 0.5) * w;
        x.fillStyle = i === 0 ? '#F3DFA2' : 'rgba(245,242,235,.9)';
        x.fillText(s, cx, h * 0.56);
        x.fillStyle = 'rgba(245,242,235,.55)'; x.fillRect(cx - 1, 6, 2, 12);
      });
    }
  });
  apTex.wrapS = THREE.RepeatWrapping; apTex.repeat.x = -1; apTex.offset.x = 1;
  const apRing = new THREE.Mesh(axis(new THREE.CylinderGeometry(1.29, 1.29, 0.2, 192, 1, true)), new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: apTex, roughness: 0.42, metalness: 0, clearcoat: 0.3 }));
  apRing.position.z = -0.42; g.add(apRing);

  // front lip, a thin wine line and the rear bayonet
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.055, 20, 180), P.gloss); lip.position.z = 0.8; g.add(lip);
  const wr = new THREE.Mesh(new THREE.TorusGeometry(1.262, 0.022, 14, 180), P.wine); wr.position.z = 0.56; g.add(wr);
  const mount = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.06, 16, 160), P.chrome); mount.position.z = -0.84; g.add(mount);
  const back = new THREE.Mesh(axis(new THREE.CylinderGeometry(1.08, 1.12, 0.16, 128, 1, true)), P.barrel); back.position.z = -0.9; g.add(back);

  // printed front ring
  const plate = canvasTex(1024, 1024, (x, w, h) => {
    const c = w / 2, rin = 0.96 / 1.25 * c;
    x.fillStyle = '#0e0e10'; x.beginPath(); x.arc(c, c, c, 0, Math.PI * 2); x.arc(c, c, rin, 0, Math.PI * 2, true); x.fill();
    const txt = 'YASNO MEDIA    CINE  35mm   1:1.4    Ø 82    ';
    x.font = '700 30px Montserrat, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const R = (rin + c) / 2 + 6, chars = Array.from(txt), step = (Math.PI * 2) / chars.length;
    chars.forEach((ch, i) => {
      const a = -Math.PI / 2 + i * step;
      x.save(); x.translate(c + Math.cos(a) * R, c + Math.sin(a) * R); x.rotate(a + Math.PI / 2);
      x.fillStyle = i < 11 ? 'rgba(235,233,228,.9)' : 'rgba(235,233,228,.55)'; x.fillText(ch, 0, 0); x.restore();
    });
    const da = -Math.PI / 2 - step * 1.4; x.fillStyle = COL.wineLight; x.beginPath(); x.arc(c + Math.cos(da) * R, c + Math.sin(da) * R, 8, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(245,242,235,.2)'; x.lineWidth = 2;
    for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, r1 = rin + 4, r2 = rin + (i % 5 === 0 ? 16 : 9); x.beginPath(); x.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); x.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2); x.stroke(); }
  });
  const face = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.25, 160, 1), new THREE.MeshBasicMaterial({ map: plate, transparent: true, toneMapped: false }));
  face.position.z = 0.795; g.add(face);
  const innerRing = new THREE.Mesh(axis(new THREE.CylinderGeometry(0.97, 0.97, 0.22, 96, 1, true)), new THREE.MeshStandardMaterial({ color: '#0a0a0b', roughness: 0.7, side: THREE.BackSide }));
  innerRing.position.z = 0.69; g.add(innerRing);

  // aperture blades: one shader plane, nine blades, opens with the scroll
  const apU = { uOpen: { value: 0.2 }, uRot: { value: 0 }, uMetal: { value: new THREE.Color('#2e2f34') }, uEdge: { value: new THREE.Color('#8a7a5a') } };
  const aperture = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 2.48), new THREE.ShaderMaterial({
    uniforms: apU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `
      uniform float uOpen; uniform float uRot; uniform vec3 uMetal; uniform vec3 uEdge; varying vec2 vUv;
      const float N = 9.0; const float PI = 3.14159265;
      void main(){
        vec2 p = vUv*2.0-1.0; float r = length(p);
        if (r > 1.0) discard;
        float sector = 2.0*PI/N;
        float a = atan(p.y,p.x) + uRot;
        float m = mod(a, sector) - sector*0.5;
        float R = mix(0.1, 0.94, uOpen);
        float poly = R*cos(sector*0.5)/cos(m);
        float aa = fwidth(r)*1.5;
        float blade = smoothstep(poly-aa, poly+aa, r);
        if (blade < 0.002) discard;
        float sp = a - (r - R)*2.4;
        float f = fract(sp/sector);
        float bi = floor(sp/sector);
        float seam = smoothstep(0.0,0.035,f);
        float shade = 0.78 + 0.22*fract(sin(bi*12.9898)*43758.5453);
        float light = 0.45 + 0.55*smoothstep(1.0, 0.0, r) + 0.25*(p.x*-0.4 + p.y*0.6);
        vec3 col = uMetal*shade*light*mix(0.45,1.0,seam);
        float edge = 1.0 - smoothstep(0.0, 0.05, r - poly);
        col += uEdge*edge*0.35;
        gl_FragColor = vec4(col, blade);
      }`
  }));
  aperture.position.z = 0.36; g.add(aperture);

  // coated front element: pure reflections of the studio, with the purple-green coating shift
  const capR = 1.437, capT = 0.75, capS = 0.5;
  const glassGeo = new THREE.SphereGeometry(capR, 96, 32, 0, Math.PI * 2, 0, capT); glassGeo.rotateX(Math.PI / 2);
  const glassU = { uPtr: { value: new THREE.Vector2() }, uFade: { value: 1 } };
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [160, 460], envMapIntensity: 2.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.onBeforeRender = () => { glassMat.opacity = glassU.uFade.value; };
  glass.scale.z = capS; glass.position.z = 0.62 - capS * capR * Math.cos(capT); glass.userData.noShadow = true; g.add(glass);
  [[0.82, 0.5, -1, 1.1], [0.66, 0.43, 1, 0.8]].forEach(([r, z, dir, k]) => {
    const em = glassMat.clone(); em.envMapIntensity = k; em.iridescenceThicknessRange = [220, 520];
    const el = new THREE.Mesh(new THREE.SphereGeometry(r * 1.6, 64, 16, 0, Math.PI * 2, 0, 0.66), em);
    el.geometry.rotateX(dir * Math.PI / 2); el.scale.z = 0.35; el.position.z = z; el.userData.noShadow = true;
    el.onBeforeRender = () => { em.opacity = glassU.uFade.value; }; g.add(el);
  });

  // inside: light (paper) and the brand dot at the end of the barrel
  const inside = new THREE.Mesh(new THREE.CircleGeometry(1.24, 96), new THREE.MeshBasicMaterial({ color: '#070708', toneMapped: false }));
  inside.position.z = -0.62; g.add(inside);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.075, 48), new THREE.MeshBasicMaterial({ color: COL.wine, toneMapped: false }));
  dot.position.z = -0.6; g.add(dot);

  // no stylised flare any more; kept as an empty hook for the scroll code
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  streak.visible = false; g.add(streak);

  return { g, focus, apRing, apU, glassU, dot, streak, inside };
}

function makeBokeh(count) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3), size = new Float32Array(count), col = new Float32Array(count * 3), seed = new Float32Array(count);
  const palette = [new THREE.Color(COL.butter), new THREE.Color(COL.wineLight), new THREE.Color(COL.paper), new THREE.Color(COL.butter)];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 9; pos[i * 3 + 1] = (Math.random() * 2 - 1) * 5; pos[i * 3 + 2] = -2 - Math.random() * 7;
    size[i] = 14 + Math.random() * 46; seed[i] = Math.random();
    const c = palette[i % palette.length]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const u = { uTime: { value: 0 }, uPR: { value: 1 }, uFade: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSize; attribute vec3 aColor; attribute float aSeed; uniform float uTime; uniform float uPR; uniform float uFade;
      varying vec3 vC; varying float vA;
      void main(){ vec3 p=position; p.x+=sin(uTime*0.12+aSeed*6.28)*0.35; p.y+=cos(uTime*0.1+aSeed*4.0)*0.3;
        vec4 mv=modelViewMatrix*vec4(p,1.0); gl_PointSize=aSize*uPR*(6.0/-mv.z); gl_Position=projectionMatrix*mv;
        vC=aColor; vA=(0.25+0.75*fract(aSeed*7.13))*uFade; }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ vec2 d=gl_PointCoord-0.5; float r=length(d); float disc=smoothstep(0.5,0.4,r); float ring=smoothstep(0.5,0.45,r)-smoothstep(0.45,0.38,r);
        gl_FragColor=vec4(vC, (disc*0.35+ring*0.4)*vA*0.55); }`
  });
  return { points: new THREE.Points(geo, mat), u };
}

/* ---------------- the camera: a mirrorless body built around the lens ---------------- */
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeBack = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

// Rounded box with smooth normals (the classic spherified-corner technique), good for matcap shading.
function rbox(w, h, d, r, seg) {
  const s = (seg || 3) * 2 + 1; r = Math.min(w / 2, h / 2, d / 2, r);
  const g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed();
  const pos = g.attributes.position.array, nor = g.attributes.normal.array;
  const half = 0.5 / s, bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r;
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 3) {
    p.fromArray(pos, i); n.copy(p);
    n.x -= Math.sign(n.x) * half; n.y -= Math.sign(n.y) * half; n.z -= Math.sign(n.z) * half; n.normalize();
    pos[i] = bx * Math.sign(p.x) + n.x * r; pos[i + 1] = by * Math.sign(p.y) + n.y * r; pos[i + 2] = bz * Math.sign(p.z) + n.z * r;
    nor[i] = n.x; nor[i + 1] = n.y; nor[i + 2] = n.z;
  }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

// Bounding box of the meshes that make up the camera (glows and streaks don't count).
const _bb = new THREE.Box3();
function meshBox(obj, box) {
  box.makeEmpty(); obj.updateWorldMatrix(true, true);
  obj.traverse((o) => { if (o.isMesh && !o.userData.noFit) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(_bb); } });
  return box;
}

// Push the front face of a box back towards the top (a slanted viewfinder front).
function shearFront(geo, k, h) {
  const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, n = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 3) {
    if (pos[i + 2] <= 0) continue;
    pos[i + 2] -= (pos[i + 1] + h / 2) * k;
    n.fromArray(nor, i); n.y += Math.max(0, n.z) * k; n.normalize(); n.toArray(nor, i);
  }
  geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.computeBoundingBox();
  return geo;
}

function buildRig(L) {
  L.streak.userData.noFit = true;
  const inner = new THREE.Group();
  const parts = [];
  function part(name, pivot, from, win, back, rot) {
    const g = new THREE.Group(); g.position.copy(pivot); g.userData.pivot = pivot.clone();
    inner.add(g); parts.push({ name, g, from, win, back: !!back, p0: pivot.clone(), r0: rot || new THREE.Euler(), e: 0 });
    return g;
  }
  function add(parent, geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat), pv = parent.userData.pivot || new THREE.Vector3();
    m.position.set((x || 0) - pv.x, (y || 0) - pv.y, (z || 0) - pv.z); parent.add(m); return m;
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const decal = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), printed(tex));
  // a top dial: ribbed edge and a printed face
  function dial(r, h, marks, accent) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ribbed(r, r * 0.95, h, 36), P.rubber));
    const face = canvasTex(256, 256, (x, w) => {
      const c = w / 2; x.fillStyle = '#131315'; x.beginPath(); x.arc(c, c, c, 0, Math.PI * 2); x.fill();
      x.font = '700 30px Montserrat, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      marks.forEach((m, i) => { const a = -Math.PI / 2 + (i / marks.length) * Math.PI * 2; x.fillStyle = i === 0 ? (accent || '#F3DFA2') : 'rgba(235,233,228,.9)'; x.fillText(m, c + Math.cos(a) * c * 0.7, c + Math.sin(a) * c * 0.7); });
      x.fillStyle = '#1c1c1f'; x.beginPath(); x.arc(c, c, c * 0.36, 0, Math.PI * 2); x.fill();
    });
    const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 64), new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.4, clearcoat: 0.4 }));
    top.rotation.x = -Math.PI / 2; top.position.y = h / 2 + 0.001; g.add(top);
    return g;
  }
  const place = (parent, obj, x, y, z) => { const pv = parent.userData.pivot; obj.position.set(x - pv.x, y - pv.y, z - pv.z); parent.add(obj); return obj; };

  const LZ = -1.5;
  const BW = 4.7, BH = 2.86, BD = 1.5, BX = -0.42, BY = 0.08, BZ = LZ - BD / 2;
  const RX = BX + BW / 2, LX = BX - BW / 2, TOP = BY + BH / 2, BACK = BZ - BD / 2;

  /* body: main block, leather grip, mount, front details, ports, rear screen */
  const body = part('body', V(BX, BY, BZ), { y: -1.0, ry: -0.6, s: 0.84 }, [0, 0.42]);
  add(body, rbox(BW, BH, BD, 0.13, 5), P.body, BX, BY, BZ);
  add(body, rbox(1.4, 2.74, 1.54, 0.4, 5), P.grip, LX + 0.71, BY - 0.06, LZ + 0.33);
  add(body, rbox(BW - 1.7, BH - 0.5, 0.1, 0.18, 3), P.grip, BX + 0.86, BY - 0.04, BACK - 0.02);
  add(body, rbox(BW - 1.55, BH - 0.36, 0.08, 0.16, 3), P.body, BX + 0.72, BY - 0.02, LZ + 0.03);
  add(body, new THREE.TorusGeometry(1.17, 0.055, 16, 160), P.chrome, 0, 0, LZ + 0.075);
  add(body, new THREE.TorusGeometry(1.255, 0.022, 12, 160), P.wine, 0, 0, LZ + 0.07);
  add(body, new THREE.RingGeometry(1.1, 1.24, 96), P.gloss, 0, 0, LZ + 0.072);
  const rel = add(body, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 32), P.gunmetal, 1.38, -0.62, LZ + 0.09); rel.rotation.x = Math.PI / 2;
  const badge = canvasTex(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.font = '600 44px Montserrat, Arial, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(190,188,184,.7)'; x.fillText('6K', 58, h / 2 + 3);
  });
  const bd = decal(badge, 0.58, 0.22); bd.position.set(1.52 - BX, 1.12 - BY, LZ + 0.075 - BZ); body.add(bd);
  const tally = add(body, new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshBasicMaterial({ color: '#ff5468', toneMapped: false }), -1.3, 1.12, LZ + 0.08);
  const glowTex = canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,90,110,1)'); g.addColorStop(1, 'rgba(255,90,110,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const tallyGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  tallyGlow.scale.set(0.34, 0.34, 1); tally.add(tallyGlow);
  add(body, rbox(0.08, 1.55, 1.05, 0.03, 2), P.rubber, RX + 0.02, BY - 0.15, BZ + 0.05);
  [[LX - 0.02, -1], [RX + 0.02, 1]].forEach(([x, s]) => { const lug = add(body, new THREE.TorusGeometry(0.11, 0.032, 12, 28), P.chrome, x, TOP - 0.28, BZ - 0.15); lug.rotation.y = Math.PI / 2; lug.position.x += s * 0.06; });
  // a soft contact shadow under the camera
  const shTex = canvasTex(256, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(10,0,4,.62)'); g.addColorStop(0.55, 'rgba(10,0,4,.25)'); g.addColorStop(1, 'rgba(10,0,4,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.9), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.7 }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(-0.3 - BX, -BH / 2 - 0.025, 0.3); sh.userData.noFit = true; body.add(sh);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.ShadowMaterial({ color: '#000000', opacity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(-BX, -BH / 2 - 0.02, 1.2); floor.userData.noFit = true; floor.userData.floor = true; body.add(floor);

  /* the lens screws onto the mount */
  const lensPart = part('lens', V(0, 0, 0), { z: 3.4, rz: 2.6 }, [0.16, 0.62], true);
  lensPart.add(L.g);
  const rearLen = -0.98 - LZ;
  const rear = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.19, rearLen, 128, 1, true), P.barrel);
  rear.geometry.rotateX(Math.PI / 2); rear.position.z = (LZ - 0.98) / 2; lensPart.add(rear);
  const sw = new THREE.Mesh(rbox(0.12, 0.34, 0.22, 0.04, 2), P.gloss); sw.position.set(1.2, -0.25, -1.2); lensPart.add(sw);

  /* top: viewfinder bump with a slanted front, hot shoe, eyecup, dials and buttons */
  const top = part('top', V(0, TOP + 0.4, BZ), { y: 2.4 }, [0.32, 0.7]);
  const HH = 0.72, HD = 1.95, HZ = LZ - 0.16 - HD / 2;
  add(top, shearFront(rbox(1.98, HH, HD, 0.1, 5), 0.62, HH), P.body, 0, TOP - 0.04 + HH / 2, HZ);
  add(top, rbox(0.82, 0.07, 0.78, 0.02, 2), P.chrome, 0, TOP - 0.04 + HH + 0.035, HZ - 0.12);
  add(top, rbox(0.62, 0.03, 0.48, 0.01, 1), P.gloss, 0, TOP - 0.04 + HH + 0.08, HZ - 0.12);
  add(top, rbox(1.45, 0.98, 0.36, 0.12, 4), P.rubber, 0, TOP + 0.36, HZ - HD / 2 - 0.14);
  const nameTex = canvasTex(1024, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 76px Montserrat, Arial, sans-serif'; x.fillStyle = 'rgba(200,198,194,.82)'; x.fillText('YASNO  MEDIA', w / 2, h / 2 + 4);
  });
  const slope = Math.atan(0.62), ny = TOP - 0.04 + 0.36, nz = HZ + HD / 2 - 0.36 * 0.62;
  const nm = decal(nameTex, 1.3, 0.16); nm.rotation.x = -slope; nm.position.set(0, ny - (TOP + 0.4) + Math.sin(slope) * 0.012, nz - BZ + Math.cos(slope) * 0.012); top.add(nm);
  place(top, dial(0.4, 0.26, ['M', 'S', 'A', 'P', '1', '2', '3'], '#F3DFA2'), -1.42, TOP + 0.13, LZ - 0.58);
  place(top, dial(0.37, 0.24, ['0', '1', '2', '3', '3', '2', '1']), -2.2, TOP + 0.12, BACK + 0.55);
  add(top, new THREE.CylinderGeometry(0.2, 0.21, 0.12, 40), P.gunmetal, -2.08, TOP - 0.06, LZ + 0.46);
  add(top, new THREE.TorusGeometry(0.28, 0.05, 14, 48), P.gloss, -2.08, TOP - 0.09, LZ + 0.46).rotation.x = Math.PI / 2;
  place(top, new THREE.Mesh(ribbed(0.3, 0.285, 0.12, 30, true), P.rubber), -2.1, TOP - 0.16, LZ + 0.88);
  add(top, new THREE.CylinderGeometry(0.1, 0.1, 0.07, 28), P.red, -1.32, TOP + 0.03, BACK + 0.38);
  add(top, new THREE.CylinderGeometry(0.1, 0.1, 0.07, 28), P.gloss, -1.75, TOP + 0.03, LZ - 0.2);
  add(top, new THREE.CylinderGeometry(0.12, 0.12, 0.07, 28), P.gloss, 1.4, TOP + 0.03, BACK + 0.6);

  const box = meshBox(inner, new THREE.Box3());
  const cOff = box.getCenter(new THREE.Vector3()).multiplyScalar(-1);
  return { inner, parts, tally, tallyGlow, cOff, lensPart: parts.find((p) => p.name === 'lens') };
}

/* ---------------- hero scene ---------------- */
function startHero() {
  const canvas = document.getElementById('lensGl'); const stage = document.getElementById('heroStage');
  if (!canvas || !stage) return false;
  const mobile = matchMedia('(max-width: 900px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  let prCap = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(prCap);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(new THREE.Color('#0d0a0b'), 1);
  const scene = new THREE.Scene();
  // a dark studio sweep with a low wine glow behind the camera
  const backdrop = canvasTex(512, 1024, (x, w, h) => {
    x.fillStyle = '#0b090a'; x.fillRect(0, 0, w, h);
    const g = x.createRadialGradient(w * 0.5, h * 0.36, 10, w * 0.5, h * 0.4, h * 0.62);
    g.addColorStop(0, '#4a1a2b'); g.addColorStop(0.35, '#2a1019'); g.addColorStop(0.7, '#130b0f'); g.addColorStop(1, '#0b090a');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const f = x.createLinearGradient(0, h * 0.62, 0, h); f.addColorStop(0, 'rgba(8,6,7,0)'); f.addColorStop(1, 'rgba(8,6,7,.85)');
    x.fillStyle = f; x.fillRect(0, 0, w, h);
  });
  scene.background = backdrop;
  const Z0 = 9.73, FOV0 = 20;
  const camera = new THREE.PerspectiveCamera(FOV0, 1, 0.01, 80); camera.position.set(0, 0, Z0);
  makeMats();
  scene.environment = makeStudio(renderer);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const key = new THREE.DirectionalLight('#fff4e8', 3.2); key.position.set(-5, 8, 7); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 30 });
  key.shadow.radius = 7; key.shadow.blurSamples = 16; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.015;
  scene.add(key, key.target);
  const rimR = new THREE.DirectionalLight('#ffe9de', 2.4); rimR.position.set(7, 3.5, -6); scene.add(rimR);
  const rimL = new THREE.DirectionalLight('#f4f2ff', 1.8); rimL.position.set(-7, 5, -5); scene.add(rimL);
  const L = buildLens();
  const R = buildRig(L);
  R.inner.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, lit = m && (m.isMeshStandardMaterial || (Array.isArray(m) && m.some((x) => x.isMeshStandardMaterial)));
    o.castShadow = !!lit && !o.userData.noShadow; o.receiveShadow = !!lit || o.userData.floor;
  });
  const outer = new THREE.Group(); outer.add(R.inner); scene.add(outer);
  const bokeh = makeBokeh(mobile ? 46 : 80); bokeh.points.visible = false; scene.add(bokeh.points);
  bokeh.u.uPR.value = renderer.getPixelRatio();
  const ribbon = makeRibbon({ len: 24, width: 0.2, seg: mobile ? 220 : 360, amp: 0.3, freq: 0.5, twist: 1.25 });
  ribbon.group.position.set(0, 0, -2.6); ribbon.group.rotation.z = 0.05; ribbon.group.visible = false; scene.add(ribbon.group);

  const fit = { rx: 0.2, ry: -0.55 };
  const base = { x: 0, y: 0, s: 0.5 }; let portrait = false, halfW = 1, halfH = 1, cvH = 1;
  const tmpCam = new THREE.PerspectiveCamera(FOV0, 1, 0.01, 80), pv = new THREE.Vector3();
  function projRect(w, h) {
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    outer.updateWorldMatrix(true, true);
    outer.traverse((o) => {
      if (!o.isMesh || o.userData.noFit) return;
      const bb = o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox);
      for (let i = 0; i < 8; i++) {
        pv.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(o.matrixWorld).project(tmpCam);
        const x = (pv.x + 1) / 2 * w, y = (1 - pv.y) / 2 * h;
        l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y);
      }
    });
    return { l, r, t, b };
  }
  function layout() {
    const w = canvas.clientWidth || stage.clientWidth, h = canvas.clientHeight || stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    cvH = h;
    portrait = w / h < 0.95;
    fit.rx = 0.2; fit.ry = -0.55;
    halfH = Z0 * Math.tan(THREE.MathUtils.degToRad(FOV0 / 2)); halfW = halfH * camera.aspect;
    tmpCam.aspect = w / h; tmpCam.position.set(0, 0, Z0); tmpCam.updateProjectionMatrix(); tmpCam.updateMatrixWorld();
    // the headline sits on top; the camera fills the space between it and the scroll cue
    const copy = document.getElementById('heroCopy'), cue = stage.querySelector('.cue');
    const copyBottom = copy ? copy.parentElement.offsetTop + copy.offsetTop + copy.offsetHeight : h * 0.32;
    const cueTop = cue ? cue.offsetTop : h - 110;
    const top = copyBottom + (portrait ? 16 : 24), bottom = Math.max(top + 150, cueTop - (portrait ? 12 : 20));
    const availH = (bottom - top) * 0.86, availW = w * (portrait ? 0.72 : 0.44), cy = top + (bottom - top) * 0.46;
    // measure the assembled rig in its 3/4 pose and fit it into the space above the headline
    R.parts.forEach((pt) => { pt.g.position.copy(pt.p0); pt.g.rotation.copy(pt.r0); pt.g.scale.setScalar(1); });
    R.inner.position.copy(R.cOff); outer.rotation.set(fit.rx, fit.ry, 0);
    const ppu = h / (2 * halfH); let s = 0.5, x = 0, y = 0;
    for (let i = 0; i < 5; i++) {
      outer.scale.setScalar(s); outer.position.set(x, y, 0); outer.updateMatrixWorld(true);
      const rc = projRect(w, h);
      s *= Math.min(availW / (rc.r - rc.l), availH / (rc.b - rc.t));
      x += (w / 2 - (rc.l + rc.r) / 2) / ppu; y -= (cy - (rc.t + rc.b) / 2) / ppu;
    }
    base.s = Math.min(s, 0.9); base.x = x; base.y = y;
    ribbon.group.position.y = (halfH - cy / ppu) * (Z0 + 2.6) / Z0;
  }
  layout();
  addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  addEventListener('load', layout);

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(stage);

  const INSIDE_DARK = new THREE.Color('#070708'), INSIDE_PAPER = new THREE.Color(COL.paper), INSIDE_ROOM = new THREE.Color('#202124');
  let sp = 0, t = 0, last = performance.now(), hover = 0, firstFrame = true;
  // the camera builds itself on its own clock, from the moment it first appears (it may arrive after the page has opened)
  let introT = 0;
  // weaker phones: if frames keep coming slowly, draw the camera at a lower resolution (never below 1.25 unless it is really struggling)
  let ema = 16, slowFor = 0, since = 0;
  function watchSpeed(raw, now) {
    if (prCap <= 1 || document.hidden) return;
    if (!since) since = now;
    ema = ema * 0.9 + Math.min(raw, 250) * 0.1;
    if (now - since < 1500) return; // let it settle after it starts, or after a change
    const limit = prCap > 1.25 ? 24 : 38;
    slowFor = ema > limit ? slowFor + raw : 0;
    if (slowFor > 800) {
      prCap = prCap > 1.5 ? 1.5 : prCap > 1.25 ? 1.25 : 1;
      renderer.setPixelRatio(prCap); layout(); YM.glPR = prCap;
      since = now; slowFor = 0; ema = 16;
    }
  }
  const v = new THREE.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = now - last, dt = Math.min(0.05, raw / 1000); last = now;
    if (!visible || document.hidden) return;
    watchSpeed(raw, now);
    if (!doc.classList.contains('paused') && !reduce) t += dt;
    if (!firstFrame) introT += dt;
    ptr.x = lerp(ptr.x, ptr.tx, 0.06); ptr.y = lerp(ptr.y, ptr.ty, 0.06);
    sp = lerp(sp, YM.heroP || 0, firstFrame ? 1 : 0.14);
    const p = sp, it = (reduce || !doc.classList.contains('anim')) ? 1 : clamp(introT / 3.2, 0, 1), ie = easeOut(it);
    YM.camIt = it;

    // assembly: every part flies to its place
    R.parts.forEach((pt) => {
      const q = clamp((it - pt.win[0]) / (pt.win[1] - pt.win[0]), 0, 1), e = pt.back ? easeBack(q) : easeOut(q), o = 1 - e, f = pt.from;
      pt.g.position.set(pt.p0.x + (f.x || 0) * o, pt.p0.y + (f.y || 0) * o, pt.p0.z + (f.z || 0) * o);
      pt.g.rotation.set(pt.r0.x + (f.rx || 0) * o, pt.r0.y + (f.ry || 0) * o, pt.r0.z + (f.rz || 0) * o);
      pt.g.scale.setScalar(f.s ? lerp(f.s, 1, e) : 1);
      pt.e = q;
    });

    const k = smooth(0, 0.28, p), d = smooth(0.36, 0.74, p);
    const tilt = (1 - k * 0.8) * (1 - d);
    R.inner.position.copy(R.cOff).multiplyScalar(1 - k);
    outer.position.set(lerp(base.x, 0, k), lerp(base.y, 0, k) + (1 - ie) * -0.25, 0);
    outer.scale.setScalar(lerp(base.s, 1, k));
    outer.rotation.set(lerp(fit.rx, 0, k) - ptr.y * 0.14 * tilt, lerp(fit.ry, 0, k) + ptr.x * 0.32 * tilt - (1 - ie) * 0.9, Math.sin(t * 0.25) * 0.02 * tilt);
    scene.updateMatrixWorld();

    L.g.getWorldPosition(v).project(camera);
    const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * cvH;
    const near = ptr.cx < 0 ? 0 : clamp(1 - Math.hypot(ptr.cx - sx, ptr.cy - sy) / (Math.min(innerWidth, innerHeight) * 0.3), 0, 1);
    hover = lerp(hover, near, 0.06);

    const breathe = Math.sin(t * 0.9) * 0.012;
    const open = lerp(0.16 + hover * 0.14 + breathe, 1, smooth(0.08, 0.5, p)) * lerp(0.35, 1, easeOut(R.lensPart.e));
    L.apU.uOpen.value = open; L.apU.uRot.value = open * 1.1;
    L.focus.rotation.z = p * 2.6 + ptr.x * 0.25 + t * 0.02;
    L.apRing.rotation.z = -open * 1.9;
    L.glassU.uPtr.value.set(ptr.x, ptr.y);

    camera.position.z = lerp(Z0, -0.08, d);
    camera.fov = lerp(FOV0, 58, smooth(0.5, 0.76, p));
    camera.updateProjectionMatrix();
    L.glassU.uFade.value = 1 - smooth(0.36, 0.52, p);
    L.dot.scale.setScalar(smooth(0.12, 0.3, p) * (1 - smooth(0.62, 0.72, p)));
    L.inside.material.color.copy(INSIDE_DARK).lerp(INSIDE_PAPER, smooth(0.06, 0.42, p)).lerp(INSIDE_ROOM, smooth(0.52, 0.7, p));
    L.streak.material.opacity = (0.26 + Math.sin(t * 2.3) * 0.07 + hover * 0.25) * (1 - smooth(0.25, 0.5, p)) * easeOut(R.lensPart.e);
    bokeh.u.uTime.value = t; bokeh.u.uFade.value = (1 - d) * ie * 0.4;
    bokeh.points.position.set(-ptr.x * 0.4, -ptr.y * 0.25, 0);
    ribbon.set(t, ptr.x * halfW * 1.1, (ptr.cx < 0 ? 0 : 0.25), (1 - smooth(0.2, 0.5, p)) * ie);

    // recording light: on once the camera is built
    const rec = it > 0.93 && (reduce || Math.floor(t * 1.25) % 2 === 0);
    R.tally.visible = rec;

    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; doc.classList.add('gl'); YM.gl = true; }
  }
  requestAnimationFrame(frame);
  return true;
}

/* ---------------- contact ribbon ---------------- */
function startRibbon() {
  const canvas = document.getElementById('ribbonGl'); if (!canvas) return;
  const host = canvas.parentElement;
  const mobile = matchMedia('(max-width: 900px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, YM.glPR || 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50); camera.position.set(0, 0, 9);
  const main = makeRibbon({ len: 26, width: 0.36, seg: mobile ? 220 : 380, amp: 0.42, freq: 0.42, twist: 1.4 });
  main.group.rotation.z = -0.1; scene.add(main.group);
  const thin = makeRibbon({ len: 26, width: 0.07, seg: 200, amp: 0.34, freq: 0.5, twist: 0.6, color: COL.wineLight, shadow: '#8a3a52', opacity: 0.7, glow: false });
  thin.group.rotation.z = -0.08; scene.add(thin.group);
  let halfW = 4;
  // where the section sits, kept between frames (asking the browser on every frame forces extra layout work)
  let hr = { l: 0, w: 1, t: 0, h: 1 }, hrN = 0;
  function measureHost() { const r = host.getBoundingClientRect(); hr = { l: r.left, w: r.width || 1, t: r.top + scrollY, h: r.height }; }
  function layout() {
    measureHost();
    const w = host.clientWidth, h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = 9 * Math.tan(THREE.MathUtils.degToRad(17.5)); halfW = halfH * camera.aspect;
    const portrait = w / h < 0.95;
    const foot = host.querySelector('.foot');
    const py = foot ? foot.getBoundingClientRect().top - host.getBoundingClientRect().top - (portrait ? 40 : 60) : h * 0.75;
    const yw = halfH - (py / h) * 2 * halfH;
    main.group.position.set(0, yw, 0);
    thin.group.position.set(0, yw - 0.35, -1.5);
  }
  layout(); addEventListener('resize', layout);
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(host);
  let visible = false;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '120px' }).observe(host);
  let t = 0, last = performance.now(), bx = 0, bz = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    if (!doc.classList.contains('paused') && !reduce) t += dt;
    if (++hrN % 60 === 0) measureHost();
    const rTop = hr.t - scrollY, rBottom = rTop + hr.h;
    const inside = ptr.cy > rTop && ptr.cy < rBottom;
    bx = lerp(bx, ((ptr.cx - hr.l) / hr.w * 2 - 1) * halfW * 1.05, 0.08);
    bz = lerp(bz, inside ? 0.6 : 0, 0.05);
    main.set(t, bx, bz); thin.set(t * 0.8 + 3, bx, bz * 0.6);
    renderer.render(scene, camera);
    if (!doc.classList.contains('gl')) { doc.classList.add('gl'); YM.gl = true; }
  }
  requestAnimationFrame(frame);
}

try {
  if (glOK()) {
    startHero();
    // the contact ribbon is a second 3D scene: build it only when the contact section comes near
    const rib = document.getElementById('ribbonGl');
    if (rib && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); try { startRibbon(); } catch (e) { console.warn('ribbon', e); } } }, { rootMargin: '150% 0px' });
      io.observe(rib.parentElement || rib);
    } else startRibbon();
  }
} catch (e) {
  doc.classList.remove('gl'); doc.classList.add('nogl'); YM.gl = false;
  console.warn('lens fallback', e);
}
})();
