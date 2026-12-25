import { motion, surface } from './common'

/** Rangka garis yang tertinggal di tempat logo saat kepingannya pergi. */
export const frameVertex = `${motion}
in vec4 aPlace;

void main() {
  int logo = int(aPlace.w + .5);
  vec3 world = uTurn[logo] * aPlace.xyz * uHome[logo].z;
  world.xy += uHome[logo].xy;
  gl_Position = project(world);
}`

export const frameFragment = `${surface}
uniform float uFrame;
out vec4 color;

void main() {
  color = vec4(uLine, 1.) * uFrame * clearing(1.);
}`
