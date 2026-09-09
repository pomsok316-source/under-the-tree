const STAR_COUNT = 55;

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const stars = Array.from({ length: STAR_COUNT }, (_, id) => ({
  id,
  left: pseudoRandom(id * 19.31) * 100,
  top: pseudoRandom(id * 51.7) * 100,
  size: 1 + pseudoRandom(id * 8.13) * 1.6,
  delay: pseudoRandom(id * 3.71) * 6,
  duration: 2.5 + pseudoRandom(id * 12.9) * 3.5,
}));

export default function Stars() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className="animate-twinkle absolute rounded-full bg-white"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
            boxShadow: "0 0 4px rgba(255,255,255,0.75)",
          }}
        />
      ))}
    </div>
  );
}
