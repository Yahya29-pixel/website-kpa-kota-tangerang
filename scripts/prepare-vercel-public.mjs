import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const distDir = path.resolve(rootDir, 'dist');
const publicSrcDir = path.resolve(rootDir, 'public-src');
const srcAssetsDir = path.resolve(rootDir, 'src/assets');
const publicOutDir = path.resolve(rootDir, 'public');

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function listFilesRecursive(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFilesRecursive(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

async function prepareVercelPublic() {
  if (!(await pathExists(path.join(distDir, 'index.html')))) {
    throw new Error('Build gagal: dist/index.html tidak ditemukan setelah vite build.');
  }
  if (!(await pathExists(publicSrcDir))) {
    throw new Error('Sumber aset public-src/ tidak ditemukan.');
  }

  // Pertahankan aset unggahan baru di public/assets/aistudio sebelum public/ dibersihkan
  const existingAiStudioDir = path.join(publicOutDir, 'assets', 'aistudio');
  const srcAiStudioDir = path.join(publicSrcDir, 'assets', 'aistudio');
  if (await pathExists(existingAiStudioDir)) {
    await fs.mkdir(srcAiStudioDir, { recursive: true });
    const uploadedFiles = await fs.readdir(existingAiStudioDir, { withFileTypes: true });
    for (const entry of uploadedFiles) {
      if (!entry.isFile()) continue;
      const targetInSrc = path.join(srcAiStudioDir, entry.name);
      if (!(await pathExists(targetInSrc))) {
        await fs.copyFile(path.join(existingAiStudioDir, entry.name), targetInSrc);
      }
    }
  }

  // Hapus direktori public lama agar tidak ada penumpukan file build/hash lama
  await fs.rm(publicOutDir, { recursive: true, force: true });
  await fs.mkdir(publicOutDir, { recursive: true });

  // Salin seluruh hasil Vite build (index.html, assets JS/CSS, aset public-src, & src/assets) ke root public/
  await fs.cp(distDir, publicOutDir, { recursive: true, force: true });

  // Pastikan seluruh aset asli di public-src dan src/assets tersedia di root public/
  await fs.cp(publicSrcDir, publicOutDir, { recursive: true, force: true });
  if (await pathExists(srcAssetsDir)) {
    await fs.cp(srcAssetsDir, path.join(publicOutDir, 'src/assets'), {
      recursive: true,
      force: true,
    });
  }

  // Validasi output akhir untuk Vercel CDN
  const publicIndex = path.join(publicOutDir, 'index.html');
  if (!(await pathExists(publicIndex))) {
    throw new Error('Verifikasi gagal: public/index.html tidak ditemukan.');
  }

  const assetsDir = path.join(publicOutDir, 'assets');
  if (!(await pathExists(assetsDir))) {
    throw new Error('Verifikasi gagal: direktori public/assets tidak ditemukan.');
  }

  const assetFiles = await listFilesRecursive(assetsDir);
  const hasJs = assetFiles.some((f) => f.endsWith('.js'));
  const hasCss = assetFiles.some((f) => f.endsWith('.css'));
  if (!hasJs || !hasCss) {
    throw new Error('Verifikasi gagal: aset bundle JS atau CSS tidak ditemukan di public/assets.');
  }

  const publicSrcFiles = await listFilesRecursive(publicSrcDir);
  for (const srcFile of publicSrcFiles) {
    const rel = path.relative(publicSrcDir, srcFile);
    const destFile = path.join(publicOutDir, rel);
    if (!(await pathExists(destFile))) {
      throw new Error(`Verifikasi gagal: aset asli public/${rel} tidak ditemukan.`);
    }
  }

  if (await pathExists(srcAssetsDir)) {
    const srcImageFiles = await listFilesRecursive(srcAssetsDir);
    for (const imgFile of srcImageFiles) {
      const rel = path.relative(srcAssetsDir, imgFile);
      const destFile = path.join(publicOutDir, 'src/assets', rel);
      if (!(await pathExists(destFile))) {
        throw new Error(`Verifikasi gagal: aset gambar public/src/assets/${rel} tidak ditemukan.`);
      }
    }
  }

  const totalPublicFiles = (await listFilesRecursive(publicOutDir)).length;
  console.log(
    `[prepare-vercel-public] Berhasil menyiapkan ${totalPublicFiles} file statis di public/ untuk deployment Vercel Express.`
  );
}

prepareVercelPublic().catch((error) => {
  console.error('[prepare-vercel-public] Error:', error instanceof Error ? error.message : error);
  process.exit(1);
});
