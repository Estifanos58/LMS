const Loading = () => {
  return (
    <div className="p-3 sm:p-4 lg:p-6 animate-pulse">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-2">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-36 sm:w-40" />
            <div className="h-3.5 bg-slate-100 dark:bg-slate-800/70 rounded-md w-44 sm:w-56" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="h-9 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-full sm:w-48" />
            <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-24" />
          </div>
        </div>
        <div className="mt-4 space-y-3 md:space-y-0 md:divide-y md:divide-slate-100 dark:md:divide-slate-800/80">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="rounded-2xl md:rounded-none border border-slate-200/80 md:border-0 dark:border-slate-800/80 p-3.5 md:p-0 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
            >
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3 md:w-1/4" />
              <div className="hidden md:block h-4 bg-slate-100 dark:bg-slate-800/70 rounded-md w-1/4" />
              <div className="grid grid-cols-2 gap-3 md:hidden pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <div className="h-3.5 bg-slate-100 dark:bg-slate-800/70 rounded-md w-4/5" />
                <div className="h-3.5 bg-slate-100 dark:bg-slate-800/70 rounded-md w-3/4" />
              </div>
              <div className="hidden md:block h-4 bg-slate-100 dark:bg-slate-800/70 rounded-md w-1/6" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-16 self-end md:self-auto shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Loading;