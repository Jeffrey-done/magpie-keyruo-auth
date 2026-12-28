import assert from "node:assert"
import { _internal } from "../index.mjs"

const { buildResponsesBody, translateStream, collectCompletion } = _internal

// 1) Chat → Responses 基本转换：system→developer、工具、tool 结果、reasoning effort
{
  const { body, upstreamModel } = buildResponsesBody({
    model: "keyruo/gpt-6.3-astra",
    messages: [
      { role: "system", content: "be brief" },
      { role: "user", content: "hi" },
      { role: "assistant", content: "", tool_calls: [{ id: "call_1", type: "function", function: { name: "get_weather", arguments: '{"city":"Beijing"}' } }] },
      { role: "tool", tool_call_id: "call_1", content: "sunny" },
    ],
    tools: [{ type: "function", function: { name: "get_weather", description: "w", parameters: { type: "object", properties: { city: { type: "string" } } } } }],
    reasoning_effort: "high",
    stream: true,
  })
  assert.equal(upstreamModel, "gpt-6.3-astra")
  assert.equal(body.stream, true)
  assert.equal(body.store, false)
  assert.deepEqual(body.include, ["reasoning.encrypted_content"])
  assert.equal(body.input[0].role, "developer")
  assert.equal(body.input[1].role, "user")
  assert.equal(body.input[2].type, "function_call")
  assert.equal(body.input[3].type, "function_call_output")
  assert.equal(body.tools[0].name, "get_weather")
  assert.deepEqual(body.reasoning, { effort: "high", summary: "auto" })
  console.log("ok buildResponsesBody")
}

// 2) Responses SSE → Chat chunk：文本 + 工具调用 + usage + finish_reason
function sseStream(events) {
  const enc = new TextEncoder()
  return new ReadableStream({
    start(c) {
      for (const e of events) c.enqueue(enc.encode(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`))
      c.close()
    },
  })
}
{
  const upstream = sseStream([
    { type: "response.created", response: { id: "resp_1", model: "gpt-6.3-astra" } },
    { type: "response.output_item.added", output_index: 0, item: { id: "msg_1", type: "message" } },
    { type: "response.output_text.delta", item_id: "msg_1", output_index: 0, delta: "hel" },
    { type: "response.output_text.delta", item_id: "msg_1", output_index: 0, delta: "lo" },
    { type: "response.output_item.added", output_index: 1, item: { id: "fc_1", type: "function_call", call_id: "call_9", name: "get_weather" } },
    { type: "response.function_call_arguments.delta", item_id: "fc_1", output_index: 1, delta: '{"city":' },
    { type: "response.function_call_arguments.delta", item_id: "fc_1", output_index: 1, delta: '"Beijing"}' },
    { type: "response.completed", response: { status: "completed", usage: { input_tokens: 10, output_tokens: 5, total_tokens: 15 }, output: [] } },
  ])
  const res = await collectCompletion(upstream, "gpt-6.3-astra")
  const j = await res.json()
  assert.equal(j.choices[0].message.content, "hello")
  assert.equal(j.choices[0].finish_reason, "tool_calls")
  assert.equal(j.choices[0].message.tool_calls[0].function.name, "get_weather")
  assert.equal(j.choices[0].message.tool_calls[0].function.arguments, '{"city":"Beijing"}')
  assert.deepEqual(j.usage, { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 })
  console.log("ok collectCompletion")
}

// 3) 流式输出含 [DONE] 与 finish chunk
{
  const upstream = sseStream([
    { type: "response.output_text.delta", item_id: "m", output_index: 0, delta: "ok" },
    { type: "response.completed", response: { status: "completed", usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 }, output: [] } },
  ])
  const text = await new Response(translateStream(upstream, "gpt-6.3-astra")).text()
  assert.ok(text.includes('"content":"ok"'))
  assert.ok(text.includes('"finish_reason":"stop"'))
  assert.ok(text.trimEnd().endsWith("data: [DONE]"))
  console.log("ok translateStream")
}

console.log("all tests passed")
