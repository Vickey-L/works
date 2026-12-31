[FA. 首页](../)　/　[评测报告](../evaluation/)　/　运行与复现

# 运行 FA.

只想试用时，[下载演示包](https://github.com/Vickey-L/works/raw/refs/heads/main/FA/FA-demo.zip)并解压，双击 `FA.html`。默认模式不会访问模型服务。问答、反馈、暂停条目等状态刷新即清空。

## 从源码生成单文件

在本仓库的 `FA` 目录中执行以下命令。默认构建仅用 Python 3.11+ 标准库，不需安装模型。

```sh
python -X utf8 build.py
```

打开生成的 `index.html`。如需同时生成 `FA-demo.zip`，执行 `python -X utf8 build.py --zip`。压缩包中只有一份 HTML，内容与轻量版 `index.html` 相同。修改知识或网页后需重新构建。评测台展示的是归档实验，重建页面不会自动重测。

## 重放测试

先完成默认构建。第一个命令使用 Python 标准库运行 6 项模拟服务测试，不需要密钥。

```sh
python -X utf8 tests/deepseek_test.py
```

浏览器测试环境为 Node.js 20+、Playwright 和本机已安装的 Microsoft Edge。仅安装工具时需要网络。下列两个测试都拦截对外网页请求，云端测试会启动临时本机模拟服务。

```sh
npm install --no-save --no-package-lock playwright
node tests/offline.cjs index.html
node tests/deepseek.cjs
```

- 离线脚本读取 [48 组固定会话](../tests/dialogues.json)，输出末轮匹配、逐轮通过和多轮全过的统计。要写入新结果，执行 `node tests/offline.cjs index.html --report`，会覆盖本地的 `evaluation/offline.json`。也可以把文件参数换成解压出的 HTML 路径。
- 云端测试使用 [12 个模拟场景](../tests/cases.json)，另测关闭云端、切换机型、异常回退、反馈导出与移动端布局。示例邮箱和设备编号均为虚构测试值。

## 可选的 DeepSeek 解释

在安装了 Tk 的 Python 环境中，先构建页面，再从 `FA` 目录运行以下命令。

```sh
python -X utf8 FA-Agent/deepseek_api.py
```

**只在本机弹窗输入自己的 API Key。** 本机服务仅在当前进程中使用密钥。不要粘贴到聊天框、代码、提交记录或问题反馈中。程序打开环回地址后，检查页面上的云端提示。结束时在终端按 Ctrl+C 停止服务。

启动时默认启用云端。主动发送问题、点试问或选追问都可能产生费用。可在页面切回本机。服务先在本地匹配一条适用知识，符合条件才发送本轮问题、设备、有限上下文和该条资料的相关内容。请勿输入个人资料、密码、序列号或订单信息。应用不会上传相机文件或整段会话。

[服务端](../FA-Agent/deepseek_api.py)核对条目、步骤编号、原文引句与部分参数。[前端](../web/cloud.js)遇到超时、无效返回或依据不匹配时保留本地指引。请展开原始步骤复核。接口配置采用项目中的 `deepseek-flash`，真实服务及账号可用性尚未验证。

## 可选的本机模型

**语义检索**　[构建脚本](../build.py)支持加载本地资源，使用 [Node 索引器](../tools/index.cjs)将每条标题和结论、每个示例问法编码后嵌入 HTML。仅使用可信来源的本地模型与运行库。将下列资源放在同一个 `assets` 文件夹内。

| 资源 | 所需文件 |
| --- | --- |
| [BGE-small-zh-v1.5 ONNX](https://huggingface.co/Xenova/bge-small-zh-v1.5/tree/75c43b069aac4d136ba6bc1122f995fedcfd2781) | `model_quantized.onnx`、`vocab.txt` 和原模型许可，许可文件保存为 `Flag-LICENSE.txt` |
| [ONNX Runtime Web 1.20.1](https://www.npmjs.com/package/onnxruntime-web/v/1.20.1) | `ort.wasm.min.js`、`ort-wasm-simd-threaded.mjs`、`ort-wasm-simd-threaded.wasm`，许可与声明分别保存为 `ORT-LICENSE.txt`、`ORT-NOTICES.txt` |

运行 `python -X utf8 build.py --semantic assets` 会重新生成本地 `index.html`，保留轻量版 ZIP。若要恢复默认页面，重新运行普通构建命令。

**本机生成**　[Qwen 服务](../FA-Agent/server.py)面向 Windows x64。项目使用 [Qwen2.5-0.5B-Instruct 的 Q4_K_M 量化文件](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/tree/9217f5db79a29953eb74d5343926648285ec7e67)和 [llama.cpp b13792](https://github.com/ggml-org/llama.cpp/releases/tag/b13792) 的 Windows CPU x64 运行库。文件位置分别为 `FA-Agent/qwen2.5-0.5b-instruct-q4_k_m.gguf` 和 `FA-Agent/runtime/llama-server.exe`，保留随附依赖和许可文件。服务会检查模型文件版本。运行 `python -X utf8 FA-Agent/server.py`，从其打开的页面切换快速检索和 Qwen 增强。

本仓库未分发第三方模型权重、运行库、品牌照片或商业字体。下载演示仅含项目插画和轻量版逻辑。
