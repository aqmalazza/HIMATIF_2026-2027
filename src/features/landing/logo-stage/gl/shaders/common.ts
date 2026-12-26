/*
 * Potongan program kartu grafis yang dipakai bersama. Semua gerak dihitung di kartu grafis, jadi
 * prosesor hanya mengirim beberapa angka tiap frame. Sumbu y mengarah ke bawah, seperti di layar.
 */
export const motion = `#version 300 es
precision highp float;
uniform vec3 uHome[2];
uniform mat3 uTurn[2];
uniform vec2 uView;
uniform float uFocal, uSpread, uBlast, uCharge, uDrift, uTime;

/** Tiap kepingan berangkat bergiliran, lalu melambat dengan halus di kedua ujungnya. */
float journey(float delay) {
  float e = clamp(uSpread * 1.6 - delay * .6, 0., 1.);
  return e * e * e * (e * (e * 6. - 15.) + 10.);
}

/** Tempat setelah terbang sejauh e. Ledakan melemparnya lebih jauh, lalu terus melayang pelan. */
vec3 fly(vec2 reach, float depth, float bend, float e) {
  vec2 way = reach * uView;
  vec2 curve = vec2(-way.y, way.x) * bend * sin(e * 3.1416);
  float push = 1. + uBlast * .4 + uDrift * .06;
  return vec3((way * e + curve) * push, depth * uFocal * .34 * e * (1. + .6 * uBlast));
}

vec4 project(vec3 world) {
  float depth = min(world.z / uFocal, .6);
  vec2 clip = (world.xy - uView * .5) / (uView * .5);
  return vec4(clip.x, -clip.y, -depth * .5, 1. - depth);
}
`

export const surface = `#version 300 es
precision highp float;
uniform vec2 uView;
uniform vec4 uQuiet;
uniform float uFocal, uPassing, uRatio, uTime, uCharge, uBlast, uDrift;
uniform vec3 uSky, uGround, uKey, uGlow, uCore, uLine, uPaper;

/** Yang lewat di belakang judul dibuat samar supaya judulnya terbaca. */
float clearing(float loose) {
  vec2 screen = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  float away = length(max(abs(screen - uQuiet.xy) - uQuiet.zw, 0.));
  return mix(1., mix(.1, 1., smoothstep(8., 90., away)), max(loose, uPassing));
}
`
