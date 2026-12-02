import {alphaBounds, fitGlyph, renderVariants, TILE, DEFAULT_GLYPH} from "./icon-core.mjs";

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_PIXELS = 16_000_000;
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
const outputs = {
  "icon.png": "Normal",
  "icon_disabled.png": "Disabled",
  "icon_night.png": "Night",
  "icon_disabled_night.png": "Disabled night"
};

// An SVG is decoded as an image, never inserted as live document markup.
async function readArtwork(file, loadImage, canvas) {
  if (!file.size || file.size > MAX_BYTES) throw Error("Choose a PNG or SVG up to 20 MiB.");
  const name = file.name.toLowerCase();
  if (!/\.(png|svg)$/.test(name)) throw Error("Choose a PNG or SVG.");
  const svg = name.endsWith(".svg");
  if (!svg) {
    const head = new Uint8Array(await file.slice(0, 24).arrayBuffer());
    if (head.length < 24 || !pngSignature.every((byte, i) => head[i] === byte) ||
        String.fromCharCode(...head.slice(12, 16)) !== "IHDR") throw Error("This file is not a PNG.");
    const view = new DataView(head.buffer);
    if (view.getUint32(16) * view.getUint32(20) > MAX_PIXELS) throw Error("Artwork exceeds 16 megapixels.");
  }
  const url = URL.createObjectURL(new Blob([file], {type: svg ? "image/svg+xml" : "image/png"}));
  try {
    const image = await loadImage(url);
    const w = image.naturalWidth, h = image.naturalHeight;
    if (!w || !h || w * h > MAX_PIXELS) throw Error("Artwork must have visible dimensions and be at most 16 megapixels.");
    const source = canvas(w, h);
    const ctx = source.getContext("2d", {willReadFrequently: true});
    ctx.drawImage(image, 0, 0);
    const bounds = alphaBounds(ctx.getImageData(0, 0, w, h).data, w, h);
    return {source, bounds};
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function setupIconStudio({$, canvas, loadImage, zipStore, bytes, download, requestTransfer}) {
  let artwork, generated, pending = false, epoch = 0, canTransfer = () => false;
  const app = $("icon-app");
  const value = id => $("icon-" + id).value;
  const setError = message => {
    $("icon-error").textContent = message || "";
    $("icon-error").hidden = !message;
  };
  const updateButtons = () => {
    $("icon-zip").disabled = !generated;
    $("icon-transfer").disabled = !generated || !app.value || !canTransfer();
  };
  function number(id) {
    const el = $("icon-" + id);
    if (!el.validity.valid || !Number.isFinite(el.valueAsNumber)) throw Error("Enter a value between " + el.min + " and " + el.max + ".");
    return el.valueAsNumber;
  }
  function render() {
    generated = null;
    const style = value("style"), original = style === "original", treatment = value("treatment"), count = Number(value("count"));
    const gradient = !original || treatment === "gradient";
    $("icon-advanced").hidden = !original;
    $("icon-preset-note").hidden = original;
    $("icon-angle-wrap").hidden = !gradient;
    $("icon-angle-value").textContent = value("angle") + "°";
    $("icon-colors").hidden = treatment === "keep";
    $("icon-first-color-label").textContent = treatment === "solid" ? "Color" : "Top left";
    for (const corner of document.querySelectorAll("[data-gradient-corner]")) corner.hidden = treatment !== "gradient";
    $("icon-night-options").hidden = count !== 4;
    $("icon-transfer-note").textContent = (count === 4 ? "Adds Icon.png, IconDay.png and IconNight.png." : "Adds Icon.png.") + " Disabled artwork stays out of the pack.";
    const previews = $("icon-previews");
    previews.replaceChildren();
    $("icon-empty").hidden = false;
    $("icon-empty").textContent = pending ? "Reading artwork…" : "Choose artwork to preview the generated icons.";
    updateButtons();
    if (!artwork) return;
    try {
      const tile = canvas(TILE, TILE);
      const ctx = tile.getContext("2d");
      const b = artwork.bounds;
      const placement = fitGlyph(b, original ? number("size") : DEFAULT_GLYPH);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(artwork.source, b.x, b.y, b.width, b.height, placement.x, placement.y, placement.width, placement.height);
      const pixels = ctx.getImageData(0, 0, TILE, TILE);
      const colors = original && treatment !== "keep"
        ? Array.from({length: gradient ? 4 : 1}, (_, i) => value("color-" + i))
        : null;
      const variants = renderVariants(pixels.data, {
        style, colors, angle: gradient ? Number(value("angle")) : 0, count,
        ...(original ? {
          disabledColor: value("disabled-color"), disabledOpacity: number("disabled-opacity") / 100,
          ...(count === 4 ? {nightBrightness: number("night-brightness") / 100, disabledNightOpacity: number("disabled-night-opacity") / 100} : {})
        } : {})
      });
      const result = {};
      for (const [name, data] of Object.entries(variants)) {
        pixels.data.set(data);
        ctx.putImageData(pixels, 0, 0);
        result[name] = tile.toDataURL("image/png");
        const card = document.createElement("div");
        card.className = "slot";
        const heading = document.createElement("h3");
        heading.textContent = outputs[name];
        const frame = document.createElement("div");
        frame.className = "slot-art";
        const preview = new Image();
        preview.alt = outputs[name] + " preview";
        preview.src = result[name];
        frame.append(preview);
        const link = document.createElement("a");
        link.className = "button";
        link.href = result[name];
        link.download = name;
        link.setAttribute("aria-label", "Download " + name);
        link.textContent = "PNG";
        card.append(heading, frame, link);
        previews.append(card);
      }
      generated = result;
      $("icon-empty").hidden = true;
      setError("");
      updateButtons();
    } catch (err) {
      previews.replaceChildren();
      $("icon-empty").hidden = true;
      setError(err.message);
    }
  }
  $("icon-source").addEventListener("change", async event => {
    const file = event.currentTarget.files[0];
    if (!file) return;
    const token = ++epoch;
    artwork = null;
    pending = true;
    setError("");
    $("icon-status").textContent = "";
    render();
    try {
      const decoded = await readArtwork(file, loadImage, canvas);
      if (token === epoch) artwork = decoded;
    } catch (err) {
      if (token === epoch) {
        setError(err.message);
        event.target.value = "";
      }
    } finally {
      if (token === epoch) {
        pending = false;
        render();
      }
    }
  });
  for (const id of ["style", "count", "angle", "size", "treatment", "color-0", "color-1", "color-2", "color-3", "disabled-color", "disabled-opacity", "night-brightness", "disabled-night-opacity"]) {
    $("icon-" + id).addEventListener("input", render);
  }
  app.addEventListener("change", updateButtons);
  $("icon-zip").addEventListener("click", () => {
    if (generated) download("canvas-icons.zip", zipStore(Object.entries(generated).map(([name, src]) => ({name, data: bytes(src)}))));
  });
  $("icon-transfer").addEventListener("click", () => {
    if (!generated || !app.value || !canTransfer()) return;
    try {
      if (!requestTransfer(app.value, generated)) return;
      $("icon-status").textContent = "Added to your Pack Studio draft.";
    } catch (err) {
      setError(err.message);
    }
  });
  return function syncApplications(applications, available) {
    canTransfer = available;
    const current = app.value;
    app.options.length = 1;
    const sorted = [...applications].sort((a, b) => a.name.localeCompare(b.name));
    for (const a of sorted) app.add(new Option(a.name + " (" + a.kind + " / " + a.id + ")", a.kind + "/" + a.id));
    app.value = [...app.options].some(option => option.value === current) ? current : "";
    app.disabled = !applications.length;
    updateButtons();
  };
}
