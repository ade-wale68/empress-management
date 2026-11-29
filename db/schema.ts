import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const settings = sqliteTable("settings", { key: text().primaryKey(), value: text().notNull() });
export const submissions = sqliteTable("submissions", { id: text().primaryKey(), kind: text().notNull(), body: text().notNull(), status: text().notNull(), created: integer().notNull() });
