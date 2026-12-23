/** الصلاة الإبراهيمية تحت التاريخ في الهيدر: سطر هادي بإطار رفيع وعلامة ﷺ. */
export function Salawat({ className = "" }: { className?: string }) {
  return (
    <figure className={`relative rounded-xl border border-lime/25 bg-linear-to-l from-lime/10 via-surface-raised/40 to-transparent px-3 py-2 ${className}`}>
      <span aria-hidden="true" className="absolute -top-2.5 start-3 rounded-full border border-lime/40 bg-surface px-1.5 text-xs leading-5 text-lime">ﷺ</span>
      <blockquote lang="ar" className="text-[11px] leading-6 text-ink/85 md:text-xs md:leading-7">
        «اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ،
        اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ»
      </blockquote>
    </figure>
  );
}
