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

/** Visi, wadah yang menyatukan: satu inti yang dikelilingi tiga cincin dan mahasiswanya. */
const orbit = `
mat3 ringTurn[3];
void prepare() {
  for (int i = 0; i < 3; i++) {
    float k = float(i), a = uTime * (.42 - k * .1) + k * 1.1, b = .55 + k * .75;
    float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
    ringTurn[i] = mat3(ca, sa, 0., -sa, ca, 0., 0., 0., 1.) *
      mat3(1., 0., 0., 0., cb, sb, 0., -sb, cb) * mat3(ca, 0., -sa, 0., 1., 0., sa, 0., ca);
  }
}
vec2 map(vec3 p) {
  vec2 best = vec2(length(p) - .4, 2.);
  for (int i = 0; i < 3; i++) {
    vec3 q = ringTurn[i] * p;
    float radius = .66 + float(i) * .27;
    float band = slab(vec2(abs(length(q.xy) - radius) - .012, abs(q.z) - .075), .014);
    best = near(best, vec2(band, i == 1 ? 1. : i == 0 ? 3. : 0.));
    vec3 seat = vec3(abs(q.x) - radius, q.yz);
    best = near(best, vec2(length(seat) - .115, i == 1 ? 3. : 1.));
  }
  return best;
}`

/** Bertaqwa: bintang bersudut delapan dengan cahaya di tengahnya. */
const star = `
mat2 spin;
void prepare() { spin = turn(uTime * .5); }
float octagram(vec2 p, float s) {
  vec2 q = abs(p), r = abs(vec2(p.x + p.y, p.x - p.y)) * .70711;
  return min(max(q.x, q.y), max(r.x, r.y)) - s;
}
float plate(float outline, float z, float depth, float bevel) {
  float side = abs(z) - depth;
  return max(max(outline, side), (outline + side + bevel) * .70711);
}
vec2 map(vec3 p) {
  float frame = max(octagram(p.xy, .84), -octagram(p.xy, .6));
  vec2 best = vec2(plate(frame, p.z, .17, .06), 0.);
  best = near(best, vec2(plate(max(octagram(p.xy, .52), -octagram(p.xy, .44)), p.z, .3, .03), 3.));
  vec3 q = vec3(spin * p.xy, p.z);
  best = near(best, vec2(plate(octagram(q.xy, .27), q.z, .15, .08), 2.));
  float halo = slab(vec2(abs(length(p.xy) - 1.32) - .012, abs(p.z) - .05), .012);
  return near(best, vec2(halo, 1.));
}`

/** Karakter: lampu berkerangka dengan gagasan yang menyala di dalamnya. */
const bulb = `
mat2 spin;
void prepare() { spin = turn(uTime * .7); }
float melt(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
vec2 map(vec3 p) {
  float r = length(p.xz), y = p.y - .3;
  float glass = melt(length(vec2(r, y)) - .8, slab(vec2(r - .3, abs(y + .8) - .3), 0.), .45);
  // Sepuluh rusuk, dilipat menjadi satu.
  float part = 6.28318 / 10., a = atan(p.z, p.x);
  a = mod(a + part * .5, part) - part * .5;
  vec2 rib = vec2(cos(a), sin(a)) * r;
  float ribs = length(vec2(glass, rib.y)) - .036;
  ribs = max(ribs, -(y + .72));
  vec2 best = vec2(ribs * .85, 1.);
  float belt = length(vec2(glass, y - .02)) - .03;
  best = near(best, vec2(belt, 3.));
  float screw = slab(vec2(r - .31 - .022 * cos(p.y * 38.), abs(p.y + .82) - .22), .03);
  best = near(best, vec2(screw * .8, 0.));
  best = near(best, vec2(length(p - vec3(0., -1.08, 0.)) - .17, 3.));
  vec3 q = p - vec3(0., .34, 0.);
  q.xz = spin * q.xz;
  q = abs(q);
  return near(best, vec2((q.x + q.y + q.z - .42) * .57735 - .02, 2.));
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

/** Benda untuk visi, lalu untuk setiap misi secara berurutan. */
export const objects = [orbit, star, bulb, steps, chain]
