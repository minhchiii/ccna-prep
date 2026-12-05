import React, { useState, useMemo } from "react";
import { Calculator, X } from "lucide-react";

function ipToInt(ip) {
  const parts = ip.trim().split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return null;
  }
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function intToIp(n) {
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join(".");
}

export default function SubnetCalculator({ open, onClose }) {
  const [ipInput, setIpInput] = useState("10.10.13.214");
  const [cidr, setCidr] = useState(29);

  const info = useMemo(() => {
    const ipInt = ipToInt(ipInput);
    if (ipInt === null) return null;
    const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const wildcard = (~mask) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const total = Math.pow(2, 32 - cidr);
    const usable = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.max(0, total - 2);
    const firstHost = cidr >= 31 ? network : network + 1;
    const lastHost = cidr >= 31 ? broadcast : broadcast - 1;
    return {
      mask: intToIp(mask),
      wildcard: intToIp(wildcard),
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      range: `${intToIp(firstHost)} – ${intToIp(lastHost)}`,
      usable,
      binaryMask: mask
        .toString(2)
        .padStart(32, "0")
        .match(/.{8}/g)
        .join("."),
    };
  }, [ipInput, cidr]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded border border-slate-300 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between bg-[#004a7c] px-4 py-2.5 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Calculator className="h-4 w-4" />
            Pearson VUE — Subnetting & Wildcard Calculator
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 hover:bg-white/15"
            aria-label="Đóng máy tính"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 text-sm">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Địa chỉ IPv4
              </label>
              <input
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                placeholder="192.168.1.10"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Prefix (/{cidr})
              </label>
              <select
                value={cidr}
                onChange={(e) => setCidr(Number(e.target.value))}
                className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {Array.from({ length: 33 }, (_, i) => i).map((c) => (
                  <option key={c} value={c}>
                    /{c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {info ? (
            <div className="space-y-1.5 rounded border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-800/70">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Subnet Mask:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{info.mask}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Wildcard Mask:</span>
                <span className="font-semibold text-sky-700 dark:text-sky-300">{info.wildcard}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Network ID:</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">{info.network}/{cidr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Usable Range:</span>
                <span className="text-slate-900 dark:text-white">{info.range}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Broadcast:</span>
                <span className="text-slate-900 dark:text-white">{info.broadcast}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Usable Hosts:</span>
                <span className="font-semibold text-amber-700 dark:text-amber-300">{info.usable.toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-200 pt-1.5 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Bin: {info.binaryMask}
              </div>
            </div>
          ) : (
            <p className="text-xs text-rose-600">Địa chỉ IPv4 chưa hợp lệ.</p>
          )}
        </div>
      </div>
    </div>
  );
}
