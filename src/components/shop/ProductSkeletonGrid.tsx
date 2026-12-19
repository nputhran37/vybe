export function ProductSkeletonGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading catalogue"
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-taupe border border-taupe mb-14"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="bg-cream flex flex-col">
          <div className="aspect-[4/5] w-full vybe-skel" />
          <div className="p-3.5 pb-4 space-y-2.5">
            <div className="h-2.5 w-2/5 vybe-skel" />
            <div className="h-3.5 w-4/5 vybe-skel" />
            <div className="h-3 w-1/3 vybe-skel" />
            <div className="h-9 w-full vybe-skel mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}
