export default function BrandMark({ size = 'md' }) {
  const isSmall = size === 'sm';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? 10 : 12,
        minWidth: 0,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: isSmall ? 28 : 32,
          height: isSmall ? 28 : 32,
          borderRadius: isSmall ? 10 : 11,
          background: 'linear-gradient(145deg, #0B2E73 0%, #123E96 100%)',
          boxShadow: '0 10px 24px rgba(17, 58, 140, 0.16)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={isSmall ? 18 : 20} height={isSmall ? 18 : 20} viewBox="0 0 36 36" fill="none">
          <path
            d="M27 9.5H15.5C12.74 9.5 10.5 11.74 10.5 14.5C10.5 17.26 12.74 19.5 15.5 19.5H20.5C23.26 19.5 25.5 21.74 25.5 24.5C25.5 27.26 23.26 29.5 20.5 29.5H9"
            stroke="white"
            strokeWidth="3.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="9.5" r="3.4" fill="#2C55FF" />
        </svg>
      </span>

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
          gap: 6,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            fontSize: isSmall ? 18 : 19,
            fontWeight: 700,
            color: 'var(--navy)',
            letterSpacing: '-0.04em',
            lineHeight: 1,
          }}
        >
          Selekta
        </span>
        <span
          style={{
            fontSize: isSmall ? 18 : 19,
            fontWeight: 600,
            color: 'var(--blue)',
            letterSpacing: '-0.04em',
            lineHeight: 1,
          }}
        >
          IA
        </span>
      </span>
    </div>
  );
}
