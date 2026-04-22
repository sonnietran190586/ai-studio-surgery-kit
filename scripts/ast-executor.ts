import { 
  Project, SyntaxKind, SourceFile, Node, 
  FunctionLikeDeclaration, InterfaceDeclaration, VariableDeclaration
} from "ts-morph";
import { z } from "zod";
import path from "path";

// ==================== 1. SCHEMA & TYPES ====================
const InstructionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("ADD_IMPORT"),
    targetFile: z.string(),
    module: z.string(),
    importKind: z.enum(["value", "type"]).optional(),
    defaultImport: z.string().optional(),
    namedImports: z.array(z.string()).optional()
  }),
  z.object({
    action: z.literal("DELETE_NODE"),
    targetFile: z.string(),
    targetSymbol: z.string()
  }),
  z.object({
    action: z.literal("UPDATE_FUNCTION_BODY"),
    targetFile: z.string(),
    targetSymbol: z.string(),
    targetKind: z.enum(["functionDeclaration", "arrowFunction", "classMethod"]),
    isAsync: z.boolean().optional(),
    replacementCode: z.string()
  }),
  z.object({
    action: z.literal("UPSERT_VARIABLE"),
    targetFile: z.string(),
    variableName: z.string(),
    declarationKind: z.enum(["const", "let", "var"]),
    initializerCode: z.string(),
    typeAnnotation: z.string().optional(),
    insertPosition: z.enum(["beforeSymbol", "afterSymbol", "topOfFile", "bottomOfFile"]).optional(),
    relativeSymbol: z.string().optional()
  }),
  z.object({
    action: z.literal("UPSERT_INTERFACE_PROPERTY"),
    targetFile: z.string(),
    targetInterface: z.string(),
    property: z.string(),
    propertyType: z.string(),
    optional: z.boolean().optional()
  }),
  z.object({
    action: z.literal("REPLACE_TEXT_IN_NODE"),
    targetFile: z.string(),
    targetSymbol: z.string(),
    targetKind: z.enum(["functionDeclaration", "arrowFunction", "classMethod", "variableStatement", "general"]),
    searchString: z.string().min(1),
    replaceString: z.string()
  }),
  z.object({
    action: z.literal("ADD_STMT_AT_POS"),
    targetFile: z.string(),
    targetSymbol: z.string().optional(),
    pos: z.enum(["topOfFile", "bottomOfFile", "afterSymbol", "beforeSymbol"]),
    code: z.string()
  })
]);

export type ASTInstruction = z.infer<typeof InstructionSchema>;

// ==================== 2. HELPERS ====================

function normalizeModulePath(mod: string): string {
  return mod.replace(/\.(tsx?|jsx?)$/, '').replace(/\/index$/, '').replace(/\/+$/, '');
}

function fuzzyReplace(source: string, search: string, replace: string): string {
  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const flexibleRegex = escapedSearch.replace(/\s+/g, '\\s+');
  const matchRegex = new RegExp(flexibleRegex, 'gs');
  const matches = [...source.matchAll(matchRegex)];
  if (matches.length === 0) throw new Error("Không tìm thấy đoạn text khớp.");
  if (matches.length > 1) throw new Error(`Ambiguous match: Tìm thấy ${matches.length} vị trí. Cần searchString dài hơn.`);
  return source.replace(matchRegex, () => replace);
}

