import React, { useMemo } from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { APARAT_CHANNEL_URL } from '../types/math';
import { parseVideoUrl } from '../utils/aparat';

interface AparatPlayerProps {
  aparatUrl: string;
  title: string;
}

export const AparatPlayer: React.FC<AparatPlayerProps> = ({ aparatUrl, title }) => {
  const parsed = useMemo(() => parseVideoUrl(aparatUrl), [aparatUrl]);

  const isYouTube = parsed.provider === 'youtube';

  return (
    <div className="space-y-3">
      <div className="relative w-full aspect-video overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950">
        {parsed.valid && parsed.embedUrl ? (
          <iframe
            src={parsed.embedUrl}
            title={title}
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            className="h-full w-full border-0"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-300">
            <PlayCircle className="h-12 w-12 text-sky-400" />
            <p className="text-sm font-medium">لینک ویدیو برای این بخش معتبر نیست.</p>
            <a
              href={APARAT_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700 transition-colors"
            >
              <span>مشاهده در کانال آپارات مهلا ابطحی</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span>{isYouTube ? 'پخش مستقیم از یوتیوب (YouTube)' : 'پخش مستقیم از بستر آپارات'}</span>
          {parsed.id && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px]" dir="ltr">
                ID: {parsed.id}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-4">
          {parsed.watchUrl && (
            <a
              href={parsed.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <span>{isYouTube ? 'مشاهده ویدیو در یوتیوب' : 'باز کردن ویدیو در آپارات'}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <a
            href={APARAT_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:underline whitespace-nowrap"
          >
            <span>کانال استاد مهلا ابطحی</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
