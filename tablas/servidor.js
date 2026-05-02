/**
 * servidor.js — Backend local para el motor de base de datos en archivos .txt
 * 
 * Ejecutar: node servidor.js
 * Puerto:   3000  (http://localhost:3000)
 * 
 * Soporta: CREATE TABLE, INSERT, SELECT, UPDATE, DELETE, USE, CREATE DATABASE
 * Los datos se persisten automáticamente en archivos NombreTabla.txt
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

// ── Directorio donde están los .txt (misma carpeta que este script) ──
const DB_DIR = __dirname;

// ── Estado en memoria ──
const tables  = {};   // { tableName: { columns: [...], rows: [[...]] } }
let currentDB = 'biblioteca';

// ════════════════════════════════════════════════════════════
//  CONTENIDO en memoria → texto (para comparar con disco)
// ════════════════════════════════════════════════════════════
function buildTxtContent(name) {
  const t = tables[name];
  if (!t) return '';
  let content = `TABLA: ${name}\n\n`;
  if (t.columns.length === 0) {
    content += 'Sin registros\n';
  } else {
    content += t.columns.join(' | ') + '\n';
    for (const row of t.rows) {
      content += row.join(' | ') + '\n';
    }
  }
  return content;
}

// ════════════════════════════════════════════════════════════
//  LECTURA de archivos .txt al arrancar
// ════════════════════════════════════════════════════════════
function loadAllTxtFiles() {
  const files = fs.readdirSync(DB_DIR).filter(f => f.endsWith('.txt') && f.startsWith('tb') || f === 'tb_analisis.txt');
  for (const file of files) {
    const name = path.basename(file, '.txt');
    loadTable(name);
  }
  // También cargar tb_analisis y tbBitacora si existen
  for (const extra of ['tb_analisis', 'tbBitacora', 'tbDireccion']) {
    if (!tables[extra]) loadTable(extra);
  }
}

function loadTable(name) {
  const filePath = path.join(DB_DIR, name + '.txt');
  if (!fs.existsSync(filePath)) return;

  try {
    const content = fs.readFileSync(filePath, 'utf8').trim();
    const lines   = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    // Formato esperado:
    // TABLA: NombreTabla
    // (línea en blanco — ya filtrada)
    // col1 | col2 | col3
    // val1 | val2 | val3
    // ...

    let colLine = -1;
    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].startsWith('TABLA:')) {
        colLine = i;
        break;
      }
    }
    if (colLine === -1) return;

    // Handle empty-table placeholder
    if (lines[colLine] === 'Sin registros') {
      tables[name] = { columns: [], rows: [] };
      console.log(`  ✔ Cargada tabla "${name}" (vacía)`);
      return;
    }

    const columns = lines[colLine].split('|').map(c => c.trim());
    const rows    = [];

    for (let i = colLine + 1; i < lines.length; i++) {
      if (lines[i] === 'Sin registros') continue;
      const parts = lines[i].split('|').map(p => p.trim());
      rows.push(parts);
    }

    tables[name] = { columns, rows };
    console.log(`  ✔ Cargada tabla "${name}" (${rows.length} filas, columnas: ${columns.join(', ')})`);
  } catch (e) {
    console.warn(`  ⚠ No se pudo cargar "${name}": ${e.message}`);
  }
}

// ════════════════════════════════════════════════════════════
//  ESCRITURA de archivos .txt
// ════════════════════════════════════════════════════════════
function saveTable(name) {
  const t = tables[name];
  if (!t) return;

  const filePath = path.join(DB_DIR, name + '.txt');
  let content = `TABLA: ${name}\n\n`;
  content += t.columns.join(' | ') + '\n';
  for (const row of t.rows) {
    content += row.join(' | ') + '\n';
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`  💾 Guardada tabla "${name}" (${t.rows.length} filas)`);
}

// ════════════════════════════════════════════════════════════
//  PARSER SQL mínimo
// ════════════════════════════════════════════════════════════

/**
 * Tokeniza respetando strings con comillas simples y dobles.
 * Devuelve el SQL sin comentarios -- y normalizado.
 */
