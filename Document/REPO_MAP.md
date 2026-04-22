# 🗺️ Project Repository Map

> Generated: 2026-04-22T19:41:46.812Z
> Total Files: 8
> Circular Dependencies: ✅ None

### 📂 scripts/

#### 📄 `ast_repo_map.js`

---
#### 📄 `ast-executor.ts`

- **Imports:**
  - `from `ts-morph``: Project, SyntaxKind, SourceFile, Node, FunctionLikeDeclaration, InterfaceDeclaration, VariableDeclaration
  - `from `zod``: z

- **API Surface:**
  - ⚡ `executeASTInstructions`(instructions: ASTInstruction[], options: { dryRun: boolean; continueOnError: boolean; }) => typeof executeASTInstructions *(async)*
  - 🔷 `ASTInstruction` = z.infer<typeof InstructionSchema>

---
#### 📄 `dsl-translator.ts`

- **Imports:**
  - `from `./ast-executor``: ASTInstruction

- **API Surface:**
  - ⚡ `translateDSL`(rawLog: string) => typeof translateDSL _"DSL Translator (v1.0)"_

---
#### 📄 `extract-raw.ts`

- **Imports:**
  - `from `ts-morph``: Project, Node

- **API Surface:**

---
#### 📄 `main-surgery.ts`

- **Imports:**
  - `from `./dsl-translator``: translateDSL
  - `from `./ast-executor``: executeASTInstructions

- **API Surface:**

---
#### 📄 `transform-to-repo-map-md.ts`

- **Imports:**

- **API Surface:**

---
### 📂 src/

#### 📄 `cli.ts`

- **Imports:**
  - `from url`: fileURLToPath
  - `from child_process`: execSync

- **API Surface:**

---
#### 📄 `index.ts`

---

## 🤖 AI Usage Rules
1. **Locate**: Use exact file paths + export names. Never guess paths.
2. **Dependencies**: Check `Imports` section. If a file is part of a circular cycle, avoid adding new cross-imports to it.
3. **Framework Context**: Tags like `@Controller`, `@Entity` are architectural contracts. Respect them.
4. **No Implementation**: This map contains signatures only. Request full file content before editing logic.
5. **Type Safety**: If a type shows `unknown` or is truncated, ask for clarification instead of assuming.
