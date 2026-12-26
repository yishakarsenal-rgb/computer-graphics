import chapter1 from './chapter1.json';
import chapter2 from './chapter2.json';
import chapter3 from './chapter3.json';
import chapter4 from './chapter4.json';
import chapter5 from './chapter5.json';
import chapter6 from './chapter6.json';
import labManual from './labManual.json';

export const CHAPTERS = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6];
export const LAB_MANUAL = labManual;
export const ALL_QUESTIONS = CHAPTERS.flatMap((ch) => ch.questions);
