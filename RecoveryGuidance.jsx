
import React from 'react';
import { Helmet } from 'react-helmet';
import Navigation from '@/components/Navigation';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, Phone, FileText, Users, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const RecoveryGuidance = () => {
  const { t } = useLanguage();

  // Get content from i18n
  const stepsData = t('topics.recovery_steps');
  const stepsList = Array.isArray(stepsData) ? stepsData : [];
  
  const resourcesData = t('recovery_resources');
  const resourcesList = Array.isArray(resourcesData) ? resourcesData : [];

  const flagsData = t('recovery_flags');
  const flagsList = Array.isArray(flagsData) ? flagsData : [];

  const icons = [AlertTriangle, FileText, Phone, Shield, Users, CheckCircle];

  // Helper for resource websites (hardcoded as they are URLs)
  const resourceWebsites = [
    'consumer.ftc.gov',
    'ic3.gov',
    'sec.gov/complaint',
    'bbb.org/scamtracker'
  ];

  return (
    <>
      <Helmet>
        <title>{t('education.recovery_title')} - CryptoVault</title>
        <meta name="description" content={t('education.recovery_subtitle')} />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <Navigation />

        {/* Hero Section */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-4xl mx-auto mb-16"
            >
              <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                {t('education.recovery_title')}
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                {t('education.recovery_subtitle')}
              </p>
            </motion.div>

            {/* Important Notice */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-6 mb-12 max-w-4xl mx-auto"
            >
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-bold text-amber-400 mb-2">{t('education.important_notice')}</h3>
                  <p className="text-gray-300">
                    {t('education.important_notice_text')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Recovery Steps */}
        <section className="py-20 px-6 bg-slate-900/50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
              {t('education.steps_title')}
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {stepsList.map((step, index) => {
                const Icon = icons[index % icons.length];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-slate-800/50 backdrop-blur-sm border border-cyan-400/20 rounded-xl p-8 hover:border-cyan-400/40 transition-all"
                  >
                    <div className="flex items-start gap-4 mb-6">
                      <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-3 rounded-lg flex-shrink-0">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2">{step.title}</h3>
                        <p className="text-gray-400">{step.description}</p>
                      </div>
                    </div>
                    <ul className="space-y-3">
                      {step.content && step.content.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-gray-300">
                          <CheckCircle className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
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

        {/* Resources */}
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
                {t('education.resources_title')}
              </h2>
              <div className="space-y-4">
                {resourcesList.map((resource, index) => (
                  <div
                    key={index}
                    className="bg-slate-800/50 backdrop-blur-sm border border-cyan-400/20 rounded-xl p-6 hover:border-cyan-400/40 transition-all"
                  >
                    <h3 className="text-xl font-bold text-white mb-2">{resource.name}</h3>
                    <p className="text-cyan-400 mb-2">{resourceWebsites[index] || ''}</p>
                    <p className="text-gray-400">{resource.description}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Prevention Tips */}
        <section className="py-20 px-6 bg-slate-900/50">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 text-center">
                {t('education.prevention_title')}
              </h2>
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8">
                <div className="space-y-4 text-gray-300">
                  {flagsList.map((flag, index) => (
                    <p key={index} className="flex items-start gap-3">
                      <span className="text-red-400 font-bold text-xl">⚠</span>
                      {flag}
                    </p>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default RecoveryGuidance;
