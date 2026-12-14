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

export function AppFooter() {
    return (
        <footer className="mt-10 border-t border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                <p>Event management information system</p>
            </div>
        </footer>
    );
}
