"""Python 3.9+. Build the local book; --web DIR also builds a fresh static site."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile
import zlib

ROOT = Path(__file__).resolve().parent
MODULES = (
    "three.core.js", "three.module.min.js", "lib/paperkit-2d.js",
    "lib/paper-motion.js", "lib/paper-sound.js", "lib/paperkit-3d.js",
    "harness.js", "kit.js", "stage.js", "binding.js", "world.js",
    "audio.js", "story.js",
)
MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".webp": "image/webp"}
MARKER = "<!--BOOT-->"


def read(name):
    # All components of a media name have already passed the allowlist.
    p = ROOT
    for part in name.split("/"):
        p = p / part
        if p.is_symlink():
            raise ValueError(f"不能打包符号链接 {name}")
    if not p.is_file() or ROOT not in p.resolve().parents:
        raise ValueError(f"请检查本地文件 {name}")
    return p.read_bytes()


def image_container(data, ext):
    # Reject renamed text and malformed containers. The browser decodes pixels.
    if ext == ".png":
        if not data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"):
            return False
        i, pixels = 8, False
        while i + 12 <= len(data):
            n = int.from_bytes(data[i:i+4], "big")
            chunk = data[i+4:i+8+n]
            i += n + 12
            if i > len(data) or zlib.crc32(chunk) != int.from_bytes(data[i-4:i], "big"):
                return False
            if chunk[:4] == b"IDAT" and n:
                pixels = True
            if chunk[:4] == b"IEND":
                return pixels and not n and i == len(data)
        return False
    if ext == ".webp":
        if (data[:4] != b"RIFF" or data[8:12] != b"WEBP" or
                int.from_bytes(data[4:8], "little") + 8 != len(data)):
            return False
        i, pixels = 12, False
        while i + 8 <= len(data):
            tag = data[i:i+4]
            n = int.from_bytes(data[i+4:i+8], "little")
            if tag == b"VP8 " and n >= 10 and data[i+11:i+14] == b"\x9d\x01\x2a":
                pixels = True
            if tag == b"VP8L" and n >= 5 and data[i+8:i+9] == b"\x2f":
                pixels = True
            i += 8 + n + (n % 2)
        return pixels and i == len(data)
    if not (data.startswith(b"\xff\xd8\xff") and data.endswith(b"\xff\xd9")):
        return False
    i, frame = 2, False
    while i + 4 < len(data) and data[i] == 255:
        if data[i+1] == 255:
            i += 1
            continue
        tag = data[i+1]
        size = int.from_bytes(data[i+2:i+4], "big")
        if size < 2 or i + 2 + size >= len(data):
            return False
        if 0xc0 <= tag <= 0xc3 and size >= 11:
            frame = True
        if tag == 0xda:
            return frame and size >= 8 and i + 2 + size < len(data) - 2
        i += 2 + size
    return False


def unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("media.json 有重复的图像标识")
    return obj


def media():
    manifest = ROOT / "media.json"
    if not manifest.exists() and not manifest.is_symlink():
        return {}
    table = json.loads(read("media.json").decode("utf-8-sig"), object_pairs_hook=unique)
    if not isinstance(table, dict):
        raise ValueError("media.json 应为图像标识到相对路径的对象")
    output = {}
    for key, name in table.items():
        if not key.strip() or not isinstance(name, str) or not re.fullmatch(
                r"media/(?:[\w-][\w .-]*/)*[\w-][\w .-]*\.(?:png|webp|jpg|jpeg)", name, re.I):
            raise ValueError(f"无效图像项 {key!r}，限 media/ 内的静态 PNG、WebP 或 JPEG")
        ext, data = Path(name).suffix.lower(), read(name)
        if not image_container(data, ext):
            raise ValueError(f"图像内容或扩展名不符 {name}")
        output[key] = (ext, data)
    return output


BOOT = r"""
(async (images, sources) => {
  if (document.readyState === 'loading')
    await new Promise(done => document.addEventListener('DOMContentLoaded',done,{once:true}));
  const modules=Object.create(null);
  for (const [file,raw] of sources) {
    const js=raw.replace(/\b(from|import)\s*(['"])([^'"\n]+)\2/g,
      (match,op,q,id) => modules[id] ? op+' '+q+modules[id]+q : match);
    const url=URL.createObjectURL(new Blob([js,'\n//# sourceURL='+file+'\n'],{type:'text/javascript'}));
    modules['./'+file.split('/').pop()]=modules['./'+file]=modules['papercraft/'+file]=url;
    if(file==='three.module.min.js')modules.three=url;
  }
  window.images=Object.create(null);
  const groups=new Map(),pending=new Map();
  for(const [key,url] of images){
    const group=Number(/^p([1-9]\d*)[.]/.exec(key)?.[1]||1);
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push([key,url]);
  }
  window.loadArt=n=>{
    if(pending.has(n))return pending.get(n);
    const rows=groups.get(n)||[];
    let next=0;
    async function decode(){
      while(next<rows.length){
        const [key,url]=rows[next++];
        if(window.images[key])continue;
        const image=new Image();image.src=url;
        try{await image.decode()}catch{throw Error('图像加载失败 '+key)}
        window.images[key]=image;
      }
    }
    const job=Promise.all(Array.from({length:Math.min(4,rows.length)},decode))
      .catch(e=>{pending.delete(n);throw e});
    pending.set(n,job);return job
  };
  await window.loadArt(1);
  await import(modules['./story.js']);
})
"""
FAIL = """(e=>{const s=document.querySelector('#status');
if(s){s.hidden=false;s.textContent='书页载入失败，'+e.message}
console.error(e)})"""


def encode(value):
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False).replace("<", "\\u003c")


def atomic(dest, data):
    if dest.is_symlink():
        raise ValueError(f"拒绝写入符号链接 {dest.name}")
    with tempfile.NamedTemporaryFile(dir=dest.parent, delete=False) as tmp:
        temp = Path(tmp.name)
        try:
            tmp.write(data)
            tmp.close()
            os.chmod(temp, 0o644)
            os.replace(temp, dest)
        finally:
            temp.unlink(missing_ok=True)


def build(web):
    if web is not None and (web.is_symlink() or (web.exists() and
            (not web.is_dir() or any(web.iterdir())))):
        raise ValueError("--web 需要空目录或全新的目录，避免发布旧文件")
    shell = read("shell.html").decode("utf-8-sig")
    license_text = read("LICENSES.txt").decode("utf-8-sig")
    if shell.count(MARKER) != 1 or not license_text.strip() or re.search(r"--!?>", license_text):
        raise ValueError("检查唯一的 <!--BOOT--> 和许可证文本")
    comment = "<!--\n" + license_text + "\n-->\n"
    sources = [[name, read(name).decode("utf-8-sig")] for name in MODULES]
    cards = media()

    def bundle(directory):
        def resource(data, suffix):
            name = "r/" + hashlib.sha256(data).hexdigest()[:24] + suffix
            atomic(directory / name, data)
            return name
        urls = [[key, resource(blob, ext) if directory else
                 "data:" + MIME[ext] + ";base64," + base64.b64encode(blob).decode("ascii")]
                for key, (ext, blob) in cards.items()]
        body = BOOT + "(" + encode(urls) + "," + encode(sources) + ").catch(" + FAIL + ");"
        if directory:
            file = resource(body.encode(), ".js")
            script = (f'<script defer src="{file}" onerror="' +
                      FAIL + "(Error('请检查引擎文件'))" + '"></script>')
        else:
            script = "<script>" + body + "</script>"
        return shell.replace(MARKER, comment + script).encode()

    atomic(ROOT / "index.html", bundle(None))
    print("离线版", ROOT / "index.html")
    if web is not None:
        (web / "r").mkdir(parents=True)
        atomic(web / "index.html", bundle(web))
        print("网络版", web / "index.html")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--web", type=Path, metavar="DIR", help="额外输出到新的静态站点目录")
    try:
        build(cli.parse_args().web)
    except (ValueError, OSError) as error:
        cli.error(str(error))
