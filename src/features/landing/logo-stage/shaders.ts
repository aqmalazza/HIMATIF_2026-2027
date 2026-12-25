/*
 * Program kartu grafis untuk panggung logo. Semua gerak kepingan dihitung di sini, jadi prosesor
 * hanya mengirim beberapa angka tiap frame. Sumbu y mengarah ke bawah, sama seperti di layar.
 */
export const vertexShader = `#version 300 es
precision highp float;
uniform highp sampler2D uTable;
uniform vec3 uHome[2];
uniform mat3 uTurn[2];
uniform vec2 uView;
uniform float uFocal, uSpread, uSway, uFrame;
in vec3 aPosition;
in vec4 aNormal;
in vec4 aColor;
in float aBody;
centroid out vec3 vPosition;
centroid out vec3 vNormal;
centroid out vec4 vColor;
centroid out float vMaterial;
centroid out float vLoose;

mat3 around(vec3 a, float angle) {
  float c = cos(angle), s = sin(angle), t = 1. - c;
  return mat3(
    t * a.x * a.x + c, t * a.x * a.y + s * a.z, t * a.x * a.z - s * a.y,
    t * a.x * a.y - s * a.z, t * a.y * a.y + c, t * a.y * a.z + s * a.x,
    t * a.x * a.z + s * a.y, t * a.y * a.z - s * a.x, t * a.z * a.z + c);
}

void main() {
  int body = int(aBody + .5);
  vec4 origin = texelFetch(uTable, ivec2(body, 0), 0);
  vec4 scatter = texelFetch(uTable, ivec2(body, 1), 0);
  vec4 spin = texelFetch(uTable, ivec2(body, 2), 0);
  int logo = int(origin.w + .5);

  // Tiap kepingan berangkat bergiliran, lalu melambat dengan halus di kedua ujungnya.
  float e = uFrame > 0. ? 0. : clamp(uSpread * 1.6 - scatter.w * .6, 0., 1.);
  e = e * e * e * (e * (e * 6. - 15.) + 10.);

  // Ayunannya terbatas, supaya putarannya tetap pelan berapa pun lamanya halaman dibuka.
  float phase = scatter.w * 20.;
  mat3 own = around(spin.xyz, e * (spin.w + .22 * sin(uSway + phase)));
  vec3 home = uHome[logo];
  vec3 world = uTurn[logo] * (origin.xyz + own * aPosition.xyz) * home.z;
  world.xy += home.xy + (scatter.xy * uView + vec2(cos(phase), sin(uSway + phase * 1.7) * 9.)) * e;
  world.z += scatter.z * uFocal * .34 * e;

  vPosition = world;
  // Muka yang datar dibuat seolah sedikit cembung, supaya pantulannya bergradasi seperti kaca.
  // Saat utuh, kilaunya menyapu seluruh logo. Saat terlepas, tiap kepingan punya kilaunya sendiri.
  vec3 normal = aNormal.xyz;
  normal.xy += (origin.xy * .0009 * (1. - e) + aPosition.xy * mix(.0009, .0014, e)) * abs(normal.z);
  vNormal = uTurn[logo] * own * normal;
  vColor = aColor;
  vMaterial = aNormal.w * 127.;
  vLoose = uFrame > 0. ? 1. : min(e * 4., 1.);
  float depth = min(world.z / uFocal, .6);
  vec2 clip = (world.xy - uView * .5) / (uView * .5);
  gl_Position = vec4(clip.x, -clip.y, -depth * .5, 1. - depth);
}`

export const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 uView;
uniform vec4 uQuiet;
uniform vec3 uSky, uGround, uKey, uWarm, uLine;
uniform float uFocal, uGhost, uFrame, uLift, uRatio;
centroid in vec3 vPosition;
centroid in vec3 vNormal;
centroid in vec4 vColor;
centroid in float vMaterial;
centroid in float vLoose;
out vec4 color;

/** Studio foto di sekeliling logo: langit-langit, dua lampu panjang, dan satu lampu hangat. */
vec3 studio(vec3 r) {
  vec3 light = mix(uGround, uSky, smoothstep(-.45, .95, -r.y));
  float front = smoothstep(-.3, .3, r.z);
  float wide = (dot(r.xy, vec2(-.51, -.86)) - .36) / .15;
  float thin = (dot(r.xy, vec2(.93, -.37)) - .3) / .04;
  light += uKey * exp(-wide * wide) * front * 2.;
  light += uKey * exp(-thin * thin) * front * 1.4;
  light += uWarm * smoothstep(.7, .98, dot(r, vec3(.66, .62, .42)));
  return light;
}

void main() {
  // Kepingan yang lewat di belakang judul dibuat samar supaya teksnya terbaca.
  // Logo yang sedang utuh tidak ikut meredup.
  vec2 screen = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  float away = length(max(abs(screen - uQuiet.xy) - uQuiet.zw, 0.));
  float clear = mix(1., mix(.1, 1., smoothstep(8., 90., away)), vLoose);
  if (uFrame > 0.) {
    color = vec4(uLine, 1.) * uFrame * clear;
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vec3(uView * .5, uFocal * .8) - vPosition);
  float facing = clamp(dot(n, v), 0., 1.);
  float rim = pow(1. - facing, 4.);
  vec3 mirror = studio(reflect(-v, n));
  float lit = max(dot(n, vec3(-.41, -.62, .67)), 0.);
  vec3 base = pow(vColor.rgb, vec3(2.2)) * uLift;

  bool metal = vMaterial > .5 && vMaterial < 1.5;
  bool glass = vMaterial > 1.5;
  vec3 paint = base * (.14 + .86 * lit * lit);
  // Enamel memantul seperti pernis: warnanya sendiri dulu, lalu cahaya studio di atasnya.
  vec3 lightOut = metal
    ? paint * .42 + mirror * mix(base, vec3(1.), .4) * .8
    : paint * .8 + mirror * base * .9 + mirror * (glass ? .2 + .7 * rim : .06 + .8 * rim);
  lightOut = pow(1. - exp(-lightOut * 1.5), vec3(1. / 2.2));

  float shine = max(max(mirror.r, mirror.g), mirror.b);
  float alpha = glass ? vColor.a + .5 * rim : 1.;
  // Di balik teks Tentang, badannya menjadi kaca gelap dan hanya kilaunya yang tersisa.
  float ghost = .05 + .16 * smoothstep(.6, 2., shine) + .26 * rim;
  alpha *= mix(1., ghost, uGhost) * clear;
  color = vec4(lightOut * alpha, alpha);
}`
