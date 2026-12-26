import { TABLE_WIDTH, TEXELS } from '../../mesh/build-mesh'
import { motion, surface } from './common'

/** Setengah tebal lembaran elemen yang lepas, dalam satuan logo. */
const SHEET = 1.5

/** Elemen logo: cat dan logam berlapis bening, yang memantulkan lampu studio di common.ts. */
export const shardVertex = `${motion}
uniform highp sampler2D uTable;
in vec3 aPosition;
in vec4 aNormal;
in vec4 aColor;
in float aOwner;
centroid out vec3 vPosition;
centroid out vec3 vNormal;
centroid out vec3 vColor;
centroid out float vMaterial;
centroid out float vLoose;
centroid out float vRise;

vec4 row(int index) {
  int at = int(aOwner + .5) * ${TEXELS} + index;
  return texelFetch(uTable, ivec2(at % ${TABLE_WIDTH}, at / ${TABLE_WIDTH}), 0);
}

mat3 around(vec3 a, float angle) {
  float c = cos(angle), s = sin(angle), t = 1. - c;
  return mat3(
    t * a.x * a.x + c, t * a.x * a.y + s * a.z, t * a.x * a.z - s * a.y,
    t * a.x * a.y - s * a.z, t * a.y * a.y + c, t * a.y * a.z + s * a.x,
    t * a.x * a.z + s * a.y, t * a.y * a.z - s * a.x, t * a.z * a.z + c);
}

void main() {
  vec4 origin = row(0), scatter = row(1), spin = row(2), trait = row(3);
  int logo = int(origin.w + .5);
  vec3 home = uHome[logo];
  float e = journey(scatter.w);
  float phase = trait.w * 40.;

  // Saat tenaga dikumpulkan, retakannya terbuka sedikit dan kepingannya bergetar.
  float crack = uCharge * uCharge * (1. - e);
  // Ayunannya terbatas, supaya putarannya tetap pelan berapa pun lamanya halaman dibuka.
  float angle = e * (spin.w + .4 * sin(uTime * .4 + phase) + uDrift * .5) + crack * .1 * sin(phase);
  mat3 own = around(spin.xyz, angle);
  float size = mix(1., trait.x, e);
  // Begitu lepas, elemennya menipis menjadi lembaran. Muka depannya tetap di tempat.
  float thin = mix(1., min(1., ${SHEET.toFixed(1)} / trait.z), smoothstep(0., .4, e));
  vec3 sheet = vec3(aPosition.xy, aPosition.z * thin);
  vec3 middle = origin.xyz + vec3(0., 0., trait.z * (1. - thin));
  vec3 world = uTurn[logo] * (middle * (1. + crack * .045) + own * (sheet * size)) * home.z;
  world.xy += home.xy + vec2(cos(phase), sin(uTime * .35 + phase)) * 10. * e;
  world.xy += crack * 2.2 * vec2(sin(uTime * 71. + phase), cos(uTime * 83. + phase * 1.3));
  world += fly(scatter.xy * home.z, scatter.z, trait.y, e);

  vPosition = world;
  vNormal = uTurn[logo] * own * normalize(vec3(aNormal.xy, aNormal.z / thin));
  vColor = aColor.rgb;
  vMaterial = aNormal.w * 127.;
  vLoose = min(e * 4., 1.);
  vRise = mix(aPosition.z / trait.z, 1., vLoose);
  gl_Position = project(world);
}`

