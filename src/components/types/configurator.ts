
export const CANOPY_SECTIONS = [
  "roof",
  "front",
  "back",
  "left",
  "right",
] as const;

export type CanopySection = (typeof CANOPY_SECTIONS)[number];

export const SECTION_LABELS: Record<CanopySection, string> = {
  roof: "Roof",
  front: "Front Panel",
  back: "Back Panel",
  left: "Left Panel",
  right: "Right Panel",
};

export interface SectionColors {
  roof: string;
  front: string;
  back: string;
  left: string;
  right: string;
}

export interface Artwork {
  id: string;
  name: string;
  src: string;
  section: CanopySection;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export type TextAlignment = "left" | "center" | "right";

export interface TextElement {
  id: string;
  text: string;
  section: CanopySection;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  fill: string;
  alignment: TextAlignment;
}

export interface ConfiguratorConfiguration {
  sectionColors: SectionColors;
  selectedSection: CanopySection;
  artworks: Artwork[];
  textElements: TextElement[];
}
