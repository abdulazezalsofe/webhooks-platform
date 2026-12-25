import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import ts from 'typescript';

const root = path.resolve(process.argv[2] ?? 'src');
const violations = [];

async function inspectDirectory(directory, domainRoot) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await inspectDirectory(
        file,
        domainRoot ?? (entry.name === 'domain' ? file : undefined),
      );
    } else if (
      domainRoot &&
      entry.isFile() &&
      /\.[cm]?ts$/.test(entry.name) &&
      !entry.name.endsWith('.test.ts')
    ) {
      const source = ts.createSourceFile(
        file,
        await readFile(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
      function checkSpecifier(node, specifier) {
        const resolved = specifier.startsWith('.')
          ? path.resolve(path.dirname(file), specifier)
          : undefined;
        const relative = resolved && path.relative(domainRoot, resolved);
        if (
          !resolved ||
          relative === '..' ||
          relative?.startsWith(`..${path.sep}`) ||
          path.isAbsolute(relative ?? '')
        ) {
          const line =
            source.getLineAndCharacterOfPosition(node.getStart(source)).line +
            1;
          violations.push(
            `${path.relative(root, file)}:${line} imports ${specifier}`,
          );
        }
      }
      function visit(node) {
        if (
          (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
          node.moduleSpecifier &&
          ts.isStringLiteral(node.moduleSpecifier)
        ) {
          checkSpecifier(node, node.moduleSpecifier.text);
        } else if (
          ts.isImportEqualsDeclaration(node) &&
          ts.isExternalModuleReference(node.moduleReference) &&
          node.moduleReference.expression &&
          ts.isStringLiteral(node.moduleReference.expression)
        ) {
          checkSpecifier(node, node.moduleReference.expression.text);
        } else if (
          ts.isCallExpression(node) &&
          (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
            (ts.isIdentifier(node.expression) &&
              node.expression.text === 'require'))
        ) {
          const argument = node.arguments[0];
          if (argument && ts.isStringLiteral(argument))
            checkSpecifier(node, argument.text);
          else
            violations.push(
              `${path.relative(root, file)} uses a dynamic module reference`,
            );
        } else if (
          ts.isPropertyAccessExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === 'process' &&
          node.name.text === 'env'
        ) {
          violations.push(`${path.relative(root, file)} accesses process.env`);
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
}

await inspectDirectory(root, undefined);
if (violations.length) {
  process.stderr.write(`${violations.join('\n')}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write('Domain boundary check passed.\n');
}
