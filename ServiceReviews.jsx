
import React from 'react';
import { motion } from 'framer-motion';
import { Star, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const ServiceReviews = () => {
  const { t } = useLanguage();
  
  const reviewsData = t('reviews.items');
  const reviews = Array.isArray(reviewsData) ? reviewsData : [];

  return (
    <section className="py-24 px-6 bg-slate-900 border-t border-slate-800">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
           <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1 mb-4">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-amber-500 text-sm font-bold">{t('reviews.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            {t('reviews.title')}
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            {t('reviews.subtitle')}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-slate-800/20 border border-slate-700 rounded-xl p-6 hover:bg-slate-800/40 hover:border-amber-500/30 transition-all"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />
                ))}
              </div>
              
              <h3 className="text-lg font-bold text-white mb-2">"{review.highlight}"</h3>
              <p className="text-gray-400 mb-6 text-sm leading-relaxed">
                {review.text}
              </p>
              
              <div className="flex items-center gap-2 pt-4 border-t border-slate-700/50">
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white">
                  {review.author.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-300">{review.author}</span>
                <CheckCircle2 className="w-4 h-4 text-cyan-500 ml-auto" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServiceReviews;
