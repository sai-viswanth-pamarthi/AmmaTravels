import React from 'react';
import { Car, Bike, Calendar, PhoneCall, Sparkles, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface WebsiteMotoBannerProps {
  onExploreFleet?: () => void;
}

export const WebsiteMotoBanner: React.FC<WebsiteMotoBannerProps> = ({ onExploreFleet }) => {
  const { tr } = useLanguage();
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Visual Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-black uppercase tracking-wider shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{tr('Simple 3-Step Process • Zero Advance Required', 'సులభమైన 3-దశల విధానం • ముందస్తు చెల్లింపు లేదు')}</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white font-display tracking-tight">
          {tr('How Amma Travels Works in Kakinada', 'కాకినాడలో అమ్మా ట్రావెల్స్ ఎలా పనిచేస్తుంది')}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
          {tr(
            'Zero advance payment. Just browse, click "I\'m Interested", and our team handles everything from delivery to pickup.',
            'ముందస్తు చెల్లింపు అవసరం లేదు. వాహనాన్ని చూసి "నాకు ఆసక్తి ఉంది" క్లిక్ చేయండి — డెలివరీ నుండి పికప్ వరకు మా టీమ్ అన్నీ చూసుకుంటుంది.'
          )}
        </p>
      </div>

      {/* 3 Large Visual Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        
        {/* Step 1 */}
        <div className="relative p-6 sm:p-7 rounded-3xl bg-[#FFFDF7] dark:bg-slate-900 border border-[#E8DFCF] dark:border-slate-800 shadow-xl shadow-slate-900/5 hover:border-blue-500/70 transition-all duration-300 flex flex-col justify-between group">
          <div className="absolute top-5 right-5 w-9 h-9 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-black text-base flex items-center justify-center font-display border border-blue-600/20">
            1
          </div>

          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-110 transition-transform">
              <div className="flex items-center gap-1">
                <Car className="w-6 h-6" />
                <Bike className="w-5 h-5 -ml-1 text-blue-200" />
              </div>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
                {tr('STEP 1 • CHOOSE VEHICLE', 'దశ 1 • వాహనాన్ని ఎంచుకోండి')}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-display mt-0.5">
                {tr('Choose Car or Bike', 'కారు లేదా బైక్ ఎంచుకోండి')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {tr(
                  'Browse our verified 2-wheelers (Bullet 350, GT 650, R15, Vespa, Activa) or 4-wheelers (Swift, Thar Roxx, XUV 7XO, Innova). View colors, prices, and specs.',
                  'మా ధృవీకరించబడిన బైక్‌లు (బుల్లెట్ 350, GT 650, R15, వెస్పా, యాక్టివా) లేదా కార్లు (స్విఫ్ట్, థార్ రాక్స్, XUV 7XO, ఇన్నోవా) చూడండి. రంగులు, ధరలు మరియు వివరాలు పరిశీలించండి.'
                )}
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{tr('100% Sanitized & GPS Tracked', '100% శానిటైజ్ చేయబడిన & GPS ట్రాక్డ్')}</span>
          </div>
        </div>

        {/* Step 2 */}
        <div className="relative p-6 sm:p-7 rounded-3xl bg-[#FFFDF7] dark:bg-slate-900 border border-[#E8DFCF] dark:border-slate-800 shadow-xl shadow-slate-900/5 hover:border-blue-500/70 transition-all duration-300 flex flex-col justify-between group">
          <div className="absolute top-5 right-5 w-9 h-9 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-black text-base flex items-center justify-center font-display border border-blue-600/20">
            2
          </div>

          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform">
              <Calendar className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                {tr('STEP 2 • PICK DATES & TIME', 'దశ 2 • తేదీలు & సమయం ఎంచుకోండి')}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-display mt-0.5">
                {tr('Pick Your Travel Dates', 'మీ ప్రయాణ తేదీలను ఎంచుకోండి')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {tr(
                  'Select your start and return dates with our easy calendar and up/down time steppers.',
                  'మా సులభమైన క్యాలెండర్ మరియు సమయం బటన్లతో మీ ప్రారంభ మరియు తిరిగి వచ్చే తేదీలను ఎంచుకోండి.'
                )}
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{tr('Quick Calendar & Time Stepper', 'సులభ క్యాలెండర్ & సమయం ఎంపిక')}</span>
          </div>
        </div>

        {/* Step 3 */}
        <div className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white shadow-xl shadow-blue-600/30 hover:scale-[1.02] transition-all duration-300 flex flex-col justify-between group">
          <div className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/20 text-white font-black text-base flex items-center justify-center font-display border border-white/30">
            3
          </div>

          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center shadow-lg border border-white/20 group-hover:scale-110 transition-transform">
              <PhoneCall className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-200 block">
                {tr('STEP 3 • WE CALL & COORDINATE', 'దశ 3 • మేము కాల్ చేసి ఏర్పాట్లు చేస్తాము')}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white font-display mt-0.5">
                {tr('Click "I\'m Interested"', '"నాకు ఆసక్తి ఉంది" క్లిక్ చేయండి')}
              </h3>
              <p className="text-xs text-blue-100 mt-2 leading-relaxed">
                {tr(
                  'Enter your mobile number and name. You pay ₹0 in advance. Our operations team directly calls you to coordinate ride handover!',
                  'మీ పేరు మరియు మొబైల్ నంబర్ నమోదు చేయండి. మీరు ముందస్తుగా ₹0 చెల్లించాల్సిన అవసరం లేదు. మా టీమ్ నేరుగా మీకు కాల్ చేసి వాహనాన్ని అందిస్తుంది!'
                )}
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/20 flex items-center justify-between text-xs font-bold text-white">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-200" />
              <span>{tr('₹0 Advance Payment', '₹0 ముందస్తు చెల్లింపు')}</span>
            </div>
            {onExploreFleet && (
              <button
                type="button"
                onClick={onExploreFleet}
                className="px-3 py-1 rounded-full bg-white text-blue-700 hover:bg-blue-50 text-[11px] font-extrabold flex items-center gap-1 transition-colors"
              >
                <span>{tr('Browse Fleet', 'వాహనాలు చూడండి')}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
};
