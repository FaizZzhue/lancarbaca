export function navAktif(path: string, href: string): boolean {
  if (href === "/asesmen" && path.startsWith("/sesi")) return true;
  return path === href || path.startsWith(`${href}/`);
}
