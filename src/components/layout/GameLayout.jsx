/**
 * Tata letak layar penuh tanpa sidebar — seluruh layar menjadi panggung papan permainan
 * dengan HUD melayang di pojok-pojok dan tengah bawah.
 */
export default function GameLayout({ board, isShaking = false }) {
  return (
    <div
      className={`relative h-screen w-screen overflow-hidden bg-[#101B1B] text-[#F8FAF8] ${
        isShaking ? 'animate-screen-shake' : ''
      }`}
    >
      <main className="relative h-full w-full overflow-hidden">{board}</main>
    </div>
  );
}
