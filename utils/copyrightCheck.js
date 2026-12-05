import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OWNER = 'Tronex';
const HANDLE = 'mhmd.dev';

// يتأكد أن ملف الحقوق يعود لمالك المشروع، ويوقف التشغيل بخلافه.
export async function checkCopyright() {
  try {
    const text = await readFile(fileURLToPath(new URL('../copyright.txt', import.meta.url)), 'utf8');
    if (!text.includes(OWNER) || !text.includes(HANDLE)) {
      throw new Error(`copyright.txt يجب أن يحتوي على "${OWNER}" و "${HANDLE}"`);
    }
  } catch (err) {
    console.error('❌ خطأ في التحقق من حقوق الملكية:', err.message);
    process.exit(1);
  }
}
