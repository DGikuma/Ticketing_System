"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logQuery = logQuery;
async function logQuery(query, params, executor) {
    console.log("📝 SQL Query:", query.trim().replace(/\s+/g, " "));
    console.log("📦 Parameters:", params);
    const start = Date.now();
    try {
        const result = await executor(query, params);
        console.log("✅ Query success in", Date.now() - start, "ms");
        return result;
    }
    catch (err) {
        console.error("❌ Query failed:", err);
        throw err;
    }
}
//# sourceMappingURL=queryLogger.js.map