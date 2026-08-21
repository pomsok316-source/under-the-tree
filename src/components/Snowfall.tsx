const FLAKE_COUNT = 45;

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const flakes = Array.from({ length: FLAKE_COUNT }, (_, id) => ({
  id,
  left: pseudoRandom(id * 12.9898) * 100,
  delay: pseudoRandom(id * 78.233) * 12,
  duration: 9 + pseudoRandom(id * 37.719) * 10,
  size: 0.3 + pseudoRandom(id * 93.989) * 0.7,
  drift: pseudoRandom(id * 15.716) * 50 - 25,
}));

export default function Snowfall() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="animate-snowfall absolute top-[-10%] rounded-full bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.8)]"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}rem`,
            height: `${flake.size}rem`,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
            ["--drift" as string]: `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
