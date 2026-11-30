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

function PinIcon() {
  return (
    <svg className="home-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 1 0 5.5 10.8C5.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.6" r="2.4" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg className="home-province-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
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

  const collapseButton = (key: string) => (
    <button key={key} type="button" onClick={() => setConfirmed(false)} className="home-region-collapse">
      收起
    </button>
  );

  return (
    <div className="eco-card home-panel">
      <div className="home-panel-head">
        <svg className="home-panel-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 1 0 5.5 10.8C5.5 15.6 12 21 12 21Z" />
          <circle cx="12" cy="10.6" r="2.4" />
        </svg>
        <h2>星星之火，可以燎原</h2>
      </div>
      <p className="home-region-loc">
        云南·大理<span>（演示定位）</span>
      </p>
      <p className="home-region-market">
        {market === "eco" ? "生态市场 · 仅展示持有效认证的农场" : "农家市场 · 仅展示未认证的持照农家"}
      </p>
      <div className="home-region-list">
        {orderedProvinces.map((p) => {
          const open = openProvince === p;
          const citiesOfProvince = cities[p] ?? [];
          return (
            <div key={p} className={"home-region-row" + (open ? " is-open" : "")}>
              <button type="button" onClick={() => selectProvince(p)} className="home-province-toggle" aria-expanded={open}>
                <PinIcon />
                <span className="home-province-label">{provinceLabel(p)}</span>
                {p === CURRENT_PROVINCE ? <span className="home-province-current">当前定位</span> : null}
                <ChevronIcon />
              </button>

              {open ? (
                <div className="home-province-body">
                  {citiesOfProvince.length > 0 ? (
                    <div className="home-region-selects">
                      <select
                        aria-label="选择城市"
                        value={city ?? ""}
                        onChange={(e) => {
                          setCity(e.target.value || null);
                          setCounty(null);
                          setConfirmed(false);
                        }}
                        className="home-region-select"
                      >
                        <option value="">全部市</option>
                        {citiesOfProvince.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      {city && countyList.length > 0 ? (
                        <select
                          aria-label="选择区县"
                          value={county ?? ""}
                          onChange={(e) => {
                            setCounty(e.target.value || null);
                            setConfirmed(false);
                          }}
                          className="home-region-select"
                        >
                          <option value="">全部县</option>
                          {countyList.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                  ) : (
                    <div className="mb-1 text-[11px] text-[#8A8F83]">该省暂无可选城市，可直接确认全省农场</div>
                  )}

                  <div className="home-region-actions">
                    <span className="home-region-caption">
                      {provinceLabel(p)}
                      {city ? " · " + city : ""}
                      {county ? " · " + county : ""}
                    </span>
                    <button type="button" className="home-region-confirm" onClick={() => setConfirmed(true)}>
                      确认
                    </button>
                  </div>

                  {confirmed ? (
                    <div className="mt-2">
                      {collapseButton("top")}
                      {resultFarms.length === 0 ? (
                        <div className="home-region-empty mt-2">该行政单位暂无农场</div>
                      ) : (
                        <div className="home-region-farms">
                          {resultFarms.map((farm) => (
                            <FarmCard key={farm.id} farm={farm} compact />
                          ))}
                        </div>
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
