# 词光 Wordlight · 背单词

> 仓库地址：https://github.com/FQM-0/culiu-Evan-wu-wordlight

## 项目简介

「把背单词变成每天最想打开的小事」——一款纯前端的游戏化背单词应用。不靠打卡硬背、不靠抄写，而是用小游戏、AI 出题与恰到好处的奖励把记忆过程拆成短回合。账号与学习数据全部保存在浏览器本地（localStorage），不联网、不上传。

## 主要功能

- **本地账号**：注册 / 登录 / 退出，数据只存在本机，换浏览器不互通
- **闯关式记词**：单词以卡片 + 小游戏形式出现，答对即时反馈与连击
- **AI 出题**：根据已学词生成选择题 / 拼写题，避免反复刷同一批题
- **奖励系统**：宝石、银行、火焰（连续天数）、徽章等进度激励
- **词库与图鉴**：分级别词库、已学/待学筛选、学习统计
- **纯 SVG 图标 + 移动端优先布局**：图标以内联 symbol 提供，无外部图片与字体依赖

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | Python 3.13 + Flask 3.1（只做静态托管与 `/healthz`） |
| 前端 | 原生 HTML + CSS + JS，无框架、无构建步骤 |
| 存储 | 浏览器 localStorage（账号、学习记录、奖励） |
| 线上运行 | gunicorn（`gunicorn app:app`） |

## 项目架构

```
背单词/
├── app.py                  Flask 入口：/ 与 /healthz
├── requirements.txt        flask / werkzeug / gunicorn（版本已锁定）
├── check.py                deploy-kit-v1 部署自检（12 项）
├── static/
│   ├── index.html          单页骨架：登录、首页、词库、学习、奖励、个人页
│   ├── style.css           全站样式（160 KB）
│   └── script.js           应用逻辑（310 KB）：账号、词库、关卡、奖励
└── data/                   运行时目录（自动创建，已被 .gitignore 忽略）
```

## 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `DATA_DIR` | 项目根目录下的 `data/` | 运行时目录；本项目不落库，保留该目录以统一部署约定 |

## 本地运行 / 部署

```bash
pip install -r requirements.txt

# 本地调试
flask --app app run --port 5000 --host 0.0.0.0

# 线上
gunicorn app:app
```

## 自检

```bash
python check.py
```

预期输出「全部 12 项通过，可以提交到 GitHub 了」。
