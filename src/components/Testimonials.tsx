import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export const Testimonials: React.FC = () => {
  const { tr } = useLanguage();
  const reviews = [
    {
      name: tr('Dr. Srinivas Rao', 'డా. శ్రీనివాస్ రావు'),
      role: tr('Family Trip to Papikondalu & Maredumilli', 'పాపికొండలు & మారేడుమిల్లి కుటుంబ యాత్ర'),
      text: tr(
        'Rented the Innova Crysta for a 4-day Godavari road trip. The vehicle was spotless, tires were in great shape, and the pickup process at Bhanugudi was completed in less than 5 minutes. Best rental service in East Godavari.',
        '4 రోజుల గోదావరి రోడ్ ట్రిప్ కోసం ఇన్నోవా క్రిస్టాను అద్దెకు తీసుకున్నాము. వాహనం చాలా శుభ్రంగా ఉంది మరియు భానుగుడి వద్ద కేవలం 5 నిమిషాల్లో హ్యాండోవర్ పూర్తయింది. తూర్పు గోదావరిలో ఉత్తమ అద్దె సేవ.'
      ),
      rating: 5,
      vehicle: 'Toyota Innova Crysta',
      location: 'Kakinada',
    },
    {
      name: tr('Ananya & Karthik Varma', 'అనన్య & కార్తీక్ వర్మ'),
      role: tr('Destination Wedding Hosts', 'డెస్టినేషన్ వెడ్డింగ్'),
      text: tr(
        'Amma Travels managed our complete wedding fleet — from the bridal convoy to 3 guest vehicles between Rajahmundry Airport and Kakinada. Punctual, clean cars, and zero stress.',
        'రాజమండ్రి విమానాశ్రయం నుండి కాకినాడ వరకు మా వివాహ వాహనాలన్నింటినీ అమ్మా ట్రావెల్స్ అద్భుతంగా నిర్వహించింది. సమయపాలన, శుభ్రమైన కార్లు మరియు ఎటువంటి ఒత్తిడి లేని సేవ.'
      ),
      rating: 5,
      vehicle: tr('Wedding Royal Convoy', 'వెడ్డింగ్ రాయల్ కాన్వాయ్'),
      location: 'Rajahmundry & Kakinada',
    },
    {
      name: tr('Aditya Prasad', 'ఆదిత్య ప్రసాద్'),
      role: tr('Solo Rider & Tech Professional', 'సోలో రైడర్ & టెక్ నిపుణుడు'),
      text: tr(
        'Hired the Royal Enfield Continental GT 650 for a weekend coastal ride through Coringa, Yanam, and Antarvedi. Loved the seamless booking experience and the helmet was genuinely clean and high quality.',
        'కోరింగ, యానాం మరియు అంతర్వేది తీరప్రాంత రైడ్ కోసం రాయల్ ఎన్‌ఫీల్డ్ GT 650 తీసుకున్నాను. బుకింగ్ చాలా సులభంగా ఉంది మరియు ఇచ్చిన హెల్మెట్ చాలా నాణ్యమైనది మరియు శుభ్రంగా ఉంది.'
      ),
      rating: 5,
      vehicle: 'RE Continental GT 650',
      location: 'Hyderabad to Kakinada',
    },
  ];

  return (
    <motion.section
      id="testimonials"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20"
    >
      <div className="text-center max-w-2xl mx-auto mb-14">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-900">
            KM 38.2 // Driver Logs & Radio Chatter
          </span>
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-900">
            {tr('Customer Trust', 'కస్టమర్ నమ్మకం')}
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-3">
          {tr('Loved by Locals & Travelers in', 'స్థానికులు & ప్రయాణికుల ఆదరణ పొందిన')}{' '}
          <span className="text-blue-600 dark:text-blue-400 hand-drawn-underline">{tr('Kakinada', 'కాకినాడ')}</span>
        </h2>

        <div className="mt-2 text-center font-hand text-xl text-blue-500 font-bold -rotate-1">
          <span>⭐️ {tr('4.9/5 Rating • 2,500+ Godavari coastal road journeys completed', '4.9/5 రేటింగ్ • 2,500+ గోదావరి తీరప్రాంత ప్రయాణాలు పూర్తయ్యాయి')}</span>
        </div>

        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {tr('Real feedback from travelers who explored Andhra roads with our self-drive fleet.', 'మా సెల్ఫ్-డ్రైవ్ వాహనాలతో ఆంధ్రా రహదారులపై ప్రయాణించిన వారి నిజమైన అభిప్రాయాలు.')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {reviews.map((rev, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="bg-[#FFFDF7] dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-[#E8DFCF] dark:border-slate-800 soft-card-shadow card-interactive flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-1 mb-4 text-amber-400">
                {Array.from({ length: rev.rating }).map((_, r) => (
                  <Star key={r} className="w-4 h-4 fill-current" />
                ))}
              </div>

              <Quote className="w-8 h-8 text-orange-600/20 dark:text-blue-400/20 mb-2" />
              <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed italic">
                "{rev.text}"
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8DFCF] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  {rev.name}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {rev.role}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900 flex-shrink-0">
                {rev.vehicle}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
};
