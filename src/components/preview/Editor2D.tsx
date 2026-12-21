import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

import { useConfiguratorStore } from "../store/configuratorStore";

import {
    SECTION_LABELS,
    type CanopySection,
    type Artwork,
    type TextElement,
} from "../types/configurator";

import {
    MousePointer2,
    Palette,
    Trash2,
} from "lucide-react";

interface PanelProps {
    id: CanopySection;
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    selected: boolean;
    onSelect: (section: CanopySection) => void;
}

function CanopyPanel({
    id,
    x,
    y,
    width,
    height,
    fill,
    selected,
    onSelect,
}: PanelProps) {
    return (
        <g
            role="button"
            tabIndex={0}
            aria-label={`Select ${SECTION_LABELS[id]}`}
            aria-pressed={selected}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(id);
                }
            }}
            style={{ cursor: "pointer" }}
        >
            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={5}
                fill={fill}
                stroke={selected ? "#079B78" : "#9CA3AF"}
                strokeWidth={selected ? 4 : 1.5}
                className="canopy-panel-shape"
            />

            <text
                x={x + width / 2}
                y={y + height / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#263238"
                fontSize="19"
                fontWeight={selected ? "700" : "500"}
                pointerEvents="none"
            >
                {SECTION_LABELS[id]}
            </text>

            {selected && (
                <circle
                    cx={x + width - 13}
                    cy={y + 13}
                    r={5}
                    fill="#079B78"
                    pointerEvents="none"
                />
            )}
        </g>
    );
}

type InteractionMode = "drag" | "resize" | "rotate";
type EditableObject = Artwork | TextElement;
type ObjectType = "artwork" | "text";

interface Interaction {
    id: string;
    objectType: ObjectType;
    mode: InteractionMode;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    initialWidth: number;
    initialHeight: number;
    initialRotation: number;
    initialFontSize: number;
    startDistance: number;
    startAngle: number;
}

const colorPalette = [
    "#FFFFFF",
    "#17191C",
    "#079B78",
    "#263F63",
    "#2456B8",
    "#E52B2B",
    "#F47B20",
    "#F3C623",
    "#6541C8",
];

const getSectionAtPoint = (
    x: number,
    y: number
): CanopySection | null => {
    const panels: Record<
        CanopySection,
        { x: number; y: number; width: number; height: number }
    > = {
        back: { x: 210, y: 25, width: 380, height: 145 },
        left: { x: 25, y: 190, width: 170, height: 190 },
        roof: { x: 210, y: 190, width: 380, height: 190 },
        right: { x: 605, y: 190, width: 170, height: 190 },
        front: { x: 210, y: 400, width: 380, height: 145 },
    };

    for (const section of Object.keys(panels) as CanopySection[]) {
        const panel = panels[section];
        if (
            x >= panel.x &&
            x <= panel.x + panel.width &&
            y >= panel.y &&
            y <= panel.y + panel.height
        ) {
            return section;
        }
    }

    return null;
};

