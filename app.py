"""词光 Wordlight —— Flask 托管入口。

游戏/应用为纯前端单页（HTML + CSS + 原生 JS），后端只负责托管静态资源。
`static_url_path=""` 让 `static/` 直接挂到根路径，页面中的相对引用无需改动。
"""

import os
from pathlib import Path

from flask import Flask, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

# 运行时目录：本项目不落库，保留统一入口以便部署时挂载可写目录
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE_DIR / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

app = Flask(__name__, static_folder=str(STATIC_DIR), static_url_path="")


@app.get("/healthz")
def healthz():
    """部署探活接口：不读数据、不校验登录。"""
    return "ok", 200


@app.get("/")
def index():
    return send_from_directory(STATIC_DIR, "index.html")


if __name__ == "__main__":
    print("本地调试请用：flask --app app run --port 5000 --host 0.0.0.0")
    print("线上启动：gunicorn app:app")