function resolveTargetNodeDeep(
  sourceFile: SourceFile,
  targetSymbol: string,
  targetKind?: string
): Node | undefined {
  if (targetSymbol === "__FILE__") return sourceFile;

  const findDeep = (kind: SyntaxKind, name: string) =>
    sourceFile.getDescendantsOfKind(kind).find(n => (n as any).getName?.() === name);

  let node: Node | undefined;

  if (targetKind === "functionDeclaration") {
    node = sourceFile.getFunction(targetSymbol) || findDeep(SyntaxKind.FunctionDeclaration, targetSymbol);
  } else if (targetKind === "arrowFunction") {
    const varDecl = (sourceFile.getVariableDeclaration(targetSymbol) || findDeep(SyntaxKind.VariableDeclaration, targetSymbol)) as VariableDeclaration | undefined;
    node = varDecl?.getInitializerIfKind(SyntaxKind.ArrowFunction);
  } else if (targetKind === "classMethod") {
    const [clsName, methName] = targetSymbol.split(".");
    const cls = sourceFile.getClass(clsName) || (findDeep(SyntaxKind.ClassDeclaration, clsName) as any);
    node = cls?.getMethod(methName) || cls?.getStaticMethod(methName);
  } else if (targetKind === "variableStatement") {
    const varDecl = (sourceFile.getVariableDeclaration(targetSymbol) || findDeep(SyntaxKind.VariableDeclaration, targetSymbol)) as VariableDeclaration | undefined;
    node = varDecl?.getParentIfKind(SyntaxKind.VariableDeclarationList)?.getParentIfKind(SyntaxKind.VariableStatement);
  } else if (targetKind === "general") {
      node = findDeep(SyntaxKind.InterfaceDeclaration, targetSymbol) || 
             findDeep(SyntaxKind.TypeAliasDeclaration, targetSymbol) ||
             findDeep(SyntaxKind.ClassDeclaration, targetSymbol);
  }

  if (!node) {
    node = sourceFile.getVariableDeclaration(targetSymbol) || 
           findDeep(SyntaxKind.VariableDeclaration, targetSymbol) ||
           findDeep(SyntaxKind.InterfaceDeclaration, targetSymbol) || 
           findDeep(SyntaxKind.FunctionDeclaration, targetSymbol);
  }

  if (!node && targetSymbol !== "__FILE__") {
    // Suggestion logic: Tìm các symbol có tên gần giống
    const allNames = sourceFile.getDescendants()
      .map(n => (n as any).getName?.())
      .filter(name => typeof name === "string" && name.length > 0);
    
    const suggestions = allNames.filter(name => name.toLowerCase().includes(targetSymbol.toLowerCase())).slice(0, 3);
    if (suggestions.length > 0) {
      throw new Error(`Không tìm thấy symbol '${targetSymbol}'. Bạn có nhầm với: ${suggestions.join(", ")}? Hãy dùng 'view_file' để xác nhận.`);
    }
  }

  return node;
}

// ==================== 3. ENGINE ====================

