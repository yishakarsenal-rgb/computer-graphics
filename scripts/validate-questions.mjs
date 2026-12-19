import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve('src/data');
const seenIds = new Set();
const seenQuestions = new Set();
let totalQuestions = 0;
let errors = 0;

for (let ch = 1; ch <= 5; ch++) {
  const filePath = path.join(dataDir, `chapter${ch}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  const counts = { tf: 0, mcq: 0, fill: 0, calc: 0 };

  if (!Array.isArray(data.questions)) {
    console.error(`chapter${ch}.json: questions is not an array`);
    errors++;
    continue;
  }

  for (const q of data.questions) {
    totalQuestions++;
    if (seenIds.has(q.id)) {
      console.error(`Duplicate ID: ${q.id}`);
      errors++;
    }
    seenIds.add(q.id);

    const normQ = String(q.question || '').trim().toLowerCase();
    if (!normQ || normQ.includes('todo')) {
      console.error(`Empty or placeholder question: ${q.id}`);
      errors++;
    }
    if (seenQuestions.has(normQ)) {
      console.error(`Duplicate question text in ${q.id}: ${q.question}`);
      errors++;
    }
    seenQuestions.add(normQ);

    if (!q.explanation || !q.topic) {
      console.error(`Missing explanation or topic in ${q.id}`);
      errors++;
    }

    counts[q.type] = (counts[q.type] || 0) + 1;

    if (q.type === 'tf') {
      if (typeof q.answer !== 'boolean') {
        console.error(`TF answer not boolean in ${q.id}`);
        errors++;
      }
    } else if (q.type === 'mcq') {
      if (!Array.isArray(q.options) || q.options.length !== 4 || typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3) {
        console.error(`Invalid MCQ options/answer in ${q.id}`);
        errors++;
      }
    } else if (q.type === 'fill') {
      if (!q.answer || !Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length === 0) {
        console.error(`Invalid Fill answer in ${q.id}`);
        errors++;
      }
    } else if (q.type === 'calc') {
      if (!q.answer || !Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length === 0 || !Array.isArray(q.steps) || q.steps.length === 0) {
        console.error(`Invalid Calc answer/steps in ${q.id}`);
        errors++;
      }
    } else {
      console.error(`Unknown question type ${q.type} in ${q.id}`);
      errors++;
    }
  }

  const expected = { tf: 20, mcq: 30, fill: 20, calc: 30 };
  for (const [k, v] of Object.entries(expected)) {
    if (counts[k] !== v) {
      console.error(`chapter${ch}.json: expected ${v} ${k} questions, got ${counts[k]}`);
      errors++;
    }
  }

  console.log(`Chapter ${ch}: ${data.questions.length} questions ->`, counts);
}

console.log(`Total questions: ${totalQuestions}`);
if (totalQuestions !== 500 || errors > 0) {
  console.error(`Validation FAILED with ${errors} errors.`);
  process.exit(1);
}
console.log('Validation PASSED: All 500 questions verified with 0 errors!');
