var fA = (A, e) => () => (A && (e = A((A = 0))), e);
function oo(A, e, i, t = !1) {
  let o = Qt(A.map((l, h) => e[h] - l)),
    a = Qt(ut(o, [0, 1, 0])),
    d = ut(a, o),
    s = (l, h) => [...l.map((n) => n * h), -hg(l, A) * h],
    c = [
      s(a, i * (t ? 1 : 9 / 16)),
      s(d, i),
      s(o, t ? 1 / 32 : 60 / 59.9),
      t ? [0, 0, 0, 1] : s(o, 1),
    ];
  return (
    t || (c[2][3] -= 6 / 59.9),
    Array.from({ length: 16 }, (l, h) => c[h % 4][h >> 2])
  );
}
function rr(A = [0, 2.5, 7.72], e = [0, 1.8, -0.8], i = 35) {
  let t = oo(A, e, 1 / Math.tan((tr * i) / 360));
  function o([a, d, s]) {
    let c = (l) => t[l] * a + t[l + 4] * d + t[l + 8] * s + t[l + 12];
    return c(3) < 0.08
      ? [-8e3, -8e3]
      : [800 * (1 + c(0) / c(3)), 450 * (1 - c(1) / c(3))];
  }
  return { camera: A, projection: t, project: o };
}
function so(A, e) {
  let i = Qt([-4 * A, 6, 2]);
  return {
    lightDirection: i,
    shadowProjection: oo(
      i.map((t) => t * 13),
      [0, 0, 0],
      1 / 6.5,
      !0,
    ),
    shadowResolution: e >= 1280 ? 1024 : 512,
    shadowBias: 6e-4,
    shadowFilterRadius: 0,
    closedBackFaces: !1,
    exposure: 1.42,
  };
}
function Eg(A, e, i, t, o, a, d, s, c) {
  let l = qA(d),
    h = he(d),
    n = qA(s),
    g = he(s),
    m = qA(c),
    p = he(c);
  if (!(t * o * a > 0)) throw Error("Invalid scale");
  return [
    t * n * m,
    t * n * p,
    -t * g,
    0,
    o * (h * g * m - l * p),
    o * (h * g * p + l * m),
    o * h * n,
    0,
    a * (l * g * m + h * p),
    a * (l * g * p - h * m),
    a * l * n,
    0,
    A,
    e,
    i,
    1,
  ];
}
function yg(A, e, i, t, o) {
  let a = [],
    d = [],
    s = [],
    c = [],
    l = (n, g, m, p) => {
      (a.push(...n), d.push(...g), s.push(m, p));
    };
  function h(n, g, m) {
    let p = a.length / 3;
    for (let I = 0; I <= g; I++)
      for (let k = 0; k <= n; k++) {
        let u = k / n,
          D = I / g,
          [M, B] = m(u, D);
        if ((l(M, B, u * o[0], (1 - D) * o[1]), k && I)) {
          let N = p + I * (n + 1) + k,
            w = N - n - 2;
          ((A !== "sphere" || I > 1) && c.push(w, w + 1, N),
            (A !== "sphere" || I < g) && c.push(N, N - 1, w));
        }
      }
  }
  if (A === "box")
    for (let n of [
      [0, 0, 1],
      [0, 0, -1],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
    ]) {
      let g = n[1] ? [1, 0, 0] : ut([0, 1, 0], n),
        m = ut(n, g);
      h(1, 1, (p, I) => [
        n.map((k, u) => k * 0.5 + g[u] * (p - 0.5) + m[u] * (I - 0.5)),
        n,
      ]);
    }
  else if (A === "sphere")
    h(16, 10, (n, g) => {
      let m = tr * (g - 0.5),
        p = [he(XA * n) * qA(m), he(m), qA(XA * n) * qA(m)];
      return [p, p];
    });
  else if (A === "ring")
    h(36, 6, (n, g) => {
      let m = qA(XA * n),
        p = he(XA * n),
        I = e + i * qA(XA * g);
      return [
        [m * I, p * I, i * he(XA * g)],
        [m * qA(XA * g), p * qA(XA * g), he(XA * g)],
      ];
    });
  else {
    h(t, 1, (n, g) => {
      let m = he(XA * n),
        p = qA(XA * n),
        I = i + g * (e - i);
      return [[I * m, g - 0.5, I * p], Qt([m, i - e, p])];
    });
    for (let n of [1, -1]) {
      let g = n === 1 ? e : i,
        m = [0, n, 0],
        p = a.length / 3;
      if (g) {
        l([0, 0.5 * n, 0], m, 0.5, 0.5);
        for (let I = 0; I <= t; I++) {
          let k = (XA * I * n) / t,
            u = he(k),
            D = qA(k);
          (l([u * g, 0.5 * n, D * g], m, 0.5 + 0.5 * u, 0.5 + 0.5 * D),
            I && c.push(p, p + I, p + I + 1));
        }
      }
    }
  }
  return {
    positions: a,
    normals: d,
    uvs: s,
    indices: c,
    castsShadow: !0,
    twoSidedShadow: !0,
  };
}
function bg(A) {
  let e = typeof A == "number" ? A.toString(16).padStart(6, "0") : A.slice(1),
    i = e.length === 3 ? [...e].map((t) => t + t).join("") : e;
  return [0, 2, 4].map((t) => {
    let o = parseInt(i.slice(t, t + 2), 16) / 255;
    return o < 0.04045 ? o / 12.92 : ((o + 0.055) / 1.055) ** 2.4;
  });
}
function ht(A = 1, e = () => [1, 1, 1]) {
  let i = new Map(),
    t = new Map(),
    o = new Map(),
    a = [],
    d = 0;
  function s(l, h, n, g, m, p, I, k, u, D, M, B, N, w) {
    let R = D?.repeat || [1, 1],
      b = [l, ...h, ...R, Number(w)].join("-");
    if (!i.has(b)) {
      let L = yg(l, ...h, R);
      ((L.castsShadow = !w), i.set(b, { id: b, kind: "geometry", data: L }));
    }
    if (D && !t.has(D)) {
      let L = "tex" + t.size,
        { width: O, height: v, rgba: Y } = D;
      (t.set(D, L),
        i.set(L, {
          id: L,
          kind: "texture",
          data: { width: O, height: v, rgba: Y, filter: "bilinear" },
        }));
    }
    let E = w ? [1.6, 1.42, 1.3] : e(n, g, m),
      Z = {
        tint: bg(u).map((L, O) => (L * Math.round(E[O] * 24)) / 24),
        shading: w ? "unlit" : "reference",
      };
    D && (Z.colorTexture = t.get(D));
    let z = JSON.stringify(Z);
    if (!o.has(z)) {
      let L = "finish" + o.size;
      (o.set(z, L), i.set(L, { id: L, kind: "material", data: Z }));
    }
    (a.push({
      geometryId: b,
      materialId: o.get(z),
      transform: Eg(n * A, g, m, p, I, k, M, B * A, N * A),
    }),
      (d += i.get(b).data.indices.length / 3));
  }
  let c = [0, 0, 0];
  return {
    box(l, h, n, g, m, p, I, k = null, u = 0, D = 0, M = 0, B = !1) {
      s("box", c, l, h, n, g, m, p, I, k, u, D, M, B);
    },
    ball(l, h, n, g, m, p, I, k = 0, u = !1) {
      s("sphere", c, l, h, n, g, m, p, I, null, 0, 0, k, u);
    },
    pole(l, h, n, g, m, p, I, k = 0, u = 0, D = !1, M = 16) {
      s("pole", [g, m, M], l, h, n, 1, p, 1, I, null, u, 0, k, D);
    },
    ring(l, h, n, g, m, p, I = 0) {
      s("ring", [g, m, 0], l, h, n, 1, 1, 1, p, null, I, 0, 0, !1);
    },
    drawCount() {
      return a.length;
    },
    scene() {
      return { resources: [...i.values()], draws: a, triangles: d };
    },
  };
}
var he,
  qA,
  tr,
  XA,
  Qt,
  ut,
  hg,
  Zi = fA(() => {
    (({ sin: he, cos: qA, PI: tr } = Math),
      (XA = 2 * tr),
      (Qt = (A) => A.map((e) => e / Math.hypot(...A))),
      (ut = ([A, e, i], [t, o, a]) => [
        e * a - i * o,
        i * t - A * a,
        A * o - e * t,
      ]),
      (hg = (A, e) => A.reduce((i, t, o) => i + t * e[o], 0)));
  });
