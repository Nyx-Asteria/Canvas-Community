import json
import struct
import tempfile
import unittest
import zipfile
import zlib
from pathlib import Path
from tools.build_site import validate_pack, png_size

def png(w,h):
    def chunk(t,d):
        return struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d))
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,6,0,0,0))+chunk(b"IDAT",zlib.compress((b"\0"+b"\0"*w*4)*h))+chunk(b"IEND",b"")

class PackTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.folder=Path(self.temp.name)/"test"
        self.folder.mkdir()
        self.manifest={"schemaVersion":1,"id":"test","name":"Test","author":"Artist","version":"1.0.0","description":"","compatibility":{"kia":True,"hyundai":False},"license":"CC-BY-4.0","preview":"preview.png"}
        self.preview=png(100,100)
        (self.folder/"manifest.json").write_text(json.dumps(self.manifest))
        (self.folder/"preview.png").write_bytes(self.preview)
    def archive(self,entries):
        with zipfile.ZipFile(self.folder/"test.zip","w") as z:
            z.writestr("manifest.json",json.dumps(self.manifest))
            z.writestr("preview.png",self.preview)
            for name,data in entries:
                z.writestr(name,data)
    def test_one_icon(self):
        self.archive([("Factory/Radio/Icon.png",png(99,99))])
        self.assertEqual(validate_pack(self.folder,{"Radio"})["iconVariants"],1)
    def test_mod_only(self):
        self.archive([("Mods/com.example.app/IconNight.png",png(99,99))])
        self.assertEqual(validate_pack(self.folder,set())["iconVariants"],1)
    def test_wrong_size(self):
        self.archive([("Factory/Radio/Icon.png",png(98,99))])
        with self.assertRaises(ValueError):validate_pack(self.folder,{"Radio"})
    def test_traversal(self):
        self.archive([("../bad.png",png(99,99))])
        with self.assertRaises(ValueError):validate_pack(self.folder,set())
    def test_zero_icons(self):
        self.archive([])
        with self.assertRaises(ValueError):validate_pack(self.folder,set())
    def test_bad_crc(self):
        p=bytearray(png(99,99));p[-1]^=1
        with self.assertRaises(ValueError):png_size(p)

    def test_distinct_menu_entries(self):
        self.archive([("Mods/engineering-dealer-menus/engineering/Icon.png",png(99,99)),("Mods/engineering-dealer-menus/dealer/Icon.png",png(99,99))])
        self.assertEqual(validate_pack(self.folder,set())["iconVariants"],2)
    def test_invalid_nested_entry(self):
        self.archive([("Mods/engineering-dealer-menus/../Icon.png",png(99,99))])
        with self.assertRaises(ValueError):validate_pack(self.folder,set())
    def test_no_nested_factory_entries(self):
        self.archive([("Factory/Radio/extra/Icon.png",png(99,99))])
        with self.assertRaises(ValueError):validate_pack(self.folder,{"Radio"})
