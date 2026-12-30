import { formatCompactCurrency } from '../../utils/formatCurrency.js';
import CityIcon from './CityIcons.jsx';

/**
 * Memecah nama petak menjadi maksimal 2 baris agar rapi dan besar di dalam petak SVG.
 */
function splitLabel(text, maxCharsPerLine = 10) {
  if (!text) return [''];
  if (text.length <= maxCharsPerLine) return [text];

  const words = text.split(' ');
  if (words.length === 1) {
    return [text.slice(0, maxCharsPerLine - 1) + '…'];
  }

  let line1 = '';
  let line2 = '';
  for (const word of words) {
    if (!line1) {
      line1 = word;
    } else if ((line1 + ' ' + word).length <= maxCharsPerLine) {
      line1 += ' ' + word;
    } else {
      line2 = line2 ? line2 + ' ' + word : word;
    }
  }

  if (line2.length > maxCharsPerLine + 2) {
    line2 = line2.slice(0, maxCharsPerLine + 1) + '…';
  }
  return line2 ? [line1, line2] : [line1];
}

function getCornerIcon(cornerType) {
  switch (cornerType) {
    case 'start':
      return '★';
    case 'jail':
      return '⛓';
    case 'free_parking':
      return 'P';
    case 'terminal_mudik':
      return '🛣';
    case 'go_to_jail':
      return '⚠';
    case 'stock_market':
      return '▲';
    default:
      return '●';
  }
}

function getTilePriceLabel(tile) {
  if (tile.price) return formatCompactCurrency(tile.price);
  if (tile.taxAmount) return `-${formatCompactCurrency(tile.taxAmount)}`;
  return '';
}

