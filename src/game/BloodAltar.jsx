function BloodAltar({ essenceCount, onChoose }) {
    const upgrades = [
        {
            id: "bloodlust",
            name: "Bloodlust",
            description: "Restores 5 HP whenever you kill an enemy.",
        },
        {
            id: "overdrive",
            name: "Overdrive",
            description: "Increases projectile firing speed by 20%."
        },
        {
            id: "piercing",
            name: "Piercing Soul",
            description: "Projectiles pass through enemies."
        }
    ];

    return (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80">
            <div className="w-[650px] rounded-xl border border-red-900 bg-[#15131a] p-8 text-white shadow-2xl">

                <h1 className="mb-2 text-center text-3xl font-bold text-red-500">
                    THE BLOOD ALTAR
                </h1>

                <p className="mb-6 text-center text-gray-400">
                    Choose an offering. Your power grows.
                </p>

                <div className="mb-6 text-center text-red-300">
                    Blood Essence: {essenceCount}
                </div>

                <div className="grid grid-cols-3 gap-4">
                    {upgrades.map((upgrade) => (
                        <button
                            key={upgrade.id}
                            onClick={() => onChoose(upgrade.id)}
                            className="rounded-lg border border-red-900 bg-[#211a24] p-4 text-left transition hover:border-red-500 hover:bg-[#30202b]"
                        >
                            <h2 className="mb-3 font-bold text-red-400">
                                {upgrade.name}
                            </h2>

                            <p className="mb-5 text-sm text-gray-300">
                                {upgrade.description}
                            </p>

                            <p className="text-xs font-semibold text-red-300">
                                COST: 3 ESSENCE
                            </p>
                        </button>
                    ))}
                </div>

            </div>
        </div>
    );
}

export default BloodAltar;