import { Project, Node } from "ts-morph";
import * as fs from "fs";
import * as path from "path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "raw_project_data.json");

const project = new Project({
  tsConfigFilePath: path.join(ROOT, "tsconfig.json"),
  compilerOptions: { skipLibCheck: true, noEmit: true },
});

function safeType(node: Node) {
  try {
    return (node as any).getTypeNode?.()?.getText() ?? node.getType().getText(node);
  } catch {
    return "unknown";
  }
}

function extractDecoratorsRaw(node: Node) {
  if (!("getDecorators" in node)) return [];
  return (node as any).getDecorators().map((d: any) => ({
    name: d.getName(),
    args: d.getArguments().map((a: any) => a.getText()),
  }));
}

const rawFiles: Record<string, any> = {};

for (const sf of project.getSourceFiles()) {
  const fp = sf.getFilePath();
  if (fp.includes("node_modules") || /\.(test|spec)\./.test(fp)) continue;

  const rel = path.relative(ROOT, fp).replace(/\\/g, "/");
  const symbols: any[] = [];

  // Functions
  for (const fn of sf.getFunctions()) {
    symbols.push({
      kind: "function",
      name: fn.getName() ?? "anonymous",
      exported: fn.isExported(),
      async: fn.isAsync(),
      params: fn.getParameters().map(p => ({ name: p.getName(), type: safeType(p) })),
      returns: safeType(fn),
      doc: fn.getJsDocs()[0]?.getDescription()?.trim().split("\n")[0] ?? null,
      decorators: extractDecoratorsRaw(fn),
    });
  }

  // Classes
  for (const cls of sf.getClasses()) {
    symbols.push({
      kind: "class",
      name: cls.getName() ?? "anonymous",
      exported: cls.isExported(),
      extends: cls.getExtends()?.getExpression().getText() ?? null,
      implements: cls.getImplements().map(i => i.getExpression().getText()),
      decorators: extractDecoratorsRaw(cls),
      methods: cls.getMethods().map(m => ({
        name: m.getName(),
        scope: m.getScope() ?? "public",
        async: m.isAsync(),
        params: m.getParameters().map(p => ({ name: p.getName(), type: safeType(p) })),
        returns: safeType(m),
        doc: m.getJsDocs()[0]?.getDescription()?.trim().split("\n")[0] ?? null,
        decorators: extractDecoratorsRaw(m),
      })),
      properties: cls.getProperties().map(p => ({
        name: p.getName(),
        type: safeType(p),
        scope: p.getScope() ?? "public",
        decorators: extractDecoratorsRaw(p),
      })),
    });
  }

  // Interfaces
  for (const iface of sf.getInterfaces()) {
    symbols.push({
      kind: "interface",
      name: iface.getName(),
      exported: iface.isExported(),
      extends: iface.getExtends().map(e => e.getExpression().getText()),
      members: iface.getProperties().map(p => ({
        name: p.getName(),
        type: safeType(p),
        optional: p.hasQuestionToken(),
      })),
    });
  }

  // Type Aliases
  for (const ta of sf.getTypeAliases()) {
    symbols.push({
      kind: "type",
      name: ta.getName(),
      exported: ta.isExported(),
      definition: safeType(ta),
    });
  }

  // Enums
  for (const en of sf.getEnums()) {
    symbols.push({
      kind: "enum",
      name: en.getName(),
      exported: en.isExported(),
      members: en.getMembers().map(m => m.getName()),
    });
  }

  // Variables
  for (const stmt of sf.getVariableStatements()) {
    for (const decl of stmt.getDeclarations()) {
      symbols.push({
        kind: "variable",
        name: decl.getName(),
        exported: stmt.isExported(),
        type: safeType(decl),
        doc: stmt.getJsDocs()[0]?.getDescription()?.trim().split("\n")[0] ?? null,
      });
    }
  }

  // Imports
  const imports = sf.getImportDeclarations().map(imp => {
    const resolvedPath = imp.getModuleSpecifierSourceFile()?.getFilePath() ?? null;
    return {
      specifier: imp.getModuleSpecifierValue(),
      resolvedPath: resolvedPath,
      named: imp.getNamedImports().map(n => n.getName()),
      default: imp.getDefaultImport()?.getText() ?? null,
      // Fixed for Stage 2 transform script compatibility
      from: imp.getModuleSpecifierValue(),
      names: imp.getNamedImports().map(n => n.getName()),
      internal: !!resolvedPath && (resolvedPath.includes(ROOT) || imp.getModuleSpecifierValue().startsWith('.'))
    };
  });

  rawFiles[rel] = { imports, symbols };
}

fs.writeFileSync(OUT, JSON.stringify({ version: 1, generated: new Date().toISOString(), files: rawFiles }, null, 2));
console.log(`✅ Stage 1 done: ${Object.keys(rawFiles).length} files → raw_project_data.json`);
