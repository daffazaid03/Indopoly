/**
 * Ikon SVG khas daerah untuk seluruh 30 kota properti + stasiun & utilitas di Monopoli Nusantara.
 * Digambar dalam koordinat lokal (-12..12, -10..10) agar tajam di setiap petak papan.
 */

export default function CityIcon({ tile, color = '#1F5C49' }) {
  if (!tile) return null;

  const stroke = color;
  const fill = color;

  if (tile.type === 'station') {
    if (tile.index === 5) {
      // Pelabuhan Bakauheni (Kapal Ferry)
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-9,2 L9,2 L6,7 L-6,7 Z" fill={fill} fillOpacity="0.2" />
          <path d="M-5,2 L-5,-3 L4,-3 L6,2" />
          <line x1="-1" y1="-3" x2="-1" y2="-7" />
        </g>
      );
    }
    if (tile.index === 15) {
      // Stasiun Gambir (Kereta)
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-6" y="-7" width="12" height="12" rx="2.5" fill={fill} fillOpacity="0.18" />
          <line x1="-6" y1="-1" x2="6" y2="-1" />
          <circle cx="-3" cy="2" r="1" fill={fill} />
          <circle cx="3" cy="2" r="1" fill={fill} />
          <line x1="-4" y1="5" x2="-6" y2="8" />
          <line x1="4" y1="5" x2="6" y2="8" />
        </g>
      );
    }
    // Bandara (Pesawat)
    return (
      <g fill={fill} fillOpacity="0.88">
        <path d="M0,-8 L2,-2 L9,1 L9,3 L2,1.5 L2,6 L5,8 L5,9.5 L0,8 L-5,9.5 L-5,8 L-2,6 L-2,1.5 L-9,3 L-9,1 L-2,-2 Z" />
      </g>
    );
  }

  if (tile.type === 'utility') {
    if (tile.index === 12) {
      // PLN (Petir)
      return <path d="M1,-8 L-6,1 L0,1 L-2,8 L6,-1 L0,-1 Z" fill="#D9A441" stroke="#8C6E43" strokeWidth="0.7" />;
    }
    if (tile.index === 32) {
      // PDAM (Tetes Air)
      return <path d="M0,-8 C4,-2 6,1 6,4 A6,6 0 0,1 -6,4 C-6,1 -4,-2 0,-8 Z" fill="#3B82F6" fillOpacity="0.85" />;
    }
    // Telkom (Menara Sinyal)
    return (
      <g fill="none" stroke="#475569" strokeWidth="1.4" strokeLinecap="round">
        <line x1="0" y1="-3" x2="0" y2="8" />
        <line x1="-4" y1="8" x2="4" y2="8" />
        <circle cx="0" cy="-4" r="1.5" fill="#475569" />
        <path d="M-4,-6 A5,5 0 0,1 -4,0" />
        <path d="M4,-6 A5,5 0 0,0 4,0" />
      </g>
    );
  }

  // Ikon khas 30 kota properti Indonesia
  switch (tile.index) {
    case 1: // Padang — Rumah Gadang & Jam Gadang
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-9,-4 Q-4,2 0,-5 Q4,2 9,-4 L6,3 L-6,3 Z" fill={fill} fillOpacity="0.22" />
          <rect x="-5" y="3" width="10" height="5" />
          <circle cx="0" cy="0" r="1.3" fill={fill} />
        </g>
      );
    case 3: // Palembang — Jembatan Ampera
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round">
          <line x1="-9" y1="5" x2="9" y2="5" />
          <path d="M-5,5 L-5,-5 L-3,-5 L-3,5 M3,5 L3,-5 L5,-5 L5,5" fill={fill} fillOpacity="0.22" />
          <line x1="-5" y1="-3" x2="5" y2="-3" />
          <line x1="-9" y1="5" x2="-5" y2="-2" />
          <line x1="9" y1="5" x2="5" y2="-2" />
        </g>
      );
    case 6: // Medan — Istana Maimun / Kubah
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M-4,-1 A4,4 0 0,1 4,-1 Z" fill={fill} fillOpacity="0.28" />
          <line x1="0" y1="-7" x2="0" y2="-5" />
          <rect x="-8" y="-1" width="16" height="7" rx="1" />
          <line x1="-3" y1="6" x2="-3" y2="2" />
          <line x1="3" y1="6" x2="3" y2="2" />
        </g>
      );
    case 8: // Bogor — Tugu Kujang & Daun Kebun Raya
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round">
          <path d="M-2,7 L-1,-4 C-1,-7 3,-8 4,-5 C3,-3 1,-3 2,1 L2,7 Z" fill={fill} fillOpacity="0.25" />
          <line x1="-6" y1="7" x2="6" y2="7" />
        </g>
      );
    case 9: // Depok — Belimbing & Kubah
      return (
        <g fill={fill} fillOpacity="0.25" stroke={stroke} strokeWidth="1.3">
          <polygon points="0,-8 2.2,-2.2 8,-2.2 3.2,1.5 5,7.5 0,4 -5,7.5 -3.2,1.5 -8,-2.2 -2.2,-2.2" />
        </g>
      );
    case 11: // Cirebon — Awan Mega Mendung
      return (
        <g fill={fill} fillOpacity="0.22" stroke={stroke} strokeWidth="1.3" strokeLinecap="round">
          <path d="M-8,3 C-9,0 -6,-2 -4,-1 C-3,-5 3,-5 4,-1 C7,-2 9,0 8,3 Z" />
          <path d="M-5,6 L5,6" />
        </g>
      );
    case 13: // Bandung — Gedung Sate
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <line x1="0" y1="-8" x2="0" y2="-3" />
          <circle cx="0" cy="-6" r="1" fill={fill} />
          <path d="M-4,-3 L4,-3 L5,1 L-5,1 Z" fill={fill} fillOpacity="0.25" />
          <rect x="-8" y="1" width="16" height="6" />
        </g>
      );
    case 16: // Semarang — Lawang Sewu (Lengkungan Pintu)
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.3">
          <rect x="-8" y="-3" width="16" height="10" rx="1" fill={fill} fillOpacity="0.16" />
          <path d="M-6,7 L-6,1 A2,2 0 0,1 -2,1 L-2,7" />
          <path d="M2,7 L2,1 A2,2 0 0,1 6,1 L6,7" />
          <path d="M-9,-3 L0,-7 L9,-3" />
        </g>
      );
    case 17: // Surakarta (Solo) — Gunungan Wayang
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M0,-8 C5,-3 7,2 6,7 L-6,7 C-7,2 -5,-3 0,-8 Z" />
          <line x1="0" y1="-4" x2="0" y2="7" />
        </g>
      );
    case 19: // Yogyakarta — Candi Borobudur / Stupa
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <rect x="-8" y="4" width="16" height="3" />
          <rect x="-6" y="1" width="12" height="3" />
          <path d="M-4,1 C-4,-4 4,-4 4,1 Z" />
          <line x1="0" y1="-7" x2="0" y2="-3" />
        </g>
      );
    case 21: // Malang — Tugu Malang / Apel
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.3">
          <circle cx="0" cy="1" r="5.5" />
          <path d="M0,-4.5 C0,-7 3,-8 4,-6" fill="none" strokeLinecap="round" />
        </g>
      );
    case 22: // Surabaya — Tugu Pahlawan
      return (
        <g fill={fill} fillOpacity="0.28" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="0,-8 2.5,5 -2.5,5" />
          <rect x="-6" y="5" width="12" height="2.5" />
        </g>
      );
    case 24: // Pontianak — Tugu Khatulistiwa
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.3" strokeLinecap="round">
          <circle cx="0" cy="-2" r="4.5" fill={fill} fillOpacity="0.2" />
          <line x1="-8" y1="-2" x2="8" y2="-2" />
          <line x1="-3" y1="2.5" x2="-3" y2="7.5" />
          <line x1="3" y1="2.5" x2="3" y2="7.5" />
        </g>
      );
    case 26: // Banjarmasin — Perahu Jukung Pasar Terapung
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round">
          <path d="M-9,2 Q0,8 9,2 L6,6 L-6,6 Z" fill={fill} fillOpacity="0.25" />
          <path d="M-4,2 L0,-4 L4,2" />
        </g>
      );
    case 28: // Balikpapan — Sayap Garuda IKN / Energi
      return (
        <g fill={fill} fillOpacity="0.22" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M0,-6 L8,-1 L5,6 L0,3 L-5,6 L-8,-1 Z" />
          <circle cx="0" cy="-1" r="1.5" fill={fill} />
        </g>
      );
    case 31: // Palu — Lengkungan Jembatan Teluk
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round">
          <path d="M-8,5 Q-4,-6 0,5 Q4,-6 8,5" />
          <line x1="-9" y1="5" x2="9" y2="5" />
        </g>
      );
    case 33: // Manado — Terumbu Karang Bunaken
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.4" strokeLinecap="round">
          <path d="M0,7 L0,-5 M0,2 L-5,-3 M0,1 L5,-4 M-3,7 L3,7" />
        </g>
      );
    case 36: // Makassar — Layar Pinisi
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M-8,4 L8,4 L5,7 L-5,7 Z" />
          <path d="M-1,4 L-1,-6 L-6,2 Z" />
          <path d="M1,4 L1,-7 L7,2 Z" />
        </g>
      );
    case 37: // Mataram — Kubah Masjid Raya
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.3">
          <path d="M-6,3 C-6,-4 6,-4 6,3 Z" />
          <rect x="-8" y="3" width="16" height="4" />
          <line x1="0" y1="-7" x2="0" y2="-3.5" />
        </g>
      );
    case 39: // Lombok — Gunung Rinjani
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="-9,6 -2,-7 4,6" />
          <polygon points="-1,6 4,-3 9,6" />
        </g>
      );
    case 41: // Denpasar (Bali) — Candi Bentar
      return (
        <g fill={fill} fillOpacity="0.25" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <polygon points="-8,7 -8,1 -5,-7 -2,-7 -2,7" />
          <polygon points="8,7 8,1 5,-7 2,-7 2,7" />
        </g>
      );
    case 43: // Ambon — Gong Perdamaian
      return (
        <g fill={fill} fillOpacity="0.22" stroke={stroke} strokeWidth="1.35">
          <circle cx="0" cy="0" r="6" />
          <circle cx="0" cy="0" r="2.2" fill={fill} />
        </g>
      );
    case 46: // Jayapura — Rumah Honai Papua
      return (
        <g fill={fill} fillOpacity="0.25" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M-7,2 C-7,-7 7,-7 7,2 Z" />
          <rect x="-5" y="2" width="10" height="5" />
        </g>
      );
    case 47: // Sorong — Siluet Cenderawasih
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-6,4 C-2,-4 4,-6 7,-3 C4,-1 2,2 -1,5" fill={fill} fillOpacity="0.24" />
          <path d="M-6,4 Q-8,7 -3,7" />
        </g>
      );
    case 49: // Labuan Bajo — Komodo
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-8,4 Q-3,1 2,1 L7,-1 L5,2 L1,3 L-6,6" />
          <circle cx="5" cy="0" r="0.8" fill={fill} />
        </g>
      );
    case 51: // Ubud (Bali) — Terasering Sawah
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round">
          <path d="M-8,-2 Q0,-6 8,-2" />
          <path d="M-8,2 Q0,-2 8,2" />
          <path d="M-8,6 Q0,2 8,6" />
        </g>
      );
    case 52: // Raja Ampat — Gugusan Karst Wayag
      return (
        <g fill={fill} fillOpacity="0.26" stroke={stroke} strokeWidth="1.25">
          <path d="M-8,5 C-8,0 -3,0 -3,5 Z" />
          <path d="M-2,5 C-2,-4 4,-4 4,5 Z" />
          <path d="M3,5 C3,1 8,1 8,5 Z" />
        </g>
      );
    case 56: // Menteng (Jakarta) — Monas
      return (
        <g fill={fill} fillOpacity="0.26" stroke={stroke} strokeWidth="1.25" strokeLinejoin="round">
          <polygon points="0,-8 1.5,-5 -1.5,-5" fill="#D9B56D" />
          <rect x="-1.5" y="-5" width="3" height="8" />
          <polygon points="-6,3 6,3 4,7 -4,7" />
        </g>
      );
    case 58: // Sudirman (Jakarta) — Bundaran HI / Monumen
      return (
        <g fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round">
          <ellipse cx="0" cy="5.5" rx="7" ry="2" fill={fill} fillOpacity="0.22" />
          <line x1="0" y1="4" x2="0" y2="-5" />
          <path d="M-3,-4 L0,-7 L3,-4" />
        </g>
      );
    case 59: // SCBD (Jakarta) — Gedung Pencakar Langit
      return (
        <g fill={fill} fillOpacity="0.24" stroke={stroke} strokeWidth="1.25">
          <rect x="-7" y="-2" width="4.5" height="9" />
          <rect x="-1.5" y="-7" width="5" height="14" />
          <rect x="4.5" y="0" width="3.5" height="7" />
        </g>
      );
    default:
      return <circle cx="0" cy="0" r="4" fill={fill} fillOpacity="0.25" />;
  }
}
