
import { create } from "zustand";

import type {
    CanopySection,
    SectionColors,
    Artwork,
    TextElement,
} from "../types/configurator";

interface ConfiguratorStore {
    // CANOPY COLORS
    sectionColors: SectionColors;
    selectedSection: CanopySection;

    // ARTWORK
    artworks: Artwork[];
    selectedArtworkId: string | null;

    // TEXT
    textElements: TextElement[];
    selectedTextId: string | null;

    // PRICING OPTIONS
    premiumFabric: boolean;
    additionalSidePanels: number;

    // COLOR ACTIONS
    selectSection: (section: CanopySection) => void;
    setSectionColor: (
        section: CanopySection,
        color: string
    ) => void;
    resetColors: () => void;

    // ARTWORK ACTIONS
    addArtwork: (
        src: string,
        name: string,
        section: CanopySection
    ) => void;

    selectArtwork: (id: string | null) => void;

    updateArtwork: (
        id: string,
        updates: Partial<
            Pick<
                Artwork,
                "x" | "y" | "width" | "height" | "rotation" | "section"
            >
        >
    ) => void;

    removeArtwork: (id: string) => void;

    // TEXT ACTIONS
    addText: (text: string, section: CanopySection) => void;
    selectText: (id: string | null) => void;

    updateText: (
        id: string,
        updates: Partial<Omit<TextElement, "id">>
    ) => void;

    removeText: (id: string) => void;

    // PRICING ACTIONS
    setPremiumFabric: (enabled: boolean) => void;
    setAdditionalSidePanels: (quantity: number) => void;
}

const defaultColors: SectionColors = {
    roof: "#FFFFFF",
    front: "#FFFFFF",
    back: "#FFFFFF",
    left: "#FFFFFF",
    right: "#FFFFFF",
};

const panelPositions: Record<
    CanopySection,
    { x: number; y: number }
> = {
    back: { x: 400, y: 97 },
    left: { x: 110, y: 285 },
    roof: { x: 400, y: 285 },
    right: { x: 690, y: 285 },
    front: { x: 400, y: 472 },
};

export const useConfiguratorStore =
    create<ConfiguratorStore>((set) => ({
        // INITIAL COLORS
        sectionColors: { ...defaultColors },
        selectedSection: "front",

        // INITIAL ARTWORK
        artworks: [],
        selectedArtworkId: null,

        // INITIAL TEXT
        textElements: [],
        selectedTextId: null,

        // INITIAL PRICING
        premiumFabric: false,
        additionalSidePanels: 0,

        // --------------------------------
        // COLOR ACTIONS
        // --------------------------------

        selectSection: (section) =>
            set({
                selectedSection: section,
                selectedArtworkId: null,
                selectedTextId: null,
            }),

        setSectionColor: (section, color) =>
            set((state) => ({
                sectionColors: {
                    ...state.sectionColors,
                    [section]: color,
                },
            })),

        resetColors: () =>
            set({
                sectionColors: { ...defaultColors },
                selectedSection: "front",
                artworks: [],
                selectedArtworkId: null,
                textElements: [],
                selectedTextId: null,

                // Reset pricing options too
                premiumFabric: false,
                additionalSidePanels: 0,
            }),

        // --------------------------------
        // ARTWORK ACTIONS
        // --------------------------------

        addArtwork: (src, name, section) =>
            set((state) => {
                const position = panelPositions[section];

                const newArtwork: Artwork = {
                    id: `artwork-${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2, 7)}`,

                    name,
                    src,
                    section,

                    x: position.x,
                    y: position.y,

                    width: 110,
                    height: 70,

                    rotation: 0,
                };

                return {
                    artworks: [...state.artworks, newArtwork],
                    selectedArtworkId: newArtwork.id,
                    selectedTextId: null,
                };
            }),

        selectArtwork: (id) =>
            set({
                selectedArtworkId: id,
                selectedTextId: null,
            }),

        updateArtwork: (id, updates) =>
            set((state) => ({
                artworks: state.artworks.map((artwork) =>
                    artwork.id === id
                        ? { ...artwork, ...updates }
                        : artwork
                ),
            })),

        removeArtwork: (id) =>
            set((state) => ({
                artworks: state.artworks.filter(
                    (artwork) => artwork.id !== id
                ),

                selectedArtworkId:
                    state.selectedArtworkId === id
                        ? null
                        : state.selectedArtworkId,
            })),

        // --------------------------------
        // TEXT ACTIONS
        // --------------------------------

        addText: (text, section) =>
            set((state) => {
                const position = panelPositions[section];

                const newText: TextElement = {
                    id: `text-${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2, 7)}`,

                    text,
                    section,

                    x: position.x,
                    y: position.y,

                    width: 180,
                    height: 55,

                    rotation: 0,

                    fontFamily: "Arial",
                    fontSize: 30,
                    fontWeight: "700",
                    fill: "#17191C",
                    alignment: "center",
                };

                return {
                    textElements: [...state.textElements, newText],
                    selectedTextId: newText.id,
                    selectedArtworkId: null,
                };
            }),

        selectText: (id) =>
            set({
                selectedTextId: id,
                selectedArtworkId: null,
            }),

        updateText: (id, updates) =>
            set((state) => ({
                textElements: state.textElements.map((item) =>
                    item.id === id
                        ? { ...item, ...updates }
                        : item
                ),
            })),

        removeText: (id) =>
            set((state) => ({
                textElements: state.textElements.filter(
                    (item) => item.id !== id
                ),

                selectedTextId:
                    state.selectedTextId === id
                        ? null
                        : state.selectedTextId,
            })),

        // --------------------------------
        // PRICING ACTIONS
        // --------------------------------

        setPremiumFabric: (enabled) =>
            set({
                premiumFabric: enabled,
            }),

        setAdditionalSidePanels: (quantity) =>
            set({
                additionalSidePanels: Math.max(
                    0,
                    Math.min(4, Math.floor(quantity))
                ),
            }),
    }));
