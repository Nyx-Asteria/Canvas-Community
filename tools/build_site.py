#!/usr/bin/env python3
"""Validate community archives and assemble the static site."""
import argparse
import json
import re
import shutil
import stat
import struct
import zipfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 32 * 1024 * 1024
VARIANTS = {"Icon.png", "IconDay.png", "IconNight.png"}
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
PACKAGE = re.compile(r"[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)+")
VERSION = re.compile(r"\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?")

def require(ok, message):
    if not ok:
        raise ValueError(message)

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def png_size(data):
    require(len(data) >= 45 and data[:8] == b"\x89PNG\r\n\x1a\n", "Not a PNG")
    pos = 8
    size = None
    seen_idat = False
    while pos + 12 <= len(data):
        n, typ = struct.unpack_from(">I4s", data, pos)
        end = pos + 12 + n
        require(end <= len(data), "Truncated PNG chunk")
        payload = data[pos + 8:pos + 8 + n]
        crc = struct.unpack_from(">I", data, pos + 8 + n)[0]
        require(zlib.crc32(typ + payload) == crc, "PNG CRC mismatch")
        if pos == 8:
            require(typ == b"IHDR" and n == 13, "Invalid PNG header")
            w, h = struct.unpack_from(">II", payload)
            require(0 < w <= 8192 and 0 < h <= 8192, "Invalid PNG dimensions")
            size = (w, h)
        if typ == b"IDAT":
            seen_idat = True
        if typ == b"IEND":
            require(n == 0 and end == len(data) and seen_idat and size, "Invalid PNG termination")
            return size
        pos = end
    raise ValueError("PNG has no IEND")

def check_manifest(m, folder):
    require(isinstance(m, dict), "Manifest must be an object")
    required = {"schemaVersion", "id", "name", "author", "version", "description", "compatibility", "license"}
    require(required <= m.keys() <= required | {"preview"}, "Manifest fields do not match draft schema")
    require(type(m["schemaVersion"]) is int and m["schemaVersion"] == 1, "Unsupported schema")
    require(isinstance(m["id"], str) and len(m["id"]) <= 80 and SLUG.fullmatch(m["id"]) and m["id"] == folder, "Pack ID must equal folder name")
    for k, limit in (("name", 100), ("author", 100), ("license", 120)):
        require(isinstance(m[k], str) and m[k].strip() and len(m[k]) <= limit, "Invalid " + k)
    require(isinstance(m["description"], str) and len(m["description"]) <= 2000, "Invalid description")
    require(isinstance(m["version"], str) and VERSION.fullmatch(m["version"]), "Invalid version")
    c = m["compatibility"]
    require(isinstance(c, dict) and set(c) == {"kia", "hyundai"} and all(type(v) is bool for v in c.values()) and any(c.values()), "Invalid compatibility")
    require(m.get("preview", "preview.png") == "preview.png", "Invalid preview name")

