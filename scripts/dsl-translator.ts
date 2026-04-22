import { ASTInstruction } from "./ast-executor";

/**
 * DSL Translator (v1.0)
 * Chuyển đổi Surgery Log (DSL) sang JSON AST Instructions
 */
export function translateDSL(rawLog: string): ASTInstruction[] {
  const instructions: ASTInstruction[] = [];
  
  // Trích xuất khối surgery-log nếu có
  const logMatch = rawLog.match(/```surgery-log\s*([\s\S]*?)```/);
  const cleanLog = logMatch ? logMatch[1].trim() : rawLog.trim();
  
  // Tách theo từng file (# SURGERY:)
  const fileBlocks = cleanLog.split(/^# SURGERY:\s*/m).filter(b => b.trim().length > 0);
  
  for (const block of fileBlocks) {
    const lines = block.split("\n");
    const targetFile = lines[0].trim();
    const content = lines.slice(1).join("\n");
    
    // Tách các lệnh trong block file (mỗi lệnh bắt đầu bằng [COMMAND])
    const commandRegex = /^\[([A-Z_]+)\]/m;
    const rawCommands = content.split(/^\[/m).filter(c => c.trim().length > 0).map(c => "[" + c);
    
    for (const rawCmd of rawCommands) {
      instructions.push(parseCommand(targetFile, rawCmd));
    }
  }
  
  return instructions;
}

function parseCommand(targetFile: string, rawCmd: string): ASTInstruction {
  const lineMatch = rawCmd.match(/^\[([A-Z_]+)\]\s*(.*)/);
  if (!lineMatch) throw new Error(`Invalid command format: ${rawCmd.slice(0, 50)}`);
  
  const action = lineMatch[1];
  const paramsStr = lineMatch[2];
  const params = parseParams(paramsStr);
  
  // Trích xuất CODE block if exists
  const codeMatch = rawCmd.match(/<<< CODE >>>\s*([\s\S]*?)\s*<<< CODE >>>/);
  const code = codeMatch ? codeMatch[1] : "";

  switch (action) {
    case "IMPORT":
      return {
        action: "ADD_IMPORT",
        targetFile,
        module: params.module,
        namedImports: params.named ? params.named.replace(/[\[\]]/g, "").split(",").map((s: string) => s.trim()) : undefined,
        defaultImport: params.default,
        importKind: params.kind as any
      };
      
    case "UPDATE":
      return {
        action: "UPDATE_FUNCTION_BODY",
        targetFile,
        targetSymbol: params.symbol,
        targetKind: params.kind as any,
        // Chỉ set isAsync khi AI khai báo tường minh, tránh convert async → sync
        ...(params.async !== undefined && { isAsync: params.async === "true" }),
        replacementCode: code
      };
      
    case "UPSERT_VAR":
      return {
        action: "UPSERT_VARIABLE",
        targetFile,
        variableName: params.name,
        declarationKind: params.kind as any,
        initializerCode: code,
        typeAnnotation: params.type,
        insertPosition: params.pos as any,
        relativeSymbol: params.ref
      };
      
    case "UPSERT_PROP":
      return {
        action: "UPSERT_INTERFACE_PROPERTY",
        targetFile,
        targetInterface: params.interface,
        property: params.prop,
        propertyType: params.type,
        optional: params.optional === "true"
      };
      
    case "REPLACE":
      const searchMatch = rawCmd.match(/@search:\s*\n([\s\S]*?)\n@search_end/);
      const replaceMatch = rawCmd.match(/@replace:\s*\n([\s\S]*?)\n@replace_end/);
      return {
        action: "REPLACE_TEXT_IN_NODE",
        targetFile,
        targetSymbol: params.symbol,
        targetKind: params.kind as any,
        searchString: searchMatch ? searchMatch[1] : "",
        replaceString: replaceMatch ? replaceMatch[1] : ""
      };
      
    case "DELETE":
      return {
        action: "DELETE_NODE",
        targetFile,
        targetSymbol: params.symbol
      };

    case "ADD_STMT":
      return {
        action: "ADD_STMT_AT_POS",
        targetFile,
        targetSymbol: params.symbol,
        pos: params.pos as any,
        code: code
      };

    default:
      throw new Error(`Unknown action: ${action}`);
  }
}

function parseParams(str: string): any {
  const params: any = {};
  // Dùng lookahead để không cắt ngang generic type như Record<string, any>
  const regex = /(\w+):\s*((?:[^,<\[]+|<[^>]*>|\[[^\]]*\])+)/g;
  let match;
  while ((match = regex.exec(str)) !== null) {
    params[match[1]] = match[2].trim();
  }
  return params;
}
