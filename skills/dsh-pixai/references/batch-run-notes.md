# PixAI batch-run field notes (observed 2026-12-17)

> **Reference only — not fixed selectors.** These are dated observations from one run. The skill body
teaches you to map the live page for 4+ image runs; use these notes only as hints about what kind of
structure to look for. Always re-inspect the current DOM before acting.

These notes come from one large run (90 images, one per outfit) on the Korean PixAI website using
DSH's `ego_loopback_browser` tool over a shared user browser. Treat them as starting points, not
permanent selectors: re-inspect the live page before relying on any locator.

## Environment used

- Generator URL: https://pixai.art/ko/generator/image (Korean UI; logged-in account, credits visible top-center).
- Browser tool: `ego_loopback_browser` with actions health / create / navigate / snapshot / click / fill /
  screenshot / finish. Refs in snapshots look like `[ref=123]` and can be passed as `selector: "ref=123"`;
  role selectors like `role:button[name="생성! 2,100"]` also work; `[ref=123]` style CSS does not.
- Page reload via `navigate` to the generator URL **reset selected recipes and the model** back to defaults
  (Tsubaki.3 Flash, cost 3,200 vs the configured 2,100 at one point). Avoid reloading after the user has
  configured settings. Empty `fill` + fresh `fill` after clicking the editor fixed a stale-content state
  (the 5,000-char warning lingering from old text).

## Generator DOM (observed)

- Positive prompt editor: `div[contenteditable="true"]` (snapshot shows it under "Resize prompt field").
  Click it first, then `fill`. A fill immediately after a page load sometimes silently did nothing
  (returned same snapshot); retrying after a click succeeded.
- Generate button: accessible name `생성! <cost>` — e.g. `role:button[name="생성! 2,100"]`. Cost changes with
  settings (2,100 configured; default 3,200).
- Prompt length warning appears as a paragraph under the editor when content > 5,000 chars:
  "프롬프트가 5000자를 초과했습니다. 모델이 모든 내용을 처리하지 못해 일부 내용이 생성 결과에 반영되지 않을 수 있어요…"
- "생성을 시작했습니다" notification dialog can persist across many later submissions; it is not proof that a
  particular click was accepted. Credits decrement (e.g. 2,100 per image) is better confirmation.
- Settings panel ("설정" tab): 장수 radios `묶음 (x4)` / `1장`; ratio 5:3, 1:1, 16:9, 4:3 plus 세로형/사용자 지정 크기;
  resolution XL 1888×1056, L 1632×912, M 1280×720. User configured 1장, 16:9, XL → 1888×1056 images.
- Left sidebar "생성 역사" has searchbox `role:searchbox[name="이미지 검색"]`; searching by a scene keyword
  filtered correctly, but clicking a result thumbnail performs **매개변수 재사용** (restores settings/banner
  "이번 생성에 사용된 모든 설정을 복사했어요" with 실행 취소), not a preview. Do not use it to download.
- Model/Recipe tab shows selected recipes (e.g. "Moe Pastel", "Kawaii Bishoujo Style 🎀", "Moe Saku 2") and
  currently selected model.

## Queue behavior

- Queue-full modal text: "대기열에 너무 많은 작업이 있습니다 / 최대 동시 작업 수에 도달했습니다. 나중에 다시 시도하세요."
  with a 확인 button. Jobs that hit this modal are not submitted.
- Observed cap: roughly 21–22 concurrent jobs. A burst of ~22 submissions hit it; pacing at ~10 s per
  submission completed 90 images without hitting it again (20 s pacing also safe).
- When queue-full: dismiss with 확인, wait ~20–25 s, then re-submit the same prompt (after confirming the
  editor still holds it).

## Library retrieval

- URL: https://pixai.art/ko/generator/image/library ("라이브러리" → "생성 기록").
- Cards are buttons with accessible name "Open generation" (18 visible per page initially, newest first).
- Clicking opens a `dialog "생성된 이미지"` with buttons: Previous image / Next image / More actions /
  Good result / Poor result / Download / Add to bookmarks / Close. Details panel has "원본 프롬프트" and
  "재작성된 프롬프트" text blocks.
- Traversing newest → older with "Next image" worked; each image's original prompt includes the exact
  submitted prompt text (including a unique trailing marker such as `Wallpaper scene: <title>.`).
  Use that marker to map images to items instead of visual matching.
- The library search box did not find by full prompt substring in testing (returned no results for
  "Retro beach boardwalk"); traversal is reliable.
- Download button triggers a browser download named `from-PixAI-<id>.png` into the user's Downloads folder.
  Wait/poll for the new file (do not assume it lands instantly). The file may be locked briefly right after
  download; retry delete/move. Some downloads are 2.4–4 MB, 1888×1056 PNG.
- Newest items can appear in the library before a previous page's list refreshes; reloading the library page
  was needed once to see the newest image. Wait a few seconds after navigating.

## Common pitfalls observed

- Clicking a history thumbnail while trying to "select" an image actually applies parameter reuse; it also
  can leave the editor showing an unrelated prompt. Undo via 실행 취소 or don't click.
- The sidebar "생성을 시작했습니다" dialog sticks around; don't infer submission success from it.
- After a click, the central preview updates after ~1.5–2.5 s; poll the snapshot until the content changes
  before acting on it (or rely on modal-based retrieval where available).
- The first batch batch included prompts that failed to submit because of queue-full; the manifest ended at
  89/90 and the missing item had to be regenerated separately. Always reconcile the submission journal, the
  library modal scenes and the manifest at the end.
- Going back to the generator after viewing the library reloads the page and resets recipes. Restore via
  "매개변수 재사용" on an existing result if it matches the user's configuration.

## Result sizes (observed)

- 90 PNGs, all 1888×1056, ~2.47–3.87 MB each, total ~288 MB. Contact sheet (10×9 tiles, 240×134 each) at
  2400×1206 JPEG made visual QA fast.

## Batch deliverable layout used

```
dsh-pixai/
  001_<outfit_id>.png … 090_<outfit_id>.png
  manifest.json      # item → scene, filename, bytes, downloaded_at
  prompts.json       # full prompts + filename mapping
  gallery.html       # lazy-loaded gallery with expandable prompts
  README.md          # index table
  contact_sheet.jpg  # optional QA sheet
```
