import { motion, surface } from './common'

/** Rangka garis seluruh elemen logo, yang tertinggal di tempatnya saat elemennya pergi. */
export const frameVertex = `${motion}
in vec4 aPlace;
in vec4 aTint;
out vec4 vTint;
out float vNear;

void main() {
  int logo = int(aPlace.w + .5);
  vec3 world = uTurn[logo] * aPlace.xyz * uHome[logo].z;
  world.xy += uHome[logo].xy;
  vTint = aTint;
  vNear = smoothstep(-150., 20., aPlace.z);
  gl_Position = project(world);
}`

export const frameFragment = `${surface}
uniform float uFrame;
in vec4 vTint;
in float vNear;
out vec4 color;

void main() {
  // Garis di sisi belakang lebih redup, supaya bagian depannya tetap terbaca.
  color = vec4(mix(uLine, vTint.rgb, vTint.a), 1.) * uFrame * mix(.3, 1., vNear) * clearing(1.);
}`
