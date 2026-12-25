import type { JenisHewanLevel } from "@/types/asesmen";

interface IkonHewanLevelProps {
  jenis: JenisHewanLevel;
  className?: string;
}

/** Ilustrasi wajah hewan ramah anak untuk tiap node level pada peta game asesmen. */
export function IkonHewanLevel({ jenis, className = "size-12" }: IkonHewanLevelProps) {
  switch (jenis) {
    case "kelinci":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="23" cy="17" rx="5.5" ry="13" fill="#FFF7ED" stroke="#C28B68" strokeWidth="2" />
          <ellipse cx="41" cy="17" rx="5.5" ry="13" fill="#FFF7ED" stroke="#C28B68" strokeWidth="2" />
          <ellipse cx="23" cy="18" rx="2.5" ry="8" fill="#FBCFE8" />
          <ellipse cx="41" cy="18" rx="2.5" ry="8" fill="#FBCFE8" />
          <circle cx="32" cy="39" r="17" fill="#FFF7ED" stroke="#C28B68" strokeWidth="2" />
          <circle cx="26" cy="37" r="2.2" fill="#1F2937" />
          <circle cx="38" cy="37" r="2.2" fill="#1F2937" />
          <ellipse cx="32" cy="41.5" rx="2.8" ry="2" fill="#F472B6" />
          <path d="M29 44.5 Q32 47.5 35 44.5" fill="none" stroke="#9A5B40" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "kucing":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 30 L18 14 L29 24 Z" fill="#FDBA74" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <path d="M48 30 L46 14 L35 24 Z" fill="#FDBA74" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="38" r="17" fill="#FED7AA" stroke="#B45309" strokeWidth="2" />
          <circle cx="25.5" cy="36" r="2.2" fill="#1F2937" />
          <circle cx="38.5" cy="36" r="2.2" fill="#1F2937" />
          <polygon points="32,39 29.5,42 34.5,42" fill="#EA580C" />
          <path d="M28 45 Q32 48 36 45" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "panda":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="19" cy="22" r="6.5" fill="#1F2937" />
          <circle cx="45" cy="22" r="6.5" fill="#1F2937" />
          <circle cx="32" cy="37" r="17" fill="#FFFFFF" stroke="#374151" strokeWidth="2" />
          <ellipse cx="25" cy="36" rx="5" ry="6" transform="rotate(-15 25 36)" fill="#1F2937" />
          <ellipse cx="39" cy="36" rx="5" ry="6" transform="rotate(15 39 36)" fill="#1F2937" />
          <circle cx="25.5" cy="35.5" r="1.8" fill="#FFFFFF" />
          <circle cx="38.5" cy="35.5" r="1.8" fill="#FFFFFF" />
          <ellipse cx="32" cy="42" rx="3" ry="2" fill="#1F2937" />
        </svg>
      );
    case "beruang":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="19" cy="22" r="6.5" fill="#B47B48" stroke="#78350F" strokeWidth="2" />
          <circle cx="45" cy="22" r="6.5" fill="#B47B48" stroke="#78350F" strokeWidth="2" />
          <circle cx="32" cy="37" r="17" fill="#C68B59" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="7.5" ry="6" fill="#FDE68A" />
          <circle cx="25" cy="34" r="2.2" fill="#1F2937" />
          <circle cx="39" cy="34" r="2.2" fill="#1F2937" />
          <ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#451A03" />
        </svg>
      );
    case "rubah":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M15 31 L17 13 L30 24 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
          <path d="M49 31 L47 13 L34 24 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
          <path d="M15 37 C15 26 49 26 49 37 C49 48 39 54 32 54 C25 54 15 48 15 37 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
          <path d="M18 42 Q25 41 32 52 Q39 41 46 42 Q40 53 32 54 Q24 53 18 42 Z" fill="#FFF7ED" />
          <circle cx="25" cy="37" r="2.2" fill="#1F2937" />
          <circle cx="39" cy="37" r="2.2" fill="#1F2937" />
          <circle cx="32" cy="45" r="2.6" fill="#1F2937" />
        </svg>
      );
    case "burung-hantu":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="36" r="18" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2" />
          <circle cx="25" cy="34" r="7" fill="#FFFFFF" />
          <circle cx="39" cy="34" r="7" fill="#FFFFFF" />
          <circle cx="25.5" cy="34" r="3" fill="#1F2937" />
          <circle cx="38.5" cy="34" r="3" fill="#1F2937" />
          <polygon points="32,37 29,43 35,43" fill="#F59E0B" />
        </svg>
      );
    case "penyu":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="37" r="17" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
          <circle cx="25" cy="34" r="2.5" fill="#1F2937" />
          <circle cx="39" cy="34" r="2.5" fill="#1F2937" />
          <circle cx="21" cy="40" r="2.5" fill="#86EFAC" />
          <circle cx="43" cy="40" r="2.5" fill="#86EFAC" />
          <path d="M26 43 Q32 48 38 43" fill="none" stroke="#14532D" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "singa":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="36" r="21" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <circle cx="32" cy="37" r="14.5" fill="#FDE68A" />
          <circle cx="26.5" cy="35" r="2.2" fill="#1F2937" />
          <circle cx="37.5" cy="35" r="2.2" fill="#1F2937" />
          <polygon points="32,38 29,41.5 35,41.5" fill="#92400E" />
          <path d="M28 44 Q32 47 36 44" fill="none" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}
