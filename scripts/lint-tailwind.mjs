#!/usr/bin/env node
/**
 * Lints Tailwind CSS usage in @source directories against assets/css/main.css.
 *
 * Dynamically parses main.css for:
 *   - @source directories
 *   - @font-face families, weights, and styles (+ font-synthesis: none)
 *   - @theme custom --color-* and --font-* tokens
 *   - .type-* semantic typography classes and the properties they govern
 *
 * Usage:
 *   node scripts/lint-tailwind.mjs [--strict] [--json]
 *
 * Inline opt-out:
 *   Add `<!-- tw-lint-ignore -->` on the same line or the line immediately above.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MAIN_CSS_PATH = path.join(ROOT, "assets", "css", "main.css");

const args = new Set(process.argv.slice(2));
const STRICT = args.has("--strict");
const JSON_OUT = args.has("--json");

// ---------------------------------------------------------------------------
// 1. Parse assets/css/main.css
// ---------------------------------------------------------------------------

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function parseMainCss(cssPath) {
  const raw = fs.readFileSync(cssPath, "utf8");
  const css = stripCssComments(raw);
  const cssDir = path.dirname(cssPath);

  // @source "..."
  const sources = [];
  for (const m of css.matchAll(/@source\s+["']([^"']+)["']\s*;/g)) {
    sources.push(path.resolve(cssDir, m[1]));
  }

  // @font-face { ... }
  // Map<familyLower, Set<"weight:style">>
  const fontFaces = new Map();
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const body = m[1];
    const famMatch = body.match(/font-family\s*:\s*["']?([^;"']+)["']?/i);
    if (!famMatch) continue;
    const family = famMatch[1].trim().toLowerCase();
    const weightMatch = body.match(/font-weight\s*:\s*(\d+|normal|bold)/i);
    const styleMatch = body.match(/font-style\s*:\s*(normal|italic|oblique)/i);
    const weight =
      !weightMatch || weightMatch[1].toLowerCase() === "normal"
        ? "400"
        : weightMatch[1].toLowerCase() === "bold"
          ? "700"
          : weightMatch[1];
    const style = styleMatch ? styleMatch[1].toLowerCase() : "normal";
    if (!fontFaces.has(family)) fontFaces.set(family, new Set());
    fontFaces.get(family).add(`${weight}:${style}`);
  }

  // @theme { ... }
  const themeColors = new Set();
  const themeFonts = new Map(); // tokenName -> raw stack
  const themeMatch = css.match(/@theme\s*\{([^}]*)\}/);
  if (themeMatch) {
    const body = themeMatch[1];
    for (const m of body.matchAll(/--color-([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      themeColors.add(m[1].toLowerCase());
    }
    for (const m of body.matchAll(/--font-([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      themeFonts.set(m[1].toLowerCase(), m[2].trim());
    }
  }

  // Resolve @theme font aliases (e.g. --font-sans: var(--font-display)) to primary loaded family
  function resolveThemeFontFamily(tokenName, seen = new Set()) {
    if (seen.has(tokenName)) return null;
    seen.add(tokenName);
    const val = themeFonts.get(tokenName);
    if (!val) return null;
    const varRef = val.match(/^var\(--font-([a-z0-9-]+)\)$/i);
    if (varRef) return resolveThemeFontFamily(varRef[1].toLowerCase(), seen);
    const first = val.split(",")[0].trim().replace(/^["']|["']$/g, "");
    return first.toLowerCase();
  }

  const fontTokenToFamily = new Map();
  for (const token of themeFonts.keys()) {
    const fam = resolveThemeFontFamily(token);
    if (fam) fontTokenToFamily.set(token, fam);
  }

  // Parse .type-* classes and .personal-name to know which CSS properties they govern
  const typeClasses = new Map(); // className -> Set<prop>
  for (const m of css.matchAll(/\.(type-[a-z0-9-]+|personal-name)\s*\{([^}]*)\}/g)) {
    const name = m[1];
    const body = m[2];
    const props = typeClasses.get(name) ?? new Set();
    for (const decl of body.matchAll(/([a-z-]+)\s*:/gi)) {
      props.add(decl[1].toLowerCase());
    }
    typeClasses.set(name, props);
  }

  const hasFontSynthesisNone = /font-synthesis\s*:\s*none/i.test(css);

  return {
    sources,
    fontFaces,
    themeColors,
    fontTokenToFamily,
    typeClasses,
    hasFontSynthesisNone,
  };
}

// ---------------------------------------------------------------------------
// 2. Tailwind token classification helpers
// ---------------------------------------------------------------------------

const FONT_WEIGHT_MAP = {
  "font-thin": "100",
  "font-extralight": "200",
  "font-light": "300",
  "font-normal": "400",
  "font-medium": "500",
  "font-semibold": "600",
  "font-bold": "700",
  "font-extrabold": "800",
  "font-black": "900",
};

const TEXT_SIZE_TOKENS = new Set([
  "text-xs",
  "text-sm",
  "text-base",
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
  "text-5xl",
  "text-6xl",
  "text-7xl",
  "text-8xl",
  "text-9xl",
]);

const DISALLOWED_COLOR_FAMILIES = new Set([
  "slate",
  "gray",
  "zinc",
  "stone",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
]);

const COLOR_UTILITY_PREFIXES = [
  "text",
  "bg",
  "border",
  "border-t",
  "border-r",
  "border-b",
  "border-l",
  "border-x",
  "border-y",
  "divide",
  "outline",
  "ring",
  "decoration",
  "fill",
  "stroke",
  "accent",
  "caret",
  "shadow",
  "from",
  "via",
  "to",
];

function splitVariants(token) {
  // Split on top-level `:` (ignoring colons inside `[...]`)
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === "[") depth++;
    else if (ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) {
      parts.push(token.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(token.slice(start));
  const rawBase = parts.pop();
  const base = rawBase.replace(/^!/, "").replace(/!$/, "");
  return { variants: parts, base, raw: token };
}

function isProseChildVariant(variants) {
  return variants.some((v) => v.startsWith("prose-"));
}

function isArbitraryColor(value) {
  return (
    /^#([0-9a-f]{3,8})$/i.test(value) ||
    /^(rgb|rgba|hsl|hsla|oklch|oklab|lch|lab|color)\(/i.test(value)
  );
}

function isArbitraryLength(value) {
  return /^-?\d*\.?\d+(px|rem|em|vw|vh|ch|%)$/i.test(value) || /^calc\(/i.test(value);
}

// ---------------------------------------------------------------------------
// 3. Extract class="..." attributes from HTML & Markdown files
// ---------------------------------------------------------------------------

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (/\.(html|md)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function stripMarkdownCodeFences(content) {
  // Preserve line numbers by replacing fenced block lines with empty lines
  const lines = content.split(/\r?\n/);
  let inFence = false;
  return lines
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return "";
      }
      return inFence ? "" : line;
    })
    .join("\n");
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function extractClassAttrs(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const isMd = filePath.toLowerCase().endsWith(".md");
  const text = isMd ? stripMarkdownCodeFences(raw) : raw;
  const lines = text.split(/\r?\n/);
  const attrs = [];

  const re = /\bclass\s*=\s*"([^"]*)"/g;
  for (const m of text.matchAll(re)) {
    const line = lineNumberAt(text, m.index);
    const currentLine = lines[line - 1] ?? "";
    const prevLine = lines[line - 2] ?? "";
    if (
      currentLine.includes("tw-lint-ignore") ||
      prevLine.includes("tw-lint-ignore")
    ) {
      continue;
    }

    // Strip Hugo template tags {{ ... }} while keeping class tokens between branches
    const cleaned = m[1].replace(/\{\{[\s\S]*?\}\}/g, " ");
    const tokens = cleaned
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);

    if (tokens.length > 0) {
      attrs.push({ line, tokens });
    }
  }
  return attrs;
}

// ---------------------------------------------------------------------------
// 4. Lint rules
// ---------------------------------------------------------------------------

function lintFile(filePath, spec) {
  const relPath = path.relative(ROOT, filePath).replace(/\\/g, "/");
  const issues = [];
  const attrs = extractClassAttrs(filePath);

  const report = (severity, rule, line, token, message) => {
    issues.push({ file: relPath, line, severity, rule, token, message });
  };

  for (const { line, tokens } of attrs) {
    const parsed = tokens.map(splitVariants);

    // Identify semantic type classes and font context on this element
    const elementTypeClasses = parsed
      .filter((t) => t.variants.length === 0 && spec.typeClasses.has(t.base))
      .map((t) => t.base);

    const isPersonalName = parsed.some(
      (t) => t.variants.length === 0 && t.base === "personal-name"
    );
    const isMaterialIcon = parsed.some(
      (t) => t.variants.length === 0 && t.base === "material-symbols-outlined"
    );

    // Determine effective font family on this element for @font-face checks
    let activeFamily = spec.fontTokenToFamily.get("body") ?? "noto sans";
    if (isPersonalName) {
      activeFamily = "tiempos headline";
    } else if (isMaterialIcon) {
      activeFamily = "material symbols outlined";
    } else {
      for (const t of parsed) {
        if (t.variants.length > 0) continue;
        if (t.base === "type-mono") {
          activeFamily = spec.fontTokenToFamily.get("mono") ?? "noto sans mono";
        } else if (t.base.startsWith("font-")) {
          const famKey = t.base.slice("font-".length);
          if (spec.fontTokenToFamily.has(famKey)) {
            activeFamily = spec.fontTokenToFamily.get(famKey);
          }
        }
      }
    }

    // Track weight + style on this element (non-variant / direct element styling)
    let elementWeight = "400";
    let weightToken = null;
    let elementItalic = elementTypeClasses.includes("type-section");
    let italicToken = null;

    for (const t of parsed) {
      const { variants, base, raw } = t;
      const proseChild = isProseChildVariant(variants);

      // Rule 1: Arbitrary font-size / line-height / font-family bypasses main.css tokens
      if (/^text-\[(.+)\]$/.test(base)) {
        const inner = base.match(/^text-\[(.+)\]$/)[1];
        if (isArbitraryLength(inner)) {
          report(
            "error",
            "no-arbitrary-type-size",
            line,
            raw,
            `Arbitrary font size "${raw}" bypasses the main.css .type-* scale.`
          );
        } else if (isArbitraryColor(inner)) {
          report(
            "error",
            "palette-conformance",
            line,
            raw,
            `Arbitrary color "${raw}" bypasses the main.css monochrome/ink palette.`
          );
        }
      }

      if (/^leading-\[(.+)\]$/.test(base)) {
        report(
          "error",
          "no-arbitrary-leading",
          line,
          raw,
          `Arbitrary line-height "${raw}" bypasses main.css --type-*-leading tokens.`
        );
      }

      if (/^font-\[(.+)\]$/.test(base)) {
        report(
          "error",
          "no-arbitrary-font",
          line,
          raw,
          `Arbitrary font utility "${raw}" bypasses main.css @theme fonts.`
        );
      }

      // Rule 2: Raw Tailwind text-* sizes bypass the main.css .type-* scale (exempt Material Symbols icons)
      if (!proseChild && !isMaterialIcon && TEXT_SIZE_TOKENS.has(base)) {
        report(
          "error",
          "use-type-scale",
          line,
          raw,
          `Raw Tailwind size "${raw}" bypasses main.css — use a semantic .type-* class (.type-meta, .type-body, .type-subsection, .type-title, .type-intro, .type-page).`
        );
      }

      // Rule 2b: Raw Tailwind leading-* bypasses main.css --type-*-leading tokens (exempt Material Symbols icons)
      if (!proseChild && !isMaterialIcon && /^leading-(?!\[)/.test(base)) {
        report(
          "error",
          "use-type-leading",
          line,
          raw,
          `Raw line-height "${raw}" bypasses main.css — leading is governed by .type-* classes and @utility prose.`
        );
      }

      // Rule 2c: Redundant/legacy non-mono font-family utilities (body + .type-* already set Noto Sans)
      if (
        !proseChild &&
        variants.length === 0 &&
        /^font-(sans|serif|display|body|heading|deck)$/.test(base)
      ) {
        report(
          "error",
          "redundant-font-family",
          line,
          raw,
          `"${raw}" is redundant or legacy — main.css .type-* classes and body already govern the sans/body font family.`
        );
      }

      // Rule 3: Color palette conformance (monochrome + neutral + @theme colors)
      for (const prefix of COLOR_UTILITY_PREFIXES) {
        if (!base.startsWith(`${prefix}-`)) continue;
        const rest = base.slice(prefix.length + 1);
        const colorPart = rest.split("/")[0];

        if (colorPart.startsWith("[") && colorPart.endsWith("]")) {
          const inner = colorPart.slice(1, -1);
          if (isArbitraryColor(inner)) {
            report(
              "error",
              "palette-conformance",
              line,
              raw,
              `Arbitrary color "${raw}" is outside the main.css palette (ink, black, white, neutral-*).`
            );
          }
          break;
        }

        const hue = colorPart.split("-")[0];
        if (
          DISALLOWED_COLOR_FAMILIES.has(hue) &&
          !spec.themeColors.has(hue)
        ) {
          report(
            "error",
            "palette-conformance",
            line,
            raw,
            `Off-palette color "${raw}" — main.css uses monochrome (ink, black, white, neutral-*).`
          );
        }
        break;
      }

      // Rule 4: Conflicting utilities alongside a .type-* class on the same element
      if (!proseChild && variants.length === 0 && elementTypeClasses.length > 0) {
        const ownedProps = new Set();
        for (const tc of elementTypeClasses) {
          for (const p of spec.typeClasses.get(tc) ?? []) ownedProps.add(p);
        }

        if (
          ownedProps.has("font-size") &&
          TEXT_SIZE_TOKENS.has(base) &&
          !isPersonalName
        ) {
          report(
            "warn",
            "type-class-override",
            line,
            raw,
            `"${raw}" overrides font-size already defined by ${elementTypeClasses.join(", ")} in main.css.`
          );
        }

        if (ownedProps.has("line-height") && base.startsWith("leading-")) {
          report(
            "warn",
            "type-class-override",
            line,
            raw,
            `"${raw}" overrides line-height already defined by ${elementTypeClasses.join(", ")} in main.css.`
          );
        }

        if (
          ownedProps.has("font-family") &&
          base.startsWith("font-") &&
          base !== "font-mono" &&
          spec.fontTokenToFamily.has(base.slice("font-".length))
        ) {
          report(
            "warn",
            "type-class-override",
            line,
            raw,
            `"${raw}" overrides font-family already defined by ${elementTypeClasses.join(", ")} in main.css.`
          );
        }
      }

      // Track element weight/style for Rule 5
      if (!proseChild && variants.length === 0) {
        if (FONT_WEIGHT_MAP[base]) {
          elementWeight = FONT_WEIGHT_MAP[base];
          weightToken = raw;
        }
        if (base === "italic") {
          elementItalic = true;
          italicToken = raw;
        } else if (base === "not-italic") {
          elementItalic = false;
        }
      }
    }

    // Rule 5: Verify (family, weight, style) exists in @font-face declarations
    const loadedVariants = spec.fontFaces.get(activeFamily);
    if (loadedVariants && (weightToken || italicToken)) {
      const style = elementItalic ? "italic" : "normal";
      const key = `${elementWeight}:${style}`;
      if (!loadedVariants.has(key)) {
        const offending = [weightToken, italicToken].filter(Boolean).join(" ");
        const available = [...loadedVariants].sort().join(", ");
        report(
          "error",
          "unloaded-font-variant",
          line,
          offending,
          `Font "${activeFamily}" does not load ${elementWeight} ${style} in main.css (loaded: ${available}; font-synthesis is ${spec.hasFontSynthesisNone ? "none" : "auto"}).`
        );
      }
    }
  }

  return issues;
}

// ---------------------------------------------------------------------------
// 5. Run
// ---------------------------------------------------------------------------

if (!fs.existsSync(MAIN_CSS_PATH)) {
  console.error(`Cannot find ${MAIN_CSS_PATH}`);
  process.exit(2);
}

const spec = parseMainCss(MAIN_CSS_PATH);
const files = spec.sources.flatMap((dir) => walkFiles(dir)).sort();
const allIssues = files.flatMap((f) => lintFile(f, spec));

const errors = allIssues.filter((i) => i.severity === "error");
const warnings = allIssues.filter((i) => i.severity === "warn");

if (JSON_OUT) {
  console.log(
    JSON.stringify(
      {
        sources: spec.sources.map((s) => path.relative(ROOT, s)),
        filesScanned: files.length,
        errors: errors.length,
        warnings: warnings.length,
        issues: allIssues,
      },
      null,
      2
    )
  );
} else {
  if (allIssues.length === 0) {
    console.log(
      `OK: ${files.length} files scanned against assets/css/main.css — 0 issues.`
    );
  } else {
    for (const issue of allIssues) {
      const tag = issue.severity === "error" ? "ERROR" : "WARN ";
      console.log(
        `${issue.file}:${issue.line}  ${tag} [${issue.rule}] ${issue.token}\n  ${issue.message}`
      );
    }
    console.log(
      `\nScanned ${files.length} files: ${errors.length} error(s), ${warnings.length} warning(s).`
    );
  }
}

const shouldFail = errors.length > 0 || (STRICT && warnings.length > 0);
process.exit(shouldFail ? 1 : 0);
