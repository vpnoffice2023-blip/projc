
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, DollarSign, Activity } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const ClientStories = () => {
  const { t } = useLanguage();
  
  const storiesData = t('stories.items');
  const storiesList = Array.isArray(storiesData) ? storiesData : [];
  
  const icons = [Activity, ShieldCheck, DollarSign];

  return (
    <section className="py-24 px-6 bg-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-amber-500 font-bold tracking-wider uppercase text-sm">{t('stories.label')}</span>
          <h2 className="text-4xl md:text-5xl font-bold mt-2 mb-4 text-white">
            {t('stories.title')}
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            {t('stories.subtitle')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {storiesList.map((story, index) => {
            const Icon = icons[index % icons.length];
            return (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all group"
              >
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3 bg-slate-800 rounded-lg group-hover:bg-amber-500/20 transition-colors">
                      <Icon className="w-6 h-6 text-amber-500" />
                    </div>
                    <span className="text-sm font-mono text-gray-500">Case #{202400 + story.id}</span>
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-2">{story.title}</h3>
                  <div className="flex gap-4 mb-6 text-sm">
                    <div>
                      <span className="block text-gray-500">{t('stories.lost')}</span>
                      <span className="font-mono text-red-400 font-bold">{story.lost}</span>
                    </div>
                    <div className="w-px bg-slate-800"></div>
                    <div>
                      <span className="block text-gray-500">{t('stories.recovered')}</span>
                      <span className="font-mono text-green-400 font-bold">{story.recovered}</span>
                    </div>
                  </div>

                  <p className="text-gray-400 mb-4 leading-relaxed">
                    {story.narrative}
                  </p>
                  
                  <div className="bg-slate-800/50 p-4 rounded-xl border-l-2 border-amber-500">
                    <p className="text-gray-300 text-sm">
                      <span className="text-white font-bold block mb-1">{t('stories.outcome_label')}</span>
                      {story.outcome}
                    </p>
                  </div>
                </div>
                
                <div className="bg-slate-800/30 p-4 border-t border-slate-800 flex justify-between items-center group-hover:bg-slate-800/50 transition-colors">
                  <span className="text-sm text-gray-400 font-medium">{t('stories.verified_case')}</span>
                  <ArrowRight className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ClientStories;
