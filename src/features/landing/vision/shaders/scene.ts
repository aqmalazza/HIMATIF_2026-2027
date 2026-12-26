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

/** Ditulis sebagai putaran supaya map() tidak disalin empat kali, jadi programnya lebih cepat jadi. */
vec3 slope(vec3 p) {
  vec3 sum = vec3(0.);
  for (int i = min(0, int(uTime)); i < 4; i++) {
    vec3 e = vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) * 2. - 1.;
    sum += e * map(p + e * .0012).x;
  }
  return normalize(sum);
}

/** Warna logam, dan sekasar apa permukaannya: 0 seperti cermin, 1 buram. */
vec4 metal(float id) {
  if (id < .5) return vec4(.27, .32, .42, .3);
  if (id < 1.5) return vec4(.06, .075, .12, .42);
  if (id < 2.5) return vec4(.035, .07, .62, .26);
  if (id < 3.5) return vec4(0., .3, .5, .2);
  if (id < 4.5) return vec4(.66, .73, .86, .05);
  return vec4(.05, .09, .2, 0.);
}

/** Ruang studio yang dipantulkan logamnya: lantai gelap, dinding terang, dan dua lampu panjang. */
vec3 room(vec3 ray, float rough) {
  float wall = smoothstep(-.12 - rough, .1 + rough, ray.y);
  vec3 seen = mix(uGround * .3, uSky * mix(.95, .4, clamp(ray.y, 0., 1.)), wall);
  float at = ray.x * .55 - ray.y * .85, soft = .03 + rough * .3;
  float wide = smoothstep(-.72 - soft, -.62 + soft, at) * smoothstep(-.22 + soft, -.34 - soft, at);
  float thin = smoothstep(-.06 - soft, -.03, at) * smoothstep(.05 + soft, .02, at);
  return seen + uKey * (wide * 1.9 + thin * 1.1) * (1. - rough * .7) * smoothstep(-.3, .3, ray.z);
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
  float id = map(p).y;
  vec4 look = metal(id);
  // Celah dan sudut dalam lebih gelap, supaya bentuknya terbaca.
  float shade = clamp(map(p + inner * .07).x / .07, 0., 1.) * .5 + clamp(map(p + inner * .26).x / .26, 0., 1.) * .5;
  const vec3 LAMP = vec3(-.42, .6, .68);
  vec3 half_ = normalize(LAMP + v);
  float edge = pow(1. - abs(dot(n, v)), 5.);
  vec3 lit = look.rgb * (room(reflect(ray, n), look.a) + uKey * max(dot(n, LAMP), 0.) * .5);
  lit += uKey * pow(max(dot(n, half_), 0.), mix(220., 24., look.a)) * mix(1.4, .35, look.a);
  // Muka yang dibubut memantulkan cahaya sebagai kipas, mengikuti bekas pahatnya.
  if (abs(inner.z) > .93 && id < 1.5) {
    float along = dot(pose * normalize(vec3(-p.y, p.x, 0.)), half_);
    lit += look.rgb * uKey * pow(1. - along * along, 36.) * 1.8;
    lit *= 1. + .07 * sin(length(p.xy) * 150.);
  }
  lit += mix(uGround, uSky, .7) * edge * .7;
  lit *= mix(.12, 1., shade);
  if (id > 2.5 && id < 3.5) lit += uGlow * .55;
  // Lensa: gelap di tepi, dengan cahaya jauh di dalamnya.
  if (id > 4.5) {
    float deep = length(p.xy + v.xy * .5);
    lit += uGlow * (.5 * exp(-deep * deep * 9.) + .05 * smoothstep(.75, 1., cos(deep * 34.)) + .04);
  }
  return vec4(pow(1. - exp(-lit * 1.7), vec3(1. / 2.2)), 1.);
}

float random(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 spot = gl_FragCoord.xy, tile = floor(spot / uCell);
  // Pergantiannya merambat dari bawah ke atas, dengan urutan petak yang sedikit acak. Setiap petak
  // terlihat pecah selama LONG bagian dari seluruh pergantian.
  const float LONG = .48;
  float turnOf = mix(random(tile), tile.y * uCell / uView.y, .62);
  float local = clamp((uShift - turnOf * (1. - LONG)) / LONG, 0., 1.);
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
