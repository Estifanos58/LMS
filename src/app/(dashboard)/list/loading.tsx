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
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="flex items-center justify-between py-4 gap-3 sm:gap-4">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/2 md:w-1/4" />
              <div className="hidden md:block h-4 bg-slate-100 dark:bg-slate-800/70 rounded-md w-1/4" />
              <div className="hidden sm:block h-4 bg-slate-100 dark:bg-slate-800/70 rounded-md w-1/6" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-16 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Loading;