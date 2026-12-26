/*
 * Bentuk tiap benda di panggung Visi Misi, sebagai rumus jarak: map(p) memberi jarak dari titik p
 * ke permukaan terdekat, dan nomor warnanya (0 royal, 1 langit, 2 cyan, 3 perak, 4 navy).
 * prepare() dipanggil sekali tiap titik gambar untuk menghitung putarannya. Semuanya muat di bola
 * berjari-jari 1,45.
 */

/** Alat bantu yang dipakai semua benda. */
export const tools = `
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec2 near(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
float slab(vec2 d, float r) { return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float brick(vec3 p, vec3 size, float r) {
  vec3 q = abs(p) - size + r;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
`

/** Visi, rumah perjuangan dan ruang bertumbuh: rumah terbuka dengan tunas yang tumbuh di dalamnya. */
const house = `
mat2 lean, leaf;
float grow;
void prepare() {
  grow = .92 + .1 * sin(uTime * .9);
  lean = turn(.06 * sin(uTime * 1.2));
  leaf = turn(-.72 - .08 * sin(uTime * 1.2));
}
float blade(vec3 p, vec3 size) {
  float a = length(p / size), b = length(p / (size * size));
  return a * (a - 1.) / b;
}
vec2 map(vec3 p) {
  float x = abs(p.x);
  float wall = max(max(x - .74, -p.y - .92), dot(vec2(x, p.y - .82), vec2(.66, .75126)));
  vec2 best = vec2(slab(vec2(max(wall, -wall - .15), abs(p.z) - .3), .02), 0.);
  // Atapnya lebih lebar daripada dindingnya.
  vec2 q = vec2(x, p.y - 1.02);
  float along = dot(q, vec2(.75126, -.66)), across = dot(q, vec2(.66, .75126));
  best = near(best, vec2(slab(vec2(max(abs(across) - .05, along - 1.34), abs(p.z) - .42), .03), 1.));
  best = near(best, vec2(brick(p + vec3(0., 1., 0.), vec3(.9, .06, .4), .04), 4.));
  vec3 s = p + vec3(0., .78, 0.);
  s.xy = lean * s.xy / grow;
  float stem = length(vec3(s.x, s.y - clamp(s.y, 0., .74), s.z)) - .045;
  best = near(best, vec2(stem * grow, 2.));
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? 1. : -1.;
    vec3 l = vec3(s.x * side, s.y - (i == 0 ? .5 : .3), s.z);
    l.xy = leaf * l.xy;
    best = near(best, vec2(blade(l - vec3(.25, 0., 0.), vec3(.25, .105, .06)) * grow * .8, 2.));
  }
  return near(best, vec2(length(s - vec3(0., .86, 0.)) * grow - .12, 3.));
}`

/** Aspirasi: dua gelembung bicara yang saling menjawab. */
const speech = `
float beat[3];
void prepare() { for (int i = 0; i < 3; i++) beat[i] = max(0., sin(uTime * 2.6 - float(i) * .7)); }
float bubble(vec3 p, vec2 size, float side) {
  vec2 q = p.xy + vec2(side * size.x * .42, size.y);
  float tail = max(abs(q.x + side * (q.y - .1) * .45) - .2 - q.y * .6, max(-q.y - .33, q.y - .1));
  return min(brick(p, vec3(size, .2), .19), max(tail * .8, abs(p.z) - .12));
}
vec2 map(vec3 p) {
  vec2 best = vec2(bubble(p - vec3(-.22, .44, -.14), vec2(.9, .52), 1.), 0.);
  for (int i = 0; i < 3; i++) {
    vec3 q = p - vec3(-.58 + float(i) * .36, .46 + beat[i] * .1, .08);
    best = near(best, vec2(length(q) - .11 - beat[i] * .02, 3.));
  }
  best = near(best, vec2(bubble(p - vec3(.46, -.46, .3), vec2(.6, .33), -1.), 2.));
  float line = min(brick(p - vec3(.46, -.37, .51), vec3(.38, .045, .04), .04), brick(p - vec3(.34, -.55, .51), vec3(.26, .045, .04), .04));
  return near(best, vec2(line, 4.));
}`

/** Potensi: undakan yang terus bertambah tinggi, dengan satu bola di puncaknya. */
const steps = `
float tall[9];
void prepare() {
  for (int i = 0; i < 9; i++) {
    float x = float(i % 3), z = float(i / 3);
    tall[i] = .13 + .155 * (x + z) + .045 * sin(uTime * 1.3 + x * 1.7 + z * 2.3);
  }
}
vec2 map(vec3 p) {
  vec2 best = vec2(1e3, 0.);
  p.y += .84;
  for (int i = 0; i < 9; i++) {
    float x = float(i % 3), z = float(i / 3), h = tall[i];
    vec3 q = p - vec3(x - 1., 0., 1. - z) * .5;
    q.y -= h;
    best = near(best, vec2(brick(q, vec3(.218, h, .218), .04), x + z < .5 ? 4. : x + z > 3.5 ? 2. : x + z > 2.5 ? 1. : 0.));
  }
  float top = tall[8] * 2. + .24 + .05 * sin(uTime * 1.9);
  return near(best, vec2(length(p - vec3(.5, top, -.5)) - .17, 3.));
}`

