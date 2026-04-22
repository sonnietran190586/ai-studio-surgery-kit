import { translateDSL } from "./dsl-translator";
import { executeASTInstructions } from "./ast-executor";
import fs from "fs";
import path from "path";

/**
 * Main Entry Point for AI Studio Surgery
 * Usage: tsx scripts/main-surgery.ts <path_to_surgery_log_file>
 */
async function main() {
  const logFilePath = process.argv[2];
  if (!logFilePath) {
    console.error("Usage: tsx scripts/main-surgery.ts <path_to_surgery_log_file>");
    process.exit(1);
  }

  try {
    const rawLog = fs.readFileSync(path.resolve(logFilePath), "utf-8");
    console.log("[DSL] Đang dịch Surgery Log...");
    
    const instructions = translateDSL(rawLog);
    console.log(`[DSL] Đã dịch thành công ${instructions.length} lệnh.`);
    
    if (instructions.length === 0) {
      console.log("[INFO] Không có lệnh nào để thực hiện.");
      return;
    }

    console.log("[AST] Đang thực thi phẫu thuật mã nguồn...");
    const results = await executeASTInstructions(instructions, { 
      dryRun: false, 
      continueOnError: false 
    });

    console.log(`>>> HOÀN TẤT: ${results.success} Thành công, ${results.fail} Thất bại <<<`);
    
    if (results.reports.length > 0) {
      console.warn("\n[CẢNH BÁO] CHI TIẾT LỖI:");
      console.warn(results.reports.join("\n"));
      // Ghi lỗi ra file để AI có thể đọc ở turn sau nếu cần
      fs.writeFileSync("surgery_error_report.txt", results.reports.join("\n"));
    } else {
        // Xóa file lỗi cũ nếu thành công hoàn toàn
        if (fs.existsSync("surgery_error_report.txt")) fs.unlinkSync("surgery_error_report.txt");
    }

  } catch (err: any) {
    console.error(`[CRITICAL ERROR] ${err.message}`);
    process.exit(1);
  }
}

main();
