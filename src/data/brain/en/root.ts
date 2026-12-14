import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  root: {
    label: "Kien's Brain",
    summary: 'A knowledge map of an embedded software engineer — from transistors to products used by millions.',
    details: `
    <p>I built this map around one question: <em>"What does a seasoned embedded engineer, one who ships products that run reliably in the field, need to know?"</em>. It brings together my project experience, books, datasheets and lessons from the people who came before me.</p>
    <p>The map goes bottom-up: <strong>hardware → peripherals → RTOS/Linux → storage & security → code → connectivity → architecture → debugging → tools → professional skills</strong>.</p>
    <ul>
      <li>Click a node to see its details and open its children; click again to collapse it.</li>
      <li>The number next to a node is how many children it has.</li>
      <li>Drag to move, scroll or pinch to zoom; search ignores diacritics.</li>
    </ul>`,
  },
};

export default en;