def validate_pack(folder, factory_ids):
    name = folder.name
    require(not folder.is_symlink() and SLUG.fullmatch(name), "Invalid pack folder")
    require(all(p.is_file() and not p.is_symlink() for p in folder.iterdir()), "Unexpected pack directory or symlink")
    require({p.name for p in folder.iterdir()} == {name + ".zip", "manifest.json", "preview.png"}, "Unexpected or missing pack files")
    manifest = read_json(folder / "manifest.json")
    check_manifest(manifest, name)
    preview = (folder / "preview.png").read_bytes()
    require(len(preview) <= 8 * 1024 * 1024, "Preview exceeds 8 MiB")
    png_size(preview)
    path = folder / (name + ".zip")
    require(path.stat().st_size <= LIMIT, "ZIP exceeds 32 MiB")
    with zipfile.ZipFile(path) as z:
        entries = z.infolist()
        require(3 <= len(entries) <= 1000, "Invalid ZIP entry count")
        require(sum(i.file_size for i in entries) <= LIMIT, "Uncompressed ZIP exceeds 32 MiB")
        seen = set()
        icons = 0
        for i in entries:
            n = i.filename
            require(n and len(n) <= 240 and "\\" not in n and not n.startswith("/") and all(p not in ("", ".", "..") for p in n.split("/")), "Unsafe archive path: " + n)
            require(n.casefold() not in seen, "Duplicate archive path: " + n)
            seen.add(n.casefold())
            require(not i.is_dir() and not stat.S_ISLNK(i.external_attr >> 16) and not i.flag_bits & 1, "Directories, symlinks and encrypted files not allowed")
            require(i.compress_type in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED), "Unsupported ZIP compression")
            data = z.read(i)
            if n == "manifest.json":
                require(json.loads(data) == manifest, "External and embedded manifests differ")
            elif n == "preview.png":
                require(data == preview, "External and embedded previews differ")
            else:
                p = n.split("/")
                require(len(p) in (3, 4) and p[-1] in VARIANTS, "Unexpected archive entry: " + n)
                valid = (len(p) == 3 and ((p[0] == "Factory" and p[1] in factory_ids) or (p[0] == "Mods" and PACKAGE.fullmatch(p[1])))) or (len(p) == 4 and p[0] == "Mods" and SLUG.fullmatch(p[1]) and SLUG.fullmatch(p[2]))
                require(valid, "Unknown factory identifier or invalid mod entry: " + n)
                require(len(data) <= 256 * 1024 and png_size(data) == (99, 99), "Replacement must be a 99 x 99 PNG: " + n)
                icons += 1
        require("manifest.json" in z.namelist() and "preview.png" in z.namelist(), "Missing required metadata")
        require(icons >= 1, "At least one valid replacement icon is required")
    return {**manifest, "downloadPath": f"IconPacks/{name}/{name}.zip", "previewPath": f"IconPacks/{name}/preview.png", "iconVariants": icons}

def validate_wallpaper(folder):
    n = folder.name
    require(not folder.is_symlink() and SLUG.fullmatch(n), "Invalid wallpaper folder")
    require({p.name for p in folder.iterdir()} == {n + ".png", "manifest.json"} and all(p.is_file() and not p.is_symlink() for p in folder.iterdir()), "Unexpected or missing wallpaper files")
    m = read_json(folder / "manifest.json")
    require(isinstance(m, dict) and set(m) == {"id", "name", "author", "license", "width", "height"}, "Invalid wallpaper manifest")
    require(m["id"] == n and all(isinstance(m[k], str) and m[k].strip() for k in ("name", "author", "license")), "Invalid wallpaper metadata")
    path = folder / (n + ".png")
    require(path.stat().st_size <= LIMIT, "Wallpaper exceeds 32 MiB")
    require(type(m["width"]) is int and type(m["height"]) is int and png_size(path.read_bytes()) == (m["width"], m["height"]), "Wallpaper dimensions do not match metadata")
    url = f"Wallpapers/{n}/{n}.png"
    return {**m, "downloadPath": url, "previewPath": url}

def build(out):
    factory = read_json(ROOT / "Registry/factory-apps.json")
    mods = read_json(ROOT / "Registry/mod-apps.json")
    policy = read_json(ROOT / "Registry/icon-policy.json")
    require(policy["width"] == policy["height"] == 99 and set(policy["variants"]) == VARIANTS, "Unexpected icon policy")
    ids = {a["id"] for a in factory["applications"]}
    require(len(ids) == len(factory["applications"]), "Duplicate factory IDs")
    require(len({a["id"].casefold() for a in mods["applications"]}) == len(mods["applications"]), "Duplicate mod IDs")
    catalog = {"packs": [], "wallpapers": []}
    for root, kind, validate in (("IconPacks", "packs", lambda p: validate_pack(p, ids)), ("Wallpapers", "wallpapers", validate_wallpaper)):
        for p in sorted((ROOT / root).iterdir()):
            if p.name == "README.md" and p.is_file() and not p.is_symlink():
                continue
            require(p.is_dir() and not p.is_symlink(), "Unexpected gallery entry: " + str(p))
            catalog[kind].append(validate(p))
    require(not out.exists(), "Output directory must not already exist")
    shutil.copytree(ROOT / "Website", out)
    for name in ("Registry", "Documentation", "IconPacks", "Wallpapers"):
        shutil.copytree(ROOT / name, out / name)
    (out / "catalog.json").write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    (out / ".nojekyll").touch()
    print(f"Built site: {len(catalog['packs'])} icon packs, {len(catalog['wallpapers'])} wallpapers")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "_site")
    build(parser.parse_args().output.resolve())
