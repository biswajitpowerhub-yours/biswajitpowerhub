import assert from "node:assert/strict";
import { hasReadableContrastOnWhite, safeAccent, safeColor } from "./format.ts";

assert.equal(hasReadableContrastOnWhite("#0C7C8C"), true);
assert.equal(hasReadableContrastOnWhite("#B42318"), true);
assert.equal(hasReadableContrastOnWhite("#FFFFFF"), false);
assert.equal(hasReadableContrastOnWhite("not-a-colour"), false);
assert.equal(safeAccent("#FFFFFF"), "#0C7C8C");
assert.equal(safeAccent("#123456"), "#123456");
assert.equal(safeColor("#FFFF00", "#B42318"), "#B42318");

process.stdout.write("Color contrast checks passed.\n");
