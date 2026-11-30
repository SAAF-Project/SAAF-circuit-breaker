import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MerkleTree } from "../src/components/merkle";

test("the installed React renderer can display a workpaper's Merkle root", () => {
  const root = "abc123ef".repeat(8);
  const html = renderToStaticMarkup(createElement(MerkleTree, { leaves: [root], root }));
  assert.ok(html.includes(root), "the rendered workpaper must show its root");
});
