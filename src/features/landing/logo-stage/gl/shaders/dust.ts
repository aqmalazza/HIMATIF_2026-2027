import { motion, surface } from './common'

/** Butir debu yang lepas dari permukaan logo bersama kepingannya. */
export const dustVertex = `${motion}
in vec4 aPlace;
in vec4 aColor;
in vec4 aSeed;
out vec4 vColor;

void main() {
  int logo = int(aPlace.w + .5);
  vec3 home = uHome[logo];
  float e = journey(aSeed.w * .8);
  float angle = atan(aPlace.y, aPlace.x) + (aSeed.x - .5) * 2.6;
  vec2 reach = vec2(cos(angle), sin(angle)) * (.03 + .6 * aSeed.y);
  vec3 world = uTurn[logo] * aPlace.xyz * home.z;
  world.xy += home.xy;
  world += fly(reach, aSeed.z * 1.5 - .9, aSeed.x - .5, e);
  float phase = aSeed.y * 60.;
  world.xy += vec2(sin(uTime * .3 + phase), cos(uTime * .24 + phase * 1.7)) * 16. * e;

  gl_Position = project(world);
  float size = mix(1.2, 4.2, aSeed.z * aSeed.z * aSeed.x);
  gl_PointSize = e > .001 ? max(size * uRatio / gl_Position.w, 1.) : 0.;
  float twinkle = .7 + .3 * sin(uTime * 1.3 + phase * 3.);
  vColor = vec4(aColor.rgb, smoothstep(0., .2, e) * twinkle * mix(.35, .95, aSeed.x));
}`

export const dustFragment = `${surface}
in vec4 vColor;
out vec4 color;

void main() {
  float soft = 1. - smoothstep(.25, .5, length(gl_PointCoord - .5));
  float alpha = soft * vColor.a * clearing(1.);
  if (alpha < .01) discard;
  color = vec4(mix(vColor.rgb, uLine, .35) * alpha, alpha);
}`
