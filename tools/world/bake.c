/*
 * Memanggang cahaya ke dalam satu gambar atlas.
 * Kanal 0: cahaya langit (lengkap dengan pantulan antarbenda). Kanal 1: cahaya lampu malam.
 * gcc -O3 -march=native -ffast-math -fopenmp bake.c -o bake -lm
 * ./bake masukan.bin keluaran.raw ukuranAtlas jumlahSampel
 */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V r = {x, y, z}; return r; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { float l = sqrtf(dot(a, a)); return l > 1e-12f ? mul(a, 1 / l) : v(0, 1, 0); }

/* Satu segitiga di berkas: posisi, normal, uv, albedo, pancaran, dipanggang atau hanya penghalang */
typedef struct { V p[3], n[3]; float uv[6]; float albedo, glow, bake; } Tri;
typedef struct { V a, e1, e2, n; float albedo, glow; } Hot;
typedef struct { float lo[3], hi[3]; int left, count; } Node;

static Hot *hot; static Node *nodes; static int nodeCount;
static int *order; static float (*cent)[3], (*tlo)[3], (*thi)[3];

static inline float area(const float *lo, const float *hi) {
  float a = hi[0] - lo[0], b = hi[1] - lo[1], c = hi[2] - lo[2];
  return a * b + b * c + c * a;
}
static void grow(float *lo, float *hi, const float *l, const float *h) {
  for (int k = 0; k < 3; k++) { if (l[k] < lo[k]) lo[k] = l[k]; if (h[k] > hi[k]) hi[k] = h[k]; }
}
static void build(int id, int from, int to) {
  Node *n = &nodes[id];
  for (int k = 0; k < 3; k++) { n->lo[k] = 1e30f; n->hi[k] = -1e30f; }
  float clo[3] = {1e30f, 1e30f, 1e30f}, chi[3] = {-1e30f, -1e30f, -1e30f};
  for (int i = from; i < to; i++) { grow(n->lo, n->hi, tlo[order[i]], thi[order[i]]); grow(clo, chi, cent[order[i]], cent[order[i]]); }
  n->left = from; n->count = to - from;
  if (to - from <= 3) return;
  enum { B = 16 };
  float best = area(n->lo, n->hi) * (to - from); int bk = -1, bs = 0;
  for (int k = 0; k < 3; k++) {
    float w = chi[k] - clo[k]; if (w < 1e-7f) continue;
    float lo[B][3], hi[B][3]; int c[B] = {0};
    for (int b = 0; b < B; b++) for (int q = 0; q < 3; q++) { lo[b][q] = 1e30f; hi[b][q] = -1e30f; }
    for (int i = from; i < to; i++) { int t = order[i]; int b = (int)((cent[t][k] - clo[k]) / w * B); if (b >= B) b = B - 1; c[b]++; grow(lo[b], hi[b], tlo[t], thi[t]); }
    float ra[B]; int rc[B]; float l[3] = {1e30f, 1e30f, 1e30f}, h[3] = {-1e30f, -1e30f, -1e30f}; int s = 0;
    for (int b = B - 1; b > 0; b--) { grow(l, h, lo[b], hi[b]); s += c[b]; ra[b] = s ? area(l, h) : 0; rc[b] = s; }
    for (int q = 0; q < 3; q++) { l[q] = 1e30f; h[q] = -1e30f; } s = 0;
    for (int b = 0; b < B - 1; b++) { grow(l, h, lo[b], hi[b]); s += c[b]; if (!s || !rc[b + 1]) continue; float cost = area(l, h) * s + ra[b + 1] * rc[b + 1] + area(n->lo, n->hi) * 0.6f; if (cost < best) { best = cost; bk = k; bs = b; } }
  }
  int mid;
  if (bk < 0) { if (to - from <= 8) return; mid = (from + to) / 2; }
  else {
    float w = chi[bk] - clo[bk]; int i = from, j = to - 1;
    while (i <= j) { int b = (int)((cent[order[i]][bk] - clo[bk]) / w * B); if (b >= B) b = B - 1; if (b <= bs) i++; else { int t = order[i]; order[i] = order[j]; order[j] = t; j--; } }
    mid = i; if (mid == from || mid == to) mid = (from + to) / 2;
  }
  int l = nodeCount; nodeCount += 2; n->left = l; n->count = 0;
  build(l, from, mid); build(l + 1, mid, to);
}

