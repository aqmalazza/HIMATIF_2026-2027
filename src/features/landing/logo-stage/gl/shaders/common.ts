import { REACH } from '../../config'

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
  float e = clamp(uSpread * 1.5 - delay * .5, 0., 1.);
  return e * e * (3. - 2. * e);
}

/**
 * Tempat setelah terbang sejauh e, dengan jarak dalam piksel layar. Ledakan melemparnya lebih jauh,
 * lalu terus melayang pelan.
 */
vec3 fly(vec2 way, float depth, float bend, float e) {
  vec2 curve = vec2(-way.y, way.x) * bend * sin(e * 3.1416);
  float push = 1. + uBlast * ${(REACH.blast - 1).toFixed(2)} + uDrift * .08;
  return vec3((way * e + curve) * push, depth * uFocal * .16 * e * (1. + 1.4 * uBlast));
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

/**
 * Pantulan lampu studio di permukaan mengilap: satu bidang lampu lebar dan satu garis tipis yang
 * miring, berulang di depan panggung. Pantulannya menyapu permukaan begitu logonya berputar.
 */
float studio(vec3 place, vec3 ray) {
  float away = (uFocal * .85 - place.z) / max(ray.z, .08);
  vec2 hit = (place.xy + ray.xy * away - uView * .5) / max(uView.x, uView.y);
  float at = fract(dot(hit, vec2(.86, .5)) * 1.15 + uTime * .012 + .1);
  float wide = smoothstep(.0, .09, at) * smoothstep(.34, .2, at);
  float thin = smoothstep(.4, .415, at) * smoothstep(.45, .435, at);
  return (wide + thin * .8) * smoothstep(-.1, .25, ray.z);
}

/** Yang lewat di belakang judul dibuat samar supaya judulnya terbaca. */
float clearing(float loose) {
  vec2 screen = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  float away = length(max(abs(screen - uQuiet.xy) - uQuiet.zw, 0.));
  return mix(1., mix(.1, 1., smoothstep(8., 90., away)), max(loose, uPassing));
}
`
