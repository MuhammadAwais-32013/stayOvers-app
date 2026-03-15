"use client";


import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ShieldCheck, HeartHandshake, Award, Home, Users, Clock, Globe, Calendar, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AboutPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  const features = [
    {
      icon: <Home className="h-8 w-8 text-emerald-500" />,
      title: "Premium Properties",
      description: "Hand-picked luxury stays that meet our strict quality standards for comfort and style."
    },
    {
      icon: <Clock className="h-8 w-8 text-blue-500" />,
      title: "24/7 Support",
      description: "Our dedicated team is always available to ensure your stay is seamless and worry-free."
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-purple-500" />,
      title: "Verified Experiences",
      description: "Every property is physically verified to match photos and descriptions 100%."
    }
  ];

  const stats = [
    { number: "200+", label: "Premium Properties", icon: <Home className="h-5 w-5 mr-2" /> },
    { number: "50+", label: "Cities Covered", icon: <Globe className="h-5 w-5 mr-2" /> },
    { number: "15k+", label: "Happy Guests", icon: <Users className="h-5 w-5 mr-2" /> },
    { number: "4.9", label: "Average Rating", icon: <Award className="h-5 w-5 mr-2" /> }
  ];

  return (
    <>
      <div className="min-h-screen bg-white">
        {/* Hero Section */}
        <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1663645037198-64b3300551b7"
              alt="Luxury Interior"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
          </div>

          <div className="relative container mx-auto px-4 text-center z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
                The Staycations <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                  You Desire For!
                </span>
              </h1>
              <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto mb-8 font-light leading-relaxed">
                Experience the perfect blend of luxury, comfort, and local culture. We redefine what it means to travel by curating spaces that feel like home, only better.
              </p>
              <Link href="/">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-lg shadow-emerald-900/20 text-lg px-8 py-6 h-auto rounded-full transition-all hover:scale-105">
                  Explore Properties
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Our Story / Founding Date Section */}
        <section className="py-20 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-100 rounded-full blur-3xl opacity-30 translate-x-1/2 -translate-y-1/2"></div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-4xl mx-auto"
            >
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 tracking-tight">Our Story</h2>
                <div className="h-1 w-20 bg-emerald-500 mx-auto rounded-full"></div>
              </div>

              <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 relative">
                {/* Timeline visual */}
                <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gray-200 -translate-x-1/2 hidden md:block"></div>

                <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 relative">

                  {/* Date Badge */}
                  <div className="md:w-1/2 flex justify-center md:justify-end order-1 md:order-1">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="bg-emerald-600 text-white p-6 rounded-2xl shadow-lg shadow-emerald-200 flex flex-col items-center justify-center text-center w-full max-w-[240px] border-4 border-white ring-1 ring-gray-100 z-10"
                    >
                      <Calendar className="h-8 w-8 mb-2 opacity-90" />
                      <span className="text-xs uppercase tracking-widest font-semibold opacity-80 mb-1">Established</span>
                      <span className="text-xl font-bold">September</span>
                      <span className="text-4xl font-extrabold mt-1">2023</span>
                    </motion.div>
                  </div>

                  {/* Center Node (Desktop only) */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-12 h-12 bg-white rounded-full border-4 border-emerald-100 z-20 shadow-sm">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full"></div>
                  </div>

                  {/* Content */}
                  <div className="md:w-1/2 order-2 md:order-2 text-center md:text-left">
                    <div className="inline-flex items-center justify-center md:justify-start space-x-2 text-emerald-600 font-semibold mb-3">
                      <Rocket className="h-5 w-5" />
                      <span>The Beginning</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">A Vision Takes Flight</h3>
                    <p className="text-gray-600 leading-relaxed mb-4">
                      Stayovers was born from a simple observation: travelers were tired of choosing between the sterile consistency of hotels and the unpredictability of private rentals.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                      Founded in <span className="font-bold text-emerald-700 bg-emerald-50 px-1 rounded">September 2023</span>, we set out on a mission to curate a collection of homes that offer the best of both worlds—reliable luxury and authentic local charm. From our very first listing to our hundreds of premium properties today, our commitment to quality has never wavered.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Main Content Section */}
        <section className="py-16 md:py-24 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
              <div className="lg:w-1/2">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={containerVariants}
                >
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Reimagining Modern Travel</h2>
                  <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
                    <motion.p variants={itemVariants}>
                      At Stayovers, we believe that where you stay shapes your entire journey. Since our inception, we have been dedicated to bridging the gap between the reliability of hotels and the warmth of a home.
                    </motion.p>
                    <motion.p variants={itemVariants}>
                      We don't just list properties; we curate experiences. Each home in our collection is hand-picked for its unique character, exceptional comfort, and prime location. Whether you're a digital nomad seeking a workspace with a view, a couple looking for a romantic getaway, or a family on a holiday, we have a space designed just for you.
                    </motion.p>
                    <motion.p variants={itemVariants}>
                      Our technology-driven approach ensures seamless booking, instant support, and a hassle-free check-in experience, letting you focus on what truly matters – making memories.
                    </motion.p>
                  </div>

                  <motion.div
                    variants={itemVariants}
                    className="mt-10 grid grid-cols-2 gap-6"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                        <HeartHandshake size={24} />
                      </div>
                      <span className="font-semibold text-gray-800">Trusted by Hosts</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        <ShieldCheck size={24} />
                      </div>
                      <span className="font-semibold text-gray-800">Secure Payments</span>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              {/* Image Grid */}
              <div className="lg:w-1/2">
                <div className="grid grid-cols-2 gap-4">
                  <motion.div
                    className="space-y-4 mt-8"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    viewport={{ once: true }}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1648845010561-f4df369ff566"
                      alt="Modern Living Room"
                      className="rounded-2xl shadow-xl w-full h-64 object-cover hover:shadow-2xl transition-shadow duration-300"
                    />
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                      <h3 className="font-bold text-xl mb-2 text-gray-900">Design First</h3>
                      <p className="text-gray-600 text-sm">Interiors that inspire creativity and relaxation.</p>
                    </div>
                  </motion.div>
                  <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    viewport={{ once: true }}
                  >
                    <div className="bg-emerald-600 p-6 rounded-2xl shadow-lg text-white h-48 flex flex-col justify-center items-center text-center">
                      <Award size={40} className="mb-3 opacity-90" />
                      <h3 className="font-bold text-xl">Top Rated</h3>
                      <p className="text-emerald-100 text-sm mt-1">Consistently 5-star experiences</p>
                    </div>
                    <img
                      src="https://images.unsplash.com/photo-1698936000377-de485c48b5c5"
                      alt="Cozy Bedroom"
                      className="rounded-2xl shadow-xl w-full h-64 object-cover hover:shadow-2xl transition-shadow duration-300"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="bg-emerald-900 py-16 text-white">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-emerald-800/50">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="p-4"
                >
                  <div className="flex justify-center mb-3 text-emerald-400">{stat.icon}</div>
                  <div className="text-4xl md:text-5xl font-bold mb-2 text-white">{stat.number}</div>
                  <div className="text-emerald-200 text-sm md:text-base uppercase tracking-wider font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Cards */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Stayovers?</h2>
              <p className="text-gray-600 text-lg">We go the extra mile to make sure every aspect of your stay is perfect.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  viewport={{ once: true }}
                  className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-2"
                >
                  <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mb-6 group-hover:bg-emerald-50 transition-colors">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl overflow-hidden shadow-2xl relative">
              <div className="absolute inset-0 opacity-10 pattern-grid-lg"></div>
              <div className="relative z-10 px-8 py-16 md:py-20 text-center text-white">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready for your next adventure?</h2>
                <p className="text-emerald-100 text-lg md:text-xl max-w-2xl mx-auto mb-10">
                  Join thousands of happy travelers who have found their perfect home away from home with Stayovers.
                </p>
                <Link href="/">
                  <Button size="lg" className="bg-white text-emerald-700 hover:bg-gray-100 hover:text-emerald-800 font-bold px-8 py-6 h-auto text-lg rounded-full shadow-lg">
                    Find Your Stay
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutPage;
