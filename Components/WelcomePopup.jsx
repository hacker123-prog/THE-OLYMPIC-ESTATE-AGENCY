import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { X, Gift, Clock, Users, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WelcomePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [showLater, setShowLater] = useState(false);

  useEffect(() => {
    // Check if user has seen the popup
    const hasSeenPopup = localStorage.getItem('welcomePopupSeen');
    const hasSeenToday = localStorage.getItem('welcomePopupDate');
    const today = new Date().toDateString();
    
    // Show popup if not seen today
    if (!hasSeenToday && !hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 2000); // Show after 2 seconds
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    const today = new Date().toDateString();
    localStorage.setItem('welcomePopupDate', today);
  };

  const handleNeverShow = () => {
    setIsOpen(false);
    localStorage.setItem('welcomePopupSeen', 'true');
  };

  const offers = [
    {
      icon: Gift,
      title: "Welcome Gift",
      description: "Get PKR 50,000 discount on your first property purchase",
      color: "text-amber-600"
    },
    {
      icon: Clock,
      title: "Limited Time",
      description: "0% commission on all DHA Phase 6 properties this week",
      color: "text-purple-600"
    },
    {
      icon: Users,
      title: "VIP Membership",
      description: "Free consultation with our senior property advisors",
      color: "text-blue-600"
    },
    {
      icon: Star,
      title: "Exclusive Access",
      description: "Priority booking for new property launches",
      color: "text-green-600"
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative bg-gradient-to-r from-amber-500 to-amber-600 p-6 rounded-t-2xl">
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-2">
                  Welcome to The Olympic Estate!
                </h2>
                <p className="text-amber-100">
                  Special offers just for you
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-gray-600 text-sm">
                  As a new visitor, you're eligible for these exclusive benefits:
                </p>
              </div>

              {/* Offers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {offers.map((offer, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center ${offer.color}`}>
                        <offer.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {offer.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {offer.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  onClick={handleClose}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-full px-6 py-3 font-semibold"
                >
                  Claim Offers
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 rounded-full px-6 py-3"
                >
                  Maybe Later
                </Button>
              </div>

              {/* Never Show Link */}
              <div className="text-center mt-4">
                <button
                  onClick={handleNeverShow}
                  className="text-xs text-gray-500 hover:text-gray-700 underline"
                >
                  Don't show this again
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