export default function BoardTile({
  tile,
  geometry,
  ownerColor = null,
  houses = 0,
  isMortgaged = false,
  isSelected = false,
  isHighlighted = false,
  onSelect,
  onHover,
}) {
  const handleClick = () => onSelect?.(tile);
  const handleEnter = () => onHover?.(tile);
  const handleLeave = () => onHover?.(null);

  if (geometry.isCorner) {
    const isLightCorner = tile.cornerType === 'jail';
    const textColor = isLightCorner ? '#172522' : '#FFFDF8';
    const subColor = isLightCorner ? '#475569' : 'rgba(255,253,248,0.92)';
    const lines = splitLabel(tile.shortName, 9);

    return (
      <g
        onClick={handleClick}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className="cursor-pointer transition-opacity duration-150 hover:opacity-95"
        role="button"
        tabIndex={0}
        aria-label={`${tile.name} (Index ${tile.index})`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        <polygon
          points={geometry.polygonStr}
          fill={tile.color}
          stroke={isHighlighted ? '#FFF3B0' : isSelected ? '#D9B56D' : '#6E4526'}
          strokeWidth={isHighlighted ? 4.5 : isSelected ? 3.5 : 2}
        />
        {isHighlighted && (
          <polygon
            points={geometry.polygonStr}
            fill="#FDE047"
            fillOpacity="0.28"
            pointerEvents="none"
          />
        )}
        <g transform={`translate(${geometry.center.x}, ${geometry.center.y})`}>
          <circle
            cx={0}
            cy={-23}
            r={13}
            fill={isLightCorner ? 'rgba(23,37,34,0.12)' : 'rgba(16,27,27,0.28)'}
          />
          <text
            x={0}
            y={-18.5}
            textAnchor="middle"
            fill={textColor}
            fontSize="13"
            fontWeight="800"
          >
            {getCornerIcon(tile.cornerType)}
          </text>
          {lines.map((line, idx) => (
            <text
              key={idx}
              x={0}
              y={3 + idx * 11.5}
              textAnchor="middle"
              fill={textColor}
              fontSize="10"
              fontWeight="800"
              letterSpacing="0.03em"
            >
              {line}
            </text>
          ))}
          {tile.subtitle && (
            <text
              x={0}
              y={lines.length > 1 ? 27 : 18}
              textAnchor="middle"
              fill={subColor}
              fontSize="8"
              fontWeight="700"
            >
              {tile.subtitle}
            </text>
          )}
        </g>
      </g>
    );
  }

  const isProperty = tile.type === 'property';
  const lines = splitLabel(tile.shortName, 10);
  const priceLabel = getTilePriceLabel(tile);

  const tileBg =
    tile.type === 'chance'
      ? '#FFF5E6'
      : tile.type === 'community_chest'
        ? '#EBF9F4'
        : tile.type === 'tax'
          ? '#FDECEC'
          : '#FFFDF7';

  return (
    <g
      onClick={handleClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="cursor-pointer transition-opacity duration-150 hover:opacity-95"
      role="button"
      tabIndex={0}
      aria-label={`${tile.name} (Index ${tile.index})`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {/* Dasar petak */}
      <polygon
        points={geometry.polygonStr}
        fill={tileBg}
        stroke={isHighlighted ? '#FDE047' : isSelected ? '#D9B56D' : '#8C6E43'}
        strokeWidth={isHighlighted ? 3.8 : isSelected ? 3 : 1.35}
      />

      {/* Nyala emas saat dilewati pion */}
      {isHighlighted && (
        <polygon
          points={geometry.polygonStr}
          fill="#FDE047"
          fillOpacity="0.32"
          pointerEvents="none"
        />
      )}

      {/* Strip warna tegas di tepi dalam */}
      {isProperty ? (
        <polygon
          points={geometry.colorStripPolygonStr}
          fill={tile.color}
          stroke="#5C3B1E"
          strokeWidth="1"
        />
      ) : (
        <polygon
          points={geometry.colorStripPolygonStr}
          fill={tile.color}
          fillOpacity="0.35"
          stroke={tile.color}
          strokeOpacity="0.65"
          strokeWidth="0.8"
        />
      )}

      {/* Konten teks + ikon daerah + bendera pemilik (selalu terbaca, tidak terbalik 180°) */}
      <g
        transform={`translate(${geometry.contentCenter.x}, ${geometry.contentCenter.y}) rotate(${geometry.textRotation})`}
      >
        {/* Ikon khas kota / stasiun / utilitas / kartu / pajak */}
        {isProperty || tile.type === 'station' || tile.type === 'utility' ? (
          <g transform="translate(0, -25) scale(0.88)">
            <CityIcon tile={tile} color={isProperty ? tile.color : '#1F5C49'} />
          </g>
        ) : tile.type === 'community_chest' ? (
          <text x={0} y={-21} textAnchor="middle" fill="#2A8A72" fontSize="13" fontWeight="900">
            ❖
          </text>
        ) : tile.type === 'chance' ? (
          <text x={0} y={-20} textAnchor="middle" fill="#D97724" fontSize="14" fontWeight="900">
            ?
          </text>
        ) : (
          <text x={0} y={-21} textAnchor="middle" fill="#B91C1C" fontSize="11" fontWeight="900">
            Rp
          </text>
        )}

        {/* Nama kota / petak diperbesar */}
        {lines.map((line, idx) => (
          <text
            key={idx}
            x={0}
            y={-5 + idx * 10.5}
            textAnchor="middle"
            fill="#101B1B"
            fontSize="8.3"
            fontWeight="800"
          >
            {line}
          </text>
        ))}

        {/* Harga / pajak */}
        {priceLabel && (
          <text
            x={0}
            y={lines.length > 1 ? 18 : 13}
            textAnchor="middle"
            fill={tile.type === 'tax' ? '#B91C1C' : '#16523F'}
            fontSize="7.8"
            fontWeight="800"
          >
            {priceLabel}
          </text>
        )}

        {/* Bendera warna pemilik + miniatur Rumah Adat (1–4) / Pendopo Hotel Adat (5) */}
        {ownerColor && (
          <g transform="translate(0, 29)">
            {houses === 5 ? (
              <g>
                {/* Miniatur Hotel Pendopo Adat Emas */}
                <polygon
                  points="-11,-1 0,-8 11,-1"
                  fill="#D9B56D"
                  stroke="#3B200D"
                  strokeWidth="0.9"
                />
                <rect
                  x={-8}
                  y={-1}
                  width={16}
                  height={7}
                  rx={1.2}
                  fill="#8C5932"
                  stroke="#F3DCA4"
                  strokeWidth="0.8"
                />
                <text
                  x={0}
                  y={4.4}
                  textAnchor="middle"
                  fill="#F3DCA4"
                  fontSize="5.2"
                  fontWeight="900"
                >
                  ★ H
                </text>
              </g>
            ) : (
              <>
                {/* Bendera mini warna pemilik */}
                <g transform={houses > 0 ? 'translate(-14, 0)' : 'translate(0, 0)'}>
                  <line x1="-2" y1="5" x2="-2" y2="-6" stroke="#3E2513" strokeWidth="1.3" />
                  <polygon
                    points="-2,-6 7,-3 -2,0"
                    fill={ownerColor}
                    fillOpacity={isMortgaged ? 0.4 : 1}
                    stroke="#FFFDF8"
                    strokeWidth="0.6"
                  />
                </g>
                {/* Miniatur Rumah Adat Nusantara (atap melengkung/joglo) */}
                {houses > 0 &&
                  Array.from({ length: houses }).map((_, hIdx) => (
                    <g key={hIdx} transform={`translate(${-3 + hIdx * 6.5}, 0)`}>
                      <path
                        d="M-3.4,-1 Q0,-5.5 3.4,-1 Z"
                        fill="#D9B56D"
                        stroke="#3B200D"
                        strokeWidth="0.6"
                      />
                      <rect
                        x={-2.3}
                        y={-1}
                        width={4.6}
                        height={5.2}
                        fill="#1F5C49"
                        stroke="#FFFDF8"
                        strokeWidth="0.55"
                      />
                    </g>
                  ))}
              </>
            )}
          </g>
        )}
      </g>
    </g>
  );
}