export async function executeASTInstructions(instructions: ASTInstruction[], options = { dryRun: false, continueOnError: true }) {
  const project = new Project({ tsConfigFilePath: "tsconfig.json" });
  const results = { total: instructions.length, success: 0, fail: 0, reports: [] as string[] };
  const modifiedFiles = new Set<SourceFile>();

  for (let i = 0; i < instructions.length; i++) {
    const inst = instructions[i];
    try {
      const resolvedPath = path.resolve(inst.targetFile);
      const sourceFile = project.getSourceFile(resolvedPath) || project.addSourceFileAtPath(resolvedPath);
      modifiedFiles.add(sourceFile);
      
      switch (inst.action) {
        case "ADD_IMPORT":
          const norm = normalizeModulePath(inst.module);
          const existing = sourceFile.getImportDeclaration(d => normalizeModulePath(d.getModuleSpecifierValue()) === norm);
          if (existing) {
            inst.namedImports?.forEach(name => {
              if (!existing.getNamedImports().some(n => n.getName() === name)) 
                existing.addNamedImport({ name, isTypeOnly: inst.importKind === "type" });
            });
            if (inst.defaultImport && !existing.getDefaultImport()) existing.setDefaultImport(inst.defaultImport);
          } else {
            sourceFile.addImportDeclaration({
              moduleSpecifier: inst.module,
              defaultImport: inst.defaultImport,
              namedImports: inst.namedImports?.map(name => ({ name, isTypeOnly: inst.importKind === "type" })),
              isTypeOnly: inst.importKind === "type"
            });
          }
          break;

        case "UPDATE_FUNCTION_BODY":
          const fNode = resolveTargetNodeDeep(sourceFile, inst.targetSymbol, inst.targetKind) as any;
          if (!fNode) throw new Error(`Không tìm thấy hàm: ${inst.targetSymbol}`);
          if (typeof fNode.setBodyText === 'function') {
            fNode.setBodyText(inst.replacementCode);
          } else {
            throw new Error(`Node ${inst.targetSymbol} không hỗ trợ setBodyText`);
          }
          if (inst.isAsync !== undefined && typeof fNode.setIsAsync === 'function') fNode.setIsAsync(inst.isAsync);
          break;

        case "UPSERT_VARIABLE": {
          const existingVar = sourceFile.getVariableDeclaration(inst.variableName);
          if (existingVar) {
            existingVar.setInitializer(inst.initializerCode);
            if (inst.typeAnnotation) existingVar.setType(inst.typeAnnotation);
            break;
          }

          let index = sourceFile.getStatements().length;
          let container: any = sourceFile;

          if (inst.insertPosition === "topOfFile") {
            const lastImp = sourceFile.getLastChildByKind(SyntaxKind.ImportDeclaration);
            index = lastImp ? sourceFile.getStatements().indexOf(lastImp as any) + 1 : 0;
          } else if (inst.relativeSymbol) {
            const relNode = resolveTargetNodeDeep(sourceFile, inst.relativeSymbol);
            if (relNode) {
              const statement = relNode.getFirstAncestorByKind(SyntaxKind.VariableStatement) || 
                                relNode.getFirstAncestorByKind(SyntaxKind.FunctionDeclaration) ||
                                relNode;
              
              const parent = statement.getParent();
              if (Node.isBlock(parent) || Node.isSourceFile(parent)) {
                container = parent;
                const siblings = (parent as any).getStatements();
                index = inst.insertPosition === "beforeSymbol" ? siblings.indexOf(statement) : siblings.indexOf(statement) + 1;
              }
            }
          }

          container.insertVariableStatement(index, {
            declarationKind: inst.declarationKind,
            declarations: [{ name: inst.variableName, type: inst.typeAnnotation, initializer: inst.initializerCode }]
          });
          break;
        }

        case "UPSERT_INTERFACE_PROPERTY":
          const iface = (sourceFile.getInterface(inst.targetInterface) || 
                         sourceFile.getDescendantsOfKind(SyntaxKind.InterfaceDeclaration).find(n => n.getName() === inst.targetInterface)) as InterfaceDeclaration;
          if (!iface) throw new Error(`Không thấy interface: ${inst.targetInterface}`);
          const prop = iface.getProperty(inst.property);
          if (prop) {
            prop.setType(inst.propertyType);
            prop.setHasQuestionToken(!!inst.optional);
          } else {
            iface.addProperty({ name: inst.property, type: inst.propertyType, hasQuestionToken: !!inst.optional });
          }
          break;

        case "REPLACE_TEXT_IN_NODE":
          const rNode = resolveTargetNodeDeep(sourceFile, inst.targetSymbol, inst.targetKind);
          if (!rNode) throw new Error(`Không thấy node: ${inst.targetSymbol}`);
          const updated = fuzzyReplace(rNode.getText(), inst.searchString, inst.replaceString);
          rNode.replaceWithText(updated);
          break;

        case "DELETE_NODE":
          const dNode = resolveTargetNodeDeep(sourceFile, inst.targetSymbol, "general");
          if (dNode && typeof (dNode as any).remove === 'function') (dNode as any).remove();
          break;

        case "ADD_STMT_AT_POS": {
          let index = sourceFile.getStatements().length;
          if (inst.pos === "topOfFile") {
            const lastImp = sourceFile.getLastChildByKind(SyntaxKind.ImportDeclaration);
            index = lastImp ? sourceFile.getStatements().indexOf(lastImp as any) + 1 : 0;
          } else if (inst.pos === "bottomOfFile") {
            index = sourceFile.getStatements().length;
          } else if (inst.targetSymbol) {
            const relNode = resolveTargetNodeDeep(sourceFile, inst.targetSymbol);
            if (relNode) {
              const statement = relNode.getFirstAncestorByKind(SyntaxKind.VariableStatement) || 
                                relNode.getFirstAncestorByKind(SyntaxKind.FunctionDeclaration) ||
                                relNode;
              const siblings = sourceFile.getStatements();
              const relIdx = siblings.indexOf(statement as any);
              if (relIdx !== -1) {
                index = inst.pos === "beforeSymbol" ? relIdx : relIdx + 1;
              }
            }
          }
          sourceFile.insertStatements(index, inst.code);
          break;
        }
      }
      results.success++;
    } catch (e: any) {
      results.fail++;
      results.reports.push(`Instruction #${i} (${inst.action}): ${e.message}`);
      if (!options.continueOnError) throw e;
    }
  }

  if (!options.dryRun) project.saveSync();
  
  return results;
}
