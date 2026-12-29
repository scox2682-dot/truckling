/** A side view that follows what's typed. It shows the kind of setup, never what it can tow. */
export default function TruckDrawing({ truck, trailer }: { truck: string; trailer: string | null }) {
  // 26,001 lb and up isn't a pickup, so don't draw one.
  const big = Number(truck.replace(/[,\s]/g, "")) >= 26001;
  const wheel = (x: number) => (
    <g key={x}>
      <circle cx={x} cy="112" r="17" fill="#22262A" />
      <circle cx={x} cy="112" r="7" fill="#E3E0D8" />
    </g>
  );
  const name = (big ? "A large straight truck" : "A pickup") + (trailer === null ? " with no trailer" : " pulling a flatbed trailer");
  return (
    <figure className="truck-art">
      <svg viewBox="0 0 400 134" role="img" aria-label={name}>
        {big ? (
          <>
            <path d="M14 108V58q0-6 6-8l14-22q3-5 9-5h31v85Z" fill="#E8692C" />
            <path d="M25 54l14-22q2-3 6-3h20v25Z" fill="#DCEBEA" />
            <rect x="78" y="14" width="106" height="88" rx="4" fill="#fff" stroke="#0F5E63" strokeWidth="3" />
            <rect x="14" y="100" width="170" height="10" fill="#22262A" />
          </>
        ) : (
          <>
            <path d="M12 108V80q0-9 10-11l34-6 20-27q4-6 11-6h35q8 0 8 8v38h54v32Z" fill="#E8692C" />
            <path d="M64 63l17-23q2-3 6-3h31v26Z" fill="#DCEBEA" />
            <path d="M93 37v68M130 80h54" stroke="#C9551C" strokeWidth="2" />
            <rect x="12" y="84" width="10" height="8" rx="2" fill="#F2A93B" />
          </>
        )}
        {trailer !== null && (
          <g className="trailer">
            <path d="M150 62h44l12 26h184v12H198l-12-28h-36Z" fill="#0F5E63" />
            <path d="M152 70v12M386 100v10" stroke="#0F5E63" strokeWidth="6" />
            <path d="M212 88V74M260 88V74M308 88V74M356 88V74" stroke="#22262A" strokeWidth="3" />
            {[292, 330].map(wheel)}
          </g>
        )}
        {[46, big ? 156 : 152].map(wheel)}
      </svg>
      <figcaption>Example picture, not your exact truck</figcaption>
    </figure>
  );
}
