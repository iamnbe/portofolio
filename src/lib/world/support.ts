/**
 * Apakah perangkat ini punya kartu grafis yang sanggup menggambar 3D?
 * Tanpa itu 3D dihitung prosesor dan akan patah-patah, jadi gambar diamnya saja yang tampil.
 * Alamat dengan ?3d=force melewati pemeriksaan ini, berguna saat menguji.
 */
export function canRender3D() {
  const query = new URLSearchParams(location.search).get("3d");
  if (query === "off") return false;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return query === "force" || !/swiftshader|llvmpipe|software|basic render/i.test(name);
}
