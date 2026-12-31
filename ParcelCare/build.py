"""Compile a self-contained ParcelCare demo from UTF-8 sources. Python 3.9+."""
from pathlib import Path
import json
import base64
import csv
root = Path(__file__).resolve().parent
def read(name):
    return (root/name).read_text(encoding="utf-8-sig")
bundle = ["const ledger = " + json.dumps(json.loads(read("商业测算/summary.json"))) + ";"]
bundle.append("const replay = " + json.dumps(json.loads(read("验证/replay.json")),ensure_ascii=False) + ";")
bundle.append("const stressScenarios = " + json.dumps(list(csv.DictReader(read("商业测算/stress.csv").splitlines()))) + ";")
report=root/"PC-Agent/results.json"
stats=json.loads(read("PC-Agent/results.json")) if report.is_file() else None
bundle.append("const agentResults = " + json.dumps(stats,ensure_ascii=False) + ";")
for name, filename in (("firstCheck","验证/新问法首测.json"), ("repeatCheck","验证/新问法回归.json")):
    data = json.loads(read(filename))
    bundle.append("const "+name+" = "+json.dumps(data["summary"])+";")
dashboard=base64.b64encode(read("经营分析看板/ParcelCare_经营看板.html").encode("utf-8")).decode("ascii")
bundle.append("const dashboardData = "+json.dumps(dashboard)+";")
for path in ["assistant.js", "PC-Agent/agent.js", "评测/summary.js", "智能联想/suggest.js", "web/art.js",
             "web/i18n.js","web/labels.js","web/app.js", "web/flow.js", "web/chat.js",
             "web/report.js","web/panels.js", "web/events.js"]:
    bundle.append(read(path))
js = "\n;\n".join(bundle)
assert "</script" not in js.lower()
photo = base64.b64encode((root / "web/Hikari35.png").read_bytes()).decode('ascii')
css = read("web/style.css") + '\n.camera{background-image:url("data:image/png;base64,' + photo + '")}'
html = read("web/page.html").replace("/*STYLE*/", css).replace("/*BUNDLE*/", js)
target=root/"ParcelCare_离线演示.html"
target.write_text(html,encoding="utf-8")
print("Built demo:", len(html.encode('utf-8')), "bytes")