static int hitAll(V o, V d, float tmax, float *tOut, int any) {
  float inv[3] = {1 / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)};
  float og[3] = {o.x, o.y, o.z};
  int stack[64], sp = 0, id = 0, found = -1; float t = tmax;
  #define BOX(N, R) { float in_ = 0, out_ = t; for (int k = 0; k < 3; k++) { float p = ((N)->lo[k] - og[k]) * inv[k], q = ((N)->hi[k] - og[k]) * inv[k]; float mn = p < q ? p : q, mx = p < q ? q : p; if (mn > in_) in_ = mn; if (mx < out_) out_ = mx; } R = in_ <= out_ ? in_ : 1e30f; }
  for (;;) {
    Node *n = &nodes[id];
    if (n->count) {
      for (int i = n->left; i < n->left + n->count; i++) {
        Hot *h = &hot[i]; V p = cross(d, h->e2); float det = dot(h->e1, p); if (fabsf(det) < 1e-12f) continue;
        float f = 1 / det; V s = sub(o, h->a); float u = dot(s, p) * f; if (u < 0 || u > 1) continue;
        V q = cross(s, h->e1); float w = dot(d, q) * f; if (w < 0 || u + w > 1) continue;
        float tt = dot(h->e2, q) * f; if (tt > 1e-5f && tt < t) { t = tt; found = i; if (any) return i; }
      }
      if (!sp) break; id = stack[--sp];
    } else {
      float a, b; BOX(&nodes[n->left], a); BOX(&nodes[n->left + 1], b);
      if (a > 1e29f && b > 1e29f) { if (!sp) break; id = stack[--sp]; }
      else if (a <= b) { id = n->left; if (b < 1e29f) stack[sp++] = n->left + 1; }
      else { id = n->left + 1; if (a < 1e29f) stack[sp++] = n->left; }
    }
  }
  *tOut = t; return found;
}

static inline uint32_t next(uint32_t *s) { uint32_t x = *s; x ^= x << 13; x ^= x >> 17; x ^= x << 5; return *s = x; }
static inline float rnd(uint32_t *s) { return (next(s) >> 8) * (1.f / 16777216.f); }
static V hemi(V n, float a, float b) {
  float r = sqrtf(a), p = 6.2831853f * b; V t = fabsf(n.y) < 0.9f ? norm(cross(n, v(0, 1, 0))) : norm(cross(n, v(1, 0, 0))); V u = cross(n, t);
  return norm(add(add(mul(t, r * cosf(p)), mul(u, r * sinf(p))), mul(n, sqrtf(fmaxf(0, 1 - a)))));
}
static inline float sky(V d) { return d.y > 0 ? 0.82f + 0.3f * d.y : 0.62f; }

static int *emit, emitCount; static float *cdf, emitPower;
static float lampLight(V p, V n, uint32_t *s) {
  if (!emitCount) return 0;
  float r = rnd(s) * emitPower; int lo = 0, hi = emitCount - 1; while (lo < hi) { int m = (lo + hi) / 2; if (cdf[m] < r) lo = m + 1; else hi = m; }
  Hot *h = &hot[emit[lo]]; float a = rnd(s), b = rnd(s); if (a + b > 1) { a = 1 - a; b = 1 - b; }
  V q = add(h->a, add(mul(h->e1, a), mul(h->e2, b))); V d = sub(q, p); float d2 = dot(d, d); if (d2 < 1e-6f) return 0; float len = sqrtf(d2); d = mul(d, 1 / len);
  float cx = dot(n, d), cl = -dot(h->n, d); if (cx <= 0 || cl <= 0) return 0;
  float t; if (hitAll(p, d, len * 0.999f - 1e-3f, &t, 1) >= 0) return 0;
  return emitPower * cx * cl / fmaxf(d2, 0.03f) / 3.14159265f;
}