export const shardFragment = `${surface}
uniform sampler2D uLetters;
uniform vec4 uInk;
centroid in vec3 vPosition;
centroid in vec3 vNormal;
centroid in vec3 vColor;
centroid in float vMaterial;
centroid in float vLoose;
centroid in float vRise;
out vec4 color;

/**
 * Huruf teks berjalan di permukaan kepingan yang lewat di depannya. Permukaan yang miring dan
 * tepinya membelokkan huruf seperti kaca. Hurufnya terang di kepingan gelap, dan gelap di yang
 * terang, jadi teksnya tetap terbaca.
 */
vec3 engrave(vec3 shade, vec3 n, float facing) {
  if (uInk.w == 0.) return shade;
  vec2 screen = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  vec2 bend = -n.xy * mix(.1, .42, vLoose) * (1.4 - facing) * uInk.w * .55;
  vec2 at = (screen + bend - uInk.xy) / uInk.zw;
  if (at.y < 0. || at.y > 1.) return shade;
  vec2 split = vec2(.012 * uInk.w / uInk.z * (.5 + 2. * vLoose), 0.);
  float ink = texture(uLetters, at).a;
  float edge = max(texture(uLetters, at + split).a, texture(uLetters, at - split).a) - ink;
  float bright = smoothstep(.42, .62, dot(shade, vec3(.3, .55, .15)));
  vec3 letter = mix(vec3(.93, .96, 1.), vec3(.03, .05, .16), bright);
  shade = mix(shade, letter, ink * .94);
  return shade + vec3(.1, .5, 1.) * edge * .55;
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vec3(uView * .5, uFocal * .8) - vPosition);
  vec3 base = pow(vColor, vec3(2.2));
  bool metal = vMaterial > .5 && vMaterial < 1.5;
  bool acrylic = vMaterial > 1.5 && vMaterial < 2.5;
  bool core = vMaterial > 2.5;
  if (acrylic) base = mix(uPaper, base, .62);

  const vec3 KEY = vec3(-.42, -.6, .68);
  float key = max(dot(n, KEY), 0.);
  vec3 light = mix(uGround, uSky, .5 - .5 * n.y) * .5 + uKey * key * .56;
  // Dinding makin gelap ke arah belakang, supaya tebalnya terbaca.
  light *= mix(.5, 1., smoothstep(-1.1, .5, vRise));
  // Lapisan beningnya makin memantul di permukaan yang miring.
  float facing = clamp(dot(n, v), 0., 1.);
  float mirror = mix(metal ? .13 : .045, 1., pow(1. - facing, 5.));
  vec3 ray = reflect(-v, n);
  vec3 gloss = uKey * vec3(.78, .9, 1.) * studio(vPosition, ray) * 2.7 + mix(uGround, uSky, .5 - .5 * ray.y) * .12;
  // Titik terang yang tajam di tepi yang membulat.
  float spark = pow(max(dot(n, normalize(KEY + v)), 0.), 50.);
  vec3 sheen = gloss * mirror + uKey * spark * .35;
  if (metal) base *= .8;

  // Lampu aksen berjalan pelan di depan panggung dan hanya menerangi yang dekat dengannya.
  vec3 lamp = vec3(uView * (.5 + vec2(.4 * cos(uTime * .23), .28 * sin(uTime * .31))), uFocal * .2);
  vec3 toLamp = lamp - vPosition;
  float reach = .3 * length(uView);
  float near = exp(-dot(toLamp.xy, toLamp.xy) / (reach * reach)) * max(dot(n, normalize(toLamp)), 0.);

  vec3 shade = base * light + sheen;
  shade += uGlow * near * (.012 + base * .5);
  // Elemen biru tua yang melayang diberi sedikit cahaya, supaya tidak hilang di latar malam.
  shade += uLine * uLine * vLoose * .07 * (.4 + key);
  // Seluruh logo meredup selama tenaga dikumpulkan, lalu menyala sekejap saat meledak.
  shade *= (1. - .72 * uCharge) * (1. + 5. * uBlast * (1. - uBlast) * exp(-uDrift * 6.));
  // Belahannya menyala redup begitu terbuka, dan makin terang saat tenaga dikumpulkan.
  vec3 inside = mix(base, uCore, .4) * light * .8 + uCore * uCharge * 3.;
  if (core) shade = mix(shade, inside, max(vLoose, min(uCharge * 3., 1.)));

  shade = pow(1. - exp(-shade * 1.7), vec3(1. / 2.2));
  shade = engrave(shade, n, facing);
  // Kepingan yang jauh memudar ke latar.
  float far = smoothstep(.05, -.3, vPosition.z / uFocal) * vLoose;
  float alpha = clearing(vLoose) * (1. - .6 * far);
  color = vec4(shade * alpha, alpha);
}`
