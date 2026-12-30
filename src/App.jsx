import { useState } from "react";
import BossForgeCanvas from "./game/BossForgeCanvas";
import StartScreen from "./game/StartScreen";

function App() {
  const [started, setStarted] = useState(false);

  return (
    <>
      {!started ? (
        <StartScreen onPlay={() => setStarted(true)} />
      ) : (
<div className="min-h-screen w-full bg-[#25201e] flex items-center justify-center p-4">
          <BossForgeCanvas />
        </div>
      )}
    </>
  );
}

export default App;