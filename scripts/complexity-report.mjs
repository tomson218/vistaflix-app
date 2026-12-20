// Turns the cyclomatic complexity measured by the backend build (CA1502, SARIF log) and by ESLint (`complexity`
// rule, JSON output) into one Markdown report. Run through scripts/complexity-report.sh, which produces both inputs.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
// The frontend's own TypeScript, to find which function each ESLint warning is about.
const ts = createRequire(join(ROOT, 'frontend', 'package.json'))('typescript');
const OUTPUT_DIR = join(ROOT, 'complexity');
// Each side's limit, above which the build fails, and the point from which a function is flagged as close to it.
// Keep in step with backend/CodeMetricsConfig.txt and frontend/eslint.config.js.
const BACKEND_LIMITS = { high: 5, max: 6 };
const FRONTEND_LIMITS = { high: 11, max: 15 };
const TOP_COUNT = 15;
const BUCKETS = [
	{ label: '1', min: 1, max: 1 },
	{ label: '2–4', min: 2, max: 4 },
	{ label: '5–6', min: 5, max: 6 },
	{ label: '7–10', min: 7, max: 10 },
	{ label: '11–15', min: 11, max: 15 },
	{ label: 'over 15', min: 16, max: Infinity },
];

const toRepoPath = absolutePath => relative(ROOT, absolutePath).split(sep).join('/');

// CA1502 names the method in its message: "'ReconcileAsync' has a cyclomatic complexity of '9'. ...".
const readBackend = () => {
	const sarif = JSON.parse(readFileSync(join(OUTPUT_DIR, 'backend.sarif'), 'utf8'));
	const results = sarif.runs.flatMap(run => run.results).filter(result => result.ruleId === 'CA1502');

	const functions = results.map(result => {
		const location = result.locations[0].physicalLocation;
		const [, name, complexity] = result.message.text.match(/^'(.+?)' has a cyclomatic complexity of '(\d+)'/);

		return {
			name,
			complexity: Number(complexity),
			file: toRepoPath(fileURLToPath(location.artifactLocation.uri)),
			line: location.region.startLine,
		};
	});

	// A partial class can report the same method twice.
	return [...new Map(functions.map(fn => [`${fn.file}:${fn.line}:${fn.name}`, fn])).values()];
};

const isTestFile = path => /\.test\.tsx?$/.test(path) || path.includes('/src/test/');

const MAX_CALLEE_LENGTH = 40;

// What a function is called in the code: the const, property or method it is assigned to, or, for a callback,
// the call it is passed to, e.g. "callback of axiosInstance.interceptors.response.use".
const functionName = (fn, sourceFile) => {
	const { parent } = fn;
	const hasOwnName = fn.name !== undefined;
	const isAssigned = ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent);
	const isCallback = ts.isCallExpression(parent);

	if (hasOwnName) return fn.name.getText(sourceFile);
	if (isAssigned) return parent.name.getText(sourceFile);
	if (isCallback) return `callback of ${parent.expression.getText(sourceFile).replace(/\s+/g, '').slice(0, MAX_CALLEE_LENGTH)}`;
	return '(anonymous)';
};

// ESLint names only declared functions ("Function 'clamp' has a complexity of 3.") and points at the arrow of
// arrow functions, so the name comes from the innermost function around the reported position.
const nameAt = (sourceFile, line, column) => {
	const position = sourceFile.getPositionOfLineAndCharacter(line - 1, column - 1);
	let innermost;

	const visit = node => {
		const containsPosition = node.getStart(sourceFile) <= position && position < node.getEnd();

		if (!containsPosition) return;
		if (ts.isFunctionLike(node)) innermost = node;
		ts.forEachChild(node, visit);
	};
	visit(sourceFile);

	return innermost ? functionName(innermost, sourceFile) : '(anonymous)';
};

