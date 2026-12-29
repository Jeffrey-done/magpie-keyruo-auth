# Changelog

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
