
function StartScreen({ onPlay }) {
  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-[#090909] bg-cover bg-center flex items-center justify-center"
      style={{
        backgroundImage: "url('/sprites/background.jpeg')",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/75" />

      {/* Atmospheric glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(127,29,29,0.2),transparent_65%)]" />

      {/* Main content */}
      <main className="relative z-10 flex flex-col items-center text-center px-6">

        <p className="text-red-500 uppercase tracking-[0.5em] text-xs md:text-sm mb-5">
          Enter the cursed arena
        </p>

        <h1 className="text-6xl sm:text-7xl md:text-9xl font-black tracking-tight text-stone-100">
          BOSS<span className="text-red-700">FORGE</span>
        </h1>

        <h2 className="mt-3 text-lg sm:text-2xl tracking-[0.45em] text-red-500 uppercase">
          Bloodbound
        </h2>

        <div className="w-32 h-px bg-red-800 my-10" />

        <p className="max-w-lg text-stone-400 text-sm md:text-base leading-relaxed">
          Face the ancient horrors of the volcanic fortress.
          Survive the hunt, collect blood essence and forge
          your power.
        </p>

        <button
          onClick={onPlay}
          className="mt-12 px-12 py-4 bg-red-900 hover:bg-red-700 border border-red-600 text-white font-bold tracking-[0.2em] uppercase transition-all duration-200 hover:scale-105 hover:shadow-[0_0_30px_rgba(220,38,38,0.35)]"
        >
          Play Game
        </button>

        {/* Controls */}
        <div className="mt-16 flex flex-wrap justify-center gap-x-10 gap-y-5 text-stone-400 text-xs sm:text-sm">

          <div>
            <span className="text-red-500 font-bold">WASD</span>
            <p className="mt-1">Move</p>
          </div>

          <div>
            <span className="text-red-500 font-bold">MOUSE</span>
            <p className="mt-1">Aim & Shoot</p>
          </div>

          <div>
            <span className="text-red-500 font-bold">SPACE</span>
            <p className="mt-1">Dash</p>
          </div>

        </div>

        <p className="mt-16 text-[10px] tracking-[0.3em] text-stone-600 uppercase">
          A battle forged in blood
        </p>

      </main>
    </div>
  );
}

export default StartScreen;
