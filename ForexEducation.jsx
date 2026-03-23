
import React from 'react';
import { Helmet } from 'react-helmet';
import Navigation from '@/components/Navigation';
import { motion } from 'framer-motion';
import { DollarSign, Globe, TrendingUp, Target, Shield, BarChart2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const ForexEducation = () => {
  const { t } = useLanguage();
  
  // Get topics from i18n
  const topicsData = t('topics.forex');
  const topicsList = Array.isArray(topicsData) ? topicsData : [];
  
  // Get tips from i18n
  const tipsData = t('forex_tips');
  const tipsList = Array.isArray(tipsData) ? tipsData : [];

  // Icons mapping for sections
  const icons = [Globe, DollarSign, TrendingUp, BarChart2, Shield, Target];

  return (
    <>
      <Helmet>
        <title>{t('education.forex_title')} - CryptoVault</title>
        <meta name="description" content={t('education.forex_subtitle')} />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <Navigation />

        {/* Hero Section */}
        <section className="relative pt-32 pb-20 px-6 overflow-hidden">
          <div 
            className="absolute inset-0 z-0 opacity-20"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1535504663857-dab4d2908557?w=1920&q=80)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-blue-900/70 to-slate-900 z-0" />

          <div className="max-w-7xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-4xl mx-auto"
            >
              <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                {t('education.forex_title')}
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                {t('education.forex_subtitle')}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Education Topics */}
        <section className="py-20 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {topicsList.map((topic, index) => {
                const Icon = icons[index % icons.length];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-slate-800/50 backdrop-blur-sm border border-cyan-400/20 rounded-xl p-8 hover:border-cyan-400/40 transition-all hover:shadow-lg hover:shadow-cyan-500/20"
                  >
                    <div className="flex items-start gap-4 mb-6">
                      <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-3 rounded-lg flex-shrink-0">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2">{topic.title}</h3>
                        <p className="text-gray-400">{topic.description}</p>
                      </div>
                    </div>
                    <ul className="space-y-3">
                      {topic.content && topic.content.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-gray-300">
                          <span className="text-cyan-400 mt-1">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Trading Tips */}
        <section className="py-20 px-6 bg-slate-900/50">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-400/30 rounded-xl p-8"
            >
              <h2 className="text-3xl font-bold text-white mb-6">{t('education.tips_title')}</h2>
              <div className="space-y-4 text-gray-300">
                {tipsList.map((tip, index) => (
                  <p key={index} className="flex items-start gap-3">
                    <span className="text-cyan-400 font-bold">{index + 1}.</span>
                    {tip}
                  </p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ForexEducation;