const readFrontend = () => {
	const files = JSON.parse(readFileSync(join(OUTPUT_DIR, 'frontend.json'), 'utf8'));

	return files
		.filter(file => !isTestFile(toRepoPath(file.filePath)))
		.flatMap(file => {
			const sourceFile = ts.createSourceFile(file.filePath, readFileSync(file.filePath, 'utf8'), ts.ScriptTarget.Latest, true);

			return file.messages
				.filter(message => message.ruleId === 'complexity')
				.map(message => {
					const [, declaredName, complexity] = message.message.match(/(?:'(.+?)' )?has a complexity of (\d+)/);

					return {
						name: declaredName ?? nameAt(sourceFile, message.line, message.column),
						complexity: Number(complexity),
						file: toRepoPath(file.filePath),
						line: message.line,
					};
				});
		});
};

const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;

const summarize = (functions, limits) => {
	const complexities = functions.map(fn => fn.complexity);

	return {
		count: functions.length,
		average: average(complexities).toFixed(2),
		max: Math.max(...complexities),
		high: functions.filter(fn => fn.complexity >= limits.high && fn.complexity <= limits.max).length,
		overLimit: functions.filter(fn => fn.complexity > limits.max).length,
	};
};

const distribution = functions =>
	BUCKETS.map(bucket => functions.filter(fn => fn.complexity >= bucket.min && fn.complexity <= bucket.max).length);

// Links are relative to complexity/report.md.
const link = fn => `[${fn.file}:${fn.line}](../${fn.file}#L${fn.line})`;

const rating = (complexity, limits) => {
	if (complexity > limits.max) return 'over the limit';
	if (complexity >= limits.high) return 'close to the limit';
	return 'ok';
};

const topTable = (functions, limits) =>
	[
		'| Complexity | Function | Where | Rating |',
		'| ---: | --- | --- | --- |',
		...[...functions]
			.sort((a, b) => b.complexity - a.complexity || a.file.localeCompare(b.file))
			.slice(0, TOP_COUNT)
			.map(fn => `| ${fn.complexity} | \`${fn.name}\` | ${link(fn)} | ${rating(fn.complexity, limits)} |`),
	].join('\n');

const backend = readBackend();
const frontend = readFrontend();
const sides = [
	{ title: 'Backend (C#)', functions: backend, limits: BACKEND_LIMITS, note: 'Methods with complexity 1 (no branches) are not reported by CA1502, so they are not counted.' },
	{ title: 'Frontend (TypeScript)', functions: frontend, limits: FRONTEND_LIMITS, note: 'Every function in frontend/src, tests excluded.' },
];
const summaries = sides.map(side => summarize(side.functions, side.limits));

const report = `# Cyclomatic complexity report

Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC by \`scripts/complexity-report.sh\`.

Cyclomatic complexity counts the independent paths through a function: 1, plus 1 for each \`if\`, loop, \`case\`, \`catch\`, \`&&\`, \`||\`, \`??\`, \`?.\` and \`? :\`. The build fails above each side's limit (CA1502 in the backend, ESLint \`complexity\` in the frontend):

| | Limit | Close to the limit |
| --- | ---: | ---: |
${sides.map(side => `| ${side.title} | ${side.limits.max} | ${side.limits.high}–${side.limits.max} |`).join('\n')}

## Summary

| | Functions | Average | Highest | Close to the limit | Over the limit |
| --- | ---: | ---: | ---: | ---: | ---: |
${sides.map((side, index) => `| ${side.title} | ${summaries[index].count} | ${summaries[index].average} | ${summaries[index].max} | ${summaries[index].high} | ${summaries[index].overLimit} |`).join('\n')}

## Distribution

| Complexity | ${sides.map(side => side.title).join(' | ')} |
| --- | ${sides.map(() => '---:').join(' | ')} |
${BUCKETS.map((bucket, bucketIndex) => `| ${bucket.label} | ${sides.map(side => distribution(side.functions)[bucketIndex]).join(' | ')} |`).join('\n')}

${sides.map(side => `## ${side.title}: the ${TOP_COUNT} most complex

${side.note}

${topTable(side.functions, side.limits)}`).join('\n\n')}
`;

writeFileSync(join(OUTPUT_DIR, 'report.md'), report);

for (const [index, side] of sides.entries()) {
	const { count, average: mean, max, high, overLimit } = summaries[index];
	console.log(`${side.title}: ${count} functions, average ${mean}, highest ${max}, close to the limit ${high}, over the limit ${overLimit}`);
}
console.log(`Report: ${toRepoPath(join(OUTPUT_DIR, 'report.md'))}`);
