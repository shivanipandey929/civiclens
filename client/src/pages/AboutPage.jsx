import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, ShieldCheck, Target } from 'lucide-react';
import { Card } from '../components/ui';

const AboutPage = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          About CivicLens
        </h1>
        <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
          An independent civic tech project built to make neighborhood issue reporting clear and trackable.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
            Why CivicLens exists
          </h2>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
            Everyday problems like potholes, broken streetlights, water leaks, overflowing bins, and blocked drains often get lost across phone calls or emails without any way to check progress.
          </p>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
            CivicLens gives residents a single place to log issues on a map, avoid duplicate submissions, see how reports are prioritized, and follow every update until a repair is verified.
          </p>
          <div className="pt-2">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:text-[#000000] text-white text-xs font-semibold rounded-[8px] transition-colors"
            >
              <span>Explore Live Issue Map</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
            Core Principles
          </h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3 p-3.5 bg-[#F6F6F6] dark:bg-[#1C1C1C] rounded-[8px] border border-[#E2E2E2] dark:border-[#262626]">
              <MapPin className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-[#000000] dark:text-[#FFFFFF] text-xs">
                  Open Map Visibility
                </h3>
                <p className="text-[#545454] dark:text-[#A3A3A3] mt-0.5">
                  Every submitted issue is plotted on OpenStreetMap with a shareable reference code.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F6F6F6] dark:bg-[#1C1C1C] rounded-[8px] border border-[#E2E2E2] dark:border-[#262626]">
              <Target className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-[#000000] dark:text-[#FFFFFF] text-xs">
                  Clear Priority Rules
                </h3>
                <p className="text-[#545454] dark:text-[#A3A3A3] mt-0.5">
                  Priority scores follow a published rule combining severity, time open, and neighbor votes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F6F6F6] dark:bg-[#1C1C1C] rounded-[8px] border border-[#E2E2E2] dark:border-[#262626]">
              <ShieldCheck className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-[#000000] dark:text-[#FFFFFF] text-xs">
                  Verified Completion
                </h3>
                <p className="text-[#545454] dark:text-[#A3A3A3] mt-0.5">
                  Before and after photos keep the resolution history honest and easy to check.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AboutPage;
