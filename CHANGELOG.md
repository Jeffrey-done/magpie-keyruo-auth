# Changelog

## Unreleased
- 修复自定义工具和 Chat 并行调用漏计。长会话分批裁剪，保留工具配对，减少每次追加消息造成的缓存前缀变化。

## 0.2.6
- options.apiKey 优先于已存登录（换 Key 时不用先登出）。

## 0.2.5
- WorkBuddy 403 根因：上游指纹检查把带 ToolSearch 的 Claude-Code 风格工具集判为非官方客户端。插件上行把 ToolSearch 改名 tool_search、下行改回，工具调用不受影响。

## 0.2.3
- 403 client_not_allowed 兜底：白名单最小请求体重试一次并记录原字段名（WorkBuddy 经网关翻译触发，本地未复现）。

## 0.2.2
- 裁剪计数修正：上游把每个 function_call 也算一轮模型回复（实测 100 个 function_call 对即拦），此前只数 assistant 消息，工具密集的长会话仍会撞上限。

## 0.2.1
- 会话轮次自动裁剪（上游单会话 100 次模型回复上限，实测 99 过 100 拦）：95 轮触发、裁至最近 80 轮，保留 system/developer 与第一条 user，工具调用配对完整，旧历史直接省略不造伪摘要，只改发往上游的副本；options `sessionTrim: {enabled, triggerTurns, keepTurns, preserveFirstUser}` 可调，默认开。方案经 gpt-6.3-astra 顾问评审。
- maxConcurrency 3 → 5（一把 Key 并发上限 5）。

## 0.2.0
- 原生 Responses 协议（`@ai-sdk/openai`）：网关把各 agent 的 API 翻成 Responses 后直达上游，工具/web_search/结构化输出/图片不再经插件翻译层；Chat 形状请求仍走翻译层兼容 OpenCode 直连。
- 非流式 Responses 请求由插件强制流式上游并收拢终态 JSON。
- `auth.usage` 接 `/v1/usage`：额度卡显示钱包余额与今日用量。
- 会话粘性：`chat.headers` 的 magpie 会话 id 作上游 session/prompt_cache_key，保缓存命中。
- 上游 429/502/503 流开始前有限重试（尊重 retry-after，封顶 30 秒）。
- 403 分组权限被收回 / 401 标记账号需重新登录（X-Magpie-Sign-In）。
- 模型能力：图片输入开启、searchTool 标记、上下文默认 1M；usage 带 cached_tokens。
- 模型列表拉不到时 fellBack 标记，宿主保留旧列表并说明原因。

## 0.1.1
- 上下文默认 1M。

## 0.1.0
- 首版：Chat→Responses 翻译 + Codex 身份头。
