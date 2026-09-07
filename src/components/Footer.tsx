import React from "react";
import { Mail, MapPin, Award, CheckCircle } from "lucide-react";
import BatoLogo from "./BatoLogo";

interface FooterProps {
  onChangeTab: (tab: "home" | "printing" | "cac" | "academy" | "wallet" | "dashboard" | "track" | "profile" | "notfound") => void;
  isAdmin: boolean;
  onLoginSuccess: () => void;
  onOpenLegal?: (tab: "terms" | "privacy") => void;
}

export default function Footer({ onChangeTab, isAdmin, onOpenLegal }: FooterProps) {
  return (
    <footer className="bg-[#1A1A1A] text-zinc-400 py-16 font-sans border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-zinc-800">
          
          {/* Logo Brand / Desk */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <BatoLogo size={36} animate={false} monochrome={true} />
              <div>
                <span className="font-sans text-lg font-black tracking-wider text-white block">
                  BATO SAM<span className="text-zinc-300">. NG</span>
                </span>
                <span className="block font-mono text-[9px] font-bold text-zinc-500 tracking-wider uppercase -mt-1">
                  DIGITAL HUB
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500 font-bold">
              Digital Excellence. Delivered Daily.
            </p>
            <p className="text-xs leading-relaxed text-zinc-500">
              Your comprehensive full-suite digital solutions partner. Operating under strict professional guidelines to deliver first-class, verified business utilities.
            </p>
          </div>

          {/* Links: Resources */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Services</h4>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li>
                <button onClick={() => onChangeTab("cac")} className="hover:text-white transition-colors cursor-pointer text-left">
                  CAC Business Registration
                </button>
              </li>
              <li>
                <button onClick={() => onChangeTab("printing")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Digital Print Calculator
                </button>
              </li>
              <li>
                <button onClick={() => onChangeTab("academy")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Tech Academy Certifications
                </button>
              </li>
            </ul>
          </div>

          {/* Links: Platform */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Academic Academy</h4>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li>
                <button onClick={() => onChangeTab("academy")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Student Enrollment Portal
                </button>
              </li>
              <li>
                <button onClick={() => onChangeTab("track")} className="hover:text-white transition-colors cursor-pointer text-left text-zinc-200 underline">
                  Live Job Tracker
                </button>
              </li>
              <li>
                <button onClick={() => onChangeTab("home")} className="hover:text-white transition-colors cursor-pointer text-left">
                  Back to Home
                </button>
              </li>
            </ul>
          </div>

          {/* Contacts info */}
          <div className="space-y-3 text-xs font-medium">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Contact HQ Desk</h4>
            <div className="flex items-start gap-2.5 text-zinc-500">
              <MapPin className="h-4 w-4 text-zinc-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">Shop 20, Pabe Plaza, Pure Water Bus-Stop, Badagry Expressway, Lagos, Nigeria.</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-500">
              <span className="font-mono text-zinc-400 font-bold">Tel:</span>
              <a href="tel:+2349043017213" className="hover:text-white font-mono transition-colors" title="Click to call directly">
                +234 904 301 7213
              </a>
              <span className="text-zinc-600">|</span>
              <a href="https://wa.me/2349043017213" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 text-xs font-bold text-emerald-500 transition-colors">
                WhatsApp
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-500">
              <Mail className="h-4 w-4 text-zinc-400" />
              <span>admissions@batosam.ng</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-500">
              <span className="font-mono text-zinc-400 font-bold">Hours:</span>
              <span>Mon – Sat: 8:00 AM – 6:00 PM WAT</span>
            </div>
          </div>

        </div>

        {/* Footer legal disclaimer / bottom block */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-[11px] text-zinc-500 font-semibold gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <p>© {new Date().getFullYear()} Bato Sam Digital Hub. All rights reserved.</p>
            <span className="hidden sm:inline text-zinc-850">|</span>
            <button 
              onClick={() => onOpenLegal ? onOpenLegal("terms") : onChangeTab("profile")} 
              className="hover:text-zinc-300 underline transition-all cursor-pointer bg-transparent border-0 py-0"
            >
              Terms &amp; Conditions
            </button>
            <span className="hidden sm:inline text-zinc-850">|</span>
            <button 
              onClick={() => onOpenLegal ? onOpenLegal("privacy") : onChangeTab("profile")} 
              className="hover:text-zinc-300 underline transition-all cursor-pointer bg-transparent border-0 py-0"
            >
              Privacy Policy &amp; NDPR
            </button>
            <span className="hidden sm:inline text-zinc-850">|</span>
            
            {isAdmin && (
              <span className="text-emerald-500 font-bold flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                Admin Terminal Authenticated
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 rounded-md bg-zinc-800 border border-zinc-700 px-3.5 py-1 text-[10px]">
            <Award className="h-3.5 w-3.5 text-emerald-500" />
            <span className="text-zinc-400">Certified Legal & Technical Instructors Network</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
