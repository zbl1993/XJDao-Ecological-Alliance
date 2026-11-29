"use client";

import { useState } from "react";

export default function FeedbackForm() {
  const [type, setType] = useState("商品问题");
  const [content, setContent] = useState("");
  const [contact, setContact] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="eco-card p-8 text-center">
        <div className="text-sm font-medium text-[#2F7D4F]">反馈已提交（演示环境不落库）</div>
        <p className="mt-1 text-xs text-[#767C85]">真实环境会生成工单并进入处理流程。</p>
        <button type="button" onClick={() => setDone(false)} className="eco-btn eco-btn-ghost mt-4 text-xs">再提交一条</button>
      </div>
    );
  }

  return (
    <form
      className="eco-card space-y-3 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
        setContent("");
        setContact("");
      }}
    >
      <label className="block text-xs text-[#5F6672]">
        反馈类型
        <select value={type} onChange={(e) => setType(e.target.value)} className="eco-input mt-1 w-full text-sm">
          {["商品问题", "物流问题", "售后问题", "功能建议", "其他"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block text-xs text-[#5F6672]">
        内容（至少 5 个字）
        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} required minLength={5} className="eco-input mt-1 w-full text-sm" placeholder="请描述你遇到的问题或建议" />
      </label>
      <label className="block text-xs text-[#5F6672]">
        联系方式（可选）
        <input value={contact} onChange={(e) => setContact(e.target.value)} className="eco-input mt-1 w-full text-sm" placeholder="手机号 / 乡建DAO handle" />
      </label>
      <button type="submit" className="eco-btn eco-btn-primary">提交反馈</button>
    </form>
  );
}
