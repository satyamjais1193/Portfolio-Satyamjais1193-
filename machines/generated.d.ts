export type Mounted = { set: (value: number) => void; destroy: () => void };
export type Scene = Mounted & {
  show: (layer: number) => void;
  /** Where each layer's label sits when apart, as fractions of the frame. */
  anchors: [number, number][];
};
export type Figure<M extends Mounted = Mounted> = {
  name: string;
  range: [number, number, number];
  mount: (
    els: { stage: Element; svg: SVGSVGElement; read: { textContent: string | null } },
    value: number,
  ) => M;
};
export const HL: { inject: (root: Document) => void };
export const hero: Figure;
export const tripmate: Figure<Scene>;
export const tubetutor: Figure<Scene>;
export const verity: Figure<Scene>;
export const interviewprepai: Figure<Scene>;
export const educonnect: Figure<Scene>;
export const eventora: Figure<Scene>;
