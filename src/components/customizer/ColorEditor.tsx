import { Plus } from "lucide-react";

interface ColorEditorProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
}

const colors = [
  "#ffffff",
  "#25282c",
  "#0ba981",
  "#263d61",
  "#2855a8",
  "#df292f",
  "#f47a17",
  "#ffc20e",
  "#5b40b9",
];

export default function ColorEditor({
  selectedColor,
  onColorChange,
}: ColorEditorProps) {
  return (
    <div className="color-editor">

      <h6 className="section-title">Suggested colors</h6>

      <div className="color-palette">

        {colors.map((color) => (
          <button
            key={color}
            className={`color-swatch ${
              selectedColor === color ? "selected" : ""
            }`}
            style={{ backgroundColor: color }}
            onClick={() => onColorChange(color)}
            aria-label={`Select ${color}`}
          />
        ))}

        <button
          className="add-color"
          onClick={() => {
            const input = document.createElement("input");
            input.type = "color";
            input.value = selectedColor;
            input.onchange = () => onColorChange(input.value);
            input.click();
          }}
          aria-label="Choose custom color"
        >
          <Plus size={19} />
        </button>

      </div>

    </div>
  );
}