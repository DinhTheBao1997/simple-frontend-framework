// Build các file trong scripts.config.js thành JS thuần cho dự án khác (JSP...) dùng.
//   - Bỏ qua src/main.ts (chỉ dùng để test component bằng tay).
//   - Output: fw-sff/<đường dẫn bên trong src>.js, giữ nguyên cây thư mục.
//   - Type: fw-sff/@type/sff.index.d.ts (gộp tất cả khai báo global).
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const ts = require('typescript');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'fw-sff');
const DTS = path.join(OUT, '@type', 'sff.index.d.ts');
const EXCLUDE = ['src/main.ts'];
// File chỉ chứa khai báo type (không có trong scripts.config.js) nhưng cần cho .d.ts
const TYPE_DIR = path.join(SRC, 'core', 'types');

const toPosix = (p) => p.split(path.sep).join('/');

function loadScripts() {
  const list = require(path.join(ROOT, 'scripts.config.js'));
  const scripts = list.filter((f) => !EXCLUDE.includes(toPosix(path.normalize(f))));
  const missing = scripts.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  if (missing.length) {
    throw new Error('Không tìm thấy file trong scripts.config.js:\n  ' + missing.join('\n  '));
  }
  return scripts;
}

function outPathOf(file) {
  const rel = path.relative(SRC, path.join(ROOT, file));
  if (rel.startsWith('..')) throw new Error(`File nằm ngoài src/: ${file}`);
  return path.join(OUT, rel.replace(/\.ts$/, '.js'));
}

async function buildJs(scripts) {
  for (const file of scripts) {
    const input = path.join(ROOT, file);
    const output = outPathOf(file);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    const code = fs.readFileSync(input, 'utf8');
    if (file.endsWith('.ts')) {
      // es2022: giữ nguyên class field (giống dev server), không sinh helper global như __publicField
      const r = await esbuild.transform(code, { loader: 'ts', target: 'es2022', sourcefile: file });
      fs.writeFileSync(output, r.code);
    } else {
      fs.writeFileSync(output, code);
    }
    console.log(`"/html/CM/new_js/${toPosix(path.relative(ROOT, output))}",`);
  }
}

function buildDts(scripts) {
  const typeFiles = fs.readdirSync(TYPE_DIR)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => path.join(TYPE_DIR, f));
  const files = [...new Set([...typeFiles, ...scripts.filter((f) => f.endsWith('.ts')).map((f) => path.join(ROOT, f))])];

  // Dùng compilerOptions của tsconfig.json, chỉ ghi đè phần xuất .d.ts
  const configPath = path.join(ROOT, 'tsconfig.json');
  const { config, error } = ts.readConfigFile(configPath, ts.sys.readFile);
  if (error) throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'));
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, ROOT);

  const program = ts.createProgram(files, {
    ...options,
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
    outFile: DTS,
  });
  const result = program.emit();
  const diagnostics = [...ts.getPreEmitDiagnostics(program), ...result.diagnostics];
  if (diagnostics.length) {
    const host = { getCanonicalFileName: (f) => f, getCurrentDirectory: () => ROOT, getNewLine: () => '\n' };
    throw new Error('Lỗi TypeScript:\n' + ts.formatDiagnostics(diagnostics, host));
  }
  console.log('  d.ts', toPosix(path.relative(ROOT, DTS)));
}

(async () => {
  try {
    const scripts = loadScripts();
    fs.rmSync(OUT, { recursive: true, force: true });
    console.log('Build fw-sff...');
    buildDts(scripts);
    await buildJs(scripts);
    console.log(`Xong: ${scripts.length} file js + 1 file d.ts trong fw-sff/`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
})();