int main(int argc, char **argv) {
  if (argc < 5) return 1;
  int W = atoi(argv[3]), S = atoi(argv[4]);
  FILE *f = fopen(argv[1], "rb"); int scenes; if (!f || fread(&scenes, 4, 1, f) != 1) return 1;
  float *out = calloc((size_t)W * W * 2, 4); uint8_t *mask = calloc((size_t)W * W, 1);
  /* Letak dan arah tiap titik, untuk penghalus di akhir */
  float *place = calloc((size_t)W * W * 6, 4); int *owner = calloc((size_t)W * W, 4);
  typedef struct { V p, n, g; int at; } Texel;
  for (int sc = 0; sc < scenes; sc++) {
    int nt; if (fread(&nt, 4, 1, f) != 1) return 1;
    Tri *tris = malloc(sizeof(Tri) * nt); if (fread(tris, sizeof(Tri), nt, f) != (size_t)nt) return 1;
    order = malloc(4 * nt); cent = malloc(12 * nt); tlo = malloc(12 * nt); thi = malloc(12 * nt); nodes = malloc(sizeof(Node) * (2 * nt + 2)); hot = malloc(sizeof(Hot) * nt);
    for (int i = 0; i < nt; i++) {
      order[i] = i;
      for (int k = 0; k < 3; k++) { float a = (&tris[i].p[0].x)[k], b = (&tris[i].p[1].x)[k], c = (&tris[i].p[2].x)[k]; tlo[i][k] = fminf(a, fminf(b, c)) - 1e-5f; thi[i][k] = fmaxf(a, fmaxf(b, c)) + 1e-5f; cent[i][k] = (a + b + c) / 3; }
    }
    nodeCount = 1; build(0, 0, nt);
    emit = malloc(4 * nt); cdf = malloc(4 * nt); emitCount = 0; emitPower = 0;
    for (int i = 0; i < nt; i++) {
      Tri *t = &tris[order[i]]; Hot *h = &hot[i]; h->a = t->p[0]; h->e1 = sub(t->p[1], t->p[0]); h->e2 = sub(t->p[2], t->p[0]); V c = cross(h->e1, h->e2); h->n = norm(c); h->albedo = t->albedo; h->glow = t->glow;
      if (t->glow > 0) { emitPower += 0.5f * sqrtf(dot(c, c)) * t->glow; emit[emitCount] = i; cdf[emitCount++] = emitPower; }
    }
    /* Titik-titik di atlas yang harus dihitung */
    int cap = 1 << 20, n = 0; Texel *tx = malloc(sizeof(Texel) * cap);
    for (int pass = 0; pass < 2; pass++) for (int i = 0; i < nt; i++) {
      Tri *t = &tris[i]; if (t->bake < 0.5f || t->bake > 1.5f) continue;
      float x0 = t->uv[0] * W, y0 = t->uv[1] * W, x1 = t->uv[2] * W, y1 = t->uv[3] * W, x2 = t->uv[4] * W, y2 = t->uv[5] * W;
      float det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (fabsf(det) < 1e-9f) continue;
      int ax = (int)floorf(fminf(x0, fminf(x1, x2)) - 1), bx = (int)ceilf(fmaxf(x0, fmaxf(x1, x2)) + 1), ay = (int)floorf(fminf(y0, fminf(y1, y2)) - 1), by = (int)ceilf(fmaxf(y0, fmaxf(y1, y2)) + 1);
      if (ax < 0) ax = 0; if (ay < 0) ay = 0; if (bx > W) bx = W; if (by > W) by = W;
      V g = norm(cross(sub(t->p[1], t->p[0]), sub(t->p[2], t->p[0])));
      for (int y = ay; y < by; y++) for (int x = ax; x < bx; x++) {
        int at = y * W + x; if (mask[at]) continue;
        float px = x + 0.5f, py = y + 0.5f;
        float a = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / det, b = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / det, c = 1 - a - b;
        if (pass == 0) { if (a < -1e-5f || b < -1e-5f || c < -1e-5f) continue; }
        else {
          a = fmaxf(a, 0); b = fmaxf(b, 0); c = fmaxf(c, 0); float s = a + b + c; a /= s; b /= s; c /= s;
          float qx = a * x0 + b * x1 + c * x2 - px, qy = a * y0 + b * y1 + c * y2 - py; if (qx * qx + qy * qy > 0.8f) continue;
        }
        if (n == cap) { cap *= 2; tx = realloc(tx, sizeof(Texel) * cap); }
        Texel q; q.p = add(add(mul(t->p[0], a), mul(t->p[1], b)), mul(t->p[2], c)); q.n = norm(add(add(mul(t->n[0], a), mul(t->n[1], b)), mul(t->n[2], c))); q.g = g; q.at = at; tx[n++] = q; mask[at] = 1;
      }
    }
    #pragma omp parallel for schedule(dynamic, 512)
    for (int i = 0; i < n; i++) {
      Texel *q = &tx[i]; uint32_t s = (uint32_t)q->at * 2654435761u ^ 0x9e3779b9u; if (!s) s = 1; for (int k = 0; k < 4; k++) next(&s);
      V base = add(q->p, mul(q->g, 2e-3f)); float day = 0, night = 0; int inside = 0; float ox = rnd(&s), oy = rnd(&s);
      int m = (int)sqrtf((float)S);
      for (int k = 0; k < m * m; k++) {
        float a = ((k % m) + ox) / m, b = ((k / m) + oy) / m; a += (rnd(&s) - .5f) / m; b += (rnd(&s) - .5f) / m; a -= floorf(a); b -= floorf(b);
        V o = base, nn = q->n, d = hemi(nn, a, b); if (dot(d, q->g) <= 0) d = norm(sub(d, mul(q->g, 1.001f * dot(d, q->g))));
        float w = 1; for (int e = 0; e < 4; e++) night += 0.25f * lampLight(o, nn, &s);
        for (int bounce = 0; bounce < 4; bounce++) {
          float t; int h = hitAll(o, d, 1e9f, &t, 0);
          if (h < 0) { day += w * sky(d); break; }
          Hot *z = &hot[h]; V zn = z->n;
          if (dot(zn, d) > 0) { if (bounce == 0) inside++; break; }
          w *= z->albedo; if (bounce == 3) break;
          o = add(add(o, mul(d, t)), mul(zn, 2e-3f)); night += w * lampLight(o, zn, &s); d = hemi(zn, rnd(&s), rnd(&s));
        }
      }
      float c = 1.f / (m * m); out[q->at * 2] = day * c; out[q->at * 2 + 1] = night * c; mask[q->at] = inside > m * m * 0.45f ? 2 : 1;
      float *pl = &place[(size_t)q->at * 6]; pl[0] = q->p.x; pl[1] = q->p.y; pl[2] = q->p.z; pl[3] = q->n.x; pl[4] = q->n.y; pl[5] = q->n.z; owner[q->at] = sc + 1;
    }
    /* Bagian kecil: rata-rata cahaya di seluruh permukaannya, ditulis ke 2 x 2 titik */
    int np = 0; int *pi = malloc(4 * nt); for (int i = 0; i < nt; i++) if (tris[i].bake > 1.5f) pi[np++] = i;
    #define KEY(i) ((int)lroundf(tris[i].uv[1] * W) * W + (int)lroundf(tris[i].uv[0] * W))
    int cmp(const void *a, const void *b) { int x = KEY(*(const int *)a), y = KEY(*(const int *)b); return (x > y) - (x < y); }
    qsort(pi, np, 4, cmp);
    int *start = malloc(4 * (np + 1)), groups = 0; for (int i = 0; i < np; i++) if (!i || KEY(pi[i]) != KEY(pi[i - 1])) start[groups++] = i; start[groups] = np;
    #pragma omp parallel for schedule(dynamic, 8)
    for (int gr = 0; gr < groups; gr++) {
      int a0 = start[gr], a1 = start[gr + 1], key = KEY(pi[a0]); uint32_t s = (uint32_t)key * 2654435761u ^ 0x51ed27u; if (!s) s = 1; for (int k = 0; k < 4; k++) next(&s);
      float total = 0; for (int i = a0; i < a1; i++) { Tri *t = &tris[pi[i]]; V c = cross(sub(t->p[1], t->p[0]), sub(t->p[2], t->p[0])); total += sqrtf(dot(c, c)); }
      float day = 0, night = 0; int N = S * 3, good = 0;
      for (int k = 0; k < N; k++) {
        float r = rnd(&s) * total, acc = 0; Tri *t = &tris[pi[a1 - 1]];
        for (int i = a0; i < a1; i++) { Tri *q = &tris[pi[i]]; V c = cross(sub(q->p[1], q->p[0]), sub(q->p[2], q->p[0])); acc += sqrtf(dot(c, c)); if (acc >= r) { t = q; break; } }
        float a = rnd(&s), b = rnd(&s); if (a + b > 1) { a = 1 - a; b = 1 - b; } V g = norm(cross(sub(t->p[1], t->p[0]), sub(t->p[2], t->p[0])));
        V o = add(add(add(t->p[0], mul(sub(t->p[1], t->p[0]), a)), mul(sub(t->p[2], t->p[0]), b)), mul(g, 2e-3f)), nn = g, d = hemi(nn, rnd(&s), rnd(&s)); float w = 1, dd = 0, nt2 = lampLight(o, nn, &s); int bad = 0;
        for (int bounce = 0; bounce < 4; bounce++) { float tt; int h = hitAll(o, d, 1e9f, &tt, 0); if (h < 0) { dd += w * sky(d); break; } Hot *z = &hot[h]; if (dot(z->n, d) > 0) { if (!bounce) bad = 1; break; } w *= z->albedo; if (bounce == 3) break; o = add(add(o, mul(d, tt)), mul(z->n, 2e-3f)); nt2 += w * lampLight(o, z->n, &s); d = hemi(z->n, rnd(&s), rnd(&s)); }
        if (!bad) { day += dd; night += nt2; good++; }
      }
      if (good) { day /= good; night /= good; }
      int kx = key % W, ky = key / W; for (int y = -1; y < 1; y++) for (int x = -1; x < 1; x++) { int at = (ky + y) * W + kx + x; if (at < 0 || at >= W * W) continue; out[at * 2] = day; out[at * 2 + 1] = night; mask[at] = 1; }
    }
    free(pi); free(start);
    fprintf(stderr, "  adegan %d: %d segitiga, %d titik\n", sc, nt, n); fflush(stderr);
    free(tx); free(tris); free(order); free(cent); free(tlo); free(thi); free(nodes); free(hot); free(emit); free(cdf);
  }
  /* Penghalus: rata-rata dengan titik lain di permukaan yang sama, jadi tepi bayangan dan sudut tetap tajam. */
  for (int pass = 0; pass < 3; pass++) {
    float *o2 = malloc((size_t)W * W * 8); memcpy(o2, out, (size_t)W * W * 8); int jump = 1 << pass;
    #pragma omp parallel for schedule(dynamic, 16)
    for (int y = 0; y < W; y++) for (int x = 0; x < W; x++) {
      size_t at = (size_t)y * W + x; if (mask[at] != 1 || !owner[at]) continue; float *p = &place[at * 6]; float d = 0, n = 0, wd = 0, wn = 0;
      for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) {
        int X = x + dx * jump, Y = y + dy * jump; if (X < 0 || Y < 0 || X >= W || Y >= W) continue; size_t z = (size_t)Y * W + X; if (mask[z] != 1 || owner[z] != owner[at]) continue; float *q = &place[z * 6];
        float c = p[3] * q[3] + p[4] * q[4] + p[5] * q[5]; if (c < 0.8f) continue; float e = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) + (p[2] - q[2]) * (p[2] - q[2]); if (e > 0.36f) continue;
        float k = expf(-(dx * dx + dy * dy) * 0.36f) * c * c; float a = out[z * 2], b = out[z * 2 + 1];
        float ka = k * expf(-(a - out[at * 2]) * (a - out[at * 2]) * 160.f), kb = k * expf(-fabsf(b - out[at * 2 + 1]) / (0.05f + 0.55f * (b + out[at * 2 + 1])) * (pass ? 1.6f : 0.7f));
        d += a * ka; wd += ka; n += b * kb; wn += kb;
      }
      o2[at * 2] = d / wd; o2[at * 2 + 1] = n / wn;
    }
    free(out); out = o2;
  }
  /* Titik di dalam benda dan di luar bidang diisi dari tetangganya supaya tidak ada garis gelap. */
  for (size_t i = 0; i < (size_t)W * W; i++) if (mask[i] == 2) mask[i] = 0;
  for (int pass = 0; pass < 24; pass++) {
    uint8_t *m2 = malloc((size_t)W * W); memcpy(m2, mask, (size_t)W * W);
    #pragma omp parallel for
    for (int y = 0; y < W; y++) for (int x = 0; x < W; x++) {
      int at = y * W + x; if (mask[at]) continue; float a = 0, b = 0, c = 0;
      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { int X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= W) continue; int z = Y * W + X; if (!mask[z]) continue; float w = dx && dy ? 0.7f : 1; a += out[z * 2] * w; b += out[z * 2 + 1] * w; c += w; }
      if (c > 0) { out[at * 2] = a / c; out[at * 2 + 1] = b / c; m2[at] = 1; }
    }
    free(mask); mask = m2;
  }
  FILE *o = fopen(argv[2], "wb"); fwrite(out, 8, (size_t)W * W, o); fclose(o); return 0;
}
