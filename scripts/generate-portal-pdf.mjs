import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const htmlPath = path.join(root, "docs", "acuactiv-doctor-portal-guide.html");
const pdfPath = path.join(root, "docs", "Health Challenge Test-Doctor-Portal-Guide.pdf");

if (!fs.existsSync(htmlPath)) {
  console.error("HTML guide not found:", htmlPath);
  process.exit(1);
}

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

try {
  const page = await browser.newPage();
  await page.goto(`file:///${htmlPath.replace(/\\/g, "/")}`, {
    waitUntil: "networkidle0",
  });

  await page.pdf({
    path: pdfPath,
    format: "Letter",
    printBackground: true,
    preferCSSPageSize: true,
    margin: {
      top: "0.5in",
      bottom: "0.6in",
      left: "0.65in",
      right: "0.65in",
    },
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `
      <div style="width:100%;font-size:8px;color:#94a3b8;text-align:center;padding:0 0.65in;font-family:Segoe UI,Arial,sans-serif;">
        Health Challenge Test Doctor Portal Guide · Page <span class="pageNumber"></span> of <span class="totalPages"></span>
      </div>
    `,
  });

  const stats = fs.statSync(pdfPath);
  console.log(`PDF created: ${pdfPath}`);
  console.log(`Size: ${(stats.size / 1024).toFixed(1)} KB`);
} finally {
  await browser.close();
}
