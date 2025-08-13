import fs from "fs";
import path from "path";
import { glob } from "glob";
import https from "https";

const BUDGETS = { perSlideKB: 350, perModuleMB: 16 };
const KB=1024, MB=1024*1024;

function head(url){
  return new Promise((resolve) => {
    try {
      const req = https.request(url, { method: 'HEAD' }, (res) => {
        const len = parseInt(res.headers['content-length']||'0', 10);
        resolve(isNaN(len) ? 0 : len);
      });
      req.on('error', () => resolve(0));
      req.end();
    } catch { resolve(0); }
  });
}

async function validateSizeBudgets(manifestPath){
  const s = fs.readFileSync(manifestPath, "utf-8");
  const m = JSON.parse(s);
  let ok = true;
  let moduleBytes = 0;
  const perSlide = [];
  for (const slide of m.slides || []) {
    let bytes = 0;
    const useNetwork = process.env.USE_NETWORK === '1';
    const chunkUrls = (slide.audio_manifest && slide.audio_manifest.chunks) ? slide.audio_manifest.chunks : [];
    if (useNetwork && chunkUrls.length) {
      for (const u of chunkUrls) {
        if (u.startsWith('http')) bytes += await head(u);
      }
    } else {
      const numAssets = Object.keys(slide.asset_hashes||{}).length + chunkUrls.length;
      bytes = numAssets * 50 * KB; // heuristic fallback
    }
    moduleBytes += bytes;
    perSlide.push({ slide_index: slide.slide_index, bytes });
    if (Math.round(bytes/KB) > BUDGETS.perSlideKB) {
      console.error(`Slide ${slide.slide_index} over budget in ${manifestPath}: ${Math.round(bytes/KB)}KB>${BUDGETS.perSlideKB}KB`);
      ok = false;
    }
  }
  if (Math.round(moduleBytes/MB) > BUDGETS.perModuleMB) {
    console.error(`Module over budget in ${manifestPath}: ${Math.round(moduleBytes/MB)}MB>${BUDGETS.perModuleMB}MB`);
    ok = false;
  }
  return { ok, moduleBytes, perSlide };
}

(async function main(){
  const manifests = glob.sync("examples/manifests/*.json", { absolute: true });
  let ok = true;
  const report = [];
  for (const file of manifests) {
    const res = await validateSizeBudgets(file);
    ok = res.ok && ok;
    report.push({ manifest: file, moduleBytes: res.moduleBytes, perSlide: res.perSlide });
  }
  const reportPath = process.env.REPORT_PATH;
  if (reportPath) {
    try {
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, JSON.stringify({ generated_at: new Date().toISOString(), report }, null, 2));
      console.log(`Wrote size report to ${reportPath}`);
    } catch {}
  }
  if (!ok) process.exit(1); else console.log("Size budgets check passed.");
})();
