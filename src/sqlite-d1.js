// D1-compatible facade over a Durable Object's SQLite storage (ctx.storage.sql), so the
// existing RPC code (prepare / bind / first / all / run / batch) runs unchanged inside a
// per-workspace Durable Object. batch() is one synchronous transaction, like D1's batch.

class Statement {
  constructor(storage, sql, args = []) {
    this.storage = storage;
    this.sql = sql;
    this.args = args;
  }
  bind(...args) {
    return new Statement(this.storage, this.sql, args.map((v) => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v)));
  }
  exec() {
    const cursor = this.storage.sql.exec(this.sql, ...this.args);
    const results = cursor.toArray();
    return { results, success: true, meta: { changes: cursor.rowsWritten, rows_read: cursor.rowsRead, rows_written: cursor.rowsWritten } };
  }
  async first(column) {
    const row = this.exec().results[0];
    if (!row) return null;
    return column ? row[column] ?? null : row;
  }
  async all() {
    return this.exec();
  }
  async run() {
    return this.exec();
  }
  async raw() {
    return this.exec().results.map((row) => Object.values(row));
  }
}

export class SqliteD1 {
  constructor(storage) {
    this.storage = storage;
  }
  prepare(sql) {
    return new Statement(this.storage, sql);
  }
  async batch(statements) {
    return this.storage.transactionSync(() => statements.map((s) => s.exec()));
  }
  async exec(sql) {
    this.storage.sql.exec(sql);
    return { count: 1 };
  }
}
