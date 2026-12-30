function GameOverlay({gameState,finalTime,onRestart}) {
    if (gameState ==="playing") return null; 

    return ( 
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/75 text-white"> 
      {gameState === "won" ? (
            <>
                <h1 className="text-4xl font-extrabold tracking-widest text-red-400">
                    YOU WONNN!!!
                </h1>

                <p className="mt-4 text-lg text-gray-300">
                    Boss Defeated
                </p>

                {finalTime !== null && (
                    <p className="mt-2 text-lg font-semibold text-red-300">
                        Completion Time: {String(Math.floor(finalTime / 60)).padStart(2, "0")}:
                        {String(Math.floor(finalTime % 60)).padStart(2, "0")}
                    </p>
                )}
            </>
        ) : (
            <>
            <h1 className="text-4xl font-extrabold tracking-widest text-red-500">
                        GAME OVER
                    </h1>
                    <p className="mt-4 text-lg text-gray-300">
                        You were defeated.
                    </p>
            </>
        )} 
        <button
                onClick={onRestart}
                className="mt-8 cursor-pointer rounded-lg bg-red-600 px-8 py-3 font-bold tracking-wide transition hover:bg-red-500"
            >
                PLAY AGAIN
            </button>
        </div>
    )
}

export default GameOverlay;