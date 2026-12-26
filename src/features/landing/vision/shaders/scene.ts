import { tools } from './objects'

/** Satu segitiga yang menutupi seluruh kanvas. */
export const screenVertex = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.);
}`

/**
 * Menggambar satu benda dengan menelusuri sinar dari kamera. Saat uShift berjalan dari 0 ke 1,
 * gambarnya pecah menjadi petak kasar, petaknya bertukar ke benda berikutnya, lalu merapat lagi.
 * uSide 0 untuk benda yang pergi, 1 untuk benda yang datang.
 */
export const objectFragment = (object: string) => `#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uTime, uShift, uSide, uCell;
uniform vec3 uTurn[3];
uniform vec3 uSky, uGround, uKey, uGlow;
out vec4 color;

${tools}
${object}

const float FAR = 5.;
const float BALL = 1.46;

vec3 slope(vec3 p) {
  const vec2 e = vec2(1., -1.) * .0012;
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x +
    e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}

vec3 paint(float id) {
  if (id < .5) return vec3(.05, .075, 1.);
  if (id < 1.5) return vec3(.02, .3, 1.);
  if (id < 2.5) return vec3(0., .62, .85);
  if (id < 3.5) return vec3(.62, .72, .95);
  return vec3(.02, .035, .24);
}

/** Pantulan lampu studio: satu bidang lebar dan satu garis tipis, sama dengan panggung logo. */
float studio(vec3 ray) {
  float at = ray.x * .55 - ray.y * .85;
  float wide = smoothstep(-.75, -.6, at) * smoothstep(-.2, -.42, at);
  float thin = smoothstep(-.08, -.05, at) * smoothstep(.03, 0., at);
  return (wide + thin * .7) * smoothstep(-.2, .3, ray.z);
}

/** Warna benda di titik layar ini. Kosong jika sinarnya tidak mengenai apa pun. */
vec4 trace(vec2 spot) {
  vec2 at = (spot * 2. - uView) / min(uView.x, uView.y) * 1.5;
  vec3 eye = vec3(0., 0., FAR), ray = normalize(vec3(at, -FAR));
  mat3 pose = mat3(uTurn[0], uTurn[1], uTurn[2]);
  float b = dot(eye, ray), h = b * b - dot(eye, eye) + BALL * BALL;
  if (h < 0.) return vec4(0.);
  h = sqrt(h);
  prepare();
  vec3 from = eye * pose, way = ray * pose;
  float t = -b - h, end = -b + h, d = 1.;
  for (int i = 0; i < 64 && t < end; i++) {
    d = map(from + way * t).x;
    if (d < .0016) break;
    t += d;
  }
  if (d > .012) return vec4(0.);

  vec3 p = from + way * t;
  vec3 inner = slope(p), n = pose * inner, v = -ray;
  vec3 base = paint(map(p).y);
  // Celah dan sudut dalam lebih gelap, supaya bentuknya terbaca.
  float shade = clamp(map(p + inner * .09).x / .09, 0., 1.) * .55 + clamp(map(p + inner * .3).x / .3, 0., 1.) * .45;
  const vec3 LAMP = vec3(-.42, .6, .68);
  float key = max(dot(n, LAMP), 0.);
  vec3 light = mix(uGround, uSky, .5 + .5 * n.y) * .55 + uKey * key * .75;
  float mirror = mix(.05, 1., pow(1. - max(dot(n, v), 0.), 4.));
  vec3 bounce = reflect(ray, n);
  vec3 gloss = uKey * studio(bounce) * 2.4 + mix(uGround, uSky, .5 + .5 * bounce.y) * .22;
  float spark = pow(max(dot(n, normalize(LAMP + v)), 0.), 60.);
  vec3 lit = (base * light + gloss * mirror + uKey * spark * .4) * mix(.25, 1., shade);
  lit += uGlow * pow(1. - max(dot(n, v), 0.), 3.) * .35;
  return vec4(pow(1. - exp(-lit * 1.7), vec3(1. / 2.2)), 1.);
}

float random(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 spot = gl_FragCoord.xy, tile = floor(spot / uCell);
  // Pergantiannya merambat dari bawah ke atas, dengan urutan petak yang sedikit acak.
  float turnOf = mix(random(tile), tile.y * uCell / uView.y, .62);
  float local = clamp((uShift * 1.45 - turnOf) / .45, 0., 1.);
  if ((local < .5) != (uSide < .5)) discard;

  float rough = 1. - abs(local * 2. - 1.);
  if (rough == 0.) {
    color = trace(spot);
    return;
  }
  // Petaknya membesar bertahap: seperdelapan, seperempat, setengah, lalu satu petak penuh.
  float block = uCell / exp2(3. - floor(rough * 3.99));
  vec2 middle = (floor(spot / block) + .5) * block;
  color = trace(middle);
  vec2 inside = abs(spot - middle) / block;
  float gap = step(max(inside.x, inside.y), .5 - .07 * rough);
  color.rgb += uGlow * color.a * rough * rough * .5;
  color *= mix(1., gap, step(.5, rough));

  // Beberapa petak kosong ikut menyala, seperti serpihan yang tertinggal.
  vec2 away = (spot * 2. - uView) / min(uView.x, uView.y);
  float ember = step(.86, random(tile + 9.)) * smoothstep(1., .35, length(away)) * rough * gap * .55;
  color += vec4(uGlow * ember, ember * .5) * (1. - color.a);
}`
