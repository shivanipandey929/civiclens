import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card } from '../components/ui';

const HowItWorksPage = () => {
  const [selectedSeverity, setSelectedSeverity] = useState('High');
  const [openDays, setOpenDays] = useState(3);
  const [nearbyDuplicates, setNearbyDuplicates] = useState(1);

  const sevPoints = {
    Low: 15,
    Medium: 30,
    High: 45,
    Critical: 60
  }[selectedSeverity];

  let agePoints = 0;
  if (openDays <= 1) agePoints = 0;
  else if (openDays <= 3) agePoints = 8;
  else if (openDays <= 7) agePoints = 16;
  else agePoints = 25;

  const duplicateBonus = Math.min(nearbyDuplicates, 3) * 5;
  const calculatedScore = Math.min(100, sevPoints + agePoints + duplicateBonus);

  const stages = [
    {
      step: 'Stage 01',
      title: 'Submitted',
      body: 'A resident selects the issue category, drops a pin on the Mumbai map, and optionally attaches a photo. A tracking code is created right away.'
    },
    {
      step: 'Stage 02',
      title: 'Verified',
      body: 'Moderators check for nearby duplicate reports, confirm the severity level, and move the report into the active work queue.'
    },
    {
      step: 'Stage 03',
      title: 'In Progress',
      body: 'A field officer is assigned to the report and posts progress notes directly on the public timeline.'
    },
    {
      step: 'Stage 04',
      title: 'Resolved',
      body: 'Once repairs are finished, the field officer uploads completion notes and photos. The reporter can rate the fix or reopen it if needed.'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          How CivicLens Works
        </h1>
        <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
          A straightforward process from reporting a local problem to verifying the repair.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stages.map((item) => (
          <Card key={item.step} hover className="p-5 space-y-2.5">
            <span className="inline-block px-2.5 py-1 rounded-[6px] text-xs font-bold bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]">
              {item.step}
            </span>
            <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
              {item.title}
            </h2>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
              {item.body}
            </p>
          </Card>
        ))}
      </div>

      {/* Priority Calculator */}
      <Card className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2E2E2] dark:border-[#262626]">
          <div>
            <h2 className="text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
              Priority Score Calculator
            </h2>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-1">
              Every report receives a transparent 0–100 score based on severity, how long it has been open, and nearby support.
            </p>
          </div>
          <div className="px-4 py-2 rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C] font-mono text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
            {calculatedScore} / 100
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
              1. Severity (up to 60 pts)
            </label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
            >
              <option value="Low">Low (15 pts)</option>
              <option value="Medium">Medium (30 pts)</option>
              <option value="High">High (45 pts)</option>
              <option value="Critical">Critical (60 pts)</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
              <span>2. Days open (up to 25 pts)</span>
              <span className="font-mono">{openDays} days</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              value={openDays}
              onChange={(e) => setOpenDays(Number(e.target.value))}
              className="w-full h-2 bg-[#E2E2E2] rounded-lg appearance-none cursor-pointer accent-[#000000]"
            />
            <p className="text-xs text-[#545454]">Adds +{agePoints} pts</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
              <span>3. Nearby votes / duplicates (up to 15 pts)</span>
              <span className="font-mono">{nearbyDuplicates}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              value={nearbyDuplicates}
              onChange={(e) => setNearbyDuplicates(Number(e.target.value))}
              className="w-full h-2 bg-[#E2E2E2] rounded-lg appearance-none cursor-pointer accent-[#000000]"
            />
            <p className="text-xs text-[#545454]">Adds +{duplicateBonus} pts</p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E2E2] dark:border-[#262626] flex flex-wrap items-center justify-between gap-4">
          <code className="text-xs bg-[#F3F3F3] dark:bg-[#1C1C1C] px-3 py-1.5 rounded-[8px] text-[#000000] dark:text-[#FFFFFF] font-mono">
            Severity ({sevPoints}) + Age ({agePoints}) + Corroboration ({duplicateBonus}) = {calculatedScore} / 100
          </code>
          <Link
            to="/map"
            className="text-xs font-semibold text-[#276EF1] hover:underline inline-flex items-center gap-1"
          >
            <span>View Live Issue Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default HowItWorksPage;
