/*
 * Bentuk tiap benda di panggung Visi Misi, sebagai rumus jarak: map(p) memberi jarak dari titik p
 * ke permukaan terdekat, dan nomor bahannya (0 baja, 1 besi gelap, 2 logam royal, 3 lampu, 4 krom,
 * 5 lensa). prepare() dipanggil sekali tiap titik gambar untuk menghitung putarannya. Semuanya
 * bagian mesin, sumbu putarnya z, dan muat di bola berjari-jari 1,45.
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
/** Melipat lingkaran menjadi satu dari n bagian yang sama, berpusat di sumbu x. */
vec2 fold(vec2 p, float n) {
  float part = 6.28318 / n, a = mod(atan(p.y, p.x) + part * .5, part) - part * .5;
  return length(p) * vec2(cos(a), sin(a));
}
float hexagon(vec2 p, float r) { p = abs(p); return max(p.x * .866 + p.y * .5, p.y) - r; }
`

/** Visi: diafragma lensa yang membuka dan menutup untuk melihat lebih jauh. */
const aperture = `
const float PART = 6.28318 / 9.;
float hole;
mat2 lever;
void prepare() {
  hole = .5 + .2 * sin(uTime * .8);
  lever = turn(1.1 - hole * 1.8);
}
vec2 map(vec3 p) {
  float r = length(p.xy), a = atan(p.y, p.x);
  vec2 best = vec2(slab(vec2(abs(r - 1.14) - .16, abs(p.z) - .25), .015), 1.);
  float grip = abs(r - 1.2) - .12 - .014 * clamp(cos(a * 44.) * 2., -1., 1.);
  best = near(best, vec2(slab(vec2(grip * .8, abs(p.z + .02) - .12), .008), 1.));
  best = near(best, vec2(slab(vec2(abs(r - 1.01) - .03, abs(p.z) - .32), .012), 4.));
  best = near(best, vec2(slab(vec2(abs(r - 1.3) - .035, abs(p.z + .22) - .045), .01), 2.));
  vec2 bolt = fold(p.xy, 9.) - vec2(1.17, 0.);
  best = near(best, vec2(slab(vec2(hexagon(bolt, .052), abs(p.z) - .29), .008), 0.));
  best = near(best, vec2(max(max(length(p + vec3(0., 0., 4.1)) - 4., r - .97), -.26 - p.z), 5.));
  // Bilahnya bertumpuk melingkar: setiap bilah naik sedikit di atas tetangganya.
  float lid = max(r - 1., abs(p.z - .04) - .12);
  if (lid > .04) best = near(best, vec2(lid, 1.));
  else {
    float reach = acos(min(hole / max(r, hole), 1.));
    float over = fract((a + reach) / PART);
    float edge = hole - r * cos(over * PART - reach), next = hole - r * cos((over - 1.) * PART - reach);
    float blade = max(edge, abs(p.z - .1 + .1 * over) - .03) * .75;
    // Tinggi bilahnya melompat di sambungannya, jadi langkahnya dipendekkan di dekat situ.
    best = near(best, vec2(min(blade, max(min(abs(edge), abs(next)) * .9, .016)), 1.));
  }
  vec2 l = lever * p.xy;
  return near(best, vec2(brick(vec3(l.x - 1.33, l.y, p.z + .02), vec3(.1, .045, .07), .012), 2.));
}`

/** Kekeluargaan: bantalan peluru, semua bolanya menanggung beban bersama di satu cincin. */
const bearing = `
mat2 roll, core, gash;
void prepare() {
  roll = turn(uTime * .3);
  core = turn(uTime * .62);
  gash = turn(-1.05);
}
vec2 map(vec3 p) {
  float r = length(p.xy), lane = length(vec2(r - .92, p.z));
  // Cincin luarnya dipotong sebagian, supaya isinya terlihat.
  vec2 g = gash * p.xy;
  float cut = g.x * .74 - abs(g.y) * .673;
  float race = max(slab(vec2(abs(r - 1.21) - .15, abs(p.z) - .31), .02), .24 - lane);
  vec2 best = vec2(max(race, cut), cut > race ? 2. : 0.);
  best = near(best, vec2(max(slab(vec2(abs(r - 1.3) - .075, abs(p.z) - .1), .01), cut), 2.));
  vec2 k = core * p.xy;
  float inner = max(slab(vec2(abs(r - .62) - .15, abs(p.z) - .31), .02), .24 - lane);
  inner = max(inner, .07 - max(abs(k.x - .46), abs(k.y)));
  best = near(best, vec2(inner, 0.));
  vec2 dot3 = fold(k, 3.) - vec2(.63, 0.);
  best = near(best, vec2(slab(vec2(length(dot3) - .035, abs(p.z) - .335), .006), 1.));
  vec3 ball = vec3(fold(roll * p.xy, 9.) - vec2(.92, 0.), p.z);
  best = near(best, vec2(length(ball) - .222, 4.));
  float cage = max(slab(vec2(abs(r - .92) - .055, abs(p.z) - .2), .01), .25 - length(ball));
  return near(best, vec2(cage, 2.));
}`

/** Aspirasi: corong pengeras suara, mesin yang membuat satu suara terdengar jauh. */
const horn = `
mat2 aim;
float beat;
void prepare() {
  aim = turn(.95);
  beat = pow(max(0., sin(uTime * 2.2)), 3.);
}
vec2 map(vec3 p) {
  p.xz = aim * p.xz;
  float r = length(p.xy);
  float along = clamp((p.z + .6) / 1.6, 0., 1.);
  float wide = .15 + .78 * pow(along, 2.3);
  float bell = (abs(r - wide) - .022) * .62;
  vec2 best = vec2(max(bell, abs(p.z - .19) - .79), 0.);
  best = near(best, vec2(length(vec2(r - .94, p.z - .97)) - .05, 4.));
  // Rusuk penguat di punggung corongnya.
  vec2 q = fold(p.xy, 8.);
  float rib = max(abs(q.y) - .014, max(q.x - wide - .08, wide - q.x) * .62);
  best = near(best, vec2(max(rib, abs(p.z - .12) - .7), 0.));
  best = near(best, vec2(slab(vec2(r - .3, abs(p.z + .62) - .07), .012), 4.));
  best = near(best, vec2(slab(vec2(hexagon(q - vec2(.24, 0.), .035), abs(p.z + .54) - .04), .006), 1.));
  float fin = .42 + .045 * clamp(cos(p.z * 46.) * 2.5, -1., 1.);
  best = near(best, vec2(slab(vec2(r - fin, abs(p.z + .95) - .25), .012) * .7, 1.));
  best = near(best, vec2(slab(vec2(r - .3, abs(p.z + 1.23) - .05), .015), 2.));
  vec3 plug = p - vec3(0., 0., .02 + .1 * beat);
  best = near(best, vec2((length(vec3(plug.xy * 1.9, plug.z)) - .28) * .5, 3.));
  // Dudukannya memegang badan mesin di kedua sisi.
  float x = abs(p.x);
  best = near(best, vec2(brick(vec3(x - .56, p.y + .3, p.z + .95), vec3(.03, .46, .11), .012), 2.));
  best = near(best, vec2(brick(vec3(p.x, p.y + .76, p.z + .85), vec3(.59, .035, .24), .012), 2.));
  float pin = slab(vec2(hexagon(vec2(p.y, p.z + .95), .075), abs(x - .52) - .1), .01);
  return near(best, vec2(pin, 4.));
}`

/** Potensi: tiga silinder hidrolik yang terus mengangkat, makin tinggi dari kiri ke kanan. */
const lifts = `
float tall[3];
void prepare() {
  for (int i = 0; i < 3; i++) tall[i] = .06 + .3 * float(i) + .13 * sin(uTime * 1.1 - float(i) * .9);
}
vec2 map(vec3 p) {
  vec2 best = vec2(brick(p + vec3(0., 1., 0.), vec3(.98, .055, .34), .012), 1.);
  vec3 b = vec3(abs(p.x) - .89, p.y + .93, abs(p.z) - .25);
  best = near(best, vec2(slab(vec2(hexagon(b.xz, .05), abs(b.y) - .035), .006), 4.));
  float pipe = slab(vec2(length(vec2(p.y + .78, p.z - .31)) - .032, abs(p.x) - .74), .006);
  best = near(best, vec2(pipe, 4.));
  // Hanya silinder terdekat yang dihitung. Langkahnya dibatasi sampai ke wilayah tetangganya.
  float i = clamp(floor(p.x / .62 + 1.5), 0., 2.);
  vec3 q = p - vec3(.62 * i - .62, 0., 0.);
  float cap = -.34 + .17 * i, top = cap + .34 + tall[int(i)];
  float r = length(q.xz), middle = (cap - .9) * .5, reach = (cap + .9) * .5, y = abs(q.y - middle) - reach;
  best = near(best, vec2(slab(vec2(r - .175, y), .01), 2.));
  best = near(best, vec2(slab(vec2(length(abs(q.xz) - .19) - .024, y - .09), .008), 4.));
  best = near(best, vec2(brick(vec3(q.x, y, q.z), vec3(.245, .055, .245), .012), 1.));
  best = near(best, vec2(slab(vec2(r - .12, abs(q.y - cap - .075) - .022), .006), 3.));
  best = near(best, vec2(slab(vec2(r - .082, abs(q.y - (cap + top) * .5) - (top - cap) * .5), .006), 4.));
  // Garpu penyambung di ujung batangnya.
  vec3 fork = q - vec3(0., top + .06, 0.);
  best = near(best, vec2(max(brick(fork, vec3(.13, .12, .13), .02), .05 - abs(q.z)), 0.));
  best = near(best, vec2(slab(vec2(length(fork.xy) - .045, abs(q.z) - .17), .008), 4.));
  return vec2(min(best.x, max(.37 - abs(q.x), .02)), best.y);
}`

/** Kolaborasi: dua roda gigi yang saling memutar di satu dudukan. */
const gears = `
const float TOUCH = .51328;
mat2 first, second;
void prepare() {
  float a = uTime * .24;
  first = turn(-a);
  second = turn(-(TOUCH + 3.14159 - (3.14159 - 18. * (TOUCH - a)) / 12.));
}
vec2 gear(vec3 p, float radius, float teeth, float holes, float paint) {
  float r = length(p.xy), a = atan(p.y, p.x);
  float rim = (r - radius - .052 * clamp(cos(a * teeth) * 1.7, -1., 1.)) * .45;
  vec2 best = vec2(slab(vec2(max(rim, radius * .8 - r), abs(p.z) - .19), .014), paint);
  // Badannya lebih tipis daripada tepinya, dan dilubangi supaya ringan.
  float web = max(r - radius * .82, radius * .15 - length(fold(p.xy, holes) - vec2(radius * .56, 0.)));
  best = near(best, vec2(slab(vec2(web, abs(p.z) - .09), .012), paint));
  best = near(best, vec2(slab(vec2(abs(r - radius * .27) - .035, abs(p.z) - .23), .012), 4.));
  vec2 bolt = fold(p.xy, holes) - vec2(radius * .27, 0.);
  best = near(best, vec2(slab(vec2(hexagon(p.xy, radius * .16), abs(p.z) - .3), .012), 1.));
  return best;
}
vec2 map(vec3 p) {
  vec2 best = gear(vec3(first * (p.xy + vec2(.46, .2)), p.z), .745, 18., 6., 0.);
  best = near(best, gear(vec3(second * (p.xy - vec2(.64, .42)), p.z), .492, 12., 5., 2.));
  // Lengan di belakang memegang kedua porosnya.
  vec2 q = p.xy + vec2(.46, .2);
  const vec2 ARM = vec2(1.1, .62);
  float arm = length(q - ARM * clamp(dot(q, ARM) / dot(ARM, ARM), 0., 1.)) - .2;
  return near(best, vec2(slab(vec2(arm, abs(p.z + .33) - .05), .014), 1.));
}`

/** Kebermaknaan: giroskop, cincinnya boleh berputar tetapi porosnya tetap ke satu arah. */
const gyroscope = `
mat2 outer, middle, wheel;
void prepare() {
  outer = turn(.55 + .5 * sin(uTime * .5));
  middle = turn(.5 * sin(uTime * .37 + 1.) - .35);
  wheel = turn(uTime * 2.4);
}
vec2 map(vec3 p) {
  vec2 best = vec2(slab(vec2(abs(length(p.xy) - 1.3) - .055, abs(p.z) - .1), .014), 1.);
  best = near(best, vec2(slab(vec2(length(p.xz) - .05, abs(abs(p.y) - 1.18) - .1), .01), 4.));
  vec2 bolt = fold(p.xy, 12.) - vec2(1.3, 0.);
  best = near(best, vec2(slab(vec2(hexagon(bolt, .034), abs(p.z) - .125), .006), 4.));
  p.xz = outer * p.xz;
  best = near(best, vec2(slab(vec2(abs(length(p.xy) - 1.07) - .045, abs(p.z) - .085), .012), 2.));
  best = near(best, vec2(slab(vec2(length(p.yz) - .045, abs(abs(p.x) - .95) - .1), .01), 4.));
  p.yz = middle * p.yz;
  best = near(best, vec2(slab(vec2(abs(length(p.xy) - .84) - .04, abs(p.z) - .075), .012), 0.));
  float r = length(p.xz), y = abs(p.y);
  best = near(best, vec2(slab(vec2(r - .035, y - .84), .008), 4.));
  best = near(best, vec2(slab(vec2(abs(r - .54) - .09, y - .15), .018), 0.));
  best = near(best, vec2(slab(vec2(abs(r - .625) - .02, y - .035), .004), 3.));
  float web = max(r - .46, .085 - length(fold(wheel * p.xz, 6.) - vec2(.29, 0.)));
  best = near(best, vec2(slab(vec2(web, y - .035), .008), 1.));
  return near(best, vec2(slab(vec2(r - .11, y - .22), .014), 4.));
}`

/** Benda untuk visi, lalu untuk setiap misi secara berurutan. */
export const objects = [aperture, bearing, horn, lifts, gears, gyroscope]
