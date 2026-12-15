interface NoticeBannerProps {
    notice: string;
}

export function NoticeBanner({ notice }: NoticeBannerProps) {
    if (!notice) return null;

    return (
        <div className="fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-2xl">
            🔔 {notice}
        </div>
    );
}