/** Kekeluargaan: rantai yang tertutup, setiap matanya memegang dua yang lain. */
const chain = `
mat2 spin;
void prepare() { spin = turn(uTime * .22); }
float link(vec3 p) {
  p.y = max(abs(p.y) - .2, 0.);
  return length(vec2(length(p.xy) - .19, p.z)) - .072;
}
vec2 map(vec3 p) {
  p.xy = spin * p.xy;
  float r = length(p.xy), a = atan(p.y, p.x);
  const float PART = 6.28318 / 5.;
  float one = mod(a + PART * .5, PART) - PART * .5;
  float two = mod(a, PART) - PART * .5;
  vec3 q = vec3(r * cos(one) - 1.02, r * sin(one), p.z);
  vec3 w = vec3(r * cos(two) - 1.02, r * sin(two), p.z);
  q.xz = vec2(q.x + q.z, q.z - q.x) * .70711;
  w.xz = vec2(w.x - w.z, w.z + w.x) * .70711;
  return near(vec2(link(q), 0.), vec2(link(w), 2.));
}`

/** Kolaborasi: dua roda gigi yang saling memutar. */
const gears = `
const float TOUCH = .51328;
mat2 first, second;
void prepare() {
  float a = uTime * .28;
  first = turn(-a);
  second = turn(-(TOUCH + 3.14159 - (3.14159 - 12. * (TOUCH - a)) / 8.));
}
float gear(vec2 p, float radius, float teeth, float hole) {
  float r = length(p), a = atan(p.y, p.x);
  float rim = r - radius - .085 * clamp(cos(a * teeth) * 2.1, -1., 1.);
  float ring = max(rim * .5, hole - r);
  // Jari-jarinya dilipat menjadi satu.
  float part = 6.28318 / (teeth * .5);
  a = mod(a, part) - part * .5;
  vec2 q = vec2(cos(a), sin(a)) * r;
  float window = max(abs(r - radius * .57) - radius * .16, abs(q.y) - radius * .12);
  return max(ring, -window);
}
vec2 map(vec3 p) {
  vec2 a = first * (p.xy + vec2(.46, .2)), b = second * (p.xy - vec2(.64, .42));
  vec2 best = vec2(slab(vec2(gear(a, .745, 12., .2), abs(p.z) - .2), .02), 0.);
  best = near(best, vec2(slab(vec2(gear(b, .492, 8., .14), abs(p.z) - .2), .02), 2.));
  float axle = min(slab(vec2(abs(length(a) - .2) - .035, abs(p.z) - .28), .02), slab(vec2(abs(length(b) - .14) - .03, abs(p.z) - .28), .02));
  return near(best, vec2(axle, 3.));
}`

/** Kebermaknaan: kompas yang jarumnya terus mencari arah yang sama. */
const compass = `
mat2 needle;
void prepare() { needle = turn(.35 * sin(uTime * .8) + .16 * sin(uTime * 2.1) - .5); }
vec2 map(vec3 p) {
  p.y += .14;
  float r = length(p.xy);
  vec2 best = vec2(slab(vec2(abs(r - 1.1) - .07, abs(p.z) - .2), .04), 0.);
  best = near(best, vec2(slab(vec2(r - 1.05, abs(p.z + .1) - .03), .01), 4.));
  // Gantungan di atasnya.
  best = near(best, vec2(length(vec2(length(p.xy - vec2(0., 1.36)) - .13, p.z)) - .045, 3.));
  // Mawar angin, lalu empat tanda arah yang dilipat menjadi satu.
  vec2 q = abs(p.xy);
  float rose = min(q.x + q.y * .24, q.y + q.x * .24) - .15;
  best = near(best, vec2(slab(vec2(max(rose, r - .62) * .9, abs(p.z + .05) - .03), .01), 1.));
  if (q.x < q.y) q = q.yx;
  best = near(best, vec2(brick(vec3(q.x - .88, q.y, p.z + .02), vec3(.1, .035, .06), .015), 3.));
  q = needle * p.xy;
  float blade = (abs(q.x) + abs(q.y) * .25 - .2) * .92;
  best = near(best, vec2(slab(vec2(blade, abs(p.z - .12) - .045), .012), q.y > 0. ? 2. : 3.));
  return near(best, vec2(slab(vec2(r - .1, abs(p.z - .12) - .1), .02), 0.));
}`

/** Benda untuk visi, lalu untuk setiap misi secara berurutan. */
export const objects = [house, chain, speech, steps, gears, compass]