function stripComments(sql) {
  return sql.replace(/--[^\n]*/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Extrae valores de VALUES (...) respetando strings */
function parseValuesList(str) {
  const vals = [];
  let cur = '';
  let inStr = false;
  let strChar = '';
  let depth = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (ch === strChar) { inStr = false; } else { cur += ch; }
    } else if (ch === "'" || ch === '"') {
      inStr = true; strChar = ch;
    } else if (ch === '(') {
      depth++; cur += ch;
    } else if (ch === ')') {
      depth--; if (depth < 0) break; cur += ch;
    } else if (ch === ',' && depth === 0) {
      vals.push(cur.trim()); cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) vals.push(cur.trim());
  return vals;
}

/** Parsea y ejecuta una sentencia SQL. Devuelve { ok, message, rows?, columns? } */
function executeStatement(raw) {
  const sql = stripComments(raw).trim();
  if (!sql) return { ok: true, message: '' };

  const upper = sql.toUpperCase();

  // ── CREATE DATABASE ──
  if (upper.startsWith('CREATE DATABASE')) {
    const name = sql.replace(/CREATE DATABASE\s+/i, '').replace(/;$/, '').trim();
    return { ok: true, message: `✔ Base de datos "${name}" (sin efecto en archivos)` };
  }

  // ── USE ──
  if (upper.startsWith('USE ')) {
    currentDB = sql.replace(/USE\s+/i, '').replace(/;$/, '').trim();
    return { ok: true, message: `✔ Usando base de datos "${currentDB}"` };
  }

  // ── CREATE TABLE ──
  if (upper.startsWith('CREATE TABLE')) {
    // CREATE TABLE [IF NOT EXISTS] nombre (col1 TYPE, col2 TYPE, ...)
    const m = sql.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s*\(([^)]+)\)/i);
    if (!m) return { ok: false, message: '✗ Sintaxis CREATE TABLE inválida' };
    const name = m[1];
    const cols = m[2].split(',').map(c => c.trim().split(/\s+/)[0]);
    if (!tables[name]) {
      tables[name] = { columns: cols, rows: [] };
      saveTable(name);
      return { ok: true, message: `✔ Tabla "${name}" creada` };
    }
    return { ok: true, message: `✔ Tabla "${name}" ya existe (sin cambios)` };
  }

  // ── DROP TABLE ──
  if (upper.startsWith('DROP TABLE')) {
    const name = sql.replace(/DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?/i, '').replace(/;$/, '').trim();
    if (tables[name]) {
      delete tables[name];
      const fp = path.join(DB_DIR, name + '.txt');
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
      return { ok: true, message: `✔ Tabla "${name}" eliminada` };
    }
    return { ok: false, message: `✗ La tabla "${name}" no existe` };
  }

  // ── INSERT INTO ──
  if (upper.startsWith('INSERT INTO')) {
    // INSERT INTO tabla [(col1, col2)] VALUES (v1, v2)
    const mFull = sql.match(/INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]*)\)/i);
    const mNoCol = sql.match(/INSERT\s+INTO\s+(\w+)\s+VALUES\s*\(([^)]*)\)/i);

    let tableName, colNames, valueTokens;

    if (mFull) {
      tableName   = mFull[1];
      colNames    = mFull[2].split(',').map(c => c.trim());
      valueTokens = parseValuesList(mFull[3]);
    } else if (mNoCol) {
      tableName   = mNoCol[1];
      valueTokens = parseValuesList(mNoCol[2]);
      if (!tables[tableName]) return { ok: false, message: `✗ La tabla "${tableName}" no existe` };
      colNames = tables[tableName].columns;
    } else {
      return { ok: false, message: '✗ Sintaxis INSERT inválida' };
    }

    if (!tables[tableName]) return { ok: false, message: `✗ La tabla "${tableName}" no existe` };

    const t = tables[tableName];
    // Build row aligned to table columns
    const row = t.columns.map(col => {
      const idx = colNames.findIndex(c => c.toLowerCase() === col.toLowerCase());
      if (idx === -1) return 'NULL';
      let v = valueTokens[idx] ?? 'NULL';
      // Strip surrounding quotes
      v = v.replace(/^['"]|['"]$/g, '');
      return v;
    });

    t.rows.push(row);
    saveTable(tableName);
    return { ok: true, message: `✔ INSERT en "${tableName}": ${row.join(' | ')}` };
  }

  // ── SELECT ──
  if (upper.startsWith('SELECT')) {
    // SELECT * FROM tabla [WHERE col = val]
    const mFrom = sql.match(/FROM\s+["']?(\w+)["']?/i);
    if (!mFrom) return { ok: false, message: '✗ Falta cláusula FROM' };
    const tableName = mFrom[1];
    if (!tables[tableName]) return { ok: false, message: `✗ La tabla "${tableName}" no existe` };

    const t = tables[tableName];
    let rows = [...t.rows];

    // Simple WHERE col = 'val' or col = val
    const mWhere = sql.match(/WHERE\s+(\w+)\s*=\s*['"]?([^'";\s]+)['"]?/i);
    if (mWhere) {
      const col = mWhere[1];
      const val = mWhere[2];
      const ci  = t.columns.findIndex(c => c.toLowerCase() === col.toLowerCase());
      if (ci !== -1) rows = rows.filter(r => String(r[ci]).toLowerCase() === val.toLowerCase());
    }

    return { ok: true, message: `✔ SELECT: ${rows.length} fila(s)`, rows, columns: t.columns };
  }

  // ── UPDATE ──
  if (upper.startsWith('UPDATE')) {
    // UPDATE tabla SET col = val [WHERE col2 = val2]
    const mUpd = sql.match(/UPDATE\s+(\w+)\s+SET\s+(\w+)\s*=\s*['"]?([^'"]+?)['"]?\s*(?:WHERE\s+(\w+)\s*=\s*['"]?([^'";\s]+)['"]?)?/i);
    if (!mUpd) return { ok: false, message: '✗ Sintaxis UPDATE inválida' };

    const tableName = mUpd[1];
    if (!tables[tableName]) return { ok: false, message: `✗ La tabla "${tableName}" no existe` };

    const t    = tables[tableName];
    const setCol = mUpd[2], setVal = mUpd[3].trim();
    const setIdx = t.columns.findIndex(c => c.toLowerCase() === setCol.toLowerCase());
    if (setIdx === -1) return { ok: false, message: `✗ Columna "${setCol}" no existe` };

    let count = 0;
    if (mUpd[4]) {
      const whereCol = mUpd[4], whereVal = mUpd[5];
      const wi = t.columns.findIndex(c => c.toLowerCase() === whereCol.toLowerCase());
      t.rows.forEach(r => {
        if (wi !== -1 && String(r[wi]).toLowerCase() === whereVal.toLowerCase()) {
          r[setIdx] = setVal; count++;
        }
      });
    } else {
      t.rows.forEach(r => { r[setIdx] = setVal; count++; });
    }

    saveTable(tableName);
    return { ok: true, message: `✔ UPDATE "${tableName}": ${count} fila(s) afectada(s)` };
  }

  // ── DELETE ──
  if (upper.startsWith('DELETE')) {
    const mDel = sql.match(/DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(\w+)\s*=\s*['"]?([^'";\s]+)['"]?)?/i);
    if (!mDel) return { ok: false, message: '✗ Sintaxis DELETE inválida' };

    const tableName = mDel[1];
    if (!tables[tableName]) return { ok: false, message: `✗ La tabla "${tableName}" no existe` };

    const t = tables[tableName];
    const before = t.rows.length;

    if (mDel[2]) {
      const col = mDel[2], val = mDel[3];
      const ci  = t.columns.findIndex(c => c.toLowerCase() === col.toLowerCase());
      if (ci !== -1) t.rows = t.rows.filter(r => String(r[ci]).toLowerCase() !== val.toLowerCase());
    } else {
      t.rows = [];
    }

    const deleted = before - t.rows.length;
    saveTable(tableName);
    return { ok: true, message: `✔ DELETE de "${tableName}": ${deleted} fila(s) eliminada(s)` };
  }

  return { ok: true, message: `✔ Sentencia ignorada (no implementada): ${sql.substring(0, 60)}` };
}

/** Ejecuta múltiples sentencias separadas por ; */
function executeSQL(sqlText) {
  const statements = sqlText
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  const results = [];
  let hasError  = false;

  for (const stmt of statements) {
    const r = executeStatement(stmt);
    results.push(r);
    if (!r.ok) hasError = true;
  }

  return { hasError, results };
}

// ════════════════════════════════════════════════════════════
//  HTTP SERVER
// ════════════════════════════════════════════════════════════
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function json(res, code, data) {
  cors(res);
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const url = req.url.split('?')[0];

  // ── GET /tables — lista de tablas ──
  if (req.method === 'GET' && url === '/tables') {
    const info = {};
    for (const [name, t] of Object.entries(tables)) {
      info[name] = { columns: t.columns, rowCount: t.rows.length };
    }
    return json(res, 200, info);
  }

  // ── GET /table/:name — contenido de una tabla ──
  if (req.method === 'GET' && url.startsWith('/table/')) {
    const name = url.slice(7);
    if (!tables[name]) return json(res, 404, { error: `Tabla "${name}" no existe` });
    return json(res, 200, tables[name]);
  }

  // ── POST /query — ejecutar SQL ──
  if (req.method === 'POST' && url === '/query') {
    let body = '';
    req.on('data', d => body += d);
    req.on('end', () => {
      try {
        const { sql } = JSON.parse(body);
        if (!sql) return json(res, 400, { error: 'Falta el campo "sql"' });
        const result = executeSQL(sql);
        return json(res, 200, result);
      } catch (e) {
        return json(res, 400, { error: e.message });
      }
    });
    return;
  }

  // ── GET / — página de estado ──
  if (req.method === 'GET' && url === '/') {
    cors(res);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<h2>✔ Servidor BD activo</h2><p>Tablas cargadas: ${Object.keys(tables).join(', ')}</p>`);
    return;
  }

  json(res, 404, { error: 'Ruta no encontrada' });
});

// ── Arranque ──
console.log('═══════════════════════════════════════════════════');
console.log('  Servidor Base de Datos — archivos .txt');
console.log('═══════════════════════════════════════════════════');
console.log(`  Directorio: ${DB_DIR}`);
console.log('  Cargando tablas...');
loadAllTxtFiles();
console.log(`  Total tablas: ${Object.keys(tables).length}`);
console.log('═══════════════════════════════════════════════════');

// ── Vigilar cambios en archivos .txt ──
const debounceTimers = {};

fs.watch(DB_DIR, (eventType, filename) => {
  if (!filename || !filename.endsWith('.txt')) return;

  const name = path.basename(filename, '.txt');

  // Debounce: esperar 200ms para que el editor termine de escribir
  clearTimeout(debounceTimers[name]);
  debounceTimers[name] = setTimeout(() => {
    const filePath = path.join(DB_DIR, filename);
    if (!fs.existsSync(filePath)) return;

    // Solo recargar si el cambio vino del editor (no del propio servidor)
    // Comparamos el contenido en disco con lo que tenemos en memoria
    try {
      const onDisk = fs.readFileSync(filePath, 'utf8').trim();
      const inMem  = buildTxtContent(name);

      if (onDisk !== inMem.trim()) {
        console.log(`  🔄 Cambio detectado en "${filename}" — recargando...`);
        loadTable(name);
        console.log(`  ✔ Tabla "${name}" recargada (${tables[name] ? tables[name].rows.length : 0} filas)`);
      }
    } catch(e) {
      console.warn(`  ⚠ Error al recargar "${name}": ${e.message}`);
    }
  }, 200);
});

console.log('  👁 Vigilando cambios en archivos .txt...');
console.log('═══════════════════════════════════════════════════');

server.listen(3000, () => {
  console.log('  ✔ Escuchando en http://localhost:3000');
  console.log('  ✔ Abre index.html en el navegador');
  console.log('  ✔ Edita los .txt manualmente y el servidor se actualiza solo');
  console.log('═══════════════════════════════════════════════════');
});