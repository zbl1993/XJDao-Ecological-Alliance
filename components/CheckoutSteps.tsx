const STEPS = ["购物车", "结算", "支付", "完成"];

export default function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <div className="mx-auto mb-5 flex max-w-[620px] items-center justify-center gap-2">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;
        return (
          <div key={label} className="flex flex-1 items-center gap-2">
            <div className="flex items-center gap-2">
              <span
                className={
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition " +
                  (done
                    ? "bg-[#2F7D4F] text-white"
                    : active
                      ? "bg-[#2F7D4F] text-white shadow-[0_0_0_4px_rgba(47,125,79,0.15)]"
                      : "bg-[#EFEBE0] text-[#7a746a]")
                }
              >
                {done ? "✓" : step}
              </span>
              <span className={"text-xs " + (active ? "font-semibold text-[#2F7D4F]" : done ? "text-[#2F7D4F]" : "text-[#7a746a]")}>{label}</span>
            </div>
            {step < STEPS.length ? <span className={"h-px flex-1 " + (step < current ? "bg-[#2F7D4F]" : "bg-[#e5dfd2]")} /> : null}
          </div>
        );
      })}
    </div>
  );
}
