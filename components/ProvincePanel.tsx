"use client";

import { useState } from "react";
import FarmCard from "@/components/FarmCard";
import type { FarmData } from "@/components/types";

const PROVINCE_SUFFIX: Record<string, string> = {
  北京: "市",
  天津: "市",
  上海: "市",
  重庆: "市",
  内蒙古: "自治区",
  广西: "壮族自治区",
  西藏: "自治区",
  宁夏: "回族自治区",
  新疆: "维吾尔自治区",
  香港: "特别行政区",
  澳门: "特别行政区",
  台湾: "省",
};

function provinceLabel(name: string): string {
  return name + (PROVINCE_SUFFIX[name] ?? "省") + "生态联盟";
}

export default function ProvincePanel({
  provinces,
  cities,
  farms,
  market = "eco",
}: {
  provinces: string[];
  cities: Record<string, { name: string; counties: string[] }[]>;
  farms: FarmData[];
  market?: "eco" | "rural";
}) {
  const [openProvince, setOpenProvince] = useState<string | null>("云南");
  const [city, setCity] = useState<string | null>(null);
  const [county, setCounty] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const CURRENT_PROVINCE = "云南";
  const orderedProvinces = [CURRENT_PROVINCE, ...provinces.filter((item) => item !== CURRENT_PROVINCE)];
  const cityList = openProvince ? (cities[openProvince] ?? []) : [];
  const countyList = city ? (cityList.find((c) => c.name === city)?.counties ?? []) : [];
  const resultFarms =
    confirmed && openProvince
      ? farms.filter(
          (f) => f.province === openProvince && (!city || f.city === city) && (!county || f.district === county),
        )
      : [];

  function selectProvince(p: string) {
    if (openProvince === p) {
      setOpenProvince(null);
    } else {
      setOpenProvince(p);
    }
    setCity(null);
    setCounty(null);
    setConfirmed(false);
  }

  function chipClass(active: boolean): string {
    return (
      "shrink-0 rounded-full border px-2 py-0.5 text-[11px] " +
      (active ? "border-[#2F7D4F] bg-[#2F7D4F] text-white" : "border-[#d8d2c6] bg-white text-[#5F6672]")
    );
  }

  const collapseButton = (key: string) => (
    <button
      key={key}
      type="button"
      onClick={() => setConfirmed(false)}
      className="w-full rounded border border-dashed border-[#d8d2c6] py-1 text-[11px] text-[#767C85] hover:border-[#2F7D4F] hover:text-[#2F7D4F]"
    >
      收起
    </button>
  );

  return (
    <div className="eco-card p-3">
      <div className="mb-1 text-sm font-semibold text-[#23272E]">星星之火，可以燎原</div>
      <div className="mb-2 text-xs text-[#8C6A48]">📍 云南·大理（演示定位）</div>
      <div className="mb-2 rounded bg-[#FBF8F2] px-2 py-1 text-[11px] text-[#767C85]">
        {market === "eco" ? "生态市场 · 仅展示持有效认证的农场" : "农家市场 · 仅展示未认证的持照农家"}
      </div>
      <div className="eco-scroll-thin max-h-[420px] overflow-y-auto pr-1">
        {orderedProvinces.map((p) => {
          const open = openProvince === p;
          const citiesOfProvince = cities[p] ?? [];
          return (
            <div key={p} className="border-b border-[#f5f0e6] last:border-b-0">
              <button
                type="button"
                onClick={() => selectProvince(p)}
                className={"flex w-full items-center justify-between px-1 py-1.5 text-sm hover:bg-[#EAF3EE] " + (open ? "bg-[#EAF3EE] font-medium text-[#2F7D4F]" : "text-[#23272E]")}
              >
                <span className="flex min-w-0 items-center gap-1">
                  <span className="truncate">📍 {provinceLabel(p)}</span>
                  {p === CURRENT_PROVINCE ? (
                    <span className="shrink-0 rounded bg-[#EAF3EE] px-1 text-[10px] text-[#2F7D4F]">当前定位</span>
                  ) : null}
                </span>
                <span className="text-xs text-[#767C85]">{open ? "▾" : "›"}</span>
              </button>

              {open ? (
                <div className="pb-2 pl-2">
                  {citiesOfProvince.length > 0 ? (
                    <div className="hide-scrollbar mb-1 flex gap-1 overflow-x-auto">
                      <button type="button" className={chipClass(!city)} onClick={() => { setCity(null); setCounty(null); setConfirmed(false); }}>
                        全部市
                      </button>
                      {citiesOfProvince.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          className={chipClass(city === c.name)}
                          onClick={() => {
                            setCity(city === c.name ? null : c.name);
                            setCounty(null);
                            setConfirmed(false);
                          }}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mb-1 text-[11px] text-[#767C85]">该省暂无可选城市，可直接确认全省农场</div>
                  )}

                  {city && countyList.length > 0 ? (
                    <div className="hide-scrollbar mb-1 flex gap-1 overflow-x-auto">
                      <button type="button" className={chipClass(!county)} onClick={() => { setCounty(null); setConfirmed(false); }}>
                        全部县
                      </button>
                      {countyList.map((d) => (
                        <button
                          key={d}
                          type="button"
                          className={chipClass(county === d)}
                          onClick={() => {
                            setCounty(county === d ? null : d);
                            setConfirmed(false);
                          }}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#767C85]">
                      {provinceLabel(p)}
                      {city ? " · " + city : ""}
                      {county ? " · " + county : ""}
                    </span>
                    <button
                      type="button"
                      className="eco-btn eco-btn-primary !px-3 !py-1 text-[11px]"
                      onClick={() => setConfirmed(true)}
                    >
                      确认
                    </button>
                  </div>

                  {confirmed ? (
                    <div className="mt-2 space-y-2">
                      {collapseButton("top")}
                      {resultFarms.length === 0 ? (
                        <div className="rounded bg-[#FBF8F2] px-2 py-3 text-center text-[11px] text-[#767C85]">
                          该行政单位暂无农场
                        </div>
                      ) : (
                        resultFarms.map((farm) => <FarmCard key={farm.id} farm={farm} compact />)
                      )}
                      {collapseButton("bottom")}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