export default function Editor2D() {
    const svgRef = useRef<SVGSVGElement>(null);
    const interactionRef = useRef<Interaction | null>(null);

    const sectionColors = useConfiguratorStore((state) => state.sectionColors);
    const selectedSection = useConfiguratorStore((state) => state.selectedSection);
    const artworks = useConfiguratorStore((state) => state.artworks);
    const selectedArtworkId = useConfiguratorStore((state) => state.selectedArtworkId);
    const textElements = useConfiguratorStore((state) => state.textElements);
    const selectedTextId = useConfiguratorStore((state) => state.selectedTextId);

    const selectSection = useConfiguratorStore((state) => state.selectSection);
    const setSectionColor = useConfiguratorStore((state) => state.setSectionColor);
    const selectArtwork = useConfiguratorStore((state) => state.selectArtwork);
    const updateArtwork = useConfiguratorStore((state) => state.updateArtwork);
    const removeArtwork = useConfiguratorStore((state) => state.removeArtwork);
    const selectText = useConfiguratorStore((state) => state.selectText);
    const updateText = useConfiguratorStore((state) => state.updateText);
    const removeText = useConfiguratorStore((state) => state.removeText);

    const selectedColor = sectionColors[selectedSection];

    const selectedArtwork = artworks.find((item) => item.id === selectedArtworkId);
    const selectedText = textElements.find((item) => item.id === selectedTextId);

    const getSvgPoint = (clientX: number, clientY: number) => {
        const svg = svgRef.current;
        if (!svg) return null;

        const point = svg.createSVGPoint();
        point.x = clientX;
        point.y = clientY;

        const matrix = svg.getScreenCTM();
        if (!matrix) return null;

        return point.matrixTransform(matrix.inverse());
    };

    const startInteraction = (
        event: ReactPointerEvent<SVGElement>,
        item: EditableObject,
        mode: InteractionMode,
        objectType: ObjectType
    ) => {
        event.preventDefault();
        event.stopPropagation();

        const point = getSvgPoint(event.clientX, event.clientY);
        if (!point) return;

        if (objectType === "text") {
            selectText(item.id);
        } else {
            selectArtwork(item.id);
        }

        const startDistance = Math.max(
            1,
            Math.hypot(point.x - item.x, point.y - item.y)
        );

        const startAngle =
            Math.atan2(point.y - item.y, point.x - item.x) * (180 / Math.PI);

        interactionRef.current = {
            id: item.id,
            objectType,
            mode,
            startX: point.x,
            startY: point.y,
            initialX: item.x,
            initialY: item.y,
            initialWidth: item.width,
            initialHeight: item.height,
            initialRotation: item.rotation,
            initialFontSize: objectType === "text" ? (item as TextElement).fontSize : 0,
            startDistance,
            startAngle,
        };
    };

    useEffect(() => {
        const handlePointerMove = (event: PointerEvent) => {
            const interaction = interactionRef.current;
            if (!interaction) return;

            const point = getSvgPoint(event.clientX, event.clientY);
            if (!point) return;

            const {
                id,
                objectType,
                mode,
                startX,
                startY,
                initialX,
                initialY,
                initialWidth,
                initialHeight,
                initialRotation,
                initialFontSize,
                startDistance,
                startAngle,
            } = interaction;

            const updatePosition =
                objectType === "text" ? updateText : updateArtwork;

            if (mode === "drag") {
                const newX = initialX + point.x - startX;
                const newY = initialY + point.y - startY;
                const newSection = getSectionAtPoint(newX, newY);

                updatePosition(id, {
                    x: newX,
                    y: newY,
                    ...(newSection ? { section: newSection } : {}),
                });
            }

            if (mode === "resize") {
                const currentDistance = Math.max(
                    1,
                    Math.hypot(point.x - initialX, point.y - initialY)
                );

                const scale = Math.max(
                    0.2,
                    Math.min(4, currentDistance / startDistance)
                );

                if (objectType === "text") {
                    updateText(id, {
                        width: Math.max(30, initialWidth * scale),
                        height: Math.max(20, initialHeight * scale),
                        fontSize: Math.max(8, Math.min(160, initialFontSize * scale)),
                    });
                } else {
                    updateArtwork(id, {
                        width: Math.max(20, initialWidth * scale),
                        height: Math.max(20, initialHeight * scale),
                    });
                }
            }

            if (mode === "rotate") {
                const currentAngle =
                    Math.atan2(point.y - initialY, point.x - initialX) *
                    (180 / Math.PI);

                updatePosition(id, {
                    rotation: initialRotation + currentAngle - startAngle,
                });
            }
        };

        const handlePointerUp = () => {
            interactionRef.current = null;
        };

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
        window.addEventListener("pointercancel", handlePointerUp);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", handlePointerUp);
            window.removeEventListener("pointercancel", handlePointerUp);
        };
    }, [updateArtwork, updateText]);

    const renderArtwork = (artwork: Artwork) => {
        const isSelected = selectedArtworkId === artwork.id;
        const left = artwork.x - artwork.width / 2;
        const top = artwork.y - artwork.height / 2;
        const right = artwork.x + artwork.width / 2;
        const bottom = artwork.y + artwork.height / 2;
        const handleSize = 7;

        return (
            <g
                key={artwork.id}
                transform={`rotate(${artwork.rotation} ${artwork.x} ${artwork.y})`}
            >
                <image
                    href={artwork.src}
                    x={left}
                    y={top}
                    width={artwork.width}
                    height={artwork.height}
                    preserveAspectRatio="xMidYMid meet"
                    style={{
                        cursor: isSelected ? "move" : "pointer",
                        userSelect: "none",
                    }}
                    onPointerDown={(event) =>
                        startInteraction(event, artwork, "drag", "artwork")
                    }
                />

                {isSelected && (
                    <>
                        <rect
                            x={left}
                            y={top}
                            width={artwork.width}
                            height={artwork.height}
                            fill="none"
                            stroke="#079B78"
                            strokeWidth={2}
                            strokeDasharray="5 3"
                            pointerEvents="none"
                        />

                        <line
                            x1={artwork.x}
                            y1={top}
                            x2={artwork.x}
                            y2={top - 27}
                            stroke="#079B78"
                            strokeWidth={1.5}
                            pointerEvents="none"
                        />

                        <circle
                            cx={artwork.x}
                            cy={top - 27}
                            r={10}
                            fill="#079B78"
                            stroke="#ffffff"
                            strokeWidth={2}
                            style={{ cursor: "grab" }}
                            onPointerDown={(event) =>
                                startInteraction(event, artwork, "rotate", "artwork")
                            }
                        />

                        <g
                            transform={`translate(${artwork.x}, ${top - 27})`}
                            pointerEvents="none"
                        >
                            <path
                                d="M -4 -3 A 5 5 0 1 1 -3 4 M -4 -3 L -4 1 M -4 -3 L 0 -3"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth={1.5}
                                strokeLinecap="round"
                            />
                        </g>

                        {[
                            [left, top],
                            [right, top],
                            [left, bottom],
                            [right, bottom],
                        ].map(([x, y], index) => (
                            <rect
                                key={index}
                                x={x - handleSize / 2}
                                y={y - handleSize / 2}
                                width={handleSize}
                                height={handleSize}
                                rx={2}
                                fill="#ffffff"
                                stroke="#079B78"
                                strokeWidth={2}
                                style={{ cursor: "nwse-resize" }}
                                onPointerDown={(event) =>
                                    startInteraction(event, artwork, "resize", "artwork")
                                }
                            />
                        ))}
                    </>
                )}
            </g>
        );
    };

    const renderText = (item: TextElement) => {
        const isSelected = selectedTextId === item.id;
        const left = item.x - item.width / 2;
        const top = item.y - item.height / 2;
        const right = item.x + item.width / 2;
        const bottom = item.y + item.height / 2;
        const handleSize = 8;

        const textX =
            item.alignment === "left"
                ? left + 8
                : item.alignment === "right"
                    ? right - 8
                    : item.x;

        const textAnchor =
            item.alignment === "left"
                ? "start"
                : item.alignment === "right"
                    ? "end"
                    : "middle";

        return (
            <g
                key={item.id}
                transform={`rotate(${item.rotation} ${item.x} ${item.y})`}
            >
                <text
                    x={textX}
                    y={item.y}
                    textAnchor={textAnchor}
                    dominantBaseline="middle"
                    fontFamily={item.fontFamily}
                    fontSize={item.fontSize}
                    fontWeight={item.fontWeight}
                    fill={item.fill}
                    textLength={Math.max(10, item.width - 16)}
                    lengthAdjust="spacingAndGlyphs"
                    style={{ cursor: isSelected ? "move" : "pointer", userSelect: "none" }}
                    onPointerDown={(event) =>
                        startInteraction(event, item, "drag", "text")
                    }
                >
                    {item.text}
                </text>

                {isSelected && (
                    <>
                        <rect
                            x={left}
                            y={top}
                            width={item.width}
                            height={item.height}
                            fill="none"
                            stroke="#079B78"
                            strokeWidth={2}
                            strokeDasharray="5 3"
                            pointerEvents="none"
                        />

                        <line
                            x1={item.x}
                            y1={top}
                            x2={item.x}
                            y2={top - 27}
                            stroke="#079B78"
                            strokeWidth={1.5}
                            pointerEvents="none"
                        />

                        <circle
                            cx={item.x}
                            cy={top - 27}
                            r={10}
                            fill="#079B78"
                            stroke="#ffffff"
                            strokeWidth={2}
                            style={{ cursor: "grab" }}
                            onPointerDown={(event) =>
                                startInteraction(event, item, "rotate", "text")
                            }
                        />

                        {[
                            [left, top],
                            [right, top],
                            [left, bottom],
                            [right, bottom],
                        ].map(([x, y], index) => (
                            <rect
                                key={index}
                                x={x - handleSize / 2}
                                y={y - handleSize / 2}
                                width={handleSize}
                                height={handleSize}
                                rx={2}
                                fill="#ffffff"
                                stroke="#079B78"
                                strokeWidth={2}
                                style={{ cursor: "nwse-resize" }}
                                onPointerDown={(event) =>
                                    startInteraction(event, item, "resize", "text")
                                }
                            />
                        ))}
                    </>
                )}
            </g>
        );
    };

    return (
        <div className="editor-2d-stage">
            <div className="editor-2d-header">
                <div>
                    <h3>2D Design Editor</h3>
                    <p>Select a section and position your artwork or text.</p>
                </div>

                <div className="editor-2d-instruction">
                    <MousePointer2 size={16} />
                    Drag · Resize · Rotate
                </div>
            </div>

            <div className="editor-2d-workspace">
                <div className="canopy-svg-container">
                    <svg
                        ref={svgRef}
                        viewBox="0 0 800 600"
                        className="canopy-svg"
                        xmlns="http://www.w3.org/2000/svg"
                        role="group"
                        aria-label="Interactive 2D canopy layout"
                    >
                        <CanopyPanel
                            id="back"
                            x={210}
                            y={25}
                            width={380}
                            height={145}
                            fill={sectionColors.back}
                            selected={selectedSection === "back"}
                            onSelect={selectSection}
                        />

                        <CanopyPanel
                            id="left"
                            x={25}
                            y={190}
                            width={170}
                            height={190}
                            fill={sectionColors.left}
                            selected={selectedSection === "left"}
                            onSelect={selectSection}
                        />

                        <CanopyPanel
                            id="roof"
                            x={210}
                            y={190}
                            width={380}
                            height={190}
                            fill={sectionColors.roof}
                            selected={selectedSection === "roof"}
                            onSelect={selectSection}
                        />

                        <CanopyPanel
                            id="right"
                            x={605}
                            y={190}
                            width={170}
                            height={190}
                            fill={sectionColors.right}
                            selected={selectedSection === "right"}
                            onSelect={selectSection}
                        />

                        <CanopyPanel
                            id="front"
                            x={210}
                            y={400}
                            width={380}
                            height={145}
                            fill={sectionColors.front}
                            selected={selectedSection === "front"}
                            onSelect={selectSection}
                        />

                        {/* Images and text are rendered globally, not filtered by selected panel. */}
                        {artworks.map(renderArtwork)}
                        {textElements.map(renderText)}
                    </svg>
                </div>
            </div>

            {selectedArtwork && (
                <div className="artwork-selection-toolbar">
                    <div className="artwork-selection-info">
                        <strong>{selectedArtwork.name}</strong>
                        <span>
                            {Math.round(selectedArtwork.width)} ×{" "}
                            {Math.round(selectedArtwork.height)} px
                            {" · "}
                            {Math.round(selectedArtwork.rotation)}°
                        </span>
                    </div>

                    <button
                        type="button"
                        className="artwork-delete-button"
                        onClick={() => removeArtwork(selectedArtwork.id)}
                    >
                        <Trash2 size={16} />
                        Delete artwork
                    </button>
                </div>
            )}

            {selectedText && (
                <div className="artwork-selection-toolbar">
                    <div className="artwork-selection-info">
                        <strong>{selectedText.text || "Text"}</strong>
                        <span>
                            {Math.round(selectedText.width)} ×{" "}
                            {Math.round(selectedText.height)} px
                            {" · "}
                            {Math.round(selectedText.rotation)}°
                        </span>
                    </div>

                    <button
                        type="button"
                        className="artwork-delete-button"
                        onClick={() => removeText(selectedText.id)}
                    >
                        <Trash2 size={16} />
                        Delete text
                    </button>
                </div>
            )}

            <div className="editor-2d-color-panel">
                <div className="editor-color-heading">
                    <div>
                        <Palette size={19} />
                        <strong>
                            Customize {SECTION_LABELS[selectedSection]}
                        </strong>
                    </div>

                    <span className="selected-color-value">
                        {selectedColor.toUpperCase()}
                    </span>
                </div>

                <div className="editor-color-options">
                    {colorPalette.map((color) => (
                        <button
                            key={color}
                            type="button"
                            title={color}
                            aria-label={`Set ${SECTION_LABELS[selectedSection]} color to ${color}`}
                            aria-pressed={selectedColor === color}
                            className={`editor-color-swatch ${
                                selectedColor === color ? "selected" : ""
                            }`}
                            style={{ backgroundColor: color }}
                            onClick={() =>
                                setSectionColor(selectedSection, color)
                            }
                        />
                    ))}

                    <label
                        className="custom-color-picker"
                        title="Choose custom color"
                    >
                        <span>+</span>
                        <input
                            type="color"
                            value={selectedColor}
                            onChange={(event) =>
                                setSectionColor(selectedSection, event.target.value)
                            }
                        />
                    </label>
                </div>
            </div>
        </div>
    );
}