// MONARCH_RUNTIME
function br(A, e) {
  let i = A.createProgram();
  for (let [o, a] of [
    [A.VERTEX_SHADER, VE],
    [A.FRAGMENT_SHADER, e],
  ]) {
    let d = A.createShader(o);
    if (
      (A.shaderSource(d, a),
      A.compileShader(d),
      !A.getShaderParameter(d, A.COMPILE_STATUS))
    )
      throw Error(A.getShaderInfoLog(d));
    (A.attachShader(i, d), A.deleteShader(d));
  }
  if ((A.linkProgram(i), !A.getProgramParameter(i, A.LINK_STATUS)))
    throw Error(A.getProgramInfoLog(i));
  let t = (o) => A.getUniformLocation(i, o);
  return {
    program: i,
    ...Object.fromEntries(
      "clip shadeClip eye key clock gate lamps feet textured image shadow"
        .split(" ")
        .map((o) => [o, t(o)]),
    ),
  };
}
function wr(A) {
  let e = br(A, fr),
    i = br(A, XE),
    t = br(A, qE),
    o = 768,
    a = A.createTexture(),
    d = A.createFramebuffer();
  (A.activeTexture(A.TEXTURE1),
    A.bindTexture(A.TEXTURE_2D, a),
    A.texStorage2D(A.TEXTURE_2D, 1, A.DEPTH_COMPONENT24, o, o));
  let s = (u, D) => A.texParameteri(A.TEXTURE_2D, u, D);
  for (let u of [A.TEXTURE_MIN_FILTER, A.TEXTURE_MAG_FILTER]) s(u, A.LINEAR);
  for (let u of [A.TEXTURE_WRAP_S, A.TEXTURE_WRAP_T]) s(u, A.CLAMP_TO_EDGE);
  if (
    (s(A.TEXTURE_COMPARE_MODE, A.COMPARE_REF_TO_TEXTURE),
    s(A.TEXTURE_COMPARE_FUNC, A.LEQUAL),
    A.bindFramebuffer(A.FRAMEBUFFER, d),
    A.framebufferTexture2D(
      A.FRAMEBUFFER,
      A.DEPTH_ATTACHMENT,
      A.TEXTURE_2D,
      a,
      0,
    ),
    A.drawBuffers([A.NONE]),
    A.readBuffer(A.NONE),
    A.checkFramebufferStatus(A.FRAMEBUFFER) !== A.FRAMEBUFFER_COMPLETE)
  )
    throw Error("NexusGL shadow buffer");
  (A.bindFramebuffer(A.FRAMEBUFFER, null),
    A.enable(A.DEPTH_TEST),
    A.enable(A.CULL_FACE),
    A.cullFace(A.BACK));
  let c = -1,
    l = [],
    h = [],
    n,
    g = 0;
  function m(u, D) {
    let M = A.createBuffer();
    return (
      A.bindBuffer(u, M),
      A.bufferData(u, D, A.STATIC_DRAW),
      h.push(() => A.deleteBuffer(M)),
      M
    );
  }
  function p(u, D, M, B, N = 0) {
    (A.enableVertexAttribArray(u),
      A.vertexAttribPointer(u, D, A.FLOAT, !1, M * 4, B * 4),
      A.vertexAttribDivisor(u, N));
  }
  function I(u, D) {
    (h.forEach((N) => N()), (h = []), (l = []));
    let M = new Map(),
      B = new Map();
    (A.activeTexture(A.TEXTURE0), A.bindTexture(A.TEXTURE_2D, null));
    for (let { id: N, kind: w, data: R } of u.values())
      if (w === "texture") {
        let b = A.createTexture();
        (M.set(N, b),
          h.push(() => A.deleteTexture(b)),
          A.bindTexture(A.TEXTURE_2D, b),
          A.texImage2D(
            A.TEXTURE_2D,
            0,
            A.RGBA,
            R.width,
            R.height,
            0,
            A.RGBA,
            A.UNSIGNED_BYTE,
            new Uint8Array(R.rgba),
          ),
          A.generateMipmap(A.TEXTURE_2D),
          s(A.TEXTURE_MIN_FILTER, A.LINEAR_MIPMAP_LINEAR));
      }
    for (let [N, w] of D.entries()) {
      let R = u.get(w.materialId).data,
        b = u.get(w.geometryId).data,
        E = w.geometryId + "/" + R.colorTexture;
      B.has(E) ||
        B.set(E, {
          ids: [],
          mesh: b,
          texture: M.get(R.colorTexture),
          animated: !1,
        });
      let F = B.get(E);
      (F.ids.push(N), n.moving.has(N) && (F.animated = !0));
    }
    for (let N of B.values()) {
      let { mesh: w, ids: R } = N,
        b = A.createVertexArray();
      (A.bindVertexArray(b), h.push(() => A.deleteVertexArray(b)));
      for (let [Z, z] of [w.positions, w.normals, w.uvs].entries())
        (m(A.ARRAY_BUFFER, new Float32Array(z)), p(Z, Z === 2 ? 2 : 3, 0, 0));
      m(A.ELEMENT_ARRAY_BUFFER, new Uint32Array(w.indices));
      let E = new Float32Array(R.length * 20);
      R.forEach((Z, z) => {
        let L = D[Z],
          O = u.get(L.materialId).data;
        (E.set(L.transform, 20 * z),
          E.set(O.tint, 20 * z + 16),
          (E[20 * z + 19] =
            Z === n.portalIndex ? 2 : +(O.shading === "unlit")));
      });
      let F = m(A.ARRAY_BUFFER, E);
      for (let Z = 0; Z < 5; Z++) p(Z + 3, 4, 20, 4 * Z, 1);
      l.push({
        ...N,
        instances: F,
        packed: E,
        vao: b,
        count: w.indices.length,
      });
    }
    (l.reverse(), A.bindVertexArray(null));
  }
  function k(u, D, M) {
    (A.useProgram(u.program), A.uniformMatrix4fv(u.clip, !1, D));
    for (let B of l)
      (M && !B.mesh.castsShadow) ||
        (A.bindVertexArray(B.vao),
        M ||
          (A.uniform1i(u.textured, B.texture ? 1 : 0),
          B.texture && A.bindTexture(A.TEXTURE_2D, B.texture)),
        A.drawElementsInstanced(
          A.TRIANGLES,
          B.count,
          A.UNSIGNED_INT,
          0,
          B.ids.length,
        ));
    A.bindVertexArray(null);
  }
  return {
    configure(u) {
      let D = new Float32Array(16).fill(-1e3);
      (D.set(u.feet.subarray(0, 16)), (n = u), (n.feet = D));
    },
    tick(u) {
      g = u;
    },
    submit(u) {
      let { frame: D, resources: M, draws: B } = u,
        { view: N } = D,
        w = D.width <= 480 ? i : e;
      u.revision !== c &&
        (I(M, B),
        (c = u.revision),
        A.bindFramebuffer(A.FRAMEBUFFER, d),
        A.viewport(0, 0, o, o),
        A.clear(A.DEPTH_BUFFER_BIT),
        k(t, N.shadowProjection, !0),
        A.bindFramebuffer(A.FRAMEBUFFER, null));
      for (let R of l)
        R.animated &&
          (R.ids.forEach((b, E) => {
            n.moving.has(b) && R.packed.set(B[b].transform, 20 * E);
          }),
          A.bindBuffer(A.ARRAY_BUFFER, R.instances),
          A.bufferSubData(A.ARRAY_BUFFER, 0, R.packed));
      (A.viewport(0, 0, A.drawingBufferWidth, A.drawingBufferHeight),
        A.clearColor(0.025, 0.036, 0.075, 1),
        A.clear(A.COLOR_BUFFER_BIT | A.DEPTH_BUFFER_BIT),
        A.useProgram(w.program),
        A.uniform3fv(w.eye, N.camera),
        A.uniform3fv(w.key, N.lightDirection),
        A.uniform4fv(w.lamps, n.lamps),
        A.uniform4fv(w.feet, n.feet),
        A.uniform1f(w.clock, g),
        A.uniform1f(w.gate, n.gate),
        A.uniformMatrix4fv(w.shadeClip, !1, N.shadowProjection),
        A.activeTexture(A.TEXTURE1),
        A.bindTexture(A.TEXTURE_2D, a),
        A.uniform1i(w.shadow, 1),
        A.activeTexture(A.TEXTURE0),
        A.uniform1i(w.image, 0),
        k(w, N.projection, !1));
    },
    invalidate() {
      c = -1;
    },
    dispose() {
      (h.forEach((u) => u()),
        A.deleteProgram(e.program),
        A.deleteProgram(i.program),
        A.deleteProgram(t.program),
        A.deleteFramebuffer(d),
        A.deleteTexture(a));
    },
  };
}
var VE,
  fr,
  XE,
  qE,
  Js = fA(() => {
    ((VE = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 world;
layout(location=7) in vec4 finish;
uniform mat4 clip;
out vec3 P,N;
out vec2 st;
flat out vec4 tint;
void main(){
 P=(world*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(world)))*normal);
 st=uv;tint=finish;gl_Position=clip*vec4(P,1.);
 gl_Position.z=gl_Position.z*2.-gl_Position.w;
}`),
      (fr = `#version 300 es
precision highp float;
in vec3 P,N;
in vec2 st;
flat in vec4 tint;
uniform mat4 shadeClip;
uniform vec3 eye,key;
uniform vec4 lamps[6];
uniform vec4 feet[4];
uniform float clock,gate;
uniform sampler2D image;
uniform highp sampler2DShadow shadow;
uniform int textured;
out vec4 color;
float noise(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float sat(float a){return clamp(a,0.,1.);}
vec3 tone(vec3 v){return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);}
void main(){
 vec3 v=eye-P;
 float distanceEye=length(v);v/=distanceEye;
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 paint=textured==1?texture(image,st).rgb:vec3(1.);
 vec3 base=tint.rgb*paint*paint;
 float grain=noise(floor(P*215.));
 float rim=1.-abs(dot(v,n));
 vec3 lit;
 if(tint.w>1.5){
   // A recessed passage with a view-dependent vanishing point inside the gilt glass.
   vec2 ray=vec2(st.x-.5,.5-st.y);
   vec2 q=abs(ray);
   vec2 aim=vec2(-v.x*.21,-v.y*.09);
   float span=max(q.x,q.y);
   vec3 corridor=vec3(.014,.012,.037)+vec3(.061,.072,.11)*rim;
   if(gate>.5){
    for(int i=1;i<12;i++){
     float depth=float(i)*.071;
     vec2 a=abs(ray-aim*depth);
     float edge=abs(max(a.x,a.y)-.5*(1.-depth));
     corridor+=vec3(.42,.076,.043)*(1.-smoothstep(.001,.005,edge));
    }
    vec2 u=abs(ray-aim*.82);
    float door=max(u.x*1.3,u.y);
    corridor+=vec3(.31,.039,.018)*(.36/(door+.04)-.52);
    if(door<.137)corridor=gate>1.5?vec3(3.,1.8,.64):door>.124?vec3(1.9,.59,.16):vec3(.54,.029,.021);
    if(length((ray-aim*.82-vec2(.068,-.015))*vec2(.5,1.))<.009)corridor=vec3(2.,1.5,.18);
   }else corridor+=vec3(.06,.087,.132)*smoothstep(.55,.6,fract((ray.x+ray.y*3.+v.x)*.63));
   lit=corridor;
 }else if(tint.w>0.5){
   lit=base*(1.04+.037*sin(clock*2.8));
   if(textured==1){
     float seed=noise(vec3(floor(st.x*153.),5.,1.));
     float streak=fract(st.y*2.-clock*(.39+seed*.6)+seed*6.);
     lit+=vec3(.18,.32,.4)*smoothstep(.95,1.,streak)*step(.7,seed);
   }
 }else{
   vec3 sp=(shadeClip*vec4(P+n*.02,1.)).xyz;
   float occ=1.;
   if(max(abs(sp.x),abs(sp.y))<.995)occ=texture(shadow,vec3(sp.xy*.5+.5,sp.z-.00065));
   float floorY=sat(P.y*2.5);
   vec3 ambient=mix(vec3(.12,.074,.064),vec3(.21,.27,.44),n.y*.5+.5);
   float ao=1.;
   if(P.y<.16){
     for(int i=0;i<4;++i){
       vec4 shape=feet[i];
       vec2 delta=max(abs(P.xz-shape.xy)-shape.zw,vec2(0.));
       ao*=.32+.68*smoothstep(0.,.44,length(delta));
     }
   }
   vec3 indirect=ambient*(.55+.45*floorY);
   vec3 diffuse=indirect+vec3(.43,.64,.92)*sat(dot(key,n))*occ;
   vec3 spec=vec3(0.);
   float polish=textured==1?.24:.11;
   for(int i=0;i<6;i++){
     vec4 lamp=lamps[i];
     vec3 delta=lamp.xyz-P;
     float dist=dot(delta,delta)+.015;
     vec3 l=delta*inversesqrt(dist);
     vec3 energy=lamp.w<0.?vec3(.34,.69,1.):vec3(1.,.468,.167);
     energy*=abs(lamp.w)*(.988+.012*sin(clock*3.+lamp.x))/(.5+dist);
     float ndl=sat(dot(l,n));
     diffuse+=energy*(ndl+.09);
     float shine=sat(dot(n,normalize(l+v)));
     spec+=energy*pow(shine,42.)*ndl*(.042+polish*rim*rim);
   }
   lit=(base*diffuse+spec)*ao;
   lit+=base*rim*rim*.093;
 }
 float fog=1.-exp(-.00142*distanceEye*distanceEye);
 vec3 film=mix(lit,vec3(.092,.129,.23),fog*.74);
 color=vec4(sqrt(tone(max(vec3(0.),film*(.95+.1*grain))))+(grain-.5)*.013,1.);
}`),
      (XE =
        fr.slice(0, fr.indexOf(" float grain=")) +
        `
 float ndl=max(0.,dot(n,key));
 vec3 light=vec3(.28,.24,.32)+vec3(.34,.43,.62)*ndl;
 for(int i=0;i<6;i++){
  vec3 d=lamps[i].xyz-P;
  float energy=abs(lamps[i].w)/(.85+dot(d,d));
  light+=energy*(lamps[i].w<0.?vec3(.2,.38,.69):vec3(.59,.22,.056));
 }
 vec3 rgb=base*(tint.w>.5?vec3(1.7):light);
 if(tint.w>1.5&&gate>.5){
  vec2 q=abs(st-.5);
  rgb=max(q.x*1.32,q.y)<.14?(gate>1.5?vec3(2.,1.,.3):vec3(.9,.065,.02)):vec3(.15,.018,.034);
 }
 color=vec4(sqrt(rgb/(.56+rgb)),1.);
}`),
      (qE = `#version 300 es
precision highp float;
in vec3 P;
void main(){if(P.y>4.2)discard;}`));
  });
function kr({ family: A, plan: e }) {
  let [i, t, o, a] = WE[A],
    d = e % 5,
    s = Math.floor(e / 5),
    c = (A + d) % 5,
    l = o + d * 0.17 + s * 0.081,
    h = 3 + s,
    n = A === 1,
    g = n ? -14 - 4.4 * s - 0.29 * d : -2.59 - 0.34 * c - 0.27 * s,
    m = a + 0.21 * s + 0.07 * d,
    p = Array.from({ length: 4 + d }, (I, k) => {
      let u = k / (3 + d);
      return [
        0.06,
        0.15 + 0.54 * u,
        0.12 + 0.62 * (k % 2),
        0.12 + 0.65 * Math.sin(Math.PI * u),
        0.1 + 0.72 * +(k === 1 || k === 4),
      ][d];
    });
  return {
    shape: n ? "arcade" : i,
    construction: t,
    width: l,
    wall: g,
    height: m,
    roof: s,
    foot: d,
    sides: p,
    bays: n ? h : 3 + c,
    arch: (A + e) % 4,
    vault: s,
    side: e % 2 ? -1 : 1,
    offset: n ? 0 : (d - 2) * 0.055,
  };
}
function Zs(A, e) {
  let i = Math.max(
    0,
    Math.min(
      A.sides.length - 1,
      Math.floor(((e - A.wall) / (7.6 - A.wall)) * A.sides.length),
    ),
  );
  return A.sides[i];
}
function Os(A, e, i) {
  let t = A.shell,
    {
      width: o,
      height: a,
      wall: d,
      construction: s,
      foot: c,
      roof: l,
      sides: h,
    } = t,
    { box: n, ring: g, pole: m } = e,
    p = o / 2,
    I = 7.6 - d,
    k = I / h.length,
    u = "#d9ceaa",
    D = "#183042",
    M = i.brass,
    B = "#784837",
    N = i.dark,
    w = [
      "pipes",
      "clockwork",
      "gantry",
      "porthole",
      "platform",
      "sawtooth",
      "orrery",
    ].includes(s),
    R = ["glasshouse", "glazing", "lancet", "sawtooth", "platform"].includes(s),
    b = w ? D : N,
    E = s === "ceramic" || s === "colonnade" ? u : b,
    F = e.drawCount();
  function Z(v, Y, J) {
    m(v, J / 2, Y, 0.109, 0.15, J, E);
    for (let K of [0.19, 1.13, J - 0.16]) m(v, K, Y, 0.177, 0.183, 0.119, M);
  }
  for (let v of [-1, 1])
    for (let Y = 0; Y < h.length; Y++) {
      let J = d + (Y + 0.5) * k,
        K = v * (p - h[Y]),
        x = Y ? h[Y - 1] : 0,
        X = w
          ? "#526073"
          : s === "ceramic"
            ? "#739995"
            : R
              ? "#364651"
              : "#fff";
      (n(
        K + v * 0.052,
        a * 0.5,
        J,
        0.109,
        a,
        k + 0.004,
        X,
        w || R || s === "ceramic" ? null : i.wallpaper,
      ),
        n(
          v * (p - (h[Y] + x) / 2),
          a * 0.5,
          J - k / 2,
          0.11 + Math.abs(h[Y] - x),
          a,
          0.109,
          E,
        ),
        n(K - v * 0.04, 0.48, J, 0.12, 0.96, k, E, i.wood));
      for (let C of [0.14, 1.01, a - 0.26])
        n(K - v * 0.11, C, J, 0.16, 0.095, k, C === 1.01 ? M : b);
      let tA = K - v * 0.17;
      if (
        (n(tA, a * 0.5, J - k / 2, 0.18, a, 0.19, b),
        s === "stacks" || s === "drawers" || s === "niche")
      )
        for (let C = 0; C < 6; C++) {
          n(tA, 1.16 + C * 0.42, J, 0.25, 0.057, k * 0.88, B);
          for (let Q = 0; Q < (s === "drawers" ? 3 : 8); Q++) {
            let y = s === "drawers" ? 3 : 8,
              S = (k * 0.84) / y,
              U = J + S * (Q - (y - 1) / 2);
            s === "niche"
              ? m(tA, 1.345 + C * 0.42, U, 0.056, 0.071, 0.27, Q % 3 ? D : M)
              : n(
                  tA,
                  1.37 + C * 0.42,
                  U,
                  0.21,
                  0.31 - +(s === "stacks") * 0.053 * (Q % 3),
                  S * 0.91,
                  [M, N, B, i.velvet][(C + Q) % 4],
                );
          }
        }
      else if (R || s === "screens" || s === "clerestory") {
        n(
          tA,
          2.56,
          J,
          0.057,
          2.76,
          k * 0.78,
          s === "screens" ? "#c4d8bb" : "#8cc6de",
          s === "screens" ? null : i.sky,
          0,
          0,
          0,
          !0,
        );
        for (let C = -1; C <= 1; C++)
          n(tA - v * 0.06, 2.57, J + C * k * 0.375, 0.12, 2.84, 0.057, b);
        for (let C = 0; C < 4; C++)
          n(tA - v * 0.06, 1.2 + C * 0.9, J, 0.12, 0.049, k * 0.8, b);
      } else if (s === "porthole" || s === "clockwork" || s === "orrery") {
        n(tA, 2.61, J, 0.053, 1.43, 1.43, D);
        for (let C = 0; C < 2; C++)
          m(
            tA - v * 0.04,
            2.61,
            J,
            0.68 - 0.09 * C,
            0.68 - 0.09 * C,
            0.082 + C * 0.061,
            C ? (s === "porthole" ? "#338597" : N) : M,
            Math.PI / 2,
          );
        for (let C = 0; C < 12; C++) {
          let Q = (C * Math.PI) / 6;
          n(
            tA - v * 0.137,
            2.61 + 0.5 * Math.cos(Q),
            J + 0.5 * Math.sin(Q),
            0.05,
            0.109,
            0.037,
            M,
            null,
            Q,
          );
        }
      } else if (
        s === "ceramic" ||
        s === "baffle" ||
        s === "acoustic" ||
        s === "alcove"
      )
        for (let C = 0; C < 7; C++)
          n(
            tA,
            2.39,
            J + (C - 3) * k * 0.11,
            0.097 + 0.08 * (C % 2),
            2.27 - (C % 3) * 0.21,
            k * 0.099,
            s === "ceramic" ? (C % 2 ? u : "#468690") : C % 2 ? i.velvet : E,
          );
      else
        (n(tA, 2.43, J, 0.08, 1.91, k * 0.64, M),
          n(tA - v * 0.056, 2.43, J, 0.049, 1.81, k * 0.59, "#fff", i.picture));
    }
  if (
    ["ceramic", "colonnade", "niche", "screens", "pipes", "porthole"].includes(
      s,
    )
  )
    for (let v = 0; v < 12; v++)
      for (let Y = 0; Y < 12; Y++)
        n(
          ((Y - 5.5) * o) / 12,
          -0.05,
          d + ((v + 0.5) * I) / 12,
          o / 12 - 0.007,
          0.1,
          I / 12 - 0.007,
          (Y + v) % 2 ? E : "#57737b",
        );
  else
    for (let v = 0; v < 26; v++)
      n(
        ((v - 12.5) * o) / 26,
        -0.071,
        (d + 7.6) / 2,
        o / 26 - 0.006,
        0.14,
        I,
        v % 3 === 0 ? "#805945" : "#96624b",
        i.wood,
      );
  let L = s === "gable" || s === "sawtooth" || s === "lancet",
    O = L ? 1.65 : l === 3 ? 0.87 : 0;
  for (let v of [-1, 1]) {
    n(
      (v * p) / 2,
      a + O / 2,
      (d + 7.6) / 2,
      Math.hypot(p, O) + 0.08,
      0.15,
      I,
      R ? "#6e97ae" : b,
      R ? i.sky : i.wood,
      0,
      0,
      -v * Math.atan2(O, p),
      R,
    );
    for (let Y = 1; Y <= l + 2; Y++)
      n(
        (v * p * Y) / (l + 3),
        a + O * (1 - Y / (l + 3)) - 0.16,
        (d + 7.6) / 2,
        0.121,
        0.24,
        I,
        b,
      );
  }
  (n(0, a / 2, 7.63, o, a + 2 * O + 0.2, 0.22, "#fff", i.wallpaper),
    O && n(0, a + O / 2, d - 0.078, o, O + 0.1, 0.16, b));
  for (let v = 0; v <= t.bays; v++) {
    let Y = d + 0.27 + ((I - 0.55) * v) / t.bays;
    l === 0 && !L && n(0, a - 0.17, Y, o, 0.28, 0.18, b);
    for (let J of [-1, 1]) {
      let K = L ? 1.68 : 1.06 + l * 0.21;
      if (l === 1 || L || l === 3)
        (n(
          J * p * 0.5,
          a - 0.22 + O - K / 2,
          Y,
          Math.hypot(p, K),
          0.17,
          0.18,
          E,
          null,
          0,
          0,
          -J * Math.atan2(K, p),
        ),
          l === 3 && n(J * p * 0.5, a - 0.32, Y, p, 0.1, 0.18, M));
      else if (l === 2)
        for (let x = 0; x < 8; x++) {
          let X = ((x + 0.5) * Math.PI) / 16;
          n(
            J * p * Math.sin(X),
            a - 2.08 + 1.85 * Math.cos(X),
            Y,
            Math.hypot(p * Math.cos(X), 1.85 * Math.sin(X)) * 0.2,
            0.19,
            0.23,
            x % 3 ? E : M,
            null,
            0,
            0,
            -J * Math.atan2(1.85 * Math.sin(X), p * Math.cos(X)),
          );
        }
      (l === 0 &&
        n(
          J * (p - 0.8),
          a - 0.55,
          Y,
          0.15,
          1.65,
          0.16,
          M,
          null,
          0,
          0,
          -J * 0.95,
        ),
        (s === "colonnade" || s === "lancet" || s === "alcove") &&
          Z(J * (p - 0.98), Y, a - 0.31));
    }
  }
  if (s === "coffer" || s === "oak" || s === "timber" || s === "acoustic")
    for (let v = 0; v < 3 + c; v++)
      n((v - (2 + c) / 2) * 1.28, a - 0.27, (d + 7.6) / 2, 0.19, 0.2, I, M);
  if (s === "stacks" || s === "drawers" || s === "gantry" || s === "platform")
    for (let v of [-1, 1]) {
      (n(v * (p - 0.87), 3.62, (d + 7.6) / 2, 1.66, 0.17, I, E),
        n(v * (p - 1.65), 4.36, (d + 7.6) / 2, 0.06, 0.06, I, M));
      for (let Y = 0; Y < 28; Y++)
        n(v * (p - 1.65), 4, d + (Y * I) / 28, 0.038, 0.73, 0.038, M);
    }
  if (w)
    for (let v = 0; v < 4; v++)
      m(
        -p + 1.07 + v * 0.26,
        a - 0.72 - v * 0.068,
        (d + 7.6) / 2,
        0.096,
        0.096,
        I,
        v % 2 ? M : b,
        0,
        Math.PI / 2,
      );
  if (s === "orrery" || s === "clockwork" || s === "porthole" || s === "alcove")
    for (let v = 0; v < 5; v++)
      g(
        0,
        a - 1.05 + v * 0.15,
        1,
        1.42 + v * 0.42,
        0.042,
        v % 2 ? M : D,
        Math.PI / 2,
      );
  if (s === "awning")
    for (let v = 0; v < 26; v++)
      n(
        ((v - 12.5) * o) / 26,
        a - 0.82,
        (d + 7.6) / 2,
        o / 26,
        0.11,
        I,
        v % 2 ? u : i.velvet,
      );
  return e.drawCount() - F;
}
var WE,
  Ut = fA(() => {
    WE = [
      ["four-poster", "timber", 10.8, 4.79],
      ["school-arcade", "clerestory", 6.2, 4.65],
      ["reading-balcony", "stacks", 11.35, 5.88],
      ["wash-vault", "pipes", 10.44, 4.62],
      ["meridian-dome", "orrery", 12.25, 6.82],
      ["winter-garden", "glasshouse", 12.14, 5.85],
      ["chamber-stage", "acoustic", 11.73, 5.17],
      ["ward", "screens", 10.96, 4.72],
      ["bath-loggia", "ceramic", 11.16, 4.98],
      ["transmitter", "baffle", 10.67, 5.05],
      ["bay-parlour", "oak", 11.48, 4.72],
      ["sculpture-court", "colonnade", 12.16, 6.14],
      ["north-light", "glazing", 11.09, 5.7],
      ["spinning-loft", "sawtooth", 12.06, 5.23],
      ["engine-hall", "gantry", 11.91, 5.66],
      ["nave", "lancet", 11.58, 6.68],
      ["tidal-tunnel", "porthole", 10.76, 5.1],
      ["market-hall", "awning", 12.02, 5.46],
      ["sanctum", "alcove", 11.06, 5.33],
      ["oak-study", "coffer", 10.72, 4.81],
      ["record-stack", "drawers", 10.93, 5.73],
      ["bell-tower", "clockwork", 11.02, 6.53],
      ["apothecary", "niche", 10.54, 5.22],
      ["train-shed", "platform", 12.42, 6.09],
      ["garret", "gable", 10.64, 4.95],
    ];
  });
function _E(A) {
  let e = A.shell;
  if (e.shape === "arcade")
    return {
      x: 0.16 * e.side,
      y: 1.87,
      z: 5.84,
      yaw: -0.013 * e.side,
      pitch: -0.048,
      fov: 56 + (e.width - 6.2) * 6,
    };
  let i = TE(A);
  return {
    x: -i * e.side,
    y: 2.12 + (A.plan % 3) * 0.084,
    z: 6.28,
    yaw: i * 0.137 * e.side,
    pitch: -0.075,
    fov: 47 + (e.width > 11.8 ? 2 : 0),
  };
}
function xt(A) {
  let { x: e, y: i, z: t, pitch: o, yaw: a, fov: d } = A;
  return rr([e, i, t], [e + Math.sin(a), i + Math.tan(o), t - Math.cos(a)], d);
}
function Ls(A, e, i) {
  if (A.limit) return A.limit(e, i);
  let t = A.shell;
  if (
    i < t.wall + 1.12 ||
    i > (t.shape === "arcade" ? 6.45 : 7.03) ||
    Math.abs(e) > t.width / 2 - 0.55
  )
    return !1;
  if (t.shape === "arcade") {
    if (i < 1.2 && e * t.side > t.width / 2 - 1.23) return !1;
  } else if (
    Math.abs(e) > t.width / 2 - Zs(t, i) - 0.63 ||
    (["lancet", "colonnade", "alcove"].includes(t.construction) &&
      Math.abs(e) > t.width / 2 - 1.44)
  )
    return !1;
  for (let o of A.items)
    if (
      Math.abs(e - o.x) < o.width * 0.5 + 0.32 &&
      Math.abs(i - o.z) < o.depth * 0.5 + 0.32
    )
      return !1;
  return !(
    t.shape !== "arcade" &&
    ((Math.abs(e - 4.42 * t.side) < 0.7 && Math.abs(i + 1.01) < 0.78) ||
      (Math.abs(e + 3.84 * t.side) < 0.79 && Math.abs(i - 1.18) < 0.7))
  );
}
function zs(A, e) {
  let i,
    t,
    o,
    a = !0,
    d = !1,
    s,
    c = new Set();
  function l() {
    s && ((i = { ...s }), c.clear(), (a = !0));
  }
  let h = [
    "KeyW",
    "KeyA",
    "KeyS",
    "KeyD",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "KeyQ",
    "KeyE",
  ];
  (window.addEventListener("keydown", (m) => {
    e() ||
      m.altKey ||
      m.ctrlKey ||
      m.metaKey ||
      m.target.matches("input") ||
      ((m.code === "Home" || m.code === "KeyC") && (m.preventDefault(), l()),
      h.includes(m.code) && (m.preventDefault(), c.add(m.code)));
  }),
    window.addEventListener("keyup", (m) => c.delete(m.code)),
    window.addEventListener("blur", () => {
      (c.clear(), (o = null));
    }),
    A.addEventListener("pointerdown", (m) => {
      !i ||
        !m.isPrimary ||
        m.button !== 0 ||
        e() ||
        ((d = !1),
        (o = {
          x: m.clientX,
          y: m.clientY,
          id: m.pointerId,
          yaw: i.yaw,
          pitch: i.pitch,
        }));
    }),
    A.addEventListener("pointermove", (m) => {
      if (!o || m.pointerId !== o.id) return;
      let p = m.clientX - o.x,
        I = m.clientY - o.y;
      (!d && Math.hypot(p, I) < 5) ||
        ((d = !0),
        A.hasPointerCapture(m.pointerId) || A.setPointerCapture(m.pointerId),
        (i.yaw = o.yaw - (p * 2.35) / A.clientWidth),
        (i.pitch = Dr(o.pitch + (I * 1.34) / A.clientHeight, -1.16, 1.16)),
        (a = !0));
    }));
  for (let m of ["pointercancel", "pointerup"])
    window.addEventListener(m, () => {
      o = null;
    });
  A.addEventListener(
    "click",
    (m) => {
      d && m.detail && (m.stopImmediatePropagation(), (d = !1));
    },
    !0,
  );
  function n(m, p) {
    (Ls(t, i.x + m, i.z) && (i.x += m),
      Ls(t, i.x, i.z + p) && (i.z += p),
      (a = !0));
  }
  A.addEventListener(
    "wheel",
    (m) => {
      !i ||
        e() ||
        (m.preventDefault(),
        (i.fov = Dr(i.fov + m.deltaY * 0.035, 27, 72)),
        (a = !0));
    },
    { passive: !1 },
  );
  for (let m of document.querySelectorAll("[data-walk]"))
    ((m.onpointerdown = (p) => {
      (m.setPointerCapture(p.pointerId), c.add(m.dataset.walk));
    }),
      (m.onlostpointercapture = () => c.delete(m.dataset.walk)),
      (m.onclick = (p) => {
        p.detail ||
          (c.add(m.dataset.walk),
          setTimeout(() => c.delete(m.dataset.walk), 250));
      }));
  let g = document.querySelector("#centre");
  return (
    g && (g.onclick = l),
    {
      enter(m) {
        ((t = m), (s = m.home ?? _E(m)), l(), (o = null), (d = !1));
      },
      reset: l,
      update(m) {
        let p = (k) => Number(c.has(k));
        if (c.size && !e()) {
          ((i.yaw += (p("ArrowRight") - p("ArrowLeft")) * m * 1.58),
            (i.pitch = Dr(i.pitch + (p("KeyE") - p("KeyQ")) * m, -1.16, 1.16)));
          let k = p("KeyW") + p("ArrowUp") - p("KeyS") - p("ArrowDown"),
            u = p("KeyD") - p("KeyA"),
            D = (2.65 * m) / Math.max(1, Math.hypot(k, u)),
            M = Math.sin(i.yaw),
            B = Math.cos(i.yaw);
          n((k * M + u * B) * D, (u * M - k * B) * D);
        }
        let I = a;
        return ((a = !1), { p: i, changed: I });
      },
    }
  );
}
var Dr,
  TE,
  Ps = fA(() => {
    Ut();
    Zi();
    ((Dr = (A, e, i) => Math.min(i, Math.max(e, A))),
      (TE = (A) => [1.12, 1.53, 1.86, 1.34, 1.62][(A.family + A.plan) % 5]));
  });
function Hs(A, e, i) {
  let [t, o, a] = i,
    d = A.width / 2;
  return [
    e("glass", 0, A.wall + 0.3, 1.65, 0.6, 1.76, A.wall + 0.58),
    e("window", -d + 0.17, -1, 0.32, 2.9, 2.27, -1),
    e(t.kind, d - 0.5, -1, 0.85, 2.86, 1.64, -1),
    e(o.kind, -d + 0.95, 2.46, 1.72, 0.98, 1.19, 2.76),
    e(a.kind, d - 0.7, 2.07, 1.06, 2.78, 0.91, 2.28),
  ];
}
function Vs(A, { mesh: e, f: i, halo: t, lamp: o }) {
  let { box: a, pole: d, ball: s, ring: c } = e,
    { width: l, height: h, wall: n, bays: g } = A.shell,
    m = l / 2,
    p = 7,
    I = (p + n) / 2,
    k = p - n,
    u = "#ba8a51",
    D = "#173040",
    M = "#1d2531",
    B = "#e2bc87";
  function N(b, E, F, Z, z, L, O = D) {
    a(b, E, F, Z, z, L, O, i.wood);
  }
  (a(0, h / 2, n - 0.08, l, h, 0.16, "#4c6572"),
    a(0, h / 2, p + 0.08, l, h, 0.16, "#334756"),
    a(0, h + 0.1, I, l, 0.2, k, "#534f51"),
    a(0, -0.13, I, l, 0.2, k, M));
  for (let b = 0; b < 8; b++)
    for (let E = 0; E < Math.ceil(k / 0.77); E++)
      a(
        ((b - 3.5) * l) / 8,
        -0.017,
        p - (E + 0.5) * 0.77,
        l / 8 - 0.006,
        0.032,
        0.764,
        (b + E) % 2 ? "#51545b" : "#999080",
      );
  for (let b of [-1, 1]) {
    (a(b * (m + 0.06), h / 2, I, 0.12, h, k, "#686f70"),
      a(b * (m - 0.02), 0.58, I, 0.07, 1.16, k, "#244652"));
    for (let E of [0.17, 1.15, 3.69, 4.21])
      N(b * (m - 0.08), E, I, 0.14, 0.1, k, E === 1.15 ? u : D);
    for (let E = 0; E < 3; E++)
      a(b * (1.27 + E * 0.055), 0.012, I, 0.036, 0.014, k, E === 1 ? u : D);
  }
  for (let b = 0; b < g; b++) {
    let E = -1 - b * 4.4;
    for (let Z = 0; Z < A.shell.foot; Z++) {
      let z = (Z - (A.shell.foot - 1) / 2) * 0.92;
      N(z, h - 0.2, E, 0.21, 0.28, 4.4, u);
    }
    for (let Z of [-1, 1])
      if (
        ((A.shell.foot === 1 || A.shell.foot === 4) &&
          N(Z * (m - 0.57), 3.23, E, 0.83, 0.14, 4.42),
        A.shell.foot >= 2)
      ) {
        let z = 0.3 * A.shell.foot;
        a(
          Z * (m - 0.74),
          3.64,
          E - 1.75,
          0.14,
          1.56 + z,
          0.22,
          u,
          i.wood,
          0,
          0,
          Z * 0.92,
        );
      }
    (a(-m + 0.09, 2.33, E, 0.09, 2.81, 3.2, D),
      a(-m + 0.15, 2.33, E, 0.045, 2.59, 3.02, "#d0eafa", i.sky, 0, 0, 0, !0));
    for (let Z = -2; Z <= 2; Z++)
      N(-m + 0.205, 2.34, E + Z * 0.75, 0.096, 2.66, 0.052);
    for (let Z = -2; Z <= 2; Z++)
      N(-m + 0.208, 2.34 + Z * 0.64, E, 0.1, 0.054, 3.09);
    (N(-m + 0.22, 1.04, E, 0.46, 0.14, 3.32, u),
      t(-m + 0.35, 2.56, E, 135, "#7ae0ff"));
    for (let Z = -2; Z <= 2; Z++) {
      let z = E + Z * 0.56;
      (a(m - 0.42, 1.38, z, 0.74, 2.65, 0.554, D),
        a(m - 0.8, 1.42, z, 0.051, 2.47, 0.516, Z % 2 ? "#487076" : "#536575"));
      for (let L = 0; L < 4; L++)
        a(m - 0.836, 2.26 - 0.065 * L, z, 0.024, 0.038, 0.316, M);
      (a(m - 0.856, 1.33, z - 0.16, 0.072, 0.21, 0.046, u),
        a(m - 0.837, 1.91, z, 0.019, 0.09, 0.164, B));
    }
    let F = E + 1.81;
    for (let Z of [-1, 1]) {
      N(Z * (m - 0.195), 1.8, F, 0.32, 3.6, 0.3);
      for (let z of [0.24, 1.08, 3.21])
        N(Z * (m - 0.195), z, F, 0.43, 0.12, 0.45, u);
      for (let z = 0; z < 5; z++) {
        let L = (z + 0.5) * 0.314;
        a(
          Z * (m - 1.47 + 1.26 * Math.sin(L)),
          3.15 + 1.26 * Math.cos(L),
          F,
          0.43,
          0.22,
          0.32,
          z === 2 ? u : D,
          i.wood,
          0,
          0,
          -Z * L,
        );
      }
    }
    (N(0, 4.42, F, l - 2.66, 0.23, 0.36),
      d(0, 4.05, E, 0.023, 0.023, 1.12, D),
      d(0, 3.55, E, 0.12, 0.37, 0.25, u),
      s(0, 3.4, E, 0.22, 0.185, 0.22, "#ffdf96", 0, !0),
      t(0, 3.4, E, 142, "#ffc277"));
  }
  let w = m - 0.71,
    R = -m + 0.95;
  for (let b of [-1, 1]) {
    for (let E of [-1, 1])
      N(R + E * 0.69, 0.46, 2.46 + b * 0.33, 0.09, 0.92, 0.09);
    N(w, 0.31, 2.07 + b * 1.1, 0.84, 0.62, 0.089);
  }
  (N(R, 0.92, 2.46, 1.68, 0.13, 0.93, "#a96743"),
    N(R, 0.69, 2.8, 1.61, 0.34, 0.088, "#744438"),
    o(R - 0.41, 1, 2.38, 0.76));
  for (let b = 0; b < 4; b++)
    a(
      R + 0.3,
      1 + 0.064 * b,
      2.46,
      0.54,
      0.056,
      0.33,
      b % 2 ? B : D,
      null,
      0,
      0.07 * b,
    );
  if (
    (A.plan % 5 === 1 && d(R + 0.3, 1.46, 2.46, 0.11, 0.19, 0.44, u),
    A.plan % 5 === 2 && s(R + 0.3, 1.48, 2.46, 0.22, 0.22, 0.22, "#4d8d89"),
    A.plan % 5 === 3 &&
      (d(R + 0.3, 1.43, 2.46, 0.06, 0.06, 0.38, B),
      s(R + 0.3, 1.66, 2.46, 0.04, 0.09, 0.04, B, 0, !0)),
    A.plan % 5 === 4)
  )
    for (let b = -2; b < 3; b++)
      s(
        R + 0.29 + b * 0.07,
        1.41,
        2.46,
        0.048,
        0.23,
        0.057,
        b % 2 ? B : "#a3363a",
        -b * 0.23,
      );
  for (let b = 0; b < 6; b++)
    N(w - 0.39 + b * 0.146, 0.65, 2.07, 0.133, 0.084, 2.65, "#a15d38");
  for (let b = 0; b < 4; b++)
    N(w + 0.38, 0.79 + b * 0.16, 2.07, 0.081, 0.14, 2.68, "#9a5939");
  for (let b of [-1, 1]) N(w + 0.39, 0.98, 2.07 + b * 1.14, 0.068, 0.86, 0.079);
  for (let b of [-1, 1]) N(b * 0.886, 1.77, n + 0.29, 0.2, 3.52, 0.32, u);
  return (
    N(0, 3.52, n + 0.27, 2.04, 0.16, 0.39),
    c(0, 3.94, n + 0.22, 0.305, 0.043, u),
    a(0, 1.75, n + 0.34, 1.65, 3.41, 0.21, D),
    a(0, 1.76, n + 0.48, 1.49, 3.23, 0.12, "#243347"),
    e.drawCount() - 1
  );
}
var Nr = fA(() => {
  Ut();
});
function hi(A, e, i) {
  let t = ga();
  ((t.width = A),
    (t.height = e),
    i(t.getContext("2d", { willReadFrequently: !0 }), A, e));
  let o = ga();
  ((o.width = Math.round(A * 0.29)), (o.height = Math.round(e * 0.29)));
  let a = o.getContext("2d", { willReadFrequently: !0 });
  return (
    (a.imageSmoothingQuality = "high"),
    a.drawImage(t, 0, 0, o.width, o.height),
    {
      width: o.width,
      height: o.height,
      rgba: a.getImageData(0, 0, o.width, o.height).data,
    }
  );
}
function ca(A) {
  let e = Ce(A.grain),
    i = () => e.next(),
    [t, o, a, d, s] = Ey[A.palette];
  function c(p, I, k, u = 8) {
    let D = p.getImageData(0, 0, I, k),
      M = D.data;
    for (let B = 0; B < M.length; B += 4) {
      let N = (i() - 0.5) * u;
      ((M[B] += N), (M[B + 1] += N), (M[B + 2] += N));
    }
    p.putImageData(D, 0, 0);
  }
  let l = hi(512, 512, (p, I, k) => {
    ((p.fillStyle = t),
      p.fillRect(0, 0, I, k),
      (p.fillStyle = "#17122338"),
      (p.strokeStyle = "#dec99540"),
      (p.lineWidth = 1.8));
    for (let u = 0; u < 8; u++) {
      p.fillRect(u * 64, 0, 1.6, 512);
      for (let D = 0; D < 4; D++) {
        (p.save(),
          p.translate(u * 64 + 32, 64 + D * 128),
          p.beginPath(),
          p.moveTo(0, -58),
          p.quadraticCurveTo(11, -14, 30, 0),
          p.quadraticCurveTo(11, 14, 0, 58),
          p.quadraticCurveTo(-11, 14, -30, 0),
          p.quadraticCurveTo(-10, -14, 0, -58),
          p.stroke(),
          (p.fillStyle = "#e7c68833"));
        for (let M = 0; M < 4 + A.pattern; M++)
          (p.rotate((Math.PI * 2) / (4 + A.pattern)),
            p.beginPath(),
            p.ellipse(0, 11, 4, 9, 0, 0, Math.PI * 2),
            p.fill());
        p.restore();
      }
    }
    c(p, I, k, 18);
  });
  l.repeat = [4.6, 2];
  let h = hi(512, 128, (p, I, k) => {
      ((p.fillStyle = "#c4a396"), p.fillRect(0, 0, I, k));
      for (let u = 0; u < 260; u++) {
        p.strokeStyle = i() < 0.6 ? "#37172038" : "#ffeab933";
        let D = i() * k;
        (p.beginPath(),
          p.moveTo(0, D),
          p.bezierCurveTo(170, D - 3, 310, D + i() * 8, 512, D),
          p.stroke());
      }
      c(p, I, k, 15);
    }),
    n = hi(1024, 600, (p, I, k) => {
      ((p.fillStyle = a), p.fillRect(0, 0, I, k));
      for (let u of [7, 15, 34, 48, 55, 86, 94])
        ((p.strokeStyle = u === 34 ? o : d),
          (p.lineWidth = u === 34 ? 22 : 3),
          p.strokeRect(u, u, I - 2 * u, k - 2 * u));
      p.translate(I / 2, k / 2);
      for (let u = -4; u <= 4; u++)
        for (let D = -2; D <= 2; D++)
          ((p.fillStyle = d),
            p.beginPath(),
            p.arc(u * 88, D * 78, 4, 0, 7),
            p.fill(),
            (p.strokeStyle = "#ebbc785c"),
            p.beginPath(),
            p.moveTo(u * 88 - 44, D * 78),
            p.lineTo(u * 88, D * 78 + 39),
            p.lineTo(u * 88 + 44, D * 78),
            p.stroke());
      for (let u = 0; u < 3; u++) {
        p.beginPath();
        for (let D = 0; D <= 32; D++) {
          let M = (D * Math.PI) / 16,
            B = (D % 2 ? 1 : 0.7) * (1 - u * 0.3);
          p.lineTo(245 * B * Math.cos(M), 185 * B * Math.sin(M));
        }
        ((p.fillStyle = [o, d, a][u]),
          p.fill(),
          (p.strokeStyle = "#f8cf8b"),
          p.stroke());
      }
      c(p, I, k, 22);
    });
  function g(p) {
    return hi(640, 960, (I, k, u) => {
      let D = I.createLinearGradient(0, 0, 0, u);
      (D.addColorStop(0, p ? "#9c7163" : "#182949"),
        D.addColorStop(0.52, p ? "#ffdea5" : "#9bdaef"),
        D.addColorStop(1, "#395970"),
        (I.fillStyle = D),
        I.fillRect(0, 0, k, u));
      for (let B = 0; B < 200; B++)
        ((I.fillStyle = "#fff9daaa"),
          I.fillRect(i() * k, i() * u * 0.55, i() * 3, 2));
      ((I.fillStyle = "#fff7cf"),
        (I.shadowColor = "#fffacd"),
        (I.shadowBlur = 55),
        I.beginPath(),
        I.arc(412, 176, 71, 0, 7),
        I.fill(),
        (I.shadowBlur = 0));
      for (let B = 0; B < 3; B++) {
        I.fillStyle = ["#597897", "#385571", "#192941"][B];
        for (let N = 0; N < 34; N++) {
          let w = N * 21,
            R = 390 + B * 136 + i() * 110;
          (I.fillRect(w, R, 44, 510),
            I.beginPath(),
            I.moveTo(w - 8, R),
            I.lineTo(w + 20, R - i() * 130),
            I.lineTo(w + 51, R),
            I.fill(),
            i() > 0.5 &&
              (I.save(),
              (I.fillStyle = "#f6ba75"),
              I.fillRect(w + 6, R + 16, 8, 14),
              I.restore()));
        }
      }
      I.strokeStyle = "#101d2e";
      function M(B, N, w, R, b) {
        let E = B + Math.cos(w) * R,
          F = N + Math.sin(w) * R;
        ((I.lineWidth = b * b * 0.35),
          I.beginPath(),
          I.moveTo(B, N),
          I.lineTo(E, F),
          I.stroke(),
          b > 1 &&
            (M(E, F, w - 0.55 * i(), R * 0.81, b - 1),
            M(E, F, w + 0.73 * i(), R * 0.74, b - 1)));
      }
      (M(-30, 670, -1.19, 120, 9),
        M(653, 640, -2.28, 125, 8),
        (I.strokeStyle = "#e0faff47"),
        (I.lineWidth = 1.7));
      for (let B = 0; B < 450; B++) {
        let N = i() * k,
          w = i() * u;
        (I.beginPath(),
          I.moveTo(N, w),
          I.lineTo(N + 2, w + 4 + i() * 34),
          I.stroke());
      }
      c(I, k, u, 11);
    });
  }
  let m = hi(384, 520, (p, I, k) => {
    let u = p.createLinearGradient(0, 0, I, k);
    (u.addColorStop(0, "#3e4554"),
      u.addColorStop(0.65, "#b58369"),
      u.addColorStop(1, o),
      (p.fillStyle = u),
      p.fillRect(0, 0, I, k),
      (p.fillStyle = "#d8bb83"),
      p.beginPath(),
      p.arc(192, 170, 113, 0, 7),
      p.fill(),
      (p.fillStyle = "#19182a"));
    for (let [D, M, B, N] of [
      [184, 202, 76, 100],
      [198, 137, 48, 47],
      [200, 467, 149, 157],
      [182, 313, 37, 55],
    ])
      (p.beginPath(), p.ellipse(D, M, B, N, 0, 0, 7), p.fill());
    ((p.fillStyle = "#b07552"),
      p.beginPath(),
      p.ellipse(150, 207, 42, 64, 0, 0, 7),
      p.fill(),
      (p.fillStyle = "#181220"),
      p.fillRect(61, 193, 257, 18),
      (p.fillStyle = "#aa8746"),
      p.fillRect(193, 328, 9, 19),
      c(p, I, k, 45));
  });
  return {
    wall: t,
    dark: o,
    velvet: a,
    brass: d,
    lit: s,
    wood: h,
    rug: n,
    wallpaper: l,
    picture: m,
    sky: g(A.weather === 1 && A.id !== 0),
  };
}
var ga,
  Ey,
  Kr = fA(() => {
    ((ga = () =>
      typeof document > "u"
        ? new OffscreenCanvas(1, 1)
        : document.createElement("canvas")),
      (Ey = [
        ["#385461", "#223040", "#903a40", "#bc8054", "#fec784"],
        ["#4c6262", "#1c3032", "#395271", "#ca9855", "#ffd58e"],
        ["#645367", "#302838", "#71425b", "#c7834b", "#ffae64"],
        ["#737265", "#292f3d", "#234850", "#bf9758", "#bff3f1"],
        ["#465478", "#2e2640", "#623850", "#ad7941", "#ffa475"],
        ["#4c6b65", "#21303c", "#b96739", "#cd965a", "#f3d282"],
        ["#785159", "#3a2c36", "#483549", "#ad8963", "#c6e1fc"],
        ["#5e5c53", "#2d3536", "#86372b", "#b8935c", "#eac385"],
      ]));
  });
function da(
  A,
  {
    f: e,
    w: i,
    box: t,
    board: o,
    pole: a,
    ball: d,
    ring: s,
    lamp: c,
    picture: l,
    halo: h,
    rnd: n,
  },
) {
  let { brass: g, velvet: m, dark: p, lit: I, wood: k } = e,
    u = "#956448",
    D = "#ffdeb0",
    M = "#eee1cb",
    B = "#1b1a28",
    N = Math.PI,
    [w, R, b] = A.models,
    E = [m, p, "#4c624c", g, "#783833", "#696591", "#613828", D],
    F = (Q) => E[Q.variant % 7];
  function Z(Q, y, S, U, H) {
    for (let iA = 0; iA < U; iA++) {
      let P = (H / U) * 0.91,
        V = 0.22 + n() * 0.22;
      t(
        Q + ((iA + 0.5) * H) / U,
        y + V / 2,
        S,
        P,
        V,
        0.24,
        E[Math.floor(n() * 8)],
      );
      for (let T of [0.18, 0.76])
        t(Q + ((iA + 0.5) * H) / U, y + V * T, S + 0.125, P, 0.014, 0.012, g);
    }
  }
  function z(Q, y, S, U, H, iA) {
    for (let P of [-1, 1])
      for (let V of [-1, 1])
        (a(
          Q + P * (S / 2 - 0.105),
          H / 2,
          y + V * (U / 2 - 0.105),
          0.046 + iA.feet * 0.015,
          0.038,
          H,
          u,
        ),
          d(
            Q + P * (S / 2 - 0.105),
            H * 0.25,
            y + V * (U / 2 - 0.105),
            0.068,
            0.087,
            0.068,
            g,
          ));
    (o(Q, H - 0.12, y, S * 0.97, 0.17, U * 0.94, F(iA)),
      o(Q, H, y, S, 0.1, U),
      o(Q, H - 0.065, y, S, 0.018, U, g));
    for (let P = 0; P < iA.panels; P++)
      d(
        Q + ((P + 0.5) / iA.panels - 0.5) * S,
        H - 0.13,
        y + U * 0.49,
        0.028,
        0.028,
        0.024,
        g,
      );
  }
  function L(Q, y, S, U, H) {
    (a(Q, y + 0.18 * U, S, 0.18 * U, 0.13 * U, 0.36 * U, m),
      s(Q, y + 0.35 * U, S, 0.176 * U, 0.022, g, N / 2));
    for (let iA = 0; iA < 14; iA++) {
      let P = n() * N * 2,
        V = n(),
        T = Math.cos(P) * (0.17 + V * 0.13) * U;
      (d(
        Q + T,
        y + (0.54 + n() * 0.25) * U,
        S + Math.sin(P) * U * 0.2,
        0.09 * U,
        0.32 * U,
        0.051 * U,
        iA % 2 ? "#558373" : "#254c45",
        -T * 2,
      ),
        H &&
          iA % 2 === 0 &&
          d(
            Q + T,
            y + (0.77 + V * 0.27) * U,
            S + 0.12 * U,
            0.084 * U,
            0.083 * U,
            0.074 * U,
            iA % 3 ? D : "#e77c69",
          ));
    }
  }
  function O(Q, y, S, U) {
    for (let H = 0; H < U; H++) {
      let iA = 0.13 + (H % 3) * 0.07,
        P = Q + H * 0.12;
      (a(P, y + iA / 2, S, 0.033, 0.04, iA, D),
        d(P, y + iA + 0.05, S, 0.025, 0.068, 0.025, "#fff2a1", 0, !0));
    }
    h(Q, y + 0.27, S, 53, "#ffad45");
  }
  function v(Q, y, S, U, H, iA) {
    let P = 0.67 + 0.07 * H.trim,
      V = y - P / 2;
    o(Q, U * 0.5, V, S, U, 0.12, p);
    for (let T of [-1, 1]) o(Q + T * (S / 2 - 0.04), U * 0.5, y, 0.085, U, P);
    for (let T of [0, U])
      (o(Q, T + 0.09, y, S + 0.14, 0.16, P + 0.07),
        o(Q, T + 0.155, y, S + 0.16, 0.033, P + 0.086, g));
    if (iA === "clock") {
      (o(Q, U / 2, y, S * 0.93, U, P * 0.78, B),
        o(Q, U * 0.43, y + 0.32, 0.7, U * 0.68, 0.065, u),
        a(Q, U * 0.48, y + 0.39, 0.02, 0.025, 1.26, g),
        d(Q, 0.83, y + 0.42, 0.21, 0.24, 0.032, g),
        d(Q, U - 0.55, y + 0.38, 0.48, 0.48, 0.065, D),
        s(Q, U - 0.55, y + 0.46, 0.48, 0.045, g),
        t(Q, U - 0.41, y + 0.49, 0.028, 0.32, 0.016, B, null, 0, 0, -0.28),
        t(Q - 0.11, U - 0.53, y + 0.49, 0.25, 0.03, 0.016, B));
      for (let T = 0; T < 12; T++)
        d(
          Q + 0.39 * Math.sin((T * N) / 6),
          U - 0.55 + 0.39 * Math.cos((T * N) / 6),
          y + 0.464,
          0.024,
          0.024,
          0.023,
          p,
        );
    } else if (iA === "cabinet" || iA === "locker")
      for (let T = 0; T < H.panels; T++) {
        let oA = (S - 0.14) / H.panels,
          gA = Q - (S - 0.14) * 0.5 + oA * (T + 0.5);
        (o(
          gA,
          U * 0.5,
          y + 0.3,
          oA - 0.012,
          U - 0.1,
          0.12,
          iA === "locker" ? "#6d838a" : u,
        ),
          o(gA, U * 0.52, y + 0.371, oA * 0.73, U * 0.79, 0.035, F(H)),
          d(gA, U * 0.43, y + 0.43, 0.04, 0.052, 0.04, g));
        for (let aA = 0; aA < 4; aA++)
          t(gA, U * 0.81 - 0.055 * aA, y + 0.402, oA * 0.54, 0.025, 0.01, B);
      }
    else {
      let T = H.panels + 2;
      for (let oA = 0; oA < T; oA++) {
        let gA = 0.17 + (oA * (U - 0.22)) / T;
        if (
          (o(Q, gA, y, S, 0.059, P),
          iA === "bottles" || (iA === "rack" && oA % 2))
        )
          for (let aA = 0; aA < 6; aA++) {
            let dA = Q + (aA - 2.5) * S * 0.13,
              EA = 0.14 + n() * 0.1;
            (a(dA, gA + EA * 0.5, y, 0.068, 0.077, EA, E[aA]),
              a(dA, gA + EA + 0.035, y, 0.025, 0.038, 0.087, g),
              t(dA, gA + 0.111, y + 0.077, 0.1, 0.085, 0.015, D));
          }
        else
          oA === 1 || (oA === 3 && iA === "rack")
            ? (O(Q - 0.4, gA + 0.031, y, 3),
              d(Q + 0.23, gA + 0.15, y, 0.139, 0.157, 0.127, D))
            : Z(
                Q - S * 0.42,
                gA + 0.038,
                y + 0.107,
                10 + Math.round(n() * 4),
                S * 0.84,
              );
      }
    }
  }
  let Y = A.items[2].x * A.shell.side;
  v(Y, i + 0.57, 1.35, 3.43 * w.scale, w, w.kind);
  let J = A.items[3].x * A.shell.side,
    K = A.items[3].z;
  (z(J, K, 1.66, 0.91, 0.88, R),
    c(J - 0.53, 0.93, K - 0.15, R.scale),
    o(J + 0.16, 0.953, K + 0.22, 0.62, 0.035, 0.38, M));
  for (let Q = 0; Q < 5; Q++)
    t(J + 0.12, 0.973, K + 0.12 + Q * 0.048, 0.34 - n() * 0.14, 0.009, 0.01, p);
  if (R.kind === "globe")
    (a(J + 0.16, 1.05, K - 0.1, 0.06, 0.15, 0.21, g),
      d(J + 0.16, 1.409, K - 0.1, 0.286, 0.286, 0.286, "#507780"),
      s(J + 0.16, 1.41, K - 0.1, 0.317, 0.018, g));
  else if (R.kind === "candle") O(J + 0.04, 0.96, K - 0.1, 4);
  else if (R.kind === "books")
    for (let Q = 0; Q < 3; Q++)
      (t(
        J + 0.28,
        1.015 + 0.075 * Q,
        K - 0.16,
        0.45,
        0.074,
        0.31,
        E[Q],
        null,
        0,
        0.28 * Q,
      ),
        t(
          J + 0.28,
          1.019 + 0.075 * Q,
          K - 0.152,
          0.408,
          0.05,
          0.318,
          D,
          null,
          0,
          0.28 * Q,
        ));
  else L(J + 0.18, 0.94, K - 0.14, 0.66 + R.trim * 0.18, R.kind === "flowers");
  let x = 2.57 + A.shell.offset,
    X = b.scale,
    tA = 2.19 * X;
  t(x, 0.029, -0.67, 2.18 * X, 0.015, 3.35, F(b));
  for (let Q of [-1, 1])
    for (let y = 0; y < b.panels; y++)
      t(
        x + Q * (0.97 * X - 0.042 * y),
        0.039,
        -0.67,
        0.012 + b.trim * 0.01,
        0.006,
        3.17,
        g,
      );
  for (let Q = -1; Q <= 1; Q++)
    d(x + Q * 0.15, 0.047, 0.91, 0.054, 0.009, 0.028 + b.feet * 0.038, g);
  function C(Q) {
    let y = Q ? 1.5 : tA,
      S = 0.72 * X;
    o(x, 0.44, -0.69, y, 0.3, 3.04, F(b));
    for (let U of [-1, 1])
      for (let H of [-1, 1]) {
        let iA = H === -1 ? 1.76 : 0.9;
        (a(x + U * y * 0.48, iA * 0.5, -0.71 + H * 1.45, 0.057, 0.067, iA, u),
          d(x + U * y * 0.48, iA, -0.71 + H * 1.45, 0.09, 0.12, 0.09, g));
      }
    (o(x, 1, -2.09, y, 1.15, 0.154), o(x, 1.27, -1.98, y * 0.9, 0.59, 0.1, m));
    for (let U = 1; U <= b.panels; U++)
      d(
        x + y * (U / (b.panels + 1) - 0.5),
        1.36,
        -1.899,
        0.047,
        0.045,
        0.02,
        g,
      );
    t(x, S, -0.69, y * 0.94, 0.35, 2.965, M);
    for (let U of [-1, 1])
      (d(
        x + U * y * 0.223,
        S + 0.262,
        -1.45,
        y * 0.236,
        0.184,
        0.48,
        D,
        0.09 * U,
      ),
        d(x + U * y * 0.226, S + 0.31, -1.48, y * 0.19, 0.151, 0.42, M));
    t(x, S + 0.15, -0.216, y * 0.983, 0.18, 2.025, Q ? "#86a594" : m);
    for (let U = -11; U <= 11; U++) {
      let H = U % 5 === 0 ? g : U % 3 === 0 ? F(b) : m;
      (t(x + U * y * 0.042, S + 0.244, -0.224, y * 0.042, 0.025, 2.04, H),
        t(
          x + U * y * 0.042,
          S + 0.045,
          0.811,
          y * 0.043,
          0.418 + 0.066 * Math.cos(U * 1.2),
          0.08,
          H,
        ));
    }
    t(x, S + 0.265, -1.07, y, 0.054, 0.29, M);
    for (let U = 0; U < 3; U++)
      t(x, S + 0.26, 0.37 + U * 0.059, y, 0.02, 0.022, D);
    o(x, 0.39, 0.78, y * 1.026, 0.085, 0.113, u);
  }
  switch (b.kind) {
    case "cot":
    case "bed":
      C(b.kind === "cot");
      break;
    case "bench":
    case "chair":
    case "sofa": {
      let Q = b.kind === "chair" ? 1.34 : tA;
      (z(x, -0.42, Q, 1.28, 0.42, b),
        t(x, 1.04, -0.9, Q, 1.29, 0.3, m),
        d(x, 1.56, -0.9, Q * 0.5, 0.35, 0.19, m));
      for (let y = -1; y <= 1; y++)
        (d(x + (y * Q) / 3, 0.655, -0.28, Q * 0.199, 0.19, 0.66, m),
          d(x + y * Q * 0.3, 1.34, -0.72, 0.045, 0.047, 0.04, g));
      for (let y of [-1, 1])
        d(x + y * Q * 0.48, 0.84, -0.4, 0.157, 0.34, 0.75, u);
      break;
    }
    case "organ":
    case "piano":
      (o(x, 0.76, -0.81, tA, 1.47, 0.9, p),
        o(x, 1.52, -0.8, tA + 0.04, 0.12, 1));
      for (let Q = 0; Q < 27; Q++) {
        let y = x + (Q - 13) * tA * 0.034;
        (t(y, 0.954, -0.11, tA * 0.032, 0.06, 0.47, M),
          Q % 7 !== 0 &&
            Q % 7 !== 4 &&
            t(y + 0.032, 1.02, -0.21, 0.034, 0.075, 0.25, B));
      }
      if (b.kind === "organ")
        for (let Q = -6; Q <= 6; Q++) {
          let y = 1.47 - Math.abs(Q) * 0.163;
          a(x + Q * 0.14, 1.59 + y * 0.5, -0.91, 0.064, 0.067, y, g);
        }
      (o(x, 1.16, -0.301, 0.583, 0.341, 0.03, D),
        z(x, 0.66, 0.914, 0.5, 0.53, b));
      break;
    case "tank":
    case "machine":
    case "radio":
    case "counter":
      if (
        (z(x, -0.63, tA, 1.43, 0.83, b),
        o(x, 1.44, -0.59, tA * 0.92, 1.176, 0.94),
        t(
          x,
          1.53,
          -0.102,
          tA * 0.806,
          0.786,
          0.091,
          b.kind === "tank" ? "#36768a" : p,
        ),
        b.kind === "tank")
      )
        for (let Q = 0; Q < 8; Q++)
          d(
            x + n() * 1.2 - 0.6,
            1.28 + n() * 0.51,
            0.005,
            0.138,
            0.059,
            0.04,
            Q % 2 ? D : g,
          );
      else
        for (let Q of [-1, 1])
          (s(x + Q * 0.49, 1.53, 0.01, 0.28, 0.047, g),
            d(x + Q * 0.49, 1.53, 0.018, 0.19, 0.19, 0.068, F(b)));
      for (let Q = -2; Q <= 2; Q++)
        d(x + Q * 0.16, 1.028, 0.018, 0.044, 0.044, 0.04, g);
      b.kind === "counter" && Z(x - 0.68, 2.05, -0.61, 9, 1.35);
      break;
    case "bath":
      (d(x, 0.68, -0.55, 1.23 * X, 0.6, 0.87, M),
        d(x, 1.014, -0.55, 1.19, 0.291, 0.71, "#375367"));
      for (let Q of [-1, 1])
        a(x + Q * 0.75, 0.18, -0.165, 0.094, 0.13, 0.34, g);
      a(x + 0.84, 1.27, -0.83, 0.036, 0.045, 0.91, g);
      break;
    case "canvas":
    case "loom":
      for (let Q of [-1, 1])
        t(x + Q * 0.5, 1.46, -0.6, 0.084, 3, 0.12, u, k, 0, 0, Q * 0.29);
      if (b.kind === "canvas") l(x, 1.75, -0.43, 1.4, 1.95);
      else
        for (let Q = -10; Q <= 10; Q++)
          t(x + Q * 0.085, 1.37, -0.37, 0.08, 1.68, 0.06, E[Math.abs(Q) % 6]);
      o(x, 0.8, -0.25, 1.97, 0.097, 0.29);
      break;
    case "altar":
    case "table":
    case "crate":
      if ((z(x, -0.62, tA, 1.31, 1, b), b.kind === "crate")) {
        o(x, 1.4, -0.6, tA * 0.8, 0.77, 1);
        for (let Q of [-1, 1])
          t(x + Q * 0.53, 1.41, -0.6, 0.086, 0.817, 1.038, g);
      } else
        (t(x, 1.06, -0.58, 0.66, 0.042, 1.43, m),
          O(x - 0.69, 1.087, -0.41, b.panels),
          L(x + 0.4, 1.05, -0.66, X, !0));
      break;
    case "plant":
      L(x, 0.05, -0.6, 2.66 * X, !0);
      break;
    case "telescope":
      for (let Q of [-1, 1])
        a(x + 0.3 * Q, 0.85, -0.52, 0.039, 0.06, 1.89, u, 0.37 * Q);
      (a(x, 1.89, -0.54, 0.23, 0.12, 2.27, g, 1.14),
        d(x, 1.76, -0.5, 0.26, 0.25, 0.26, p));
      break;
    case "statue":
      (o(x, 0.49, -0.5, 1.27, 0.98, 1.27),
        d(x, 1.49, -0.5, 0.61, 0.65, 0.38, D),
        d(x, 2.2, -0.52, 0.38, 0.5, 0.35, M),
        d(x, 2.43, -0.6, 0.42, 0.36, 0.39, u),
        t(x, 2.26, -0.213, 0.698, 0.134, 0.179, m));
      break;
    default:
      v(x, -0.66, tA, 2.27 * X, b, b.kind);
  }
  (z(4.42, -1.01, 0.69, 0.73, 0.75, w),
    c(4.42, 0.8, -1.01),
    L(-3.84, 0.04, 1.18, 1.16, !1));
  for (let Q = 0; Q < 4; Q++)
    t(
      -1.04 + Q * 0.188,
      0.045,
      1.46 + n() * 0.337,
      0.31,
      0.046,
      0.23,
      Q === 0 ? g : D,
      null,
      0,
      n() * 0.8,
    );
}
var Ia = fA(() => {});
function pa(A, e, i = 1280, t = ca(A)) {
  let { brass: o, velvet: a, wall: d, dark: s, wood: c, lit: l } = t,
    h = A.shell,
    n = h.side,
    g = h.wall,
    m = h.height,
    p = h.width / 2,
    I = Ce(A.detail),
    k = () => I.next(),
    u = [],
    D = new Set(),
    M = ht(n, (C, Q, y) => {
      let S = (P, V, T) =>
          A.light / (1 + (C - P) ** 2 + (Q - V) ** 2 + (y - T) ** 2),
        U = S(-2.07 + h.offset, 2.65, g + 0.96),
        H = S(1.35, 2.9, 0.5) + S(-1.94, 1.84, 1.05) + S(3.7, 1.6, -0.5),
        iA =
          (0.69 + 0.31 * Math.min(1, Math.max(0, Q) / 0.42)) *
          (0.91 + 0.09 * Math.min(1, Math.abs(y - g)));
      return [
        0.9 + H * 2.55 + U * 0.25,
        0.76 + H * 0.72 + U * 0.8,
        0.83 + H * 0.12 + U * 1.4,
      ].map((P) => iA * P);
    }),
    { box: B, ball: N, pole: w, ring: R } = M;
  function b(C, Q, y, S, U, H, iA = SA) {
    B(C, Q, y, S, U, H, iA, c);
  }
  function E(C, Q, y, S, U) {
    u.push({ point: [C * n, Q, y], at: e([C * n, Q, y]), size: S, color: U });
  }
  function F(C, Q, y, S = 1) {
    (w(C, Q + 0.04, y, 0.13, 0.16, 0.08, o),
      w(C, Q + 0.3 * S, y, 0.033, 0.06, 0.58 * S, o),
      N(C, Q + 0.22, y, 0.12, 0.18, 0.12, a),
      w(C, Q + 0.6 * S, y, 0.17 * S, 0.32 * S, 0.36 * S, "#ffcc86", 0, 0, !0));
    for (let U of [-1, 1])
      R(
        C,
        Q + (0.6 + 0.18 * U) * S,
        y,
        (U === -1 ? 0.32 : 0.17) * S,
        0.019,
        o,
        NA / 2,
      );
    (N(C, Q + 0.81 * S, y, 0.035, 0.05, 0.035, o),
      E(C, Q + 0.62 * S, y, 165, "#ffa34c"));
  }
  function Z(C, Q, y, S, U) {
    (b(C, Q, y, S, U, 0.09, Ge),
      B(C, Q, y + 0.055, S * 0.94, U * 0.96, 0.05, o),
      B(C, Q, y + 0.09, S * 0.88, U * 0.91, 0.045, Ge),
      B(C, Q, y + 0.121, S * 0.8, U * 0.85, 0.025, "#ffffff", t.picture));
  }
  function z(C) {
    return {
      scene: M.scene(),
      display: {
        moving: D,
        portalIndex: C,
        anchors: A.items.map((Q) => e(Q.at)),
        lights: u,
        portal: e(A.items[0].at),
        window: e(A.items[1].at),
      },
    };
  }
  if (h.shape === "arcade")
    return z(Vs(A, { mesh: M, f: t, halo: E, lamp: F }));
  if (
    (B(0, m / 2, g - 0.067, h.width, m, 0.12, "#fff", t.wallpaper),
    Os(A, M, t),
    A.family === 0)
  ) {
    for (let C of [-1, 1]) {
      let Q = 2.57 + h.offset + C * 1.13;
      for (let y of [-2.08, 0.85])
        (w(Q, 1.73, y, 0.04, 0.062, 3.46, SA),
          N(Q, 3.47, y, 0.088, 0.115, 0.088, o));
      b(Q, 3.36, -0.6, 0.081, 0.088, 3.1);
    }
    (b(2.57 + h.offset, 3.36, 0.85, 2.31, 0.122, 0.12, Ge),
      b(2.57 + h.offset, 3.29, 0.85, 2.31, 0.022, 0.11, o));
  }
  b(0, 0.57, g + 0.035, h.width, 1.14, 0.07, s);
  for (let C = -8; C <= 8; C++)
    b(C * 0.64, 0.59, g + 0.09, 0.055, 1.04, 0.085, SA);
  for (let [C, Q, y, S] of [
    [0.1, 0.2, 0.18, Ge],
    [1.14, 0.13, 0.18, SA],
    [1.23, 0.025, 0.155, o],
    [m - 0.31, 0.29, 0.4, Ge],
    [m - 0.54, 0.07, 0.18, o],
    [m - 0.72, 0.05, 0.16, SA],
  ])
    b(0, C, g + 0.08, h.width, Q, y, S);
  for (let C = 0; C <= h.vault; C++)
    for (let Q of [-1, 1])
      B(
        Q * (p - 0.34 - C * 0.19),
        m - 0.6,
        g + 0.26,
        0.13,
        1.72,
        0.21,
        SA,
        c,
        0,
        0,
        -Q * 0.87,
      );
  let L = ["orrery", "clockwork", "porthole", "pipes", "gantry"].includes(
      h.construction,
    ),
    O = [
      "lancet",
      "glasshouse",
      "alcove",
      "glazing",
      "acoustic",
      "colonnade",
    ].includes(h.construction);
  if (L) {
    for (let C = 0; C < 5; C++)
      R(0, 0.018, 0.45, 0.92 + C * 0.26, 0.012, C % 2 ? s : o, NA / 2);
    for (let C = 0; C < 24; C++)
      B(
        1.57 * Math.sin((C * NA) / 12),
        0.022,
        0.45 + 1.57 * Math.cos((C * NA) / 12),
        0.039,
        0.012,
        C % 3 ? 0.093 : 0.42,
        o,
        null,
        0,
        (C * NA) / 12,
      );
  } else if (O) {
    B(0, 0.012, 1.7, 1.76, 0.02, 10.15, "#fff", t.rug);
    for (let C of [-1, 1]) B(C * 0.84, 0.023, 1.7, 0.029, 0.012, 10.15, o);
  } else {
    B(0, 0.012, 0.92, 5.94, 0.02, 2.85, "#fff", t.rug);
    for (let C = -35; C <= 35; C++)
      B(C * 0.083, 0.02, 2.38, 0.028, 0.014, 0.14, la);
  }
  let v = -2.07 + h.offset,
    Y = 2.54;
  if (L) {
    (B(v, Y, g + 0.14, 2.02, 2.02, 0.14, Ge),
      B(
        v,
        Y,
        g + 0.23,
        0.99 * 1.94,
        0.99 * 1.94,
        0.06,
        "#bcfaff",
        t.sky,
        0,
        0,
        0,
        !0,
      ));
    for (let Q = 0; Q < 32; Q++) {
      let y = ((Q + 0.5) * NA) / 16;
      (B(
        v + 1.15 * Math.sin(y),
        Y + 1.15 * Math.cos(y),
        g + 0.31,
        0.26,
        0.54,
        0.11,
        s,
        null,
        0,
        0,
        -y,
      ),
        Q % 2 &&
          N(
            v + 1.04 * Math.sin(y),
            Y + 1.04 * Math.cos(y),
            g + 0.441,
            0.048,
            0.048,
            0.037,
            o,
          ));
    }
    for (let Q of [0.87, 0.94, 1.16]) R(v, Y, g + 0.392, Q, 0.04, o);
    for (let Q of [-1, 1]) b(v + Q * 0.26, Y, g + 0.29, 0.046, 1.74, 0.075, s);
    for (let Q of [-1, 1]) b(v, Y + Q * 1.38, g + 0.25, 2.1, 0.14, 0.41, s);
  } else if (O) {
    for (let C = -1; C <= 1; C++) {
      let Q = v + 0.639 * C,
        y = C ? 2.38 : 3.21;
      (B(Q, 1.12 + y / 2, g + 0.17, 0.66, y, 0.16, s),
        B(
          Q,
          1.12 + y / 2,
          g + 0.275,
          0.525,
          y - 0.11,
          0.06,
          C ? "#8eb3e8" : "#ffe7bb",
          t.sky,
          0,
          0,
          0,
          !0,
        ));
      for (let S = 0; S < 7; S++)
        b(Q, 1.12 + (y * S) / 7, g + 0.337, 0.566, 0.033, 0.048, o);
      for (let S of [-1, 1])
        B(
          Q + S * 0.166,
          1.26 + y,
          g + 0.31,
          0.05,
          0.524,
          0.11,
          o,
          null,
          0,
          0,
          S * 0.71,
        );
      R(Q, y + 0.79, g + 0.398, 0.247, 0.033, o);
    }
    b(v, 1.04, g + 0.24, 2.32, 0.125, 0.61);
  } else {
    (B(v, Y, g + 0.11, 2.16, 3.05, 0.19, Ge),
      B(v, Y, g + 0.23, 1.97, 2.89, 0.06, "#f0faff", t.sky, 0, 0, 0, !0));
    for (let C = -1; C <= 1; C++)
      b(v + C * 0.965, Y, g + 0.283, 0.061, 2.98, 0.068, s);
    for (let C = -2; C <= 2; C++)
      b(v, Y + C * 0.7, g + 0.29, 2, 0.056, 0.06, s);
    (b(v, 1.04, g + 0.24, 2.32, 0.125, 0.61),
      b(v, 4.29, g + 0.41, 2.96, 0.078, 0.095, o));
  }
  if (
    (E(v, 2.72, g + 0.4, 206, "#84c7ff"),
    [0, 2, 6, 7, 10, 12, 15, 18, 19, 24].includes(A.family))
  )
    for (let C of [-1, 1]) {
      for (let Q = 0; Q < 6; Q++) {
        let y = 0.93 + 0.057 * Q,
          S = [a, "#582a3a", "#ae5b50", "#422032"][Q % 4];
        (B(
          v + C * y,
          2.93,
          g + 0.37 + Q * 0.039,
          0.16,
          2.72,
          0.12,
          S,
          null,
          0,
          0,
          C * 0.121,
        ),
          B(
            v + C * (y + 0.044),
            0.93,
            g + 0.39 + Q * 0.039,
            0.145,
            1.42,
            0.13,
            S,
            null,
            0,
            0,
            -C * 0.087,
          ));
      }
      (b(v + 1.21 * C, 1.62, g + 0.55, 0.46, 0.1, 0.26, o),
        w(v + 1.21 * C, 1.39, g + 0.74, 0.025, 0.04, 0.43, o));
    }
  let J = h.offset;
  (b(J, 1.66, g + 0.21, 1.55, 3.3, 0.22, Ge),
    B(J, 1.69, g + 0.34, 1.4, 3.13, 0.08, o),
    B(J, 1.69, g + 0.4, 1.34, 3.03, 0.06, s),
    B(J, 1.69, g + 0.44, 1.19, 2.84, 0.045, "#172434"));
  let K = M.drawCount() - 1;
  for (let C of [-1, 1]) {
    for (let Q = 0; Q < 3; Q++)
      w(
        J + C * (0.67 + Q * 0.064),
        1.77,
        g + 0.51,
        0.033,
        0.04,
        3.32,
        Q % 2 ? o : SA,
      );
    N(J + C * 0.724, 3.48, g + 0.52, 0.074, 0.146, 0.074, o);
  }
  if (L) {
    (R(J, 3.76, g + 0.596, 0.461, 0.066, s),
      R(J, 3.76, g + 0.657, 0.383, 0.034, o));
    for (let C = 0; C < 12; C++)
      B(
        J + 0.3 * Math.sin((C * NA) / 6),
        3.76 + 0.3 * Math.cos((C * NA) / 6),
        g + 0.61,
        0.051,
        0.17,
        0.095,
        o,
        null,
        0,
        0,
        (-C * NA) / 6,
      );
    w(J, 3.76, g + 0.596, 0.173, 0.177, 0.147, o, 0, NA / 2);
  } else if (O) {
    for (let C of [-1, 1])
      for (let Q = 0; Q < 3; Q++)
        B(
          J + C * (0.395 + 0.04 * Q),
          3.89,
          g + 0.54,
          0.081,
          1.29,
          0.13,
          Q % 2 ? s : o,
          null,
          0,
          0,
          C * 0.68,
        );
    R(J, 3.75, g + 0.6, 0.21, 0.038, o);
  } else {
    for (let C = 0; C < 5; C++)
      B(
        J,
        3.3 + C * 0.058,
        g + 0.45,
        1.8 - C * 0.29,
        0.062,
        0.21,
        C % 2 ? o : SA,
      );
    (N(J, 3.63, g + 0.46, 0.19, 0.25, 0.065, o),
      R(J, 3.65, g + 0.56, 0.144, 0.029, s));
    for (let C = 0; C < 7; C++)
      B(
        J + (C - 3) * 0.112,
        3.76,
        g + 0.55,
        0.022,
        0.54 - Math.abs(C - 3) * 0.088,
        0.02,
        o,
        null,
        0,
        0,
        -0.2 * (C - 3),
      );
  }
  b(J, 0.1, g + 0.44, 1.83, 0.2, 0.48);
  let x = [
      0, 1, 2, 3, 4, 4, 0, 1, 1, 3, 0, 4, 2, 0, 3, 4, 1, 2, 4, 0, 2, 3, 1, 3, 2,
    ][A.family],
    X = 3.92 - 0.09 * h.vault;
  if (x === 0)
    (Z(2.99, 3.04, g + 0.17, 1.25, 1.51), Z(4.25, 2.71, g + 0.17, 0.76, 1.02));
  else if (x === 1) {
    for (let C = 0; C < 6; C++)
      for (let Q = 0; Q < 9; Q++)
        B(
          1.19 + Q * 0.444,
          1.46 + 0.416 * C,
          g + 0.04,
          0.432,
          0.401,
          0.055,
          C % 2 ? d : s,
        );
    (b(3.31, X - 0.78, g + 0.13, 2.52, 1.49, 0.09, SA),
      B(3.31, X - 0.78, g + 0.19, 2.39, 1.36, 0.055, s));
    for (let C = 0; C < 7; C++) {
      let Q = 2.45 + (C % 4) * 0.547,
        y = X - 0.47 - Math.floor(C / 4) * 0.626;
      B(
        Q,
        y,
        g + 0.24,
        0.39,
        0.5,
        0.014,
        C % 2 ? la : "#dca376",
        null,
        0,
        0,
        k() * 0.2 - 0.1,
      );
      for (let S = 0; S < 4; S++)
        B(
          Q,
          y + 0.05 - S * 0.059,
          g + 0.254,
          0.28 - k() * 0.093,
          0.019,
          0.009,
          SA,
        );
      N(Q, y + 0.19, g + 0.259, 0.024, 0.024, 0.026, a);
    }
  } else if (x === 2) {
    for (let C = 0; C < 4; C++) {
      let Q = 1.57 + C * 0.694;
      b(3.05, Q, g + 0.24, 3.81, 0.11, 0.45);
      for (let y = 0; y < 24; y++) {
        let S = 1.33 + y * 0.148,
          U = 0.28 + 0.26 * k();
        (b(
          S,
          Q + 0.057 + U / 2,
          g + 0.19,
          0.136,
          U,
          0.285,
          [a, s, o, d, SA][Math.floor(k() * 5)],
        ),
          B(S, Q + 0.14, g + 0.344, 0.13, 0.019, 0.019, o));
      }
    }
    for (let C of [1.14, 3.05, 4.96]) b(C, 2.53, g + 0.26, 0.11, 2.89, 0.52);
  } else if (x === 3) {
    for (let C = 0; C < 5; C++) {
      let Q = 2.16 + C * 0.56;
      w(Q, m / 2, g + 0.19, 0.104, 0.104, m, C % 2 ? o : s);
      for (let y of [0.9, 2.51, 3.84]) w(Q, y, g + 0.19, 0.14, 0.14, 0.13, SA);
      if (C % 2) {
        R(Q, 2.93, g + 0.408, 0.31, 0.036, o);
        for (let y = 0; y < 3; y++)
          B(
            Q,
            2.93,
            g + 0.411,
            0.037,
            0.61,
            0.049,
            o,
            null,
            0,
            0,
            (y * NA) / 3,
          );
      }
    }
    for (let C = 0; C < 3; C++)
      w(3.11, 1.75 + C * 0.194, g + 0.375, 0.072, 0.072, 4.02, o, NA / 2);
  } else {
    for (let C = 0; C < 3; C++) {
      let Q = 1.93 + C * 1.22;
      B(Q, 2.36, g + 0.08, 1.18, 3.45, 0.09, "#bedbed", t.sky, 0, 0, 0, !0);
      for (let y of [-1, 0, 1])
        b(Q + y * 0.54, 2.37, g + 0.21, 0.073, 3.48, 0.11, s);
      for (let y = 0; y < 5; y++)
        b(Q, 1.17 + y * 0.61, g + 0.21, 1.2, 0.053, 0.14, s);
      R(Q, 3.51, g + 0.3, 0.44, 0.045, o);
    }
    b(3.14, 1.09, g + 0.23, 3.86, 0.23, 0.5);
  }
  if (h.arch === 1)
    for (let C = -8; C <= 8; C++)
      B(
        J + 0.93 * Math.sin((C * NA) / 16),
        3.22 + 0.93 * Math.cos((C * NA) / 16),
        g + 0.57,
        0.18,
        0.16,
        0.18,
        C % 2 ? o : SA,
        c,
        0,
        0,
        (-C * NA) / 16,
      );
  else if (h.arch === 2)
    for (let C of [-1, 1])
      for (let Q = 0; Q < 3; Q++)
        B(
          J + C * 0.49,
          3.71 + Q * 0.1,
          g + 0.56,
          0.11,
          1.41,
          0.14,
          Q % 2 ? o : SA,
          c,
          0,
          0,
          (C * NA) / 4,
        );
  else if (h.arch === 3) {
    for (let C of [-1, 1]) {
      w(J + C * 0.89, 1.87, g + 0.62, 0.085, 0.12, 3.74, s);
      for (let Q of [0.29, 2.99, 3.67])
        w(J + C * 0.89, Q, g + 0.62, 0.134, 0.134, 0.087, o);
    }
    for (let C = 0; C < 3; C++)
      b(
        J,
        3.76 + C * 0.1,
        g + 0.55,
        2.31 - 0.22 * C,
        0.104,
        0.3,
        C % 2 ? o : s,
      );
  }
  function tA(C, Q, y) {
    let S = M.drawCount();
    (w(C, (m + Q) / 2, y, 0.015, 0.015, m - Q, Ge),
      w(C, Q, y, 0.097, 0.33, 0.24, o),
      R(C, Q - 0.13, y, 0.32, 0.022, Ge, NA / 2),
      N(C, Q - 0.18, y, 0.105, 0.135, 0.105, "#ffdf91", 0, !0),
      E(C, Q - 0.18, y, 138, "#ffb66c"));
    for (let U = S; U < M.drawCount(); U++) D.add(U);
  }
  if (
    (tA(A.family === 0 ? 0.72 : 1.33, 3.26, 0.45),
    h.vault > 0 && tA(-3.62, 3.28, 0.76),
    h.vault === 2)
  )
    for (let C of [-1, 1])
      B(
        2.76 + C * 0.97,
        3.82,
        g + 0.69,
        0.13,
        3.04,
        0.22,
        SA,
        c,
        0,
        0,
        C * 0.89,
      );
  if (h.vault === 3)
    for (let C = 0; C < 12; C++)
      b(3.08, 2 + C * 0.184, g + 0.61, 3.91, 0.065, 0.14, s);
  return (
    da(A, {
      f: t,
      w: g,
      box: B,
      board: b,
      pole: w,
      ball: N,
      ring: R,
      lamp: F,
      picture: Z,
      halo: E,
      rnd: k,
    }),
    z(K)
  );
}
var NA,
  Ge,
  SA,
  la,
  Ca = fA(() => {
    Ut();
    Nr();
    Zi();
    Kr();
    Ia();
    ((NA = Math.PI), (Ge = "#211925"), (SA = "#91604a"), (la = "#e6c69f"));
  });
function zt(A, e) {
  let i = A.getContext("webgl2", {
      alpha: !1,
      antialias: !1,
      preserveDrawingBuffer: !0,
    }),
    t = i ? wr(i) : null,
    o = i ? null : A.getContext("2d", { alpha: !1 }),
    a = zs(A.parentElement, e.inactive),
    d = Monarch.createNexusGLProvider({
      backend: "wasm",maxResourceBytes:384*1024**2,
      memoryBudgetBytes: 192 * 1024 ** 2,
      raster: i ? { submit: (C) => t.submit(C) } : void 0,
    }),
    s = d.initialize(),
    c = 0,
    l,
    h,
    n,
    g,
    m,
    p,
    I = 0,
    k = 0,
    u = !1,
    D = !1,
    M = [0.69, 1.02, 0.73, 0.86, 1.27],
    B = [1.53, 1.32, 1.2, 0.54, 0.76],
    N = i?.getExtension("WEBGL_debug_renderer_info"),
    w =
      !i ||
      !!(
        N &&
        /swiftshader|llvmpipe|software/i.test(
          i.getParameter(N.UNMASKED_RENDERER_WEBGL),
        )
      ),
    R = i ? (innerWidth < 850 ? 736 : w ? 960 : 1600) : 640,
    b = R,
    E = null,
    F = 0,
    Z = -1e3,
    z = !1;
  function L() {
    return E
      ? i.clientWaitSync(E, 0, 0) === i.TIMEOUT_EXPIRED
        ? !0
        : (i.deleteSync(E), (E = null), !1)
      : !1;
  }
  let O = 0,
    v = 0;
  function Y(C) {
    ((b = C), (A.width = C), (A.height = (C * 9) / 16), (u = !0));
  }
  Y(b);
  function J() {
    let C = p.project;
    if (e.projectScene) return e.projectScene(h, C);
    ((g.anchors = h.items.map((Q) => C(Q.at))),
      (g.portal = g.anchors[0]),
      (g.window = g.anchors[1]));
    for (let Q of g.lights) Q.at = C(Q.point);
    ((g.ranges = h.items.map((Q, y) => {
      let [S, U, H] = Q.at,
        [iA, P] = g.anchors[y],
        V = Math.abs(C([S, U + 1, H])[1] - P);
      return [
        iA,
        P,
        Math.max(46, Math.min(380, M[y] * 2 * V)),
        Math.max(46, Math.min(425, B[y] * 2 * V)),
      ];
    })),
      (g.scale = Math.min(2, g.ranges[0][3] / 332)),
      (g.camera = p.camera),
      (g.revision = (g.revision || 0) + 1),
      e.projected(g));
  }
  function K(C, Q) {
    (Q && ((p = xt(C)), J()), (g.lean = w && b <= 400));
    let y = e.reduced() ? 0 : k;
    m.gate = e.open() ? 2 : h.sign === 0 && h.source === 0 ? 1 : 0;
    for (let [U, H] of g.movingBase) {
      let iA = n.draws[U].transform;
      ((iA[12] =
        H[12] + 0.057 * Math.sin(y * 1.6 + H[14]) * (h.shell.height - H[13])),
        H[5] > 0.78 &&
          (iA[4] = H[4] - 0.057 * Math.sin(y * 1.6 + H[14]) * H[5]));
    }
    let S = "room" + ++c;
    t?.tick(y);
    try {
      if (
        (d.beginFrame({
          frameId: S,
          width: b,
          height: A.height,
          quality: i ? "native" : "gaussian-half",
          clear: [14, 18, 31, 255],
          view: { projection: p.projection, camera: p.camera, ...m.sun },
          light: { intensity: 0.86, sky: 0.27, fill: 0.32, specular: 0.094 },
        }),
        d.executePass(
          { frameId: S, passId: "world", kind: "render", sequence: 0 },
          n.draws,
        ),
        d.submitFrame(S),
        i &&
          (E && i.deleteSync(E),
          (E = i.fenceSync(i.SYNC_GPU_COMMANDS_COMPLETE, 0)),
          i.flush()),
        o)
      ) {
        let U = d.getCompletedFrame();
        o.putImageData(
          new ImageData(
            new Uint8ClampedArray(
              U.pixels.buffer,
              U.pixels.byteOffset,
              U.pixels.length,
            ),
            b,
            A.height,
          ),
          0,
          0,
        );
      }
    } catch (U) {
      throw (d.cancelFrame(), U);
    }
    ((A.dataset.frame = c),
      (A.dataset.position = p.camera.map((U) => U.toFixed(3)).join(",")),
      (u = !1));
  }
  function x(C) {
    if (D || !h) return;
    let Q = Math.min(0.09, Math.max(0, (C - I) * 0.001));
    if (((I = C), !document.hidden && !e.paused())) {
      let { p: y, changed: S } = a.update(Q);
      if (
        (e.reduced() || (k += Q), S && (z = !0), w && S && (F = C + 205), L())
      ) {
        l = requestAnimationFrame(x);
        return;
      }
      if (
        (w && F && C < F && b > 400 && Y(i ? 384 : 320),
        w && !S && F && C >= F && ((F = 0), Y(R)),
        (z || u || (!e.reduced() && C - Z > (w ? 2600 : 0))) &&
          ((Z = C), K(y, z), (z = !1), i && !w && !e.reduced() && ++v >= 16))
      ) {
        let U = (C - O) / v;
        (U > 46 && b > 640 && Y(b > 960 ? 960 : 640),
          U < 23 && b < Math.min(1440, innerWidth) && Y(b < 960 ? 960 : 1440),
          (v = 0),
          (O = C));
      }
    }
    l = requestAnimationFrame(x);
  }
  let X = () => {
      ((D = !0),
        cancelAnimationFrame(l),
        A.dispatchEvent(new Event("surfacegone")));
    },
    tA = () => {
      if ((i && ((E = null), (t = wr(i))), !h)) {
        ((D = !1), A.dispatchEvent(new Event("repaint")));
        return;
      }
      (t?.configure(m),
        (D = !1),
        K(a.update(0).p, !0),
        A.dispatchEvent(new Event("repaint")),
        (l = requestAnimationFrame(x)));
    };
  return (
    A.addEventListener(i ? "webglcontextlost" : "contextlost", (C) => {
      (C.preventDefault(), X());
    }),
    A.addEventListener(i ? "webglcontextrestored" : "contextrestored", tA),
    {
      reset() {
        ((z = !1),
          a.reset(),
          h &&
            !D &&
            (b !== R && w && Y(R),
            (F = 0),
            (p = xt(a.update(0).p)),
            J(),
            (u = !0)));
      },
      state() {
        (e.open() ? 2 : h?.sign === 0 && h?.source === 0 ? 1 : 0) !== m?.gate &&
          (u = !0);
      },
      suspend() {
        (cancelAnimationFrame(l), (h = null));
      },
      async load(C) {
        (cancelAnimationFrame(l), await s, (h = C), (z = !1), a.enter(C));
        let { p: Q } = a.update(0);
        p = xt(Q);
        let y = (e.build ?? pa)(C, p.project, b);
        ((g = y.display),
          (n = y.scene),
          (g.movingBase = [...g.moving].map((H) => [
            H,
            n.draws[H].transform.slice(),
          ])),
          (g.live = !!i),
          (g.overlayWidth = w ? 640 : 1280));
        let S = new Float32Array(24);
        for (let [H, iA] of g.lights.slice(0, 6).entries())
          S.set(
            [
              ...iA.point,
              (iA.color === "#84c7ff" || iA.color === "#7ae0ff"
                ? -4.6
                : iA.size / 49) * h.light,
            ],
            H * 4,
          );
        let U = new Float32Array(
          h.items
            .slice(1)
            .flatMap((H) => [H.x, H.z, H.width * 0.43, H.depth * 0.41]),
        );
        return (
          (m = {
            lamps: S,
            feet: U,
            moving: g.moving,
            portalIndex: g.portalIndex,
            sun: so(C.shell.side, i ? b : 400),
          }),
          t?.configure(m),
          d.replaceResources(n.resources),
          w && b !== R && Y(R),
          (k = 0),
          (v = 0),
          (F = 0),
          K(Q, !0),
          (Z = performance.now()),
          (A.dataset.renderer = "NexusGL"),
          (A.dataset.delivery = i ? "webgl2" : "wasm"),
          (A.dataset.shape = C.shell.shape),
          (A.dataset.triangles = n.triangles),
          (I = O = performance.now()),
          (l = requestAnimationFrame(x)),
          g
        );
      },
    }
  );
}
var Jr = fA(() => {
  Js();
  Zi();
  Ps();
  Ca();
});
function ma(A, e, i) {
  let t = () => !!document.querySelector("#interlude.open"),
    o = zt(A, {
      inactive: t,
      paused: t,
      open: () => !1,
      reduced: () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      projectScene: i,
      build(a) {
        return {
          scene: e(a),
          display: {
            moving: new Set(),
            portalIndex: -1,
            lights: [
              { point: [2.87, 3.69, -1.38], size: 196, color: "#84c7ff" },
              { point: [-1, 3.39, 2.17], size: 168, color: "#ffc384" },
            ],
          },
        };
      },
    });
  return {
    load(a) {
      let {
          position: [d, s, c],
          lookAt: [l, h, n],
          fov: g,
        } = a.camera,
        m = {
          x: d,
          y: s,
          z: c,
          fov: g,
          yaw: Math.atan2(l - d, c - n),
          pitch: Math.atan2(h - s, Math.hypot(l - d, n - c)),
        },
        p = (I, k) =>
          Math.abs(I) < 5.83 &&
          k < c + 0.53 &&
          k > -2.38 &&
          !a.stage.props.some((u) => {
            let [D, , M] = u.size ?? [0.85, 1, 0.85];
            return (
              Math.abs(I - u.position[0]) < D / 2 + 0.31 &&
              Math.abs(k - u.position[2]) < M / 2 + 0.31
            );
          });
      return o.load({
        ...a,
        home: m,
        limit: p,
        items: [],
        light: 1,
        shell: { side: 1, shape: a.id },
      });
    },
  };
}
var Ba = fA(() => {
  Jr();
});
function yy(A) {
  let e = ht(),
    { box: i, ball: t, pole: o, ring: a } = e,
    d = "#734632",
    s = "#1e1723",
    c = "#d29257",
    l = "#89bbcf",
    h = A.id === "library-blank-map",
    n = A.id === "repeating-hallway",
    g = h ? -3.8 : n ? -5.2 : -3;
  for (let I = 0; I < 22; I++)
    i(
      -6.3 + I * 0.6,
      h ? -0.05 : n ? 0.23 : 0.1,
      0,
      0.594,
      0.1,
      11,
      I % 3 === 1 ? "#423038" : "#4d393b",
    );
  i(0, 2.6, g - 0.08, 18, 6, 0.1, A.backgroundColor);
  for (let I of [...A.stage.layers, ...A.stage.props]) {
    let [k, u, D] = I.position,
      M = I.material.colors[0];
    if (I.kind === "cylinder")
      o(k, u, D, I.radiusTop, I.radiusBottom, I.height, M);
    else {
      let [B, N, w = 0.02] = I.size;
      i(k, u, D, B, N, w, M, null, ...(I.rotation || []));
    }
  }
  for (let I of [-1, 1]) {
    i(I * (n ? 3.7 : 5.25), 2.3, 0, 0.12, 5.6, 11, "#34303a");
    for (let k of [0.36, 1, 4]) i(0, k, g + 0.04, 13, 0.075, 0.1, d);
  }
  function m(I, k, u, D, M) {
    i(I, k, u, 1.08 * D, 2.36 * D, 0.05, M);
    for (let B of [-1, 1])
      (i(I + B * 0.56 * D, k, u + 0.04, 0.062, 2.46 * D, 0.06, c),
        i(I, k + B * 0.55 * D, u + 0.033, 0.82 * D, 0.87 * D, 0.039, s),
        i(I, k + B * 0.55 * D, u + 0.058, 0.75 * D, 0.8 * D, 0.018, M));
    t(I + 0.39 * D, k, u + 0.09, 0.055, 0.055, 0.06, c, 0, !0);
  }
  if (h) {
    for (let I of [-4.2, -2.2]) {
      for (let k = 0; k < 5; k++) {
        for (let u = 0; u < 10; u++) {
          let D = I - 0.69 + u * 0.154,
            M = 0.38 + 0.13 * Math.sin(u * 7 + k * 13 + I);
          (i(
            D,
            0.2 + k * 0.64 + M / 2,
            -2.2,
            0.144,
            M,
            0.24,
            [d, "#5b4759", "#76553a", "#224059"][(u + k) % 4],
          ),
            i(D, 0.26 + k * 0.64, -2.073, 0.133, 0.02, 0.015, c));
        }
        i(I, 0.16 + k * 0.64, -2.18, 1.76, 0.07, 0.44, d);
      }
      for (let k of [-1, 1]) i(I + k * 0.825, 1.64, -2.19, 0.1, 3.36, 0.4, d);
    }
    for (let I of [-1, 1])
      for (let k of [-1, 1])
        i(I * 1.26, 0.34, 1.15 + k * 0.62, 0.12, 0.7, 0.12, d);
    (i(3.7, 2.35, -3.65, 4.18, 2.69, 0.04, "#48728d", null, 0, 0, 0, !0),
      t(2.72, 2.88, -3.58, 0.32, 0.32, 0.04, "#fee0ad", 0, !0),
      m(3.8, 2.05, -3.56, 0.81, "#782e30"));
    for (let I = -2; I <= 2; I++)
      i(3.7 + I * 1.03, 2.35, -3.4, 0.06, 2.79, 0.13, s);
    for (let I of [-1, 0, 1])
      i(3.7, 2.35 + I * 1.34, -3.4, 4.25, 0.081, 0.13, s);
    for (let I = 0; I < 5; I++)
      i(-0.8 + I * 0.15, 0.91, 1, 0.012, 0.009, 0.52, s, null, 0, 0.18);
    i(-0.55, 0.917, 1, 0.24, 0.008, 0.22, "#fff1bc", null, 0, 0.18);
  } else if (n) {
    for (let k of [-2.2, 2.25]) m(k, 1.55, -3.65, 1, k < 0 ? "#80302d" : d);
    let I = hi(480, 320, (k) => {
      ((k.fillStyle = "#dbcfaa"),
        k.fillRect(0, 0, 480, 320),
        (k.font = "bold 150px serif"),
        (k.fillStyle = s),
        k.fillText("212", 125, 212));
    });
    i(0, 1.72, -4.89, 0.96, 0.71, 0.02, "#fff", I);
    for (let k of [-1, 0, 1])
      t(-3.15 + k * 0.133, 2.04, -3.87, 0.063, 0.1, 0.015, s);
    for (let k = 0; k < 5; k++) {
      (i(0, 3.9, -4.45 + k * 1.83, 7.42, 0.14, 0.16, d),
        i(
          0,
          3.8,
          -4.45 + k * 1.83,
          1.7,
          0.06,
          0.42,
          "#ffd491",
          null,
          0,
          0,
          0,
          !0,
        ));
      for (let u of [-1, 1])
        i(u * 3.6, 2, -4.45 + k * 1.83, 0.19, 3.75, 0.17, d);
    }
  } else {
    o(0, 1.11, -0.7, 0.525, 0.525, 0.024, l, 0, 0, !0);
    for (let I = 0; I < 4; I++)
      a(0, 1.129, -0.7, 0.1 + I * 0.124, 0.012, s, Math.PI / 2);
    for (let I = 0; I < 20; I++)
      t(
        0.39 * Math.sin(I * 9),
        1.15 + I * 0.05,
        -0.7 + 0.39 * Math.cos(I * 9),
        0.017,
        0.046,
        0.017,
        l,
        0,
        !0,
      );
    for (let I of [-1, 1]) i(1.4 + I * 0.54, 0.66, -1.62, 0.09, 1.04, 0.22, d);
    (t(1.4, 1.12, -1.42, 0.53, 0.05, 0.16, s),
      i(-0.8, 0.53, 0.2, 1.02, 0.67, 0.68, d),
      i(-0.8, 0.89, 0.55, 0.55, 0.17, 0.01, "#f1d692"));
    for (let I = 0; I < 3; I++)
      i(-0.8, 0.85 + I * 0.04, 0.56, 0.32, 0.012, 0.01, s);
  }
  let p = A.camera.position[2] + 1.12;
  (i(0, -0.08, (p + 5.5) / 2, 13, 0.12, p - 5.5, "#472d29"),
    i(0, 2.7, p, 13, 5.5, 0.17, d));
  for (let I of [-1, 1])
    i(I * 6.47, 2.7, (p + g) / 2, 0.18, 5.5, p - g, A.backgroundColor);
  i(0, 5.41, (p + g) / 2, 13, 0.14, p - g, d);
  for (let I = 0; I < 6; I++) {
    let k = g + 0.7 + ((p - g - 1.4) * I) / 5;
    i(0, 5.18, k, 13, 0.3, 0.21, s);
    for (let u of [-1, 1]) i(u * 6.28, 2.58, k, 0.3, 5.22, 0.23, d);
  }
  return e.scene();
}
function by(A, e) {
  let i = [];
  for (let o of [-0.5, 0.5])
    for (let a of [-0.5, 0.5])
      for (let d of [-0.5, 0.5])
        i.push(e(A.position.map((s, c) => s + A.size[c] * [o, a, d][c])));
  let t = (o) => i.filter((a) => a[0] !== -8e3).map((a) => a[o]);
  return {
    hotspot: A,
    left: Math.min(...t(0)),
    right: Math.max(...t(0)),
    top: Math.min(...t(1)),
    bottom: Math.max(...t(1)),
  };
}
var Pt,
  Qa = fA(() => {
    Zi();
    Ba();
    Kr();
    Pt = class {
      constructor({ root: e, hoverLabel: i, onHotspot: t }) {
        let o = e.closest("#aspect-frame"),
          a = document.createElement("canvas");
        (e.append(a),
          (a.style.width = a.style.height = "100%"),
          (a.style.touchAction = "none"),
          (this.screen = ma(a, yy, (s, c) => {
            this.targets = s.hotspots.map((l) => by(l, c));
          })),
          (this.targets = []));
        let d = (s) => {
          let c = a.getBoundingClientRect(),
            l = ((s.clientX - c.left) * 1600) / c.width,
            h = ((s.clientY - c.top) * 900) / c.height;
          return this.targets.find(
            (n) => l >= n.left && l <= n.right && h >= n.top && h <= n.bottom,
          )?.hotspot;
        };
        ((a.onpointermove = (s) => {
          let c = d(s),
            l = o.getBoundingClientRect();
          ((i.hidden = !c),
            c &&
              ((i.textContent = c.label),
              (i.style.left = s.clientX - l.left + 14 + "px"),
              (i.style.top = s.clientY - l.top + 14 + "px")));
        }),
          (a.onpointerleave = () => {
            i.hidden = !0;
          }),
          (a.onclick = (s) => {
            let c = d(s);
            c && t(c);
          }));
      }
      async loadScene(e) {
        ((this.targets = []), await this.screen.load(e));
      }
    };
  });
var Me,
  Zr = fA(() => {
    Me = [
      {
        id: "library-blank-map",
        title: "The Blank Square",
        openingText:
          "The school library is closed. Rain taps the windows with the patience of a thing that has all night.",
        backgroundColor: "#171826",
        fog: 0.012,
        camera: { position: [0, 2.25, 8.2], lookAt: [0, 1.35, 0], fov: 38 },
        stage: {
          layers: [
            {
              size: [13, 6.5],
              position: [0, 2.4, -3.8],
              material: {
                colors: ["#463b38", "#1d1d2a", "#8d7347"],
                scale: 0.08,
              },
            },
            {
              size: [4.2, 2.7],
              position: [3.7, 2.35, -3.72],
              material: {
                colors: ["#253044", "#101622", "#7da4c9"],
                scale: 0.16,
              },
            },
          ],
          props: [
            {
              kind: "box",
              size: [2.8, 0.18, 1.55],
              position: [0, 0.74, 1.15],
              material: {
                colors: ["#4e3321", "#2a1c16", "#a87b50"],
                scale: 0.12,
              },
            },
            {
              kind: "box",
              size: [1.1, 0.05, 0.7],
              position: [-0.55, 0.86, 1.05],
              rotation: [0.05, 0.18, 0],
              material: {
                colors: ["#e4d5b8", "#877658", "#f7edcf"],
                scale: 0.22,
              },
            },
            {
              kind: "box",
              size: [0.08, 0.08, 0.95],
              position: [0.34, 0.93, 1],
              rotation: [0.1, 0, -0.7],
              material: {
                colors: ["#2c2b31", "#0d0e13", "#d8b36b"],
                scale: 0.5,
              },
            },
            {
              kind: "box",
              size: [1.7, 3.4, 0.38],
              position: [-4.2, 1.65, -2.5],
              material: {
                colors: ["#3e2d22", "#1e1714", "#856142"],
                scale: 0.09,
              },
            },
            {
              kind: "box",
              size: [1.7, 3.4, 0.38],
              position: [-2.2, 1.65, -2.5],
              material: {
                colors: ["#473223", "#211714", "#9b6d3d"],
                scale: 0.09,
              },
            },
          ],
        },
        post: {
          grain: 0.16,
          vignette: 0.34,
          chromatic: 8e-4,
          distortion: 0.002,
          memory: 0.08,
        },
        hotspots: [
          {
            id: "map",
            label: "Inspect the blank map",
            position: [-0.55, 0.98, 1.02],
            size: [1.25, 0.18, 0.9],
            text: "The blank square is not empty. It is avoiding the ink.",
            grants: ["clue:blank-square"],
            changesText: "A pencil line appears without touching the page.",
          },
          {
            id: "window",
            label: "Study the window reflection",
            position: [3.7, 2.35, -3.6],
            size: [4.2, 2.7, 0.16],
            text: "The window reflects a front door behind Nara. There is no door behind Nara.",
            grants: ["clue:house-door"],
          },
          {
            id: "shelf-gap",
            label: "Look between the shelves",
            position: [-3.15, 1.65, -2.08],
            size: [0.55, 2.9, 0.5],
            text: "The gap is deeper than the wall. Something inside it smells like carpet after rain.",
            grants: ["clue:deep-shelf"],
          },
        ],
        requiresToComplete: [
          "clue:blank-square",
          "clue:house-door",
          "clue:deep-shelf",
        ],
        interludeTitle: "Map update",
        interludeText: "The square gains four walls. One of them is too close.",
      },
      {
        id: "repeating-hallway",
        title: "The Hallway That Repeats",
        openingText:
          "The second-floor hallway is longer than yesterday. The same window passes three times.",
        backgroundColor: "#111724",
        fog: 0.018,
        camera: { position: [0, 1.9, 9.8], lookAt: [0, 1.28, -1.7], fov: 34 },
        stage: {
          layers: [
            {
              size: [6, 4.6],
              position: [0, 2.2, -5.2],
              material: {
                colors: ["#2c3442", "#0f131d", "#7b8592"],
                scale: 0.07,
              },
            },
            {
              size: [13, 0.2],
              position: [0, 0.32, -1.8],
              rotation: [-1.5708, 0, 0],
              material: {
                colors: ["#394054", "#1b202d", "#7d6f55"],
                scale: 0.1,
              },
            },
          ],
          props: [
            {
              kind: "box",
              size: [1.2, 2.5, 0.2],
              position: [-2.2, 1.55, -3.8],
              material: {
                colors: ["#4e372b", "#211817", "#8d6750"],
                scale: 0.12,
              },
            },
            {
              kind: "box",
              size: [1.2, 2.5, 0.2],
              position: [2.25, 1.55, -3.8],
              material: {
                colors: ["#4e372b", "#211817", "#8d6750"],
                scale: 0.12,
              },
            },
            {
              kind: "box",
              size: [0.95, 0.7, 0.08],
              position: [0, 1.72, -4.95],
              material: {
                colors: ["#dbd8c9", "#7c7a70", "#ffffff"],
                scale: 0.22,
              },
            },
            {
              kind: "box",
              size: [0.55, 0.8, 0.06],
              position: [-3.15, 2.05, -3.95],
              material: {
                colors: ["#c9b69a", "#594435", "#e6d5b5"],
                scale: 0.18,
              },
            },
          ],
        },
        post: {
          grain: 0.18,
          vignette: 0.45,
          chromatic: 0.0015,
          distortion: 0.006,
          memory: 0.2,
        },
        hotspots: [
          {
            id: "wrong-door",
            label: "Inspect the extra door",
            position: [-2.2, 1.55, -3.6],
            size: [1.3, 2.6, 0.3],
            text: "The door number is written in pencil. It is Nara's home address.",
            grants: ["clue:home-address"],
          },
          {
            id: "class-number",
            label: "Check the repeated classroom number",
            position: [0, 1.72, -4.75],
            size: [1, 0.75, 0.3],
            text: "The number repeats until the paint becomes thick. Under it is wallpaper.",
            grants: ["clue:wallpaper"],
          },
          {
            id: "unfinished-photo",
            label: "Look at the unfinished photo",
            position: [-3.15, 2.05, -3.76],
            size: [0.7, 0.9, 0.25],
            text: "A family stands in a hallway. Their faces stop at the eyes.",
            grants: ["clue:unfinished-family"],
          },
        ],
        requiresToComplete: [
          "clue:home-address",
          "clue:wallpaper",
          "clue:unfinished-family",
        ],
        interludeTitle: "Field note",
        interludeText:
          "Every repeated hallway contains one thing that belongs inside a house.",
      },
      {
        id: "closet-weather",
        title: "The Closet With Weather Inside",
        openingText:
          "The janitor's closet breathes under the door. Inside, a bucket holds a small storm.",
        backgroundColor: "#0e1219",
        fog: 0.024,
        camera: { position: [0, 1.85, 6.6], lookAt: [0, 1.2, -0.3], fov: 42 },
        stage: {
          layers: [
            {
              size: [7.5, 4.8],
              position: [0, 2.1, -3],
              material: {
                colors: ["#2d312e", "#111412", "#6a6f64"],
                scale: 0.12,
              },
            },
            {
              size: [7.5, 0.2],
              position: [0, 0.18, -0.4],
              rotation: [-1.5708, 0, 0],
              material: {
                colors: ["#252a2d", "#0c0f12", "#70777b"],
                scale: 0.15,
              },
            },
          ],
          props: [
            {
              kind: "cylinder",
              radiusTop: 0.55,
              radiusBottom: 0.7,
              height: 0.9,
              position: [0, 0.65, -0.7],
              material: {
                colors: ["#2d7f96", "#102d3b", "#baf7ff"],
                scale: 0.28,
              },
            },
            {
              kind: "box",
              size: [0.14, 2.8, 0.14],
              position: [-1.8, 1.4, -1.2],
              rotation: [0, 0, 0.12],
              material: {
                colors: ["#564a36", "#221b13", "#c0a36b"],
                scale: 0.16,
              },
            },
            {
              kind: "box",
              size: [1.4, 0.08, 0.42],
              position: [1.4, 1.2, -1.6],
              material: {
                colors: ["#ad9d8a", "#493e34", "#e1d3be"],
                scale: 0.18,
              },
            },
            {
              kind: "box",
              size: [0.9, 0.06, 0.65],
              position: [-0.8, 0.9, 0.2],
              material: {
                colors: ["#e8e1cc", "#7d735e", "#ffffff"],
                scale: 0.24,
              },
            },
          ],
        },
        post: {
          grain: 0.22,
          vignette: 0.52,
          chromatic: 0.0025,
          distortion: 0.012,
          memory: 0.36,
        },
        hotspots: [
          {
            id: "bucket-storm",
            label: "Look into the bucket",
            position: [0, 0.95, -0.7],
            size: [1.4, 1, 1.4],
            text: "Rain turns in a circle. It does not fall. It waits.",
            grants: ["clue:stored-rain"],
          },
          {
            id: "wet-shadow",
            label: "Touch the wet shadow",
            position: [1.4, 1.2, -1.45],
            size: [1.55, 0.35, 0.6],
            text: "The shadow is cold. The shelf above it is dry.",
            grants: ["clue:wet-shadow"],
          },
          {
            id: "closet-map",
            label: "Read the peeling map label",
            position: [-0.8, 0.9, 0.2],
            size: [1.05, 0.35, 0.75],
            text: "A label curls from the paper: 'Utility Room, west wing.' The school has no west wing.",
            grants: ["clue:west-wing"],
          },
        ],
        requiresToComplete: [
          "clue:stored-rain",
          "clue:wet-shadow",
          "clue:west-wing",
        ],
        interludeTitle: "The first rule",
        interludeText: "The house is not appearing. It is being recognized.",
      },
    ];
  });
var Yy = {};
function ua() {
  return {
    sceneId: Me[0].id,
    clues: [],
    flags: {},
    inspected: {},
    route: [Me[0].id],
    log: ["The notebook opens to a blank page."],
  };
}
function vy() {
  try {
    return { ...ua(), ...JSON.parse(localStorage.getItem(Lr) || "{}") };
  } catch {
    return ua();
  }
}
function Xt() {
  try {
    localStorage.setItem(Lr, JSON.stringify(MA));
  } catch {
    ha.textContent += `
This browser cannot save the school notebook.`;
  }
}
function Ry(A) {
  return MA.clues.includes(A);
}
function Gy(A = []) {
  for (let e of A) MA.clues.includes(e) || MA.clues.push(e);
}
function Ht(A) {
  (MA.log.unshift(A), (MA.log = MA.log.slice(0, 8)));
}
function ya(A) {
  return A.requiresToComplete.every(Ry);
}
function ba(A) {
  let e = MA.inspected[wA.id] ?? {};
  if (e[A.id]) {
    ((Ei.textContent = A.text), Ht(`Re-read: ${A.label}`), qt(), Xt());
    return;
  }
  ((e[A.id] = !0),
    (MA.inspected[wA.id] = e),
    Gy(A.grants ?? []),
    (Ei.textContent = A.text),
    Ht(A.changesText ?? `Observed ${A.label}.`),
    ya(wA) && (Ht("The map accepts the room."), setTimeout(() => fa(wA), 450)),
    qt(),
    Xt());
}
function fa(A) {
  ((ky.textContent = A.interludeTitle),
    (Dy.textContent = A.interludeText),
    Vt.classList.add("open"),
    Vt.setAttribute("aria-hidden", "false"));
}
async function My() {
  let A = Me.findIndex((i) => i.id === wA.id),
    e = Me[A + 1];
  if (!e) {
    location.hash = "house";
    return;
  }
  ((wA = e),
    (Ei.textContent = wA.openingText),
    (MA.sceneId = wA.id),
    MA.route.includes(wA.id) || MA.route.push(wA.id),
    Ht(`Entered ${wA.title}.`),
    Vt.classList.remove("open"),
    Vt.setAttribute("aria-hidden", "true"),
    Or.replaceChildren(),
    await Ea.loadScene(wA),
    qt(),
    Xt());
}
function qt() {
  ((fy.textContent = wA.title),
    (!Ei.textContent || Ei.textContent === "Loading") &&
      (Ei.textContent = wA.openingText),
    (Or.textContent = ""));
  for (let e of wA.hotspots) {
    let i = document.createElement("button");
    ((i.type = "button"),
      (i.className = "inspect-button"),
      (i.textContent = MA.inspected[wA.id]?.[e.id]
        ? `${e.label} \u2713`
        : e.label),
      i.addEventListener("click", () => ba(e)),
      Or.append(i));
  }
  let A = MA.clues.length;
  ha.textContent = [A + " of 9 clues", ...MA.log.slice(0, 3)].join(`
`);
}
var fy,
  Ei,
  Or,
  ha,
  wy,
  Vt,
  ky,
  Dy,
  Ny,
  Lr,
  MA,
  wA,
  Ea,
  wa = fA(async () => {
    Qa();
    Zr();
    ((fy = document.querySelector("#scene-title")),
      (Ei = document.querySelector("#scene-text")),
      (Or = document.querySelector("#hotspot-list")),
      (ha = document.querySelector("#state-debug")),
      (wy = document.querySelector("#hover-label")),
      (Vt = document.querySelector("#interlude")),
      (ky = document.querySelector("#interlude-title")),
      (Dy = document.querySelector("#interlude-text")),
      (Ny = document.querySelector("#continue-button")),
      (Lr = "the-unmapped-house.stage-prototype.v1"),
      (MA = vy()),
      (wA = Me.find((A) => A.id === MA.sceneId) ?? Me[0]),
      (Ea = new Pt({
        root: document.querySelector("#stage"),
        hoverLabel: wy,
        onHotspot: ba,
      })));
    Ny.addEventListener("click", My);
    addEventListener("keydown", (A) => {
      A.code === "KeyR" && (localStorage.removeItem(Lr), location.reload());
    });
    await Ea.loadScene(wA);
    Ei.textContent = wA.openingText;
    qt();
    ya(wA) && fa(wA);
    Xt();
  });
var Fy,
  Wt,
  me,
  ka = fA(() => {
    ((Fy = [
      "At home|bed|shelf|The Rain Bedroom;West Dormer;June at Midnight;The Second Pillow;Sparrow Nest;Red Eiderdown;The Borrowed Bed;Moon Quilt;Eight O\u2019Clock;The Fever Room;Window Seat;The Linen Sky;Last Sleepover;Green Slippers;The Narrow Landing;A Stranger\u2019s Diary;Night Nurse;Under the Eaves;Two Winters;The Spare Key",
      "School|bench|locker|The Hallway That Repeats;Wet Uniforms;Assembly;Morning Roll;The Yellow Wing;Detention;Quiet Lunch;After the Bell;The Shoe Hall;Lower School;Counting Steps;Fire Drill;The Lost Prefect;Ink Club;Class Photo;The Rainy Recess;East Stair;Visitor Pass;Staff Only;The Last Notice",
      "Library|table|shelf|The Blank Square;Reference Only;Map Drawers;The Late Return;Poetry Bay;The Uncut Atlas;Local History;Index of Names;Blue Folio;The Librarian\u2019s Tea;Lamplight;Seventh Edition;Missing Pages;The Bindery;Reading Hour;Banned Books;Red Ink;Window Stacks;Children\u2019s Corner;The Final Volume",
      "Service wing|crate|locker|The Closet With Weather Inside;Washing Day;Paper Towels;The Long Shift;Salt Stains;Power Cut;Lost Property;The Night Porter;Spare Locks;The Service Lift;Copper Pipe;Boiler Watch;Number Eleven;The Rag Pile;Cold Storage;The Hand Truck;Laundry Chute;Shift Change;West Wing;Caretaker\u2019s Rest",
      "Starlight|telescope|clock|The Observatory;East Meridian;Cloud Ledger;Red Giant;The Blind Moon;Summer Orbit;White Dwarf;Compass North;Antenna Three;The Transit;Cold Comet;One Missing Star;The Eclipse;Dusk Patrol;The Blue Zenith;Light Leak;Sky Survey;Unseen Planet;Winter Arc;Morning Star",
      "Conservatory|plant|rack|A Room of Ferns;The Orchid Hour;Foxglove;Wet Moss;Glass Garden;The Long Vine;Root Cellar;Winter Lemons;The Fernery;First Blossom;Late Frost;The Nectar Room;Palm House;The Green Ladder;Dew Collector;Pollen Count;Seed Library;Night Bloom;Poison Garden;Spring Burial",
      "Recital wing|piano|cabinet|The Tuning Room;Broken Ivory;The Duet;Autumn Chord;Blue Music;The Wrong Key;Standing Ovation;Silent Practice;First Lesson;The Accompanist;Music Box;Metronome;Open Rehearsal;The Tall Stool;Afternoon Waltz;Empty Audience;Sheet Music;Black Lacquer;Recital Night;Final Rest",
      "Infirmary|cot|bottles|The Sick Bay;Under Observation;The Empty Chart;Green Curtain;Waking Ward;Rose Water;Nurse Call;Second Opinion;Paper Gown;The Night Shift;Pulse Check;Disinfectant;Sunday Visitors;First Aid;The Warm Blanket;Room Temperature;Quiet Rounds;The Lost Patient;Day Ward;Discharge",
      "Bathhouse|bath|cabinet|The Filling Tub;Blue Tile;The Dripping Tap;Steam House;Red Soap;Still Water;The Plunge;Old Towels;The Frozen Pipe;Sweet Mint;Changing Room;The Hot Spring;Chalk Ring;Copper Basin;The Flood Line;Mirror Mist;White Slippers;Summer Bath;The Dry Well;Closing Time",
      "Broadcast|radio|clock|The First Station;Static Hour;Studio B;Call Sign;The Long Wave;Voice Mail;Bad Reception;Frequency Nine;The Shipping Report;Dead Air;School News;The Missing Host;Listener Mail;The Quiet Dial;Weather Warning;Local Time;Midnight Request;On Air;Tower Room;Sign Off",
      "Parlours|sofa|cabinet|The Courtesy Visit;Family Sunday;Guest Book;The Waiting Cousin;Porcelain Dogs;Doilies;The Blue Salon;Aunt\u2019s House;Tea Stain;The Velvet Seat;The Indifferent Host;Rain Check;Gentle Conversation;Drawing Room;After Dinner;The Uninvited;Distant Relatives;House Call;An Empty Coat;Good Company",
      "Gallery|statue|rack|The Marble Child;The Veiled Head;Terracotta;The New Wing;Admission Free;Borrowed Face;An Owner Unknown;The Lost Sculptor;Cold Fingers;White Dust;The Plinth;Umbrella Stand;North Gallery;Unfinished Work;Sculpture Court;The Benefactor;Closed Mondays;Life Cast;The Docent;Last Entry",
      "Studio|canvas|shelf|The Self Portrait;Vermilion;Sitting Still;Window Light;The Painter\u2019s Hand;Soft Graphite;New Canvas;Rose Madder;Washing Brushes;The Empty Frame;First Sketch;Night Study;The Blue Model;Drying Oil;Second Layer;Landscape Class;Chalk Dust;Dark Varnish;The Signature;Open Studio",
      "Textile mill|loom|rack|Cotton House;First Thread;The Winding Room;Loose Ends;The Seamstress;The Wrong Pattern;Bobbins;Lace Curtains;Blue Dye;Winter Uniform;Warp and Weft;Broken Shuttle;The Silk Road;Red Hem;The Last Button;Three Needles;The Black Dress;Summer Cloth;Measuring Tape;Work Song",
      "Workshops|machine|locker|The Dynamo;Cold Engine;Motor Oil;Ventilation;The Bright Fuse;Spare Parts;Valve Test;Switch Room;Hot Metal;The Clockmaker;The Third Rotor;The Broken Gauge;Pressure Drop;Overtime;The Emergency Stop;Stair Motor;The Old Generator;Main Power;The Slow Gear;Cut Current",
      "Chapel|organ|clock|The Choir Loft;Morning Service;The Empty Choir;Cold Pipes;Paper Hymnal;The Blue Nave;Evening Bell;Red Windows;Stone Echo;Palm Sunday;Song of Rain;The Reeds;Funeral Flowers;Dusty Pedals;The Organist;Hollow Note;The Wedding;Open Chapel;High Ceiling;The Last Amen",
      "Aquarium|tank|bottles|The Tide Pool;High Water;The Silent Carp;Gold Scales;The Reef;Green Current;The Diver\u2019s Watch;River Glass;Frozen Pond;A Little Ocean;The Deep End;First Catch;The Black Fin;The Treated Water;A Broken Net;Night Feeding;Aquatic Lab;Air Pump;The Last Minnow;Low Tide",
      "Market|counter|rack|The Dry Goods Store;Paper Money;No Change;Behind the Till;The Flower Shop;Closing Sale;Night Market;The Baker\u2019s Bill;Cold Tea;The Empty Jar;Corner Store;A Bag of Rice;Out of Stock;Milk Delivery;The Toy Shop;Second Hand;The Ledger;A Copper Coin;Paid in Full;Shutters Down",
      "Remembrance|altar|cabinet|The Offering;Paper Cranes;Winter Incense;The Vigil;Name Day;Spring Lantern;Unclaimed Ashes;Yellow Flowers;The First Candle;Ancestor Hall;A Missing Date;The Seventh Day;White Ribbon;The Empty Shrine;Flame Keeper;A Child\u2019s Drawing;Return Address;Bell Rope;Last Wish;The Old Promise",
      "Study|chair|shelf|The Tutor;Exam Day;The Missing Essay;Short Pencil;The Broken Seal;Night Work;The Old Dictionary;Loose Leaf;Desk Calendar;Ink Blot;Letters Home;The Dean;The Study Guide;The Last Question;Black Tea;The Scholarship;Draft Copy;The Red Mark;The Correct Answer;Office Hours",
      "Archives|cabinet|shelf|The Deed Room;Lost Addresses;The Pencil Map;Birth Register;Yellow Receipt;Town Hall;The Land Survey;Paper Street;The Quiet Clerk;The Original Copy;Carbon Paper;Signed and Sealed;Room Numbers;The Census;Building Plans;Death Register;False Floor;Record Office;The Next of Kin;The Erased Block",
      "Clock tower|clock|locker|The First Chime;Daylight Saving;Minute Hand;Seven Minutes;The Slow Watch;Bell Keeper;The Pendulum;Night Alarm;Early Morning;The Long Second;Brass Teeth;The Hour Mark;Yesterday\u2019s Noon;The Lost Hour;Evening Shift;Clock Face;Thirteen Bells;The Late Train;Five to Twelve;Midnight Again",
      "Dispensary|bottles|rack|The Bitter Cure;Rain Tonic;The Old Prescription;Night Drops;Expired Label;Glass Stopper;The Sleep Remedy;Sweet Syrup;The Apothecary;Brown Paper;Empty Bottle;The Wrong Dose;Green Glass;White Powder;Cold Compress;Shelf Life;Three Drops;The Blue Jar;Spring Fever;Closing Rounds",
      "Station|locker|clock|Platform Zero;The Lost Ticket;Departures;Station Master;Rain Delay;Left Luggage;The Last Commuter;Clockwise Line;Train Home;Fare Adjustment;Orange Light;The Long Wait;No Service;Signal Box;Missed Connection;Return Ticket;Night Express;The Terminus;Town Line;One Way",
      "Attic|shelf|cabinet|The Family Album;A House in Miniature;Cardboard Sky;The Paper City;Forgotten Summer;My Mother\u2019s Books;Old School Shoes;The Dust Line;Winter Storage;The Smallest Room;Hidden Floor;Letters to Nara;Last Year\u2019s Rain;Bird Nest;Old Wallpaper;Sunday Photographs;The Folded Map;My Father\u2019s Address;Under the Roof;The Way Home",
    ]),
      (Wt = Fy.map((A) => {
        let [e, i, t, o] = A.split("|");
        return { name: e, type: i, left: t, rooms: o.split(";") };
      })),
      (me = Wt.flatMap((A, e) =>
        A.rooms.map((i, t) => ({
          title: i,
          plan: t,
          family: e,
          type: A.type,
          left: A.left,
        })),
      )));
  });
function Jy(A) {
  let e = me[A],
    i = Ky.filter((t) => t !== e.type);
  return [
    e.family === 1
      ? "locker"
      : e.plan % 4 === 0
        ? e.left
        : Uy(i, A + Math.floor(e.plan / 4)),
    xy[e.plan % 5],
    e.type,
  ].map((t, o) => ({
    kind: t,
    serial: A * 3 + o,
    variant: (A + o * 7) % 11,
    panels: 2 + ((e.plan + o) % 4),
    scale: 0.9 + zr(A, o) * 0.17,
    trim: zr(A, 10 + o),
    feet: zr(A, 20 + o),
  }));
}
function Zy(A) {
  let e = [];
  (A.items.length !== 5 || new Set(A.labels).size !== 5) && e.push("anchors");
  for (let [i, t] of A.items.entries()) {
    (!t.name ||
      !t.at.every(Number.isFinite) ||
      Math.abs(t.x) + t.width / 2 > A.shell.width / 2 ||
      t.z - t.depth / 2 < A.shell.wall - 0.001) &&
      e.push("extent " + i);
    for (let o of A.items.slice(0, i))
      Math.abs(o.x - t.x) < (t.width + o.width) * 0.5 &&
        Math.abs(o.z - t.z) < (t.depth + o.depth) * 0.5 &&
        e.push("collision");
  }
  return (
    (!A.path.every((i) => A.items[i]) ||
      A.path[0] !== A.source ||
      A.path.at(-1) !== A.destination ||
      A.exit !== "glass") &&
      e.push("exit"),
    e
  );
}
async function va(A) {
  return {
    room: {
      id: "house.room",
      kind: "producer",
      version: "1",
      inputs: { data: "object" },
      outputs: { data: "object" },
      steps: [
        {
          id: "architecture",
          use: "house.architecture",
          version: "1",
          bind: { data: "input.data" },
        },
        {
          id: "objects",
          use: "house.objects",
          version: "1",
          bind: { data: "architecture.data" },
        },
        {
          id: "interior",
          use: "house.interior",
          version: "1",
          bind: { data: "objects.data" },
        },
        {
          id: "materials",
          use: "house.materials",
          version: "1",
          bind: { data: "interior.data" },
        },
        {
          id: "atmosphere",
          use: "house.atmosphere",
          version: "1",
          bind: { data: "materials.data" },
        },
        {
          id: "anomaly",
          use: "house.anomaly",
          version: "1",
          bind: { data: "atmosphere.data" },
        },
        {
          id: "interaction",
          use: "house.interaction",
          version: "1",
          bind: { data: "anomaly.data" },
        },
        {
          id: "audio",
          use: "house.audio",
          version: "1",
          bind: { data: "interaction.data" },
        },
        {
          id: "integration",
          use: "house.integration",
          version: "1",
          bind: { data: "audio.data" },
        },
        {
          id: "validate",
          use: "house.validate",
          version: "1",
          bind: { data: "integration.data" },
        },
      ],
      publish: { data: "validate.data" },
    },
    inspect: {
      id: "house.action",
      kind: "producer",
      version: "1",
      inputs: { data: "object" },
      outputs: { data: "object" },
      steps: [
        {
          id: "inspect",
          use: "house.inspect",
          version: "1",
          bind: { data: "input.data" },
        },
        {
          id: "remember",
          use: "house.remember",
          version: "1",
          bind: { data: "inspect.data" },
        },
      ],
      publish: { data: "remember.data" },
    },
  }[A];
}
async function Ga(A, e, i) {
  return (await Oy.run(zy(A, e, i))).data;
}
async function Ma(A, e, i) {
  return (await Ly.run({ data: { room: A, state: e, slot: i } })).data;
}
function Ya(A, e = 0) {
  let i = Ce(A + "/route/" + e),
    t = Wt.map((a, d) => {
      let s = a.rooms.map((c, l) => d * 20 + l);
      return d < 4
        ? [s[0], ...lt(i, s.slice(1))]
        : d === 24
          ? [...lt(i, s.slice(0, -1)), s.at(-1)]
          : lt(i, s);
    }),
    o = [];
  for (let a = 0; a < 20; a++) {
    let d = a === 0 ? [0, 2, 1, 3] : [],
      s = a === 19 ? [24] : [],
      c = lt(
        i,
        t.map((l, h) => h).filter((l) => !d.includes(l) && !s.includes(l)),
      );
    !d.length && c[0] === Math.floor(o.at(-1) / 20) && c.push(c.shift());
    for (let l of [...d, ...c, ...s]) o.push(t[l][a]);
  }
  return o;
}
var Sy,
  jy,
  Uy,
  ni,
  Tt,
  zr,
  xy,
  Ky,
  Da,
  Na,
  Ra,
  Oy,
  Ly,
  zy,
  Fa = fA(async () => {
    Nr();
    ka();
    ((Sy = [
      [
        "A door in the glass",
        "A red door stands where there is no wall.",
        "Look for a tiny, lit doorway.",
      ],
      [
        "Borrowed time",
        "The hands move backwards.",
        "Watch the direction of the clock hands.",
      ],
      [
        "Returning rain",
        "Drops of rain are climbing back into the clouds.",
        "Find the water falling upwards.",
      ],
      [
        "An open eye",
        "Something here blinks when I look away.",
        "Watch for a slow blink.",
      ],
      [
        "The second moon",
        "The moon has followed me indoors.",
        "Find the crescent inside the room.",
      ],
      [
        "Unwritten letters",
        "The pages of my notebook are escaping.",
        "Look for paper folding in midair.",
      ],
      [
        "A hole in the sky",
        "A little sky is turning inside the house.",
        "Look for stars in orbit.",
      ],
      [
        "Coming unstitched",
        "A red thread is sewing the air shut.",
        "Find the moving stitches.",
      ],
      [
        "The lost key",
        "The key turns in a lock I cannot see.",
        "Look for a floating brass key.",
      ],
      [
        "Wrong reflection",
        "A white moth is flying through solid matter.",
        "Watch for wings passing through an object.",
      ],
    ]),
      (jy = {
        glass: "mirror",
        window: "window",
        shelf: "bookcase",
        cabinet: "cabinet",
        locker: "locker",
        desk: "writing desk",
        bed: "bed",
        piano: "piano",
        table: "table",
        bench: "bench",
        altar: "altar",
        sofa: "sofa",
        stove: "stove",
        plant: "fern",
        tank: "aquarium",
        bath: "bathtub",
        counter: "counter",
        clock: "longcase clock",
        canvas: "easel",
        rack: "display rack",
        crate: "trunk",
        chair: "armchair",
        cot: "cot",
        organ: "organ",
        machine: "machine",
        loom: "loom",
        statue: "statue",
        telescope: "telescope",
        radio: "radio",
        bottles: "medicine chest",
        globe: "globe",
        vase: "vase",
        candle: "candelabrum",
        books: "journal",
        flowers: "flowers",
      }),
      (Uy = (A, e) => A[(e >>> 0) % A.length]),
      (ni = (A, e) => ui([A.seed, A.id, e, A.tune[e] ?? 0].join("/"))),
      (Tt = (A, e) => Ce(ni(A, e))),
      (zr = (A, e) => (ui("plan" + A + ":" + e) % 1e3) / 1e3),
      (xy = ["books", "vase", "globe", "candle", "flowers"]),
      (Ky = ["shelf", "cabinet", "locker", "clock", "rack", "bottles"]));
    ((Da = {
      architecture(A) {
        if (!Number.isInteger(A.id) || !me[A.id])
          throw RangeError("Unknown room");
        let e = me[A.id],
          i = Tt(A, "shell"),
          t = kr(e);
        return (
          A.id === 0
            ? ((t.width = 10.45 + 0.65 * i.next()),
              (t.height = 4.65 + 0.65 * i.next()),
              (t.bays = 3),
              (t.wall = -2.45 - 0.35 * i.next()))
            : A.id !== 20 && (t.height += i.next() * 0.14),
          { ...A, ...e, house: Wt[e.family].name, shell: t }
        );
      },
      objects(A) {
        return { ...A, models: Jy(A.id), detail: ni(A, "objects") };
      },
      interior(A) {
        let { side: e, wall: i, offset: t } = A.shell,
          [o, a, d] = A.models,
          s = Tt(A, "interior").next() * 0.14,
          c = (l, h, n, g, m, p, I) => ({
            kind: l,
            name: jy[l],
            x: h * e,
            z: n,
            width: g,
            depth: m,
            at: [h * e, p, I],
          });
        return {
          ...A,
          items:
            A.shell.shape === "arcade"
              ? Hs(A.shell, c, A.models)
              : [
                  c("glass", t, i + 0.29, 1.67, 0.54, 1.92, i + 0.4),
                  c("window", -2.07 + t, i + 0.19, 2.16, 0.36, 2.6, i + 0.27),
                  c(o.kind, -4.08, i + 0.58, 1.51, 0.96, 1.62, i + 1.08),
                  c(
                    a.kind,
                    -2.43 + s,
                    0.58 + 0.12 * (A.plan % 3),
                    1.68,
                    1.09,
                    1.24,
                    0.91,
                  ),
                  c(
                    d.kind,
                    2.57 + t,
                    -0.69,
                    2.76,
                    3.26,
                    [
                      "bed",
                      "cot",
                      "bath",
                      "bench",
                      "sofa",
                      "chair",
                      "table",
                      "altar",
                    ].includes(d.kind)
                      ? 0.92
                      : 1.48,
                    0.48,
                  ),
                ],
        };
      },
      materials(A) {
        return {
          ...A,
          palette:
            A.id === 0 && !A.tune.paint ? 0 : (ni(A, "paint") + A.family) % 8,
          pattern: ni(A, "pattern") % 6,
          grain: ni(A, "surface"),
        };
      },
      atmosphere(A) {
        return {
          ...A,
          weather: ni(A, "weather") % 4,
          light: 0.88 + Tt(A, "light").next() * 0.3,
        };
      },
      anomaly(A) {
        let e =
          A.force ?? (A.intro ? 0 : (A.id * 73 + ni(A, "haunting")) % 250);
        if (!Number.isInteger(e) || e < 0 || e >= 250)
          throw RangeError("Unknown haunting");
        let i = Math.floor(e / 25),
          t = Math.floor(e / 5) % 5,
          o = e % 5;
        return {
          ...A,
          rule: e,
          source: t,
          destination: o,
          sign: i,
          clue: Sy[i],
        };
      },
      interaction(A) {
        let e = A.source === A.destination,
          i = A.items[A.destination].name,
          t = Math.floor((A.depth % 500) / 100),
          o = t > 0 && !e,
          a = [
            "Look into your own eyes.",
            "Follow the rain to its source.",
            A.family === 1
              ? "Check the tall doors opposite the rain."
              : "A tall shadow beside the rain.",
            "Find the ink under the lamp.",
            "Go across the mirror from the little desk.",
          ],
          d = [
            "Where do you find a face that moves when you do?",
            "What keeps the storm outside without hiding it?",
            A.family === 1
              ? "A tall keeper faces the windows."
              : "A tall keeper stands guard beside the rain.",
            "Leave a note where the lamp warms the page.",
            "Leave the window behind. Cross the glass to the far side.",
          ],
          s = o
            ? (t >= 3 ? d : a)[A.destination]
            : e
              ? "Look again at the " + i + "."
              : "The " + i + " is answering. Touch it.",
          c = A.intro ? [0] : [A.source, A.destination];
        return {
          ...A,
          path: c,
          instruction: s,
          hidden: o,
          chapter: t,
          labels: A.items.map((l) => l.name),
        };
      },
      audio(A) {
        return {
          ...A,
          audio: {
            pan: A.items[A.source].x / 5,
            drip: 0.4 + Tt(A, "sound").next() * 1.5,
            wind: 125 + (ni(A, "sound") % 255),
          },
        };
      },
      integration(A) {
        return {
          ...A,
          key: [1, A.seed, A.id, A.rule, Number(A.intro)].join("."),
          entry: A.title,
          exit: "glass",
        };
      },
      validate(A) {
        let e = Zy(A);
        if (e.length) throw Error(e.join("; "));
        return A;
      },
      inspect({ room: A, state: e, slot: i }) {
        if (!Number.isInteger(i) || !A.items[i] || e.key !== A.key || e.open)
          return { room: A, state: e, event: "ignored" };
        let t = i === A.path[e.step],
          o = e.step + Number(t),
          a = o === A.path.length;
        return {
          room: A,
          state: { ...e, step: o, open: a, seen: [...new Set([...e.seen, i])] },
          event: a ? "open" : t ? "found" : "look",
          slot: i,
        };
      },
      remember({ room: A, state: e, event: i, slot: t }) {
        if (i === "ignored") return { state: e, event: i };
        let o =
            i === "open"
              ? A.clue[1] + " The mirror opens."
              : i === "found"
                ? A.clue[1] + " " + A.instruction
                : [
                    "The glass is cold. My reflection is a moment late.",
                    "Rain on the outside. My breath on the inside.",
                    "Someone left a mark here, years before I was born.",
                    "A faint smell of ink and damp paper.",
                    "I almost remember this place.",
                  ][t],
          a = i === "look" && e.step ? o + " " + A.instruction : o;
        return {
          state: { ...e, line: a, log: [...e.log, a].slice(-6) },
          event: i,
        };
      },
    }),
      (Na = (A) => ({
        key: A.key,
        open: !1,
        step: 0,
        log: [],
        line: "",
        seen: [],
      })));
    ((Ra = Monarch.createSequence({
      resolve: (A) => {
        let e = Da[A.replace(/^house\./, "")];
        if (e && Object.values(Da).includes(e))
          return {
            id: A,
            version: "1",
            fingerprint: "house.1." + A,
            inputs: { data: "object" },
            outputs: { data: "object" },
            execute: ({ data: i }) => ({ data: e(i) }),
          };
      },
    })),
      (Oy = Ra.prepare(await va("room"))),
      (Ly = Ra.prepare(await va("inspect"))),
      (zy = (A, e, i = {}) => ({
        data: { id: A, seed: String(e), depth: 0, tune: {}, intro: !1, ...i },
      })));
  });
function Sa(A, e, i, t) {
  let o = document.querySelector("#light"),
    a = document.querySelector("#air"),
    d = e.overlayWidth || 1600;
  for (let L of [o, a])
    L.width !== d && ((L.width = d), (L.height = (d * 9) / 16));
  for (let L of [o, a])
    L.getContext("2d", { willReadFrequently: !0 }).setTransform(
      d / 1600,
      0,
      0,
      d / 1600,
      0,
      0,
    );
  let s = o.getContext("2d", { willReadFrequently: !0 }),
    c = Ce(A.grain),
    l = () => c.next();
  function h(L, O, v, Y, J) {
    (s.beginPath(),
      s.arc(L, O, v, 0, Pr),
      Y && ((s.fillStyle = Y), s.fill()),
      J && ((s.strokeStyle = J), s.stroke()));
  }
  function n(L, O, v, Y, J) {
    let K = s.createRadialGradient(L, O, 0, L, O, v);
    (K.addColorStop(0, Y + "ed"),
      K.addColorStop(0.28, Y + "7a"),
      K.addColorStop(1, Y + "00"),
      s.save(),
      (s.globalAlpha = J),
      (s.globalCompositeOperation = "screen"),
      (s.fillStyle = K),
      s.fillRect(L - v, O - v, v * 2, v * 2),
      s.restore());
  }
  function g(L, O, v, Y, J) {
    ((s.fillStyle = J), s.fillRect(L, O, v, Y));
  }
  function m(L, O, v, Y, J, K = 1) {
    ((s.strokeStyle = J),
      (s.lineWidth = K),
      s.beginPath(),
      s.moveTo(L, O),
      s.lineTo(v, Y),
      s.stroke());
  }
  let [p, I] = e.window,
    [k, u] = e.portal;
  function D() {
    (s.clearRect(0, 0, 1600, 900),
      s.save(),
      (s.globalCompositeOperation = "screen"));
    let L = s.createLinearGradient(p, I - 140, p + 80, 848);
    if (
      (L.addColorStop(0, "#95eaff25"),
      L.addColorStop(1, "#71bef102"),
      (s.fillStyle = L),
      !e.live)
    )
      for (let O = 0; O < 5; O++) {
        let v = p + (O - 2) * 44,
          Y = A.shell.side * 320;
        (s.beginPath(),
          s.moveTo(v, I - 106),
          s.lineTo(v + 33, I - 106),
          s.lineTo(v + Y + 106, 875),
          s.lineTo(v + Y, 875),
          s.fill());
      }
    s.restore();
    for (let O of e.lights)
      O.at[0] > -200 &&
        O.at[0] < 1800 &&
        O.at[1] > -200 &&
        O.at[1] < 1100 &&
        n(...O.at, O.size * 1.26, O.color, 0.65);
  }
  function M(L, O, v, Y, J) {
    (s.save(),
      s.translate(L, O),
      s.scale(v / 146, Y / 337),
      g(-73, -168, 146, 337, "#16182b"));
    for (let K = 0; K < 9; K++) {
      let x = 70 - K * 5.5,
        X = x * 2.18;
      (g(-x, -X, 2 * x, X * 2, "#120e21"),
        (s.strokeStyle = "rgba(222,120,99," + (0.12 + K * 0.038) + ")"),
        (s.lineWidth = 1.25),
        s.strokeRect(-x, -X, 2 * x, X * 2),
        m(-x, X, x, X, "#89464355", 2));
    }
    if (
      (n(0, 15, 101, J ? "#ffcf73" : "#e8312f", 0.79),
      g(-28, -53, 56, 112, J ? "#fff4c5" : "#ffc684"),
      !J)
    ) {
      g(-26, -51, 48, 108, "#a42626");
      for (let K of [0, 1])
        (g(-21, -44 + K * 47, 38, 42, "#e74832"),
          g(-19, -42 + K * 47, 33, 38, "#661727"));
      h(14, 3, 3.25, "#ffde90");
    }
    (s.beginPath(),
      s.moveTo(-26, 59),
      s.lineTo(27, 59),
      s.lineTo(72, 168),
      s.lineTo(-66, 168),
      (s.fillStyle = J ? "#ffc374a8" : "#ff56283a"),
      s.fill(),
      s.restore());
  }
  let B = i.open;
  function N() {
    if (e.painted !== B || e.lastRevision !== e.revision) {
      if (((e.lastRevision = e.revision), (e.painted = B), D(), e.live))
        B && n(k, u, 136 * e.scale, "#ffc478", 0.4);
      else if (B || (A.sign === 0 && A.source === 0))
        (M(k, u, 146, 343, B),
          n(k, u + 152, 181, B ? "#ffcf74" : "#fc362d", B ? 0.69 : 0.31));
      else {
        let O = s.createLinearGradient(k - 76, u - 100, k + 66, u + 145);
        (O.addColorStop(0, "#88afc936"),
          O.addColorStop(0.53, "#5f7c8d33"),
          O.addColorStop(0.54, "#829dba53"),
          O.addColorStop(1, "#060a143b"),
          g(k - 72, u - 163, 144, 322, O));
      }
      let L = s.createRadialGradient(810, 422, 197, 803, 426, 882);
      if (
        (L.addColorStop(0, "#060b1800"),
        L.addColorStop(0.72, "#04051c2c"),
        L.addColorStop(1, "#030410b5"),
        g(0, 0, 1600, 900, L),
        e.live)
      )
        return;
      if (!e.grain) {
        let O = document.createElement("canvas");
        ((O.width = 1600), (O.height = 900));
        let v = O.getContext("2d"),
          Y = v.createImageData(1600, 900);
        for (let J = 0; J < 33e3; J++) {
          let K = 4 * Math.floor(l() * 1600 * 900);
          Y.data.set(l() > 0.5 ? [242, 201, 129, 16] : [0, 0, 16, 34], K);
        }
        (v.putImageData(Y, 0, 0), (e.grain = O));
      }
      s.drawImage(e.grain, 0, 0);
    }
  }
  c = Ce(A.grain + "/dust");
  let w = Array.from({ length: 64 }, () => [l() * 1600, l() * 900, l()]),
    R = "#ffe3ab",
    b = "#ff8460",
    E,
    F = -1;
  function Z(L) {
    if (((!t || e.ranges) && (E = requestAnimationFrame(Z)), e.lean)) {
      o.hidden || ((o.hidden = a.hidden = !0), (e.lastRevision = -1));
      return;
    }
    if (
      (o.hidden && (o.hidden = a.hidden = !1),
      F >= 0 &&
        e.lastRevision === e.revision &&
        (t || L - F < (e.live ? 83 : 41)))
    )
      return;
    (([p, I] = e.window), ([k, u] = e.portal));
    let [O, v] = e.anchors[A.source];
    ((s = o.getContext("2d", { willReadFrequently: !0 })),
      N(),
      (F = F < 0 ? 0 : L));
    let Y = t ? 1.55 : L * 0.001;
    ((s = a.getContext("2d", { willReadFrequently: !0 })),
      s.clearRect(0, 0, 1600, 900));
    for (let [K, x, X] of w)
      ((s.globalAlpha = 0.29 + 0.29 * Math.sin(Y + x)),
        h(
          K + Math.cos(Y * 0.34 + x) * 23,
          (x + 900 - ((Y * 9 * (1 + X)) % 900)) % 900,
          0.35 + X * 1.3,
          R,
        ));
    if (((s.globalAlpha = 1), !e.live && A.weather !== 1))
      for (let K = 0; K < 75; K++) {
        let x = p + Math.sin(7 * K) * 94,
          X = I - 143 + ((Y * 273 + 738 * K) % 289);
        m(x, X, x + 1, X + 12, "#c1ebff59", 1.2);
      }
    if (B) {
      n(k, u, 193, "#ffae63", 0.44 + Math.sin(Y * 2) * 0.095);
      return;
    }
    if (i.step) {
      if (A.hidden) {
        n(O, v, 74, b, 0.55);
        return;
      }
      let [K, x] = e.anchors[A.destination];
      if (K === -8e3) return;
      (O !== -8e3 &&
        (s.save(),
        s.beginPath(),
        s.moveTo(O, v),
        s.quadraticCurveTo(800, 183, K, x),
        s.setLineDash([3, 11]),
        (s.lineDashOffset = -20 * Y),
        (s.lineWidth = 2),
        (s.strokeStyle = "#ffcf9588"),
        s.stroke(),
        s.restore()),
        n(K, x, 70, b, 0.76),
        h(K, x, 24 + 4 * Math.sin(4 * Y), null, R));
      return;
    }
    (s.save(), s.translate(O, v));
    let J = [1, 1, 0.83, 0.83, 0.71][A.chapter];
    switch (
      (s.scale(J, J),
      (A.sign || A.source) &&
        A.chapter < 4 &&
        (n(0, 0, 75, "#713435", 0.58),
        (s.shadowColor = "#14050a"),
        (s.shadowBlur = 5),
        (s.lineWidth = 2.8)),
      A.sign)
    ) {
      case 0:
        (A.source && M(0, 0, 62, 123, !1),
          n(0, 13, 67, b, 0.37 + 0.19 * Math.cos(Y * 2)));
        break;
      case 1:
        h(0, 0, 41, "#1d1a27", R);
        for (let K = 0; K < 12; K++) (s.rotate(Pr / 12), g(-1, -37, 2, 6, R));
        (s.rotate(-Y * 2), m(0, 0, 0, -29, R, 3), m(0, 0, 21, 10, b, 4));
        break;
      case 2:
        for (let K = 0; K < 21; K++) {
          let x = Math.sin(7 * K) * 44,
            X = 60 - ((Y * 73 + K * 71) % 119);
          (m(x, X, x, X - 13, "#aeeeff", 1.7), h(x, X - 13, 2.5, R));
        }
        break;
      case 3: {
        let K = 23 * (0.14 + 0.86 * Math.min(1, Math.abs(Math.sin(Y)) * 3));
        (s.scale(1, K / 24),
          s.beginPath(),
          s.moveTo(-49, 0),
          s.quadraticCurveTo(0, -45, 49, 0),
          s.quadraticCurveTo(0, 45, -49, 0),
          (s.fillStyle = R),
          s.fill(),
          h(0, 0, 21, "#b93229"),
          h(Math.sin(Y) * 7, 0, 11, z()),
          h(3, -6, 4, "white"));
        break;
      }
      case 4:
        (s.rotate(Math.sin(Y) * 0.28),
          h(0, 0, 36, R),
          h(14, -10, 30, "#252b45"),
          n(-23, 9, 53, R, 0.56));
        break;
      case 5:
        for (let K = 0; K < 3; K++) {
          (s.save(),
            s.translate((K - 1) * 34, Math.sin(Y * 2 + K * 2) * 19),
            s.rotate(Y + K),
            g(-14, -20, 28, 40, R));
          for (let x = 0; x < 4; x++) g(-11, -12 + x * 5, 17, 1, z());
          s.restore();
        }
        break;
      case 6:
        (h(0, 0, 24, "#10131a", b), s.rotate(Y));
        for (let K = 0; K < 13; K++)
          (s.rotate(Pr / 13), h(39 + 7 * Math.sin(K), 0, K % 2 ? 3 : 1.8, R));
        break;
      case 7:
        for (let K = -4; K <= 4; K++) {
          let x = K * 11,
            X = 5 + Math.sin(4 * Y + K) * 4;
          (m(-X - 12, x, X + 12, x + 12, b, 3),
            m(-X - 12, x + 12, X + 12, x, "#ed4134", 2));
        }
        break;
      case 8:
        (s.rotate(Y * 0.9),
          h(0, -28, 16, null, R),
          m(0, -12, 0, 39, R, 5),
          g(0, 30, 15, 8, R),
          g(0, 19, 9, 7, R));
        break;
      case 9:
        s.translate(Math.cos(Y) * 29, Math.sin(Y * 2) * 21);
        for (let K of [-1, 1])
          (s.save(),
            s.scale(K * (0.64 + 0.34 * Math.sin(Y * 13)), 1),
            s.beginPath(),
            s.moveTo(0, 0),
            s.bezierCurveTo(38, -57, 67, -17, 23, 3),
            s.bezierCurveTo(39, 33, 10, 34, 0, 3),
            (s.fillStyle = R),
            s.fill(),
            h(28, -12, 5, b),
            s.restore());
        break;
    }
    s.restore();
  }
  function z() {
    return "#251324";
  }
  return (Z(1600), () => cancelAnimationFrame(E));
}
var Pr,
  ja = fA(() => {
    Pr = Math.PI * 2;
  });
var _t,
  Ua = fA(() => {
    _t = class {
      level(e) {
        ((this.volume = e),
          this.ctx &&
            this.bus.gain.setTargetAtTime(
              this.on && !document.hidden ? 0.52 * e : 0,
              this.ctx.currentTime,
              0.045,
            ));
      }
      start() {
        if (this.ctx) return;
        let e = (this.ctx = new AudioContext()),
          i = e.createBiquadFilter(),
          t = e.createBuffer(1, e.sampleRate * 4, e.sampleRate),
          o = t.getChannelData(0);
        for (let s = 0; s < o.length; s++) o[s] = Math.random() * 2 - 1;
        let a = e.createBufferSource();
        ((a.buffer = t),
          (a.loop = !0),
          (this.bus = e.createGain()),
          (this.bus.gain.value = 0),
          this.bus.connect(e.destination),
          (this.filter = i));
        let d = e.createGain();
        ((d.gain.value = 0.18),
          a.connect(i).connect(d).connect(this.bus),
          a.start());
      }
      toggle(e) {
        (e && (this.start(), this.ctx.resume()),
          (this.on = e),
          this.level(this.volume ?? 0.75));
      }
      room(e) {
        (clearInterval(this.rain),
          this.on &&
            (this.filter.frequency.setTargetAtTime(
              e.audio.wind,
              this.ctx.currentTime,
              0.5,
            ),
            this.hit(182, 0.45, e.audio.pan, 0.065),
            (this.rain = setInterval(
              () =>
                this.hit(
                  360 + Math.random() * 420,
                  0.16,
                  Math.random() * 1.6 - 0.8,
                  0.018,
                ),
              e.audio.drip * 1e3,
            ))));
      }
      hit(e, i, t = 0, o = 0.14) {
        if (!this.on || document.hidden) return;
        let a = this.ctx,
          d = a.currentTime,
          s = a.createOscillator(),
          c = a.createGain(),
          l = a.createStereoPanner();
        ((l.pan.value = t),
          s.frequency.setValueAtTime(e, d),
          s.frequency.exponentialRampToValueAtTime(e * 0.8, d + i),
          c.gain.setValueAtTime(0.001, d),
          c.gain.exponentialRampToValueAtTime(o, d + 0.012),
          c.gain.exponentialRampToValueAtTime(1e-4, d + i),
          s.connect(c).connect(l).connect(this.bus),
          s.start(),
          s.stop(d + i + 0.02));
      }
    };
  });
var Wy = {};
function Oa(A) {
  try {
    return JSON.parse(localStorage.getItem(A) || "null");
  } catch {
    return null;
  }
}
function La(A) {
  return {
    version: 2,
    seed: A,
    depth: 0,
    state: null,
    motion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    memo: [],
  };
}
function Hy(A, e) {
  return !A ||
    A.key !== e.key ||
    !Number.isInteger(A.step) ||
    A.step < 0 ||
    A.step > e.path.length ||
    A.open !== (A.step === e.path.length) ||
    typeof A.line != "string" ||
    !Array.isArray(A.log) ||
    !A.log.every((i) => typeof i == "string") ||
    !Array.isArray(A.seen)
    ? !1
    : A.seen.length <= 5 &&
        A.seen.every((i) => Number.isInteger(i) && e.items[i]) &&
        e.path.slice(0, A.step).every((i) => A.seen.includes(i));
}
function za(A) {
  for (let [e, i] of [...AA("targets").children].entries()) {
    let [t, o, a, d] = A.ranges[e];
    (Object.assign(i.style, {
      left: t / 16 + "%",
      top: o / 9 + "%",
      width: a / 16 + "%",
      height: d / 9 + "%",
    }),
      (i.style.pointerEvents =
        t < 0 || t > 1600 || o < 0 || o > 900 ? "none" : "auto"));
  }
}
function mt() {
  try {
    localStorage.setItem(Ka, JSON.stringify(W));
  } catch {
    ((Za = !1),
      AA("number").textContent.endsWith(" / unsaved") ||
        (AA("number").textContent += " / unsaved"));
  }
}
function xi(A) {
  AA("line").textContent = A;
}
function Ar() {
  (Ui.state(),
    Ct(),
    (Ct = Sa(lA, pt, W.state, W.motion)),
    (AA("pass").hidden = !W.state.open),
    (AA("pass").firstChild.textContent =
      W.depth === 499
        ? "Go home "
        : W.depth === 500
          ? "Explore again "
          : "Step through "),
    (AA("targets").inert = W.state.open));
  for (let [A, e] of [...AA("targets").children].entries())
    e.setAttribute(
      "aria-label",
      lA.labels[A] +
        (A === lA.source && !W.state.step ? ", " + lA.clue[1] : "") +
        (W.state.seen.includes(A) ? ", inspected" : ""),
    );
  xi(W.state.line || qy());
}
function Xy() {
  let A = Math.min(5, Math.floor(W.depth / 100));
  return (
    (A === 5
      ? "Home again \xB7 Endless map " + ($t + 1)
      : A + " of 5 map fragments") +
    " \u2014 " +
    (Vr[A - 1] || Pa[0])
  );
}
function qy() {
  let A = W.depth % me.length;
  if (!W.depth) return "There is no door behind me. So why can I see one?";
  if (!A) return "I am home. And yet the mirror holds another house.";
  if (A === 499)
    return "My address is here. One last mark will put the house back on the map.";
  let e = Me.find((i) => i.title === lA.title);
  return e
    ? e.openingText
    : A % 100 === 0
      ? Pa[Math.floor(A / 100)]
      : [
          "The map won\u2019t let me leave until I find what\u2019s wrong.",
          "Something in this room is breaking the rules.",
          "A line of wet ink leads straight into the " +
            lA.house.toLowerCase() +
            ".",
          "I know this place. At least, I thought I did.",
          "Someone wrote \u201C" +
            lA.title +
            "\u201D in the margin. The ink is still wet.",
          "Which detail doesn\u2019t belong?",
          "The rooms keep changing. The rain sounds exactly the same.",
          "My pencil has started drawing on its own.",
        ][ui(lA.key) % 8];
}
function Ha(A) {
  (console.error(A),
    xi("The room could not load. Reload to resume."),
    (AA("lens").style.opacity = 1),
    (Qe = !1));
}
async function Xr() {
  ((Qe = !0), Ct());
  try {
    let A = Math.floor(W.depth / me.length);
    $t !== A && ((xa = Ya(W.seed, A)), ($t = A));
    let e = xa[W.depth % me.length];
    ((lA = await Ga(e, W.seed + "/" + W.depth, {
      intro: W.depth === 0,
      depth: W.depth,
    })),
      Hy(W.state, lA) || (W.state = Na(lA)),
      AA("targets").replaceChildren(),
      (pt = await Ui.load(lA)),
      (AA("lens").style.transform = W.motion ? "none" : ""),
      (AA("name").textContent = lA.title),
      (AA("number").textContent =
        "Room " + String(W.depth + 1).padStart(3, "0") + "  /  " + lA.house),
      AA("targets").replaceChildren(
        ...pt.anchors.map(([i, t], o) => {
          let a = document.createElement("button"),
            d = document.createElement("span");
          return (
            (a.dataset.slot = o),
            (d.textContent = lA.labels[o]),
            a.append(d),
            (a.onfocus = () => {
              a.matches(":focus-visible") && Ui.reset();
            }),
            (a.onclick = () => Ja.publish(o)),
            a
          );
        }),
      ),
      za(pt),
      mt(),
      Ar(),
      (AA("lens").style.opacity = 1),
      Be.room(lA),
      (AA("house").dataset.room = e),
      (Qe = !1),
      W.state.open && AA("pass").focus({ preventScroll: !0 }));
  } catch (A) {
    Ha(A);
  }
}
var AA,
  Be,
  Ka,
  Py,
  Ja,
  Za,
  Hr,
  W,
  Ui,
  lA,
  pt,
  Qe,
  Ct,
  xa,
  $t,
  Pa,
  Vy,
  Vr,
  Va = fA(async () => {
    await Fa();
    Jr();
    ja();
    Ua();
    Zr();
    ((AA = (A) => document.getElementById(A)),
      (Be = new _t()),
      (Ka = "unmapped-house.v2"),
      (Py = "the-unmapped-house.stage-prototype.v1"),
      (Ja = Ws({ kind: "event", name: "inspect" })),
      (Za = !0),
      (Hr = 0));
    W = Oa(Ka);
    (W?.version !== 2 ||
      !Number.isSafeInteger(W.depth) ||
      W.depth < 0 ||
      W.depth >= Number.MAX_SAFE_INTEGER ||
      typeof W.seed != "string" ||
      !W.seed.trim() ||
      W.seed.length > 48 ||
      !Array.isArray(W.memo) ||
      !W.memo.every((A) => typeof A == "string")) &&
      (W = La("rain-" + Math.random().toString(36).slice(2, 8)));
    Hr = Oa(Py)?.clues?.length || 0;
    (!Number.isFinite(W.volume) || W.volume < 0 || W.volume > 1) &&
      (W.volume = 0.75);
    Be.level(W.volume);
    AA("volume").value = Math.round(W.volume * 100);
    AA("volume").oninput = () => {
      ((W.volume = Number(AA("volume").value) / 100), Be.level(W.volume), mt());
    };
    document.addEventListener("visibilitychange", () => Be.level(W.volume));
    ((Qe = !0), (Ct = () => {}), ($t = -1));
    ((Pa = [
      "Nara, the library map has a room where our house should be.",
      "The rooms are rearranging themselves behind me.",
      "The walls sound like a school bell.",
      "I remember a house with no front door.",
      "The last page has my name on it.",
    ]),
      (Vy = [
        "Ink gathers on a blank square.",
        "The line becomes a staircase.",
        "A second hand has been drawing alongside mine.",
        "The address on the map is mine.",
        "I can fold the house back into the paper.",
      ]),
      (Vr = [
        "The school had no west wing. I drew one in the margin, and the next morning my house was gone.",
        "Every light left burning marks a room that someone still remembers. If I follow them, I might find our door.",
        "The same pencil strokes appear on both sides of the paper. Someone at home is drawing a path back to me.",
        "I turn the page over. A child is asleep at a desk in the library. I recognize my own uniform.",
        "I draw the front door where the blank square was. Mum opens it. The rain has stopped. On my desk, a fresh map waits.",
      ]));
    Ja.subscribe(async (A) => {
      if (!(Qe || W.state.open)) {
        Qe = !0;
        try {
          let e = await Ma(lA, W.state, A);
          W.state = e.state;
          let i = Me.find((t) => t.title === lA.title)?.hotspots[
            [2, 1, 2, 0, 1][A]
          ];
          (i &&
            e.event === "look" &&
            !W.state.step &&
            (W.state.line = W.state.log[W.state.log.length - 1] = i.text),
            Be.hit(e.event === "look" ? 132 : 554, 0.87, lA.items[A].x / 5),
            mt(),
            Ar(),
            e.event === "open" && AA("pass").focus({ preventScroll: !0 }));
        } finally {
          Qe = !1;
        }
      }
    });
    AA("pass").onclick = async () => {
      if (Qe || !W.state?.open) return;
      ((Qe = !0),
        Ui.suspend(),
        Ct(),
        Be.hit(94, 1.2),
        (AA("lens").style.opacity = 0.1),
        (AA("pass").hidden = !0),
        W.depth++);
      let A = W.depth % me.length;
      ((W.memo = [...W.memo, lA.title + " \u2014 " + lA.clue[0]].slice(-8)),
        A % 100 === 0 &&
          (W.memo.push(Vy[(A || me.length) / 100 - 1]),
          xi(Vr[(A || me.length) / 100 - 1])),
        (W.state = null),
        mt(),
        W.motion ||
          (await new Promise((e) => setTimeout(e, A % 100 ? 390 : 4900))),
        await Xr());
    };
    AA("hint").onclick = () => {
      !lA ||
        Qe ||
        (Ui.reset(),
        xi(
          W.state.open
            ? "The mirror is open. Step through."
            : W.state.step
              ? lA.instruction + " Find the " + lA.labels[lA.destination] + "."
              : lA.clue[2] + " Check the " + lA.labels[lA.source] + ".",
        ));
    };
    AA("sound").onclick = () => {
      if (!globalThis.AudioContext) {
        xi("Sound is unavailable. Every clue has a visual cue.");
        return;
      }
      (Be.toggle(!Be.on),
        AA("sound").setAttribute("aria-pressed", String(Be.on)),
        lA && Be.room(lA),
        Be.hit(389, 0.39));
    };
    AA("book").onclick = () => {
      !lA ||
        Qe ||
        ((AA("history").textContent =
          W.depth +
          " rooms mapped. " +
          (Hr ? Hr + " clues kept from the school notebook." : "")),
        (AA("map").textContent = Xy()),
        (AA("fragments").hidden = W.depth < 100),
        AA("leaves").replaceChildren(
          ...Vr.slice(0, Math.floor(W.depth / 100)).map((A) => {
            let e = document.createElement("li");
            return ((e.textContent = A), e);
          }),
        ),
        AA("log").replaceChildren(
          ...[
            ...W.memo.filter(Boolean).slice(-4),
            ...W.state.log.slice(-3),
          ].map((A) => {
            let e = document.createElement("li");
            return ((e.textContent = A), e);
          }),
        ),
        (AA("seed").value = W.seed),
        (AA("motion").checked = W.motion),
        (AA("saved").textContent = Za
          ? "This map saves automatically. A new map replaces this journey."
          : "Storage unavailable. This session is temporary."),
        AA("notes").showModal());
    };
    AA("credits").onclick = () => {
      AA("staff").hidden = !AA("staff").hidden;
    };
    AA("close").onclick = () => AA("notes").close();
    AA("motion").onchange = () => {
      ((W.motion = AA("motion").checked),
        mt(),
        Ar(),
        (AA("lens").style.transform = W.motion ? "none" : ""));
    };
    AA("travel").onsubmit = (A) => {
      if (
        (A.preventDefault(),
        !AA("seed").value.trim() ||
          !confirm("Replace the current map and start at the bedroom?"))
      )
        return;
      let e = La(AA("seed").value.trim());
      ((e.motion = W.motion),
        (e.volume = W.volume),
        (W = e),
        ($t = -1),
        AA("notes").close(),
        Xr());
    };
    document.addEventListener("keydown", (A) => {
      A.repeat ||
        A.altKey ||
        A.ctrlKey ||
        A.metaKey ||
        A.target.tagName === "INPUT" ||
        (A.code === "KeyN"
          ? AA("notes").open
            ? AA("notes").close()
            : AA("book").click()
          : !AA("notes").open && A.code === "KeyH"
            ? AA("hint").click()
            : !AA("notes").open &&
              A.code === "KeyR" &&
              (AA("book").click(), AA("seed").focus()));
    });
    AA("world").addEventListener("surfacegone", () => {
      (Ct(),
        (AA("view").inert = !0),
        (AA("pass").disabled = !0),
        xi("The image faded. Restoring your room\u2026"));
    });
    AA("world").addEventListener("repaint", () => {
      ((AA("view").inert = !1),
        (AA("pass").disabled = !1),
        pt && W.state && Ar());
    });
    try {
      ((Ui = zt(AA("world"), {
        projected: za,
        inactive: () => Qe || AA("notes").open,
        paused: () => AA("notes").open,
        reduced: () => W.motion,
        open: () => W.state?.open,
      })),
        await Xr());
    } catch (A) {
      Ha(A);
    }
  });
var Xa = location.hash === "#school",
  qa = Xa
    ? {
        body: `
  <a style="position:fixed;bottom:8px;left:12px;padding:8px;background:#101829;color:#ffdfae;z-index:20" href="#house">Return to the house \u2192</a>
  <main id="app">
    <div id="aspect-frame" aria-label="16:9 game frame">
      <section id="stage" aria-label="The Unmapped House stage renderer"></section>

      <aside id="story-panel" aria-live="polite">
        <p class="eyebrow">The Unmapped House</p>
        <h1 id="scene-title">Loading</h1>
        <p id="scene-text"></p>

        <div id="hotspot-list" aria-label="Available inspections"></div>

        <section class="notes">
          <h2>Notebook</h2>
          <pre id="state-debug"></pre>
        </section>
      </aside>

      <div id="hover-label" hidden></div>

      <section id="interlude" class="interlude" aria-hidden="true">
        <article>
          <p class="eyebrow">Map update</p>
          <h2 id="interlude-title"></h2>
          <p id="interlude-text"></p>
          <button id="continue-button" type="button">Continue</button>
        </article>
      </section>
    </div>
  </main>

  `,
        css: `:root {
  color-scheme: dark;
  --bg: #06070b;
  --panel: rgba(10, 12, 18, 0.76);
  --panel-strong: rgba(14, 17, 25, 0.92);
  --line: rgba(255, 255, 255, 0.14);
  --text: #f4ead7;
  --muted: #abb5c8;
  --accent: #d8b36b;
  --bad: #dd7d7d;
  --good: #8dd899;
}
* { box-sizing: border-box; }
html, body { margin: 0; width: 100%; height: 100%; background: #000; color: var(--text); font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
#app { position: fixed; inset: 0; overflow: hidden; background: #000; }
#aspect-frame {
  --panel-width: clamp(275px, 31vw, 420px);
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: radial-gradient(ellipse at 30% 50%, #262231, #080a15 72%);
}
#stage {
  position: absolute;
  width: min(calc(100vw - var(--panel-width) - 30px), 168dvh);
  aspect-ratio: 16 / 9;
  left: calc((100% - var(--panel-width) - 30px) / 2);
  top: 50%;
  transform: translate(-50%, -50%);
  overflow: hidden;
}
#stage:after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse, transparent 43%, #080a15aa 85%, #080a15);
}
#stage canvas { position: absolute; inset: 0; display: block; }
#story-panel {
  position: absolute;
  right: 18px;
  top: 18px;
  bottom: 18px;
  width: var(--panel-width);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: linear-gradient(180deg, rgba(11,13,20,.74), rgba(8,10,15,.86));
  box-shadow: 0 24px 90px rgba(0,0,0,.45);
  backdrop-filter: blur(14px);
}
.eyebrow { margin: 0; color: var(--accent); font-size: 0.72rem; font-weight: 900; letter-spacing: .16em; text-transform: uppercase; }
h1 { margin: 0; font-size: clamp(1.6rem, 3vw, 2.4rem); line-height: .96; letter-spacing: -.035em; }
#scene-text {  margin: 0; color: var(--muted); line-height: 1.48; font-size: 1rem; }
#hotspot-list { display: grid; gap: 8px; flex-shrink: 0; padding-right: 4px; }
.inspect-button {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid var(--line);
  border-radius: 14px;
  color: var(--text);
  background: rgba(255,255,255,.045);
  text-align: left;
  font: inherit;
  font-weight: 780;
  cursor: pointer;
}
.inspect-button:hover:not(:disabled) { border-color: rgba(216,179,107,.68); background: rgba(216,179,107,.12); }
.inspect-button:disabled { color: #7e8796; cursor: default; }
.notes { margin-top: auto; border-top: 1px solid var(--line); padding-top: 12px; }
.notes h2 { margin: 0 0 8px; color: var(--accent); font-size: .75rem; letter-spacing: .13em; text-transform: uppercase; }
pre { margin: 0; white-space: pre-wrap; color: #d2deee; font-size: .76rem; line-height: 1.38; max-height: 30vh; overflow: auto; }
#hover-label {
  position: absolute;
  z-index: 7;
  padding: 6px 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(8,10,15,.86);
  color: var(--text);
  pointer-events: none;
  font-size: .78rem;
  font-weight: 800;
}
.interlude {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: grid;
  place-items: center;
  padding: 24px;
  opacity: 0;
  pointer-events: none;
  transition: opacity .55s ease;
  background: radial-gradient(circle at 50% 10%, rgba(80,70,55,.2), transparent 35%), rgba(0,0,0,.78);
}
.interlude.open { opacity: 1; pointer-events: auto; }
.interlude article {
  width: min(680px, 100%);
  padding: 34px;
  border: 1px solid var(--line);
  border-radius: 24px;
  background: var(--panel-strong);
  box-shadow: 0 34px 110px rgba(0,0,0,.58);
}
.interlude h2 { margin: 8px 0 14px; font-size: clamp(1.5rem, 5vw, 3rem); line-height: 1; }
.interlude p:not(.eyebrow) { color: var(--muted); font-size: 1.2rem; line-height: 1.5; }
.interlude button {
  margin-top: 18px;
  border: 1px solid rgba(255,255,255,.22);
  border-radius: 999px;
  padding: 12px 17px;
  background: var(--accent);
  color: #111;
  font-weight: 900;
  cursor: pointer;
}
@media (max-height: 625px) {
  #story-panel { padding: 12px; top: 8px; bottom: 8px; gap: 8px; }
  #scene-text, .inspect-button { font-size: .86rem; line-height: 1.32; }
  .inspect-button { padding: 8px; }
  .interlude article { padding: 18px; max-height: 85dvh; overflow: auto; }
}
@media (max-aspect-ratio: 1/1) {
  #stage { top: 0; left: 0; transform: none; width: 100%; }
  #story-panel { top: 56.25vw; bottom: 52px; left: 12px; right: 12px; width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .interlude { transition: none; }
}
`,
      }
    : {
        body: `
<main id="house">
<header><div class="brand"><svg viewBox="0 0 48 52" aria-hidden="true"><path d="M5 46h38M10 45V20L24 6l14 14v25M15 46V23c0-13 18-13 18 0v23m-13 0V28a4 4 0 0 1 8 0v18M24 6V0M6 26v13m36-13v13M24 13v6m-3-3h6"/></svg><div>The Unmapped House <small id="number">Entering the house</small></div></div>
<nav aria-label="Game controls">
<button id="hint" title="Hint (H)" aria-label="Hint"><svg viewBox="0 0 24 24"><path d="M8 16v-2a6 6 0 1 1 8 0v2ZM9 19h6m-5 3h4M12 2V0M3 4l2 2m16-2-2 2M2 10H0m24 0h-2"/></svg></button>
<button id="sound" title="Sound" aria-label="Sound" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path class="muted" d="M16 9l6 6m-6 0 6-6"/><path class="on" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg></button>
<button id="book" title="Notebook (N)" aria-label="Notebook"><svg viewBox="0 0 24 24"><path d="M3 4Q8 3 12 6q4-3 9-2v15q-4-1-9 2-4-3-9-2ZM12 6v15M6 8l3 1m-3 3 3 1m6-4 3-1"/></svg></button>
</nav></header>
<div id="view"><div id="lens"><canvas id="world"></canvas><canvas id="light" width="1600" height="900"></canvas><canvas id="air" width="1600" height="900"></canvas><div id="targets"></div></div></div>
<div class="shade"></div>
<div class="walk" aria-label="Camera controls">
<button data-walk="KeyW" aria-label="Walk forward">\u2191</button><button data-walk="KeyS" aria-label="Walk back">\u2193</button>
<button id="centre" title="Reset view (C)" aria-label="Reset view">\u2316</button>
<span>WASD to walk \xB7 Drag to look</span></div>
<footer>
<div class="rule"><i></i><span id="name">Somewhere in the rain</span><i></i></div>
<div id="line" role="status">The house is taking shape\u2026</div>
<button id="pass" hidden>Step through <span>\u2192</span></button>
</footer>
<dialog id="notes"><button id="close" aria-label="Close notebook">\xD7</button>
<p class="stamp">FIELD NOTES &nbsp; / &nbsp; NARA</p><h1>My notebook</h1><p id="history"></p><p id="map"></p><details id="fragments"><summary>Read the map fragments</summary><ol id="leaves"></ol></details><ol id="log"></ol>
<p id="help">Find the one detail that breaks the rules. Follow it to the mirror. Drag to look around, use WASD or arrows to walk and turn, and scroll to zoom. Press C to reset the view. Select objects or use Tab and Enter. H offers a hint. N opens these notes.</p>
<label><input id="motion" type="checkbox"> Reduce motion</label>
<p><label>Sound level <input id="volume" type="range" min="0" max="100" value="75"></label></p>
<form id="travel"><label for="seed">House seed</label><div><input id="seed" required maxlength="48" autocomplete="off"><button>Start new map</button></div></form>
<p><a href="#school">Read the school prologue</a></p><p id="saved"></p><button id="credits">Credits</button><p id="staff" hidden>The Unmapped House by Luminary Labs. Nexus Engine (Monarch) with NexusGL. Original procedural room art and environmental sound. <a href="data:text/plain;charset=utf-8,MIT%20License%0A%0ACopyright%20(c)%202026%20Luminary%20Labs%0A%0APermission%20is%20hereby%20granted%2C%20free%20of%20charge%2C%20to%20any%20person%20obtaining%20a%20copy%0Aof%20this%20software%20and%20associated%20documentation%20files%20(the%20%22Software%22)%2C%20to%20deal%0Ain%20the%20Software%20without%20restriction%2C%20including%20without%20limitation%20the%20rights%0Ato%20use%2C%20copy%2C%20modify%2C%20merge%2C%20publish%2C%20distribute%2C%20sublicense%2C%20and%2For%20sell%0Acopies%20of%20the%20Software%2C%20and%20to%20permit%20persons%20to%20whom%20the%20Software%20is%0Afurnished%20to%20do%20so%2C%20subject%20to%20the%20following%20conditions%3A%0A%0AThe%20above%20copyright%20notice%20and%20this%20permission%20notice%20shall%20be%20included%20in%20all%0Acopies%20or%20substantial%20portions%20of%20the%20Software.%0A%0ATHE%20SOFTWARE%20IS%20PROVIDED%20%22AS%20IS%22%2C%20WITHOUT%20WARRANTY%20OF%20ANY%20KIND%2C%20EXPRESS%20OR%0AIMPLIED%2C%20INCLUDING%20BUT%20NOT%20LIMITED%20TO%20THE%20WARRANTIES%20OF%20MERCHANTABILITY%2C%0AFITNESS%20FOR%20A%20PARTICULAR%20PURPOSE%20AND%20NONINFRINGEMENT.%20IN%20NO%20EVENT%20SHALL%20THE%0AAUTHORS%20OR%20COPYRIGHT%20HOLDERS%20BE%20LIABLE%20FOR%20ANY%20CLAIM%2C%20DAMAGES%20OR%20OTHER%0ALIABILITY%2C%20WHETHER%20IN%20AN%20ACTION%20OF%20CONTRACT%2C%20TORT%20OR%20OTHERWISE%2C%20ARISING%20FROM%2C%0AOUT%20OF%20OR%20IN%20CONNECTION%20WITH%20THE%20SOFTWARE%20OR%20THE%20USE%20OR%20OTHER%20DEALINGS%20IN%20THE%0ASOFTWARE.%0A">NexusEngine</a></p>
</dialog></main>
`,
        css: `*{box-sizing:border-box}
:root{color-scheme:dark;--gold:#e4bd81;--pale:#fff3d7}
body{margin:0;overflow:hidden;background:#070b14;color:var(--pale);font:16px Georgia,'Times New Roman',serif}
#house{position:relative;height:100dvh;overflow:hidden;isolation:isolate}
#view{width:min(100vw,177.778dvh);aspect-ratio:16/9;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);container-type:inline-size}
#lens,#targets,canvas,.shade{position:absolute;inset:0;width:100%;height:100%}
#lens{transition:transform .4s ease-out,opacity 360ms;transform:scale(1.026) translate(var(--dx,0),var(--dy,0))}
.shade{pointer-events:none;z-index:1;background:linear-gradient(#050713e8,transparent 24%,transparent 65%,#040611e6 98%),radial-gradient(ellipse,transparent 48%,#07101b88)}
header{position:absolute;left:3%;right:3%;top:4.2%;display:flex;justify-content:space-between;align-items:center;z-index:3;pointer-events:none}
.brand{display:flex;align-items:center;gap:14px;font-size:clamp(14px,1.6vw,28px);letter-spacing:.055em;text-shadow:0 2px 10px #000}
svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.45;stroke-linecap:round;stroke-linejoin:round}
.brand svg{height:48px;width:43px;color:var(--gold);stroke-width:1.7}
small,.stamp,#name,#pass{font:600 clamp(10px,.78vw,15px) system-ui;letter-spacing:.24em;display:block;color:var(--gold);text-transform:uppercase}
small{margin-top:7px;letter-spacing:.2em;font-size:clamp(9px,.72vw,13px)}
nav{display:flex;gap:10px;pointer-events:auto}
button,input{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button{border:0;background:none}
nav button,#close{border-radius:50%;width:44px;height:44px;border:1px solid #ffe4b54f;background:#070d1ba8;display:grid;place-items:center;color:#ffe7bc}
nav button:hover,#close:hover{background:#39282d;border-color:var(--gold)}
#sound[aria-pressed=true] .muted,#sound[aria-pressed=false] .on,[hidden]{display:none!important}
#targets button{position:absolute;transform:translate(-50%,-50%);border-radius:15%;padding:0;min-width:30px;min-height:32px;-webkit-tap-highlight-color:transparent}
#targets span{position:absolute;bottom:83%;left:50%;transform:translateX(-50%);white-space:nowrap;border:1px solid #cba36c66;border-radius:2px;background:#0b0c18eb;padding:7px 13px;font-size:clamp(12px,1.14vw,21px);opacity:0;pointer-events:none;transition:opacity .2s}
#targets button:focus-visible span{opacity:1}
@media(hover:hover){#targets button:hover span{opacity:1}}
:focus-visible{outline:2px solid var(--gold);outline-offset:4px}
footer{position:absolute;bottom:5.4%;width:100%;padding:0 6%;z-index:2;text-align:center;text-shadow:0 2px 6px #000,0 0 19px #050613;pointer-events:none}
.rule{display:flex;gap:20px;align-items:center;justify-content:center;margin:0 0 12px}
.rule i{display:block;height:1px;width:min(9vw,140px);background:linear-gradient(90deg,transparent,#e3b372);position:relative}
.rule i:after{content:'';position:absolute;right:0;top:-2px;width:5px;height:5px;background:var(--gold);transform:rotate(45deg)}
.rule i:last-child{transform:rotate(180deg)}
#line{font:italic clamp(17px,1.86vw,34px)/1.38 Georgia,serif;max-width:50em;margin:auto;text-wrap:balance}
#pass{pointer-events:auto;margin:13px auto 0;color:#211822;background:#f1d39a;border:1px solid #fdf2ca;padding:11px 25px;font-size:12px;letter-spacing:.13em;box-shadow:0 3px 25px #0007}
#pass span{font:19px Georgia;margin-left:9px}
dialog{width:min(92vw,475px);max-height:90dvh;padding:30px 34px;background:#131724;color:var(--pale);border:1px solid #af8958;box-shadow:0 20px 60px #0008;line-height:1.45}
dialog::backdrop{background:#060711b8;backdrop-filter:blur(6px)}
dialog #close{position:absolute;right:16px;top:15px;font-size:27px}
dialog h1{font-weight:400;margin:.3em 0}
dialog p{margin:12px 0}#history{color:var(--gold)}
ol{padding-left:18px}li{margin:.36em 0}
#help,#staff,#saved{color:#c4c0bc;font:14px/1.5 system-ui}
#travel{border-top:1px solid #c4985944;margin-top:1em;padding-top:1em}
#travel div{display:flex;margin-top:.38em}
#seed{flex:1;min-width:0;border:1px solid #c4985977;padding:9px;background:#080b14}
#travel button{background:#e4bd81;color:#10121e;padding:0 9px}
#credits,a{color:var(--gold);text-decoration:underline}
@media(max-aspect-ratio:1/1){#view{width:100%;overflow:hidden}.brand{gap:5px}.brand svg{width:27px}nav{gap:4px}nav button{width:37px;height:37px}footer{bottom:8%}#line{font-size:19px}.rule{gap:8px}#targets span{font-size:10px;padding:3px 4px}}
@media(max-height:540px){header{top:2%}.brand svg{height:34px}nav button{width:34px;height:34px}footer{bottom:3%}.rule{margin-bottom:6px}#pass{padding:6px 16px;margin-top:6px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
#lens{transform:none!important;touch-action:none;overflow:hidden;cursor:grab}
#lens:active{cursor:grabbing}
#targets button{touch-action:none}
.walk{position:absolute;bottom:3.6%;left:2.6%;z-index:4;display:flex;align-items:center;gap:6px;color:#ffe9c5}
.walk button{border:1px solid #f4d6a357;background:#070c18b0;border-radius:50%;width:38px;height:38px;touch-action:none;font:20px Georgia}
.walk span{position:absolute;bottom:115%;width:200px;font:12px system-ui;color:#e4d9c6}
.walk button:hover{background:#4b382d}
footer{padding-inline:17%}
@media(max-width:1000px){.walk span{display:none}.walk{gap:3px;left:1%}.walk button{width:31px;height:31px}}
@media(max-aspect-ratio:1/1){.walk{bottom:calc(50% - 28.125vw - 56px);left:50%;transform:translateX(-50%)}.walk button{width:43px;height:43px}footer{bottom:4%;padding-inline:5%}}
`,
      };
window.addEventListener("hashchange", () => location.reload());
document.body.innerHTML = qa.body;
var Wa = document.createElement("style");
Wa.textContent = qa.css;
document.head.append(Wa);
Xa ? await wa().then(() => Yy) : await Va().then(() => Wy);
