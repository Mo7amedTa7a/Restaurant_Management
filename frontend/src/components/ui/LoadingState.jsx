const LoadingState = ({ label = 'جاري تحميل البيانات...' }) => (
  <div className="py-20 flex flex-col items-center justify-center gap-3 text-zinc-400">
    <div className="w-9 h-9 rounded-full border-[3px] border-fomo-orange/20 border-t-fomo-orange animate-spin" />
    <p className="font-bold text-sm">{label}</p>
  </div>
);

export default LoadingState;
