
import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Shield, TrendingUp, MessageSquare, BookOpen, ArrowRight, Lock, Globe, Database, Scale } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Testimonials from '@/components/Testimonials';
import ClientStories from '@/components/ClientStories';
import ServiceReviews from '@/components/ServiceReviews';
import { useLanguage } from '@/contexts/LanguageContext';

const HomePage = () => {
  const { t } = useLanguage();

  const featureItems = t('home.features.items');
  const featureList = Array.isArray(featureItems) ? featureItems : [];
  
  const features = featureList.map((item, index) => ({
    icon: [TrendingUp, BookOpen, MessageSquare, Shield][index],
    title: item.title,
    description: item.description
  }));

  const securityItems = t('home.security.items');
  const securityList = Array.isArray(securityItems) ? securityItems : [];
  const securityIcons = [Lock, Database, Scale];

  return (
    <>
      <Helmet>
        <title>CryptoVault - {t('home.hero.title')} {t('home.hero.title_highlight')}</title>
        <meta name="description" content={t('home.hero.subtitle')} />
      </Helmet>

      <div className="min-h-screen bg-slate-950 font-sans selection:bg-amber-500/30">
        <Navigation />

        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
          {/* Background Image with Overlay */}
          <div 
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1641932269834-af141d2c2017?w=1920&q=80)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />
          <div className="absolute inset-0 bg-slate-950/90 mix-blend-multiply z-0" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-900/80 to-slate-950 z-0" />

          <div className="max-w-7xl mx-auto relative z-10 pt-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center max-w-5xl mx-auto"
            >
              <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 backdrop-blur-sm">
                <span className="text-amber-500 font-bold text-sm tracking-wide uppercase">{t('common.trusted_badge')}</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight text-white tracking-tight">
                {t('home.hero.title')} <br/>
                <span className="text-amber-500 drop-shadow-lg">
                  {t('home.hero.title_highlight')}
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-10 leading-relaxed max-w-3xl mx-auto font-light">
                {t('home.hero.subtitle')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link to="/register">
                  <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-lg px-10 py-7 rounded-xl shadow-lg shadow-amber-500/20 hover:scale-105 transition-transform duration-300">
                    {t('home.hero.cta_start')} <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/recovery-guidance">
                  <Button size="lg" variant="outline" className="border-slate-600 bg-slate-900/50 backdrop-blur-sm text-white hover:bg-slate-800 text-lg px-10 py-7 rounded-xl hover:scale-105 transition-transform duration-300">
                    {t('home.hero.cta_recovery')}
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
          
          {/* Scroll Indicator */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-gray-500 flex flex-col items-center gap-2">
            <div className="w-1 h-12 rounded-full border-2 border-gray-600 flex justify-center p-1">
               <div className="w-1 h-3 bg-amber-500 rounded-full"></div>
            </div>
            <span className="text-xs uppercase tracking-widest opacity-50">{t('home.hero.scroll_indicator')}</span>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 px-6 relative bg-slate-950">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-20"
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
                {t('home.features.title')}
              </h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                {t('home.features.subtitle')}
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:bg-slate-800 hover:border-amber-500/30 transition-all duration-300 group"
                >
                  <div className="bg-slate-800 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-500/10 transition-colors duration-300">
                    <feature.icon className="w-8 h-8 text-amber-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Client Stories Section */}
        <ClientStories />

        {/* Security & Reliability Split Section */}
        <section className="py-24 px-6 relative overflow-hidden bg-slate-900">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-6 h-6 text-amber-500" />
                  <span className="text-amber-500 font-bold uppercase tracking-wide text-sm">{t('home.security.badge')}</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-8 text-white leading-tight">
                  {t('home.security.title')}
                </h2>
                <p className="text-xl text-gray-300 mb-10 leading-relaxed">
                  {t('home.security.description')}
                </p>
                
                <div className="space-y-6">
                  {securityList.map((item, index) => {
                     const Icon = securityIcons[index % securityIcons.length];
                     return (
                        <div key={index} className="flex items-start gap-4">
                          <div className="p-2 bg-slate-800 rounded-lg shrink-0">
                             <Icon className="w-6 h-6 text-amber-500" />
                          </div>
                          <div>
                            <h4 className="text-white font-bold text-lg">{item.title}</h4>
                            <p className="text-gray-400">{item.description}</p>
                          </div>
                        </div>
                     );
                  })}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="relative z-10 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1654588836190-d8e6c12122f8?w=800&q=80" 
                    alt="Cybersecurity Center"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent"></div>
                  
                  {/* Floating Stat Card */}
                  <div className="absolute bottom-8 left-8 right-8 bg-slate-800/90 backdrop-blur-md p-6 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-gray-400 text-sm mb-1">{t('home.security.stats_label')}</p>
                        <p className="text-3xl font-bold text-white">$2.5B+</p>
                      </div>
                      <div className="h-10 w-10 bg-green-500/20 rounded-full flex items-center justify-center">
                        <Shield className="w-6 h-6 text-green-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <Testimonials />
        
        {/* Service Reviews */}
        <ServiceReviews />

        {/* CTA Footer Section */}
        <section className="py-24 px-6 relative overflow-hidden">
           <div className="absolute inset-0 bg-slate-900"></div>
           <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1651009188116-bb5f80eaf6aa?w=1920&q=80)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />
           <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-slate-950"></div>

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-8 text-white">
                {t('home.cta_footer.title')}
              </h2>
              <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
                {t('home.cta_footer.description')}
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link to="/register">
                  <Button size="lg" className="bg-amber-500 text-slate-900 hover:bg-amber-600 font-bold text-lg px-12 py-8 rounded-xl shadow-xl hover:shadow-2xl hover:shadow-amber-500/20 transition-all duration-300">
                    {t('home.cta_footer.cta_account')} <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                 <Link to="/chat">
                  <Button size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800 font-bold text-lg px-12 py-8 rounded-xl transition-all duration-300">
                    {t('home.cta_footer.cta_support')}
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-950 border-t border-slate-900 py-16 px-6">
          <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-amber-500 p-2 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-slate-900" />
                </div>
                <span className="text-2xl font-bold text-white">
                  CryptoVault
                </span>
              </div>
              <p className="text-gray-400 mb-6 max-w-sm">
                {t('home.footer.description')}
              </p>
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-gray-400 hover:text-amber-500 cursor-pointer transition-colors">
                  <Globe className="w-5 h-5" />
                </div>
                 <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-gray-400 hover:text-amber-500 cursor-pointer transition-colors">
                  <MessageSquare className="w-5 h-5" />
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-6">{t('home.footer.platform')}</h4>
              <ul className="space-y-4 text-gray-400">
                <li><Link to="/" className="hover:text-amber-500 transition-colors">{t('nav.home')}</Link></li>
                <li><Link to="/dashboard" className="hover:text-amber-500 transition-colors">{t('nav.dashboard')}</Link></li>
                <li><Link to="/crypto-education" className="hover:text-amber-500 transition-colors">{t('nav.crypto_edu')}</Link></li>
                <li><Link to="/chat" className="hover:text-amber-500 transition-colors">{t('nav.chat')}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6">{t('home.footer.legal')}</h4>
              <ul className="space-y-4 text-gray-400">
                <li><Link to="#" className="hover:text-amber-500 transition-colors">Privacy Policy</Link></li>
                <li><Link to="#" className="hover:text-amber-500 transition-colors">Terms of Service</Link></li>
                <li><Link to="#" className="hover:text-amber-500 transition-colors">Compliance</Link></li>
                <li><Link to="#" className="hover:text-amber-500 transition-colors">Risk Disclosure</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto pt-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center text-sm text-gray-600">
            <p>{t('home.footer.rights')}</p>
            <p>{t('home.footer.encryption')}</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default HomePage;
