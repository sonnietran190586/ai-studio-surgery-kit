# SURGERY LOG RULES (AST-DRIVEN UPDATES)

## MINDSET
- NEVER rewrite entire files.
- ALWAYS perform surgery on specific nodes (Functions, Classes, Imports, Interfaces).
- Use `view_file` to get EXACT content (including whitespace) before proposing surgery.
- Output MUST be placed inside a code block tagged with `surgery-log`.

## STRUCTURE
# SURGERY: <target_file_path>
[COMMAND] <params>
<<< CODE >>>
// logic here
<<< CODE >>>

---

## DSL COMMANDS

### 1. IMPORTS
`[IMPORT] module: <module_name>, named: [A, B], default: <name>, kind: value|type`

### 2. FUNCTIONS / METHODS
`[UPDATE] symbol: <name>, kind: functionDeclaration|arrowFunction|classMethod, async: true|false`
<<< CODE >>>
// New body content here
<<< CODE >>>

### 3. VARIABLES
`[UPSERT_VAR] name: <name>, kind: const|let|var, type: <type>, pos: beforeSymbol|afterSymbol|topOfFile, ref: <relative_symbol>`
<<< CODE >>>
// Initializer code (e.g., 5000 or useState(false))
<<< CODE >>>

### 4. INTERFACES
`[UPSERT_PROP] interface: <interface_name>, prop: <prop_name>, type: <type>, optional: true|false`

### 5. ESCAPE HATCH (Fuzzy String Replace)
`[REPLACE] symbol: <name>|__FILE__, kind: functionDeclaration|arrowFunction|classMethod|general`
@search:
<exact_text_to_find>
@search_end
@replace:
<replacement_text>
@replace_end

### 6. DELETION
`[DELETE] symbol: <name>`

### 7. INSERT STATEMENT (New!)
`[ADD_STMT] pos: topOfFile|bottomOfFile|afterSymbol|beforeSymbol, symbol: <relative_symbol>`
<<< CODE >>>
// Any valid TS code to insert (hooks, logs, variables)
<<< CODE >>>

---

## GOLDEN EXAMPLE

```surgery-log
# SURGERY: src/App.tsx
[IMPORT] module: lucide-react, named: [Settings, User], kind: value
[UPSERT_VAR] name: API_TIMEOUT, kind: const, type: number, pos: topOfFile
<<< CODE >>>
5000
<<< CODE >>>
[UPDATE] symbol: handleSendMessage, kind: arrowFunction, async: true
<<< CODE >>>
const response = await api.send(message);
setHistory(prev => [...prev, response]);
<<< CODE >>>

# SURGERY: src/types.ts
[UPSERT_PROP] interface: ChatMessage, prop: metadata, type: Record<string, any>, optional: true
```

## FAULT TOLERANCE & RETRY LOOP
1. **Ambiguous Match**: Nếu lệnh REPLACe báo "Ambiguous match", bạn phải cung cấp `@search` text dài hơn, bao gồm cả các dòng trống hoặc comment xung quanh để duy trì tính độc bản.
2. **Symbol Not Found**: Nếu báo không thấy symbol, hãy kiểm tra gợi ý "Bạn có nhầm với...". Luôn dùng `view_file` trước khi thử lại.
3. **Execution Failure**: Nếu `surgery_error_report.txt` tồn tại ở đầu turn, bạn BẮT BUỘC phải đọc nó để biết lệnh nào thất bại trước khi thực hiện task tiếp theo.

## DSL LOG FORMAT
Khi xuất Surgery Log, LUÔN LUÔN bắt đầu bằng:
```surgery-log
# SURGERY: ...
...
```
KHÔNG giải thích dông dài trước khối code. Tập trung vào độ chính xác của Symbol và Code block.
