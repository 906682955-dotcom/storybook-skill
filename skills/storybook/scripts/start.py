"""Create an independent, editable pop-up book in a fresh directory."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys


def main():
    parser = argparse.ArgumentParser(description="新建一份独立的纸艺书，保留原有项目")
    parser.add_argument("directory", type=Path, help="新建的项目目录")
    args = parser.parse_args()
    source = Path(__file__).resolve().parents[1] / 'assets' / 'stage'
    dest = args.directory.expanduser()
    if dest.is_symlink() or dest.exists():
        parser.error("目录已经存在。请指定一个新目录，更新旧项目请运行旧项目的 pack.py")
    if source in dest.resolve().parents:
        parser.error("请在模板目录之外新建项目")
    shutil.copytree(source, dest, ignore=shutil.ignore_patterns('__pycache__', '*.pyc', '.DS_Store', 'index.html'))
    (dest / 'media').mkdir(exist_ok=True)
    subprocess.run([sys.executable, '-B', str(dest / 'pack.py')], check=True)
    print("浏览器中打开", (dest / 'index.html').resolve())
    print("在此目录修改 world.js，随后运行 python3 pack.py")


if __name__ == '__main__':
    main()
