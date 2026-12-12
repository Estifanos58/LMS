const Loading = () => {
  return (
    <div className="p-4 lg:p-6 animate-pulse">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-40" />
          <div className="flex items-center gap-2">
            <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-lg w-48" />
            <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-lg w-28" />
          </div>
        </div>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="flex items-center justify-between py-4 gap-4">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/6" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Loading;