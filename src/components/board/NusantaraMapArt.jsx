/**
 * Ilustrasi SVG Peta Harta Karun Kepulauan Nusantara (laut, ombak, kompas, kepulauan Indonesia, dan kapal Pinisi).
 * Ditempatkan sebagai latar halus di tengah papan tanpa menutupi tumpukan kartu dan info giliran.
 */
export default function NusantaraMapArt() {
  return (
    <g id="nusantara-treasure-map" pointerEvents="none">
      {/* Lautan peta harta karun Nusantara */}
      <g opacity="0.22" stroke="#1F5C49" strokeWidth="1.2" fill="none">
        {/* Garis ombak halus */}
        <path d="M295,465 Q315,456 335,465 T375,465 T415,465" />
        <path d="M770,470 Q790,461 810,470 T850,470 T890,470" />
        <path d="M265,650 Q285,641 305,650 T345,650 T385,650" />
        <path d="M800,665 Q820,656 840,665 T880,665 T920,665" />
        <path d="M350,835 Q370,826 390,835 T430,835" />
        <path d="M750,835 Q770,826 790,835 T830,835" />
      </g>

      {/* Garis lintang & bujur peta klasik (rhumb lines) */}
      <g opacity="0.14" stroke="#8C6E43" strokeWidth="1" strokeDasharray="4 6">
        <line x1="250" y1="600" x2="950" y2="600" />
        <line x1="600" y1="240" x2="600" y2="960" />
        <line x1="340" y1="340" x2="860" y2="860" />
        <line x1="860" y1="340" x2="340" y2="860" />
      </g>

      {/* Mawar Kompas (Compass Rose) di sudut kiri-atas peta */}
      <g transform="translate(355, 420)" opacity="0.34">
        <circle cx="0" cy="0" r="24" fill="none" stroke="#8C6E43" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="18" fill="none" stroke="#1F5C49" strokeWidth="0.8" strokeDasharray="2 2" />
        <polygon points="0,-24 4,-4 0,0 -4,-4" fill="#1F5C49" />
        <polygon points="0,24 4,4 0,0 -4,4" fill="#A88A5D" />
        <polygon points="-24,0 -4,-4 0,0 -4,4" fill="#A88A5D" />
        <polygon points="24,0 4,-4 0,0 4,4" fill="#1F5C49" />
        <text x="0" y="-28" textAnchor="middle" fill="#6E4526" fontSize="8" fontWeight="800">
          U
        </text>
      </g>

      {/* Siluet Kepulauan Indonesia (Sumatera, Jawa, Kalimantan, Sulawesi, Bali-NTT, Maluku, Papua) */}
      <g
        transform="translate(600, 565) scale(1.18)"
        fill="#1F5C49"
        fillOpacity="0.16"
        stroke="#1F5C49"
        strokeOpacity="0.36"
        strokeWidth="1.3"
        strokeLinejoin="round"
      >
        {/* Sumatera */}
        <path d="M-245,-55 L-228,-62 L-205,-36 L-180,-8 L-152,22 L-138,44 L-152,52 L-176,30 L-202,4 L-232,-26 Z" />
        {/* Jawa */}
        <path d="M-130,58 L-95,54 L-52,60 L-12,68 L-16,78 L-58,76 L-100,72 L-134,68 Z" />
        {/* Bali, Lombok, Sumbawa, Flores, Timor */}
        <path d="M-4,70 L12,72 L8,80 L-6,77 Z" />
        <path d="M18,72 L36,71 L38,79 L18,80 Z" />
        <path d="M45,73 L74,70 L78,78 L46,81 Z" />
        <path d="M82,82 L106,76 L108,84 L84,90 Z" />
        {/* Kalimantan */}
        <path d="M-92,-22 L-64,-44 L-28,-36 L-14,-10 L-24,22 L-56,30 L-88,24 L-102,4 Z" />
        {/* Sulawesi */}
        <path d="M12,-14 L38,-22 L62,-16 L58,-6 L34,-8 L28,6 L50,12 L42,22 L22,14 L18,34 L6,32 L8,6 L0,-2 Z" />
        {/* Maluku / Halmahera & Seram */}
        <path d="M86,-16 L100,-24 L106,-8 L96,6 L88,-2 Z" />
        <path d="M82,22 L112,20 L114,30 L84,31 Z" />
        {/* Papua */}
        <path d="M132,0 L162,-12 L198,2 L236,16 L246,44 L224,52 L192,40 L168,26 L142,20 L126,12 Z" />
      </g>

      {/* Jalur Pelayaran Rempah Nusantara (garis putus-putus emas) */}
      <path
        d="M360,575 Q465,610 565,585 T770,565 T875,605"
        fill="none"
        stroke="#A88A5D"
        strokeWidth="1.6"
        strokeDasharray="5 5"
        opacity="0.45"
      />

      {/* Ilustrasi Kapal Pinisi berlayar di laut kanan-atas */}
      <g transform="translate(835, 425) scale(1.1)" opacity="0.52">
        {/* Ombak di bawah kapal */}
        <path d="M-32,16 Q-18,11 -4,16 T24,16 T40,15" fill="none" stroke="#1F5C49" strokeWidth="1.5" />
        {/* Lambung kayu Pinisi */}
        <path
          d="M-26,6 L28,6 L18,15 L-18,15 Z"
          fill="#6E4526"
          stroke="#4E2E16"
          strokeWidth="1.2"
        />
        {/* Tiang & 2 layar utama */}
        <line x1="-6" y1="6" x2="-6" y2="-24" stroke="#4E2E16" strokeWidth="1.5" />
        <line x1="8" y1="6" x2="8" y2="-28" stroke="#4E2E16" strokeWidth="1.5" />
        <path d="M-8,3 L-8,-21 L-24,1 Z" fill="#FFFDF8" stroke="#A88A5D" strokeWidth="1" />
        <path d="M6,3 L6,-25 L-4,2 Z" fill="#F8EED8" stroke="#A88A5D" strokeWidth="1" />
        <path d="M10,3 L10,-25 L26,2 Z" fill="#FFFDF8" stroke="#A88A5D" strokeWidth="1" />
        {/* Bendera kecil merah-putih di puncak */}
        <rect x="8" y="-31" width="7" height="2.2" fill="#D75C54" />
        <rect x="8" y="-28.8" width="7" height="2.2" fill="#FFFDF8" />
      </g>
    </g>
  );
}
