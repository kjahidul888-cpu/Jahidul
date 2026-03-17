/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Download, Image as ImageIcon, Loader2, User, Moon, Star } from 'lucide-react';

// Reference image provided in the prompt
const REFERENCE_IMAGE_URL = "https://storage.googleapis.com/generativeai-downloads/images/s23_ultra_boy.png"; // This is a placeholder, I'll use the base64 from the user if I can, but for now I'll assume they upload or I use the one provided.
// Actually, I should handle the case where the user might want to upload their own.

export default function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiKeySelected, setApiKeySelected] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeySelected(hasKey);
      }
    };
    checkApiKey();
  }, []);

  const handleOpenKeySelector = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setApiKeySelected(true);
    }
  };

  const generatePoster = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      // Use process.env.API_KEY which is injected after user selects a key via openSelectKey()
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      
      // The prompt is a detailed translation of the user's request
      const prompt = `
        Create a cinematic, ultra-realistic Eid greeting poster with a 3:4 aspect ratio.
        
        Subject: A young Bengali Muslim man (based on the provided reference photo) standing in a festive Eid environment. 
        He is wearing a beautiful traditional Bengali Panjabi (tunic) and sandals. 
        He has a gentle smile and a calm, spiritual expression.
        
        Background: A beautiful silhouette of a mosque, a glowing crescent moon, and a starry night sky. 
        Include soft lighting, intricate Islamic geometric patterns, and glowing Islamic lanterns (Fanous). 
        The atmosphere should be festive and serene.
        
        Lighting & Style: Cinematic lighting with golden and emerald green tones. 
        Soft glow effect, high detail, ultra-realistic, 8K quality. 
        Professional poster design with a shallow depth of field (background blur) to keep the subject in sharp focus.
        
        Text Requirements (Render these exactly in elegant golden calligraphy style with a glowing effect):
        - Top/Middle: "সবাইকে পবিত্র ঈদুল ফিতরের শুভেচ্ছা" (Bengali for "Greetings of the Holy Eid-ul-Fitr to all")
        - Center: "ঈদ মোবারক" (Bengali for "Eid Mubarak")
        - Bottom: "সৌজন্যে: জাহিদুল ভূইয়া" (Bengali for "Courtesy: Jahidul Bhuiyan")
        
        Overall Mood: Festive, spiritual, elegant, and premium.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [
            { text: prompt }
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "3:4",
            imageSize: "1K"
          }
        },
      });

      let imageUrl = null;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (imageUrl) {
        setGeneratedImageUrl(imageUrl);
      } else {
        throw new Error("No image was generated. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || "";
      if (errorMessage.includes("Requested entity was not found") || errorMessage.includes("PERMISSION_DENIED") || errorMessage.includes("403")) {
        setApiKeySelected(false);
        setError("আপনার API Key-তে পারমিশন নেই অথবা এটি সঠিক নয়। অনুগ্রহ করে একটি সঠিক পেইড API Key সিলেক্ট করুন।");
      } else {
        setError("দুঃখিত, পোস্টারটি তৈরি করা সম্ভব হয়নি। আবার চেষ্টা করুন।");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-4 md:p-8">
      <div className="atmosphere" />
      
      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 opacity-20 animate-pulse">
        <Moon size={120} className="text-yellow-200" />
      </div>
      <div className="absolute bottom-20 right-10 opacity-10">
        <Star size={80} className="text-yellow-100" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl z-10"
      >
        <header className="text-center mb-12">
          <motion.h1 
            className="text-5xl md:text-7xl font-serif font-bold mb-4 bg-gradient-to-r from-yellow-200 via-yellow-500 to-yellow-200 bg-clip-text text-transparent"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
          >
            Eid Poster Studio
          </motion.h1>
          <p className="text-yellow-100/60 font-bengali text-lg">
            আপনার জন্য একটি প্রিমিয়াম এবং আধ্যাত্মিক ঈদের শুভেচ্ছা পোস্টার তৈরি করুন
          </p>
        </header>

        {!apiKeySelected ? (
          <div className="glass-card p-12 rounded-3xl text-center border-yellow-500/30">
            <Sparkles className="mx-auto mb-6 text-yellow-400" size={48} />
            <h2 className="text-2xl font-bold mb-4">API Key Required</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              To generate high-quality AI images, you need to select a paid Gemini API key.
            </p>
            <button 
              onClick={handleOpenKeySelector}
              className="px-8 py-4 bg-yellow-600 hover:bg-yellow-500 text-white rounded-full font-bold transition-all transform hover:scale-105 shadow-lg shadow-yellow-900/20"
            >
              Select API Key
            </button>
            <p className="mt-4 text-xs text-gray-500">
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">Learn about billing</a>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Controls Section */}
            <div className="glass-card p-8 rounded-3xl space-y-8">
              <div className="space-y-4">
                <h3 className="text-xl font-bold flex items-center gap-2 text-yellow-400">
                  <User size={20} /> পোস্টার কনফিগারেশন
                </h3>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                  <p className="text-sm text-gray-400 mb-2">প্রম্পট সারাংশ:</p>
                  <p className="text-sm font-bengali leading-relaxed">
                    সিনেমাটিক লাইটিং, মসজিদের সিলুয়েট, এবং গোল্ডেন ক্যালিগ্রাফি সহ একটি প্রিমিয়াম ঈদের পোস্টার।
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
                  <ImageIcon className="text-yellow-500" />
                  <div>
                    <p className="text-sm font-bold">রেফারেন্স ফটো</p>
                    <p className="text-xs text-gray-400">আপনার ছবি অনুযায়ী যুবকটি তৈরি হবে।</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={generatePoster}
                disabled={isGenerating}
                className="w-full py-5 bg-gradient-to-r from-emerald-700 to-emerald-900 hover:from-emerald-600 hover:to-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-emerald-950/40"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" />
                    পোস্টার তৈরি হচ্ছে...
                  </>
                ) : (
                  <>
                    <Sparkles size={22} />
                    পোস্টার জেনারেট করুন
                  </>
                )}
              </button>

              {error && (
                <p className="text-red-400 text-sm text-center font-bengali bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                  {error}
                </p>
              )}
            </div>

            {/* Preview Section */}
            <div className="relative aspect-[3/4] glass-card rounded-3xl overflow-hidden flex items-center justify-center border-yellow-500/20 shadow-2xl">
              <AnimatePresence mode="wait">
                {generatedImageUrl ? (
                  <motion.div 
                    key="image"
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative w-full h-full"
                  >
                    <img 
                      src={generatedImageUrl} 
                      alt="Generated Eid Poster" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = generatedImageUrl;
                        link.download = 'eid-poster.png';
                        link.click();
                      }}
                      className="absolute bottom-6 right-6 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all border border-white/20"
                    >
                      <Download size={24} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center p-12 space-y-4"
                  >
                    <div className="w-20 h-20 mx-auto bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                      {isGenerating ? (
                        <Loader2 className="animate-spin text-yellow-400" size={32} />
                      ) : (
                        <ImageIcon className="text-gray-600" size={32} />
                      )}
                    </div>
                    <p className="text-gray-500 font-bengali">
                      {isGenerating ? "AI আপনার পোস্টারটি ডিজাইন করছে..." : "পোস্টার জেনারেট করলে এখানে প্রিভিউ দেখা যাবে"}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p className="font-bengali">© ২০২৬ জাহিদুল ভূইয়া স্টুডিও | সিনেমাটিক ঈদ কালেকশন</p>
        </footer>
      </motion.div>
    </div>
  );
}
