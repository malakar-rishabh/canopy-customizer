interface PlacementSelectorProps {
  selectedPlacement: string;
  onPlacementChange: (placement: string) => void;
}

const placements = [
  { name: "Front Valance", color: "#0ba981" },
  { name: "Back Valance", color: "#ffffff" },
  { name: "Left Side", color: "#ffffff" },
  { name: "Right Side", color: "#ffffff" },
  { name: "Roof", color: "#0ba981" },
];

export default function PlacementSelector({
  selectedPlacement,
  onPlacementChange,
}: PlacementSelectorProps) {
  return (
    <div className="placement-selector">

      <h6 className="section-title">Placement</h6>

      <div className="placement-grid">

        {placements.map((item) => (
          <button
            key={item.name}
            className={`placement-card ${
              selectedPlacement === item.name ? "selected" : ""
            }`}
            onClick={() => onPlacementChange(item.name)}
          >
            <svg viewBox="0 0 70 65" fill="none">
              <path
                d="M7 23L35 5L63 23"
                stroke="#9ca3af"
                strokeWidth="1.5"
              />

              <path
                d="M7 23H63V33H7V23Z"
                fill={selectedPlacement === item.name ? "#dff7ef" : "#f4f5f6"}
                stroke="#9ca3af"
                strokeWidth="1.2"
              />

              <path
                d="M11 33V59M59 33V59"
                stroke="#555b61"
                strokeWidth="2"
              />

              <path
                d="M7 23H63V33H7V23Z"
                fill={item.name === "Roof" ? item.color : "none"}
                opacity={selectedPlacement === item.name ? 0.7 : 0}
              />

              {item.name === "Front Valance" && (
                <path
                  d="M7 23H63V33H7V23Z"
                  fill={item.color}
                />
              )}
            </svg>

            <span>{item.name}</span>
          </button>
        ))}

      </div>

    </div>
  );
}