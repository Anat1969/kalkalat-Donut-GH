// יוצר את public/kalkalat-donut-ashdod.pdf מחבילת ההדפסה (#/print). דורש preview על פורט 4173
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
  await p.goto('http://127.0.0.1:4173/#/print');
  await p.waitForTimeout(800);
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: 'public/kalkalat-donut-ashdod.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
