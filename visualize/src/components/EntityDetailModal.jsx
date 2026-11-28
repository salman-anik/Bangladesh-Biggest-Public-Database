'use client';

import React, { useState } from 'react';
import { X, Copy, Check, Phone, Mail, MapPin } from 'lucide-react';
import { copyToClipboard } from '../lib/formatters';

export default function EntityDetailModal({ item, onClose }) {
  const [copiedKey, setCopiedKey] = useState(null);

  if (!item) return null;

  const handleCopy = (val, key) => {
    copyToClipboard(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0D1412] border border-slate-200 dark:border-[#1B2A24] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2 pr-8">
          <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
            {item.category}
          </span>
          {item.type && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400">
              {item.type}
            </span>
          )}
        </div>

        <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-2.5">
          {item.name}
        </h3>
        {item.bn_name && (
          <p className="text-sm text-slate-500 dark:text-zinc-400 font-bengali mt-0.5">
            {item.bn_name}
          </p>
        )}

        <div className="mt-4 space-y-2.5 text-xs">
          {item.details && (
            <div className="p-3 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200/80 dark:border-[#1B2A24] flex items-center justify-between gap-2">
              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                {item.details}
              </span>
              <button
                onClick={() => handleCopy(item.details, 'details')}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-200/70 hover:bg-slate-300/70 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold"
              >
                {copiedKey === 'details' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'details' ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {item.extra && (
            <div className="p-3 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200/80 dark:border-[#1B2A24] text-slate-700 dark:text-zinc-300 font-medium">
              {item.extra}
            </div>
          )}

          {item.meta && (
            <div className="p-3 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200/80 dark:border-[#1B2A24] text-slate-700 dark:text-zinc-300">
              <span className="text-slate-500 dark:text-zinc-500 flex items-center gap-1 text-[10px] uppercase font-bold mb-1">
                <MapPin className="w-3 h-3" /> Address / Details
              </span>
              {item.meta}
            </div>
          )}

          {item.phone && (
            <div className="p-3 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200/80 dark:border-[#1B2A24] flex items-center justify-between text-slate-700 dark:text-zinc-300">
              <span className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-500" />
                <strong className="text-slate-900 dark:text-white font-mono">{item.phone}</strong>
              </span>
              <button
                onClick={() => handleCopy(item.phone, 'phone')}
                className="inline-flex items-center gap-1 text-xs bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 rounded-md text-emerald-700 dark:text-emerald-300 font-bold transition-colors"
              >
                {copiedKey === 'phone' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'phone' ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}

          {item.email && (
            <div className="p-3 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200/80 dark:border-[#1B2A24] flex items-center justify-between text-slate-700 dark:text-zinc-300">
              <span className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <strong className="text-slate-900 dark:text-white truncate">{item.email}</strong>
              </span>
              <button
                onClick={() => handleCopy(item.email, 'email')}
                className="shrink-0 inline-flex items-center gap-1 text-xs bg-slate-200/70 hover:bg-slate-300/70 dark:bg-zinc-900 dark:hover:bg-zinc-800 px-2.5 py-1 rounded-md text-slate-700 dark:text-zinc-300 font-semibold"
              >
                {copiedKey === 'email' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'email' ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {(item.district || item.upazila) && (
            <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 pt-1">
              Location: {[item.division, item.district, item.upazila].filter(Boolean).join(' › ')}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-bold rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
