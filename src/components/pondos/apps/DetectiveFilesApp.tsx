import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Gift,
  Link2,
  Lock,
  Pin,
  Search,
  MessageSquareQuote,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import {
  DETECTIVE_DEDUCTIONS,
  DETECTIVE_NODES,
  makeEdgeKey,
} from '../../../data/villageSystems';
import { IMAGE_ASSETS, ImageAssetKey } from '../../../data/imageAssets';
import { OpenAppFn, PondAppId } from '../types';
import { InvestigationGroup, usePondEvidence } from '../PondEvidenceContext';
import { usePondStory } from '../PondStoryContext';

interface DetectiveFilesAppProps {
  onOpenApp: OpenAppFn;
}

type CaseStatus = 'Open' | 'Investigating' | 'Solved';

interface CaseFileRecord {
  id: string;
  caseNumber: string;
  title: string;
  status: CaseStatus;
  suspect: string;
  imageAsset: ImageAssetKey;
  summary: string;
  sourceApp: PondAppId;
  sourceLabel: string;
  investigation: InvestigationGroup;
  phaseReq: number;
  witnesses: { speaker: string; quote: string }[];
  timeline: { stamp: string; event: string }[];
  openQuestions: string[];
}

const CASE_FILES: CaseFileRecord[] = [
  {
    id: 'case_001',
    caseNumber: 'CASE-001',
    title: 'The Forgotten Photograph',
    status: 'Investigating',
    suspect: 'All Six Residents',
    imageAsset: 'boatSquareGathering',
    summary:
      'Found in Shibibble’s Library during Task 01: an old photograph showing all six residents beside a lantern-lit pond, with an unexplained smudged date.',
    sourceApp: 'library',
    sourceLabel: "Shibibble's Library",
    investigation: 'celebration',
    phaseReq: 1,
    witnesses: [
      { speaker: 'Shibibble', quote: '“I swear that date was clear once—why did someone smudge the autumn year?”' },
      { speaker: 'Yoda', quote: '“We look terribly happy by that pond, don’t we? Almost like a feast…”' },
    ],
    timeline: [
      { stamp: 'TASK 01', event: 'Photograph discovered pressed inside the Library’s opening folio.' },
      { stamp: 'TASK 02', event: 'Journal & Gazette clippings confirm an old tradition stopped abruptly.' },
    ],
    openQuestions: ['Why did the celebration disappear?', 'What happened the night the date was smudged?'],
  },
  {
    id: 'case_002',
    caseNumber: 'CASE-002',
    title: 'The Quiet Builder’s Cedar Peg',
    status: 'Investigating',
    suspect: 'Shibibble',
    imageAsset: 'bgVillageDay',
    summary:
      'Beneath the third bridge plank sits a hand-carved cedar peg initialed “S”, matching old willow-arch maintenance logs.',
    sourceApp: 'pondmap',
    sourceLabel: 'PondMap',
    investigation: 'shububble',
    phaseReq: 1,
    witnesses: [
      { speaker: 'Shibibble', quote: '“Wood holds up better when nobody tries to carve their name on the loud side.”' },
    ],
    timeline: [
      { stamp: '1908', event: 'Ledger records six fresh cedar pegs placed under the bridge.' },
      { stamp: 'Today', event: 'Peg spotted near the lantern reflection in PondMap.' },
    ],
    openQuestions: ['Did Shibibble personally rebuild the hidden lantern arch too?'],
  },
  {
    id: 'case_003',
    caseNumber: 'CASE-003',
    title: 'Missing Chronicle Pages',
    status: 'Open',
    suspect: 'Hollow Tree Archive',
    imageAsset: 'sceneHollowTree',
    summary:
      'Pages describing why PondFolk’s grand festival ended were carefully folded inward—not torn. Someone wanted the tradition preserved gently.',
    sourceApp: 'library',
    sourceLabel: "Shibibble's Library",
    investigation: 'celebration',
    phaseReq: 3,
    witnesses: [
      { speaker: 'Shibibble', quote: '“Elder Marsh never tore a page in his life. If it’s hidden, it’s waiting.”' },
    ],
    timeline: [
      { stamp: '1906', event: 'Autumn storm washes out the old willow arch.' },
      { stamp: 'Present', event: 'Hollow Tree diary resurfaces behind oak paneling.' },
    ],
    openQuestions: ['Are the runes on the Hollow Tree latch connected to the festival?'],
  },
  {
    id: 'case_004',
    caseNumber: 'CASE-004',
    title: 'Gold Bunting & Flour Footprints',
    status: 'Investigating',
    suspect: 'Atharbo & Bramble',
    imageAsset: 'moodDetectiveBoard',
    summary:
      'Marigold ribbon snags lead straight north-east past the greenhouse, accompanied by unmistakable blackberry-scone flour dust.',
    sourceApp: 'gazette',
    sourceLabel: 'Pond Gazette',
    investigation: 'suspicious',
    phaseReq: 4,
    witnesses: [
      { speaker: 'Atharbo', quote: '“Ladder wobbles? Bunting? I was merely inspecting… very decorative ferns!”' },
      { speaker: 'Ishnoodle', quote: '“I promised I wouldn’t say what flavor the cake is!”' },
    ],
    timeline: [
      { stamp: 'Afternoon', event: 'Fresh marigold threads spotted on north-east fern hedge.' },
      { stamp: 'Dusk', event: 'Three-tier blackberry baking note slips out of Bramble’s ledger.' },
    ],
    openQuestions: ['Why is everyone suddenly asking about your favorite berries?'],
  },
  {
    id: 'case_005',
    caseNumber: 'CASE-005',
    title: 'Whispering Gears at Dusk',
    status: 'Open',
    suspect: 'Jasbean’s Workbench',
    imageAsset: 'pondfolkSunsetLookout',
    summary:
      'Neighbors report soft brass humming after sunset near the willow workshop—blueprints point to miniature floating star-lanterns.',
    sourceApp: 'workshop',
    sourceLabel: "Jasbean's Workshop",
    investigation: 'suspicious',
    phaseReq: 2,
    witnesses: [
      { speaker: 'Jasbean', quote: '“Just calibrating wind-proof lanterns. Totally routine Tuesday project.”' },
    ],
    timeline: [
      { stamp: 'Day 03', event: 'Brass lantern prototype flickers over the lookout hill.' },
    ],
    openQuestions: ['How many star-lanterns fit across the north-east clearing?'],
  },
  {
    id: 'case_006',
    caseNumber: 'CASE-006',
    title: 'The Hidden Lantern Clearing',
    status: 'Solved',
    suspect: 'All Six Friends',
    imageAsset: 'pondfolkBirthdayGlade',
    summary:
      'Every suspicious detour, secret letter, ribbon snag, and unusual frosting question points straight to one secret birthday celebration.',
    sourceApp: 'bulletin',
    sourceLabel: 'The Bulletin Board',
    investigation: 'birthday',
    phaseReq: 5,
    witnesses: [
      { speaker: 'Everyone', quote: '“Shh! Act natural until the cake candles are lit!”' },
    ],
    timeline: [
      { stamp: 'Phase 6', event: 'All clues converge north-east past the Forgotten Pond.' },
    ],
    openQuestions: ['Ready to step into the glowing clearing?'],
  },
  {
    id: 'case_007',
    caseNumber: 'CASE-007',
    title: 'What Are They Planning?',
    status: 'Open',
    suspect: 'Yoda, Shibibble, Ishnoodle, Atharbo, Jasbean & Ashitella',
    imageAsset: 'pondfolkBirthdayGlade',
    summary:
      'Task 07 Master File: Mysterious parcels, vanished cricket practice, hidden letters, a locked brass invention, and PondMap showing everyone heading to the Forgotten Pond!',
    sourceApp: 'bulletin',
    sourceLabel: 'The Bulletin Board',
    investigation: 'birthday',
    phaseReq: 1,
    witnesses: [
      { speaker: 'Atharbo', quote: '“Nothing to see behind the ferns! Definitely not bunting!”' },
      { speaker: 'Ashitella', quote: '“Okay I promised not to spoil it, Riyan, so I’m just gonna smile REALLY loudly!!”' },
    ],
    timeline: [
      { stamp: 'TASK 06', event: 'All six residents begin acting unusually secretive.' },
      { stamp: 'TASK 07', event: 'Suspicious invitations & map activity converge on the Forgotten Pond.' },
    ],
    openQuestions: ['Connect all clues on The Bulletin Board to uncover the real occasion!'],
  },
];

export const DetectiveFilesApp: React.FC<DetectiveFilesAppProps> = ({ onOpenApp }) => {
  const {
    detectiveEdges,
    toggleDetectiveEdge,
    solvedDeductions,
    storyBeat,
    discoveredBoats,
    triggerBirthdayFinale,
  } = useGameState();
  const { evidence, pinEvidence, hasEvidence, solvedTheories } = usePondEvidence();
  const { actDef } = usePondStory();

  const [tab, setTab] = useState<'cases' | 'board'>('cases');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('case_001');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const handleNodeClick = (id: string) => {
    if (!selectedNodeId) {
      setSelectedNodeId(id);
      return;
    }
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
      return;
    }
    toggleDetectiveEdge(selectedNodeId, id);
    setSelectedNodeId(null);
  };

  const currentPhase =
    storyBeat <= 7 ? 1 :
    storyBeat <= 13 ? 2 :
    storyBeat <= 21 ? 3 :
    storyBeat <= 26 ? 4 :
    storyBeat <= 36 ? 5 :
    storyBeat <= 44 ? 6 : 7;

  const getCaseUnlockAct = (c: CaseFileRecord): number => {
    switch (c.id) {
      case 'case_001': return 1;
      case 'case_002': return 2;
      case 'case_003': return 3;
      case 'case_004': return 4;
      case 'case_005': return 5;
      case 'case_006': return 6;
      case 'case_007': return 7;
      default: return c.phaseReq;
    }
  };

  const hiddenRoomUnlocked =
    actDef.act >= 7 ||
    solvedTheories.length >= 3 ||
    storyBeat >= 44;

  const activeCase = CASE_FILES.find((c) => c.id === selectedCaseId) || CASE_FILES[0];
  const caseUnlocked = (c: CaseFileRecord) => actDef.act >= getCaseUnlockAct(c);

  const derivedStatus = (c: CaseFileRecord): CaseStatus => {
    if (!caseUnlocked(c)) return 'Open';
    if ((c.id === 'case_006' || c.id === 'case_007') && hiddenRoomUnlocked) return 'Solved';
    if (c.id === 'case_001' && (actDef.act >= 2 || solvedTheories.includes('th_ink_boat'))) return 'Solved';
    if (c.id === 'case_002' && solvedTheories.includes('th_arch_shu')) return 'Solved';
    if (c.id === 'case_004' && solvedTheories.includes('th_ribbon_glade')) return 'Solved';
    return c.status === 'Solved' ? 'Investigating' : c.status;
  };

  const statusTone = (status: CaseStatus) =>
    status === 'Solved'
      ? 'bg-[#DDE8CE] text-[#234721] border-[#3F6B43]/40'
      : status === 'Investigating'
      ? 'bg-[#FDF2D2] text-[#7D4F12] border-[#B07228]/45'
      : 'bg-[#F4DDD7] text-[#7D2C20] border-[#9A3D2F]/40';

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#E5D4B8] overflow-hidden">
      {/* Header Bar */}
      <div className="shrink-0 px-4 py-2.5 bg-[#5E3629] text-[#FBF2DE] border-b-2 border-[#3C2118] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('cases')}
            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
              tab === 'cases'
                ? 'bg-[#ECD498] text-[#2C2119]'
                : 'bg-[#734536] text-[#F4E4C8] hover:bg-[#825140]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Case Folders ({CASE_FILES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('board')}
            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
              tab === 'board'
                ? 'bg-[#ECD498] text-[#2C2119]'
                : 'bg-[#734536] text-[#F4E4C8] hover:bg-[#825140]'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            Quick Twine Map
          </button>
          <button
            type="button"
            onClick={() => onOpenApp('bulletin')}
            className="px-3 py-1 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 bg-[#8B2E22] hover:bg-[#A0382B] text-[#FFF9EB]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Bulletin Board ({evidence.length})
          </button>
        </div>
        <span className="text-[11px] font-mono text-[#F4D896] tabular-nums">
          {actDef.code} · {solvedDeductions.length}/{DETECTIVE_DEDUCTIONS.length} Clues
        </span>
      </div>

      {tab === 'cases' ? (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Case Folder List */}
          <aside className="w-full lg:w-[255px] shrink-0 overflow-y-auto border-b lg:border-b-0 lg:border-r border-[#4A3828]/25 bg-[#DAC6A6] p-2.5 space-y-1.5 max-h-[175px] lg:max-h-none">
            {CASE_FILES.map((c) => {
              const active = activeCase.id === c.id;
              const unlocked = caseUnlocked(c);
              const status = derivedStatus(c);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFF9EB] border-[#5E3629] shadow-sm'
                      : unlocked
                      ? 'bg-[#F3E7D0]/85 border-[#4A3828]/20 hover:bg-[#FFF9EB]'
                      : 'bg-[#DCCCB0]/80 border-dashed border-[#4A3828]/25 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold text-[#7A3528] inline-flex items-center gap-1">
                      {!unlocked && <Lock className="w-3 h-3" />}
                      {c.caseNumber}
                    </span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${unlocked ? statusTone(status) : 'bg-[#E5D7BE] text-[#6A533E] border-[#6A533E]/30'}`}>
                      {unlocked ? status : `TASK 0${getCaseUnlockAct(c)}`}
                    </span>
                  </div>
                  <div className="font-serif font-bold text-xs text-[#2C2119] mt-1 leading-snug">
                    {unlocked ? c.title : 'Sealed Case Folder'}
                  </div>
                  <div className="text-[10px] text-[#6A533E] truncate">
                    {unlocked ? `Subject: ${c.suspect}` : `Unlocks in TASK 0${getCaseUnlockAct(c)}`}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Active Case File + Pinned Cross-App Strip */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="rounded-xl overflow-hidden border-2 border-[#6B4E37]/45 bg-[#FAF2DC] shadow-sm">
              <div className="px-4 py-2 bg-[#EAD7B1] border-b border-[#6B4E37]/30 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#7A3528]">
                    {activeCase.caseNumber}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${statusTone(derivedStatus(activeCase))}`}>
                    {derivedStatus(activeCase)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenApp(activeCase.sourceApp)}
                    className="px-2.5 py-1 rounded bg-[#FFF9EB] border border-[#4A3828]/30 text-[10px] font-semibold text-[#3B2B1E] inline-flex items-center gap-1 cursor-pointer hover:bg-[#F5EBD8]"
                  >
                    <ExternalLink className="w-3 h-3" /> Source: {activeCase.sourceLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pinEvidence({
                        id: `det_${activeCase.id}`,
                        title: `${activeCase.caseNumber}: ${activeCase.title}`,
                        caption: activeCase.summary,
                        sourceApp: 'detective',
                        sourceLabel: 'Detective Files',
                        category: 'Detective',
                        investigation: activeCase.investigation,
                        imageAsset: activeCase.imageAsset,
                      })
                    }
                    className={`px-2.5 py-1 rounded border text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                      hasEvidence(`det_${activeCase.id}`)
                        ? 'bg-[#DDE8CE] border-[#3F6B43]/40 text-[#234721]'
                        : 'bg-[#8B2E22] border-[#5E1D15] text-[#FFF9EB]'
                    }`}
                  >
                    <Pin className="w-3 h-3" />
                    {hasEvidence(`det_${activeCase.id}`) ? 'On Bulletin Board' : 'Add to Bulletin Board'}
                  </button>
                </div>
              </div>

              {!caseUnlocked(activeCase) ? (
                <div className="p-8 text-center space-y-2.5 bg-[#EFE4CC]/60">
                  <Lock className="w-7 h-7 text-[#7A3528] mx-auto" />
                  <h2 className="font-serif text-lg font-bold text-[#2C2119]">
                    {activeCase.caseNumber} Is Still Sealed
                  </h2>
                  <p className="text-xs text-[#5A4430] max-w-md mx-auto leading-relaxed">
                    Follow the village storyline to <strong>TASK 0{getCaseUnlockAct(activeCase)}</strong> to unseal this dossier, read witness interviews, and pin its evidence to The Bulletin Board.
                  </p>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-5 h-40 rounded-lg overflow-hidden border border-[#4A3828]/35 bg-[#2C2119] relative">
                      <img
                        src={IMAGE_ASSETS[activeCase.imageAsset]}
                        alt={activeCase.title}
                        className="w-full h-full object-cover sepia-[0.1]"
                      />
                    </div>
                    <div className="md:col-span-7 space-y-2">
                      <h2 className="font-serif text-xl font-bold text-[#2C2119]">
                        {activeCase.title}
                      </h2>
                      <div className="text-[11px] font-mono text-[#7A3528]">
                        Lead Subject: {activeCase.suspect}
                      </div>
                      <p className="text-xs sm:text-sm text-[#3B2B1E] leading-relaxed">
                        {activeCase.summary}
                      </p>
                    </div>
                  </div>

                  {/* Witness Statements, Timeline & Unresolved Questions */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase font-bold text-[#5E3629] inline-flex items-center gap-1">
                        <MessageSquareQuote className="w-3.5 h-3.5" /> Witness Interviews
                      </div>
                      {activeCase.witnesses.map((w, i) => (
                        <div key={i} className="text-[11px] text-[#3B2B1E] leading-snug">
                          <strong className="font-serif">{w.speaker}:</strong>{' '}
                          <span className="italic">{w.quote}</span>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 rounded-lg bg-[#FFF9EB] border border-[#4A3828]/20 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase font-bold text-[#5E3629] inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Investigation Timeline
                      </div>
                      {activeCase.timeline.map((t, i) => (
                        <div key={i} className="text-[11px] text-[#3B2B1E] leading-snug">
                          <span className="font-mono text-[10px] font-bold text-[#9A3D2F]">{t.stamp}:</span>{' '}
                          {t.event}
                        </div>
                      ))}
                    </div>
                    <div className="p-3 rounded-lg bg-[#FDF2D2] border border-[#B07228]/35 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase font-bold text-[#7D4F12] inline-flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5" /> Open Questions
                      </div>
                      {activeCase.openQuestions.map((q, i) => (
                        <div key={i} className="text-[11px] font-serif italic text-[#4A3828] leading-snug">
                          • {q}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Feed of Evidence Pinned Across All PondOS Apps */}
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-serif font-bold text-sm text-[#5E281E] inline-flex items-center gap-1.5">
                  <Pin className="w-4 h-4 text-[#9A3D2F]" />
                  Live Evidence Pinned Across PondOS ({evidence.length})
                </div>
                <button
                  type="button"
                  onClick={() => onOpenApp('bulletin')}
                  className="text-[11px] font-mono text-[#7A3528] hover:underline cursor-pointer"
                >
                  Arrange on Master Corkboard →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {evidence.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenApp(item.sourceApp)}
                    className="text-left p-2.5 rounded-lg border border-[#4A3828]/25 bg-[#FFF9EB] hover:bg-[#FAF1D8] flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    {item.imageAsset && (
                      <img
                        src={IMAGE_ASSETS[item.imageAsset]}
                        alt={item.title}
                        className="w-11 h-11 rounded object-cover border border-[#4A3828]/25 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[9px] font-mono uppercase text-[#9A3D2F] truncate">
                        {item.category}
                      </div>
                      <div className="font-serif font-bold text-xs text-[#2C2119] truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-[#5A4430] line-clamp-1">{item.caption}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* Classic Quick Twine Corkboard */
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          <div className="flex-1 p-3 flex flex-col gap-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#4A2E22]">
              <span className="inline-flex items-center gap-1.5 font-serif font-semibold">
                <Link2 className="w-3.5 h-3.5 text-[#9A3D2F]" />
                {selectedNodeId
                  ? `Now click another card to pin crimson twine from “${
                      DETECTIVE_NODES.find((n) => n.id === selectedNodeId)?.label
                    }”…`
                  : 'Click any two evidence cards to connect clues with twine.'}
              </span>
              {selectedNodeId && (
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  className="text-[11px] font-mono underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div
              className="relative flex-1 min-h-[320px] rounded-xl border-4 border-[#6B4830] shadow-inner overflow-hidden"
              style={{
                backgroundColor: '#C59A6B',
                backgroundImage:
                  'radial-gradient(rgba(82,52,26,0.16) 1px, transparent 0), radial-gradient(rgba(255,236,204,0.16) 1px, transparent 0)',
                backgroundSize: '18px 18px',
                backgroundPosition: '0 0, 9px 9px',
              }}
            >
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full z-10"
              >
                {detectiveEdges.map((key) => {
                  const [aId, bId] = key.split('::');
                  const a = DETECTIVE_NODES.find((n) => n.id === aId);
                  const b = DETECTIVE_NODES.find((n) => n.id === bId);
                  if (!a || !b) return null;
                  const isSolved = DETECTIVE_DEDUCTIONS.some(
                    (d) => makeEdgeKey(d.pair[0], d.pair[1]) === key
                  );
                  const mx = (a.xPct + b.xPct) / 2;
                  const my = (a.yPct + b.yPct) / 2 + 5;
                  return (
                    <path
                      key={key}
                      d={`M ${a.xPct} ${a.yPct} Q ${mx} ${my} ${b.xPct} ${b.yPct}`}
                      fill="none"
                      stroke={isSolved ? '#F2C14E' : '#9E2B20'}
                      strokeWidth={isSolved ? '0.9' : '0.65'}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {DETECTIVE_NODES.map((node) => {
                const isSelected = selectedNodeId === node.id;
                const badgeColor =
                  node.kind === 'clue'
                    ? 'bg-[#F5E1B8] border-[#9A6824]/60'
                    : node.kind === 'character'
                    ? 'bg-[#E2ECDA] border-[#3F6B43]/60'
                    : 'bg-[#F4D9D2] border-[#9A3D2F]/60';
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleNodeClick(node.id)}
                    style={{ left: `${node.xPct}%`, top: `${node.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-[112px] sm:w-[130px] p-2 rounded-md border-2 text-left cursor-pointer shadow-md transition-transform z-20 ${badgeColor} ${
                      isSelected ? 'scale-105 ring-2 ring-[#2C2119]' : 'hover:scale-105'
                    }`}
                  >
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#9A3D2F] border border-[#2C2119] shadow-sm" />
                    <div className="text-[9px] font-mono uppercase text-[#6A533E]">
                      {node.kind}
                    </div>
                    <div className="font-serif font-bold text-[11px] text-[#2C2119] leading-tight">
                      {node.label}
                    </div>
                    <div className="text-[9px] text-[#4A3828] leading-snug mt-0.5 line-clamp-2">
                      {node.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="w-full lg:w-[270px] shrink-0 border-t lg:border-t-0 lg:border-l border-[#4A3828]/25 bg-[#F6EFE0] p-3.5 overflow-y-auto space-y-3">
            <div className="flex items-center gap-1.5 font-serif font-bold text-sm text-[#2C2119]">
              <Search className="w-4 h-4 text-[#9A3D2F]" />
              Deduction Log
            </div>
            <div className="space-y-2">
              {DETECTIVE_DEDUCTIONS.map((d) => {
                const solved = solvedDeductions.includes(d.id);
                return (
                  <div
                    key={d.id}
                    className={`p-2.5 rounded-lg border text-xs ${
                      solved
                        ? 'bg-[#E4EED6] border-[#3F6B43]/45'
                        : 'bg-[#FAF1D8] border-[#4A3828]/20'
                    }`}
                  >
                    <div className="flex items-center justify-between font-serif font-bold text-[#2C2119]">
                      <span>{d.title}</span>
                      {solved ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6B43]" />
                      ) : (
                        <Lock className="w-3 h-3 text-[#8C7A63]" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#4A3828] mt-1 leading-snug">
                      {solved
                        ? d.reveal
                        : `Connect: ${DETECTIVE_NODES.find((n) => n.id === d.pair[0])?.label} + ${
                            DETECTIVE_NODES.find((n) => n.id === d.pair[1])?.label
                          }`}
                    </p>
                  </div>
                );
              })}
            </div>

            <div
              className={`p-3 rounded-xl border-2 space-y-2 ${
                hiddenRoomUnlocked
                  ? 'bg-[#FDF2D2] border-[#B07D2B]'
                  : 'bg-[#EFE4CC] border-[#4A3828]/25'
              }`}
            >
              <div className="font-serif font-bold text-xs text-[#2C2119] flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-[#9A6824]" />
                Hidden Room Clearance
              </div>
              <p className="text-[11px] text-[#4A3828] leading-snug">
                {hiddenRoomUnlocked
                  ? 'Every clue points north-east! The hidden clearing is open whenever you wish to reveal the surprise.'
                  : 'Solve 3 deductions (or confirm 2 theories on The Bulletin Board) to unlock the hidden room.'}
              </p>
              {hiddenRoomUnlocked && (
                <button
                  type="button"
                  onClick={triggerBirthdayFinale}
                  className="pondfolk-btn-honey w-full py-2 text-xs"
                >
                  Open the Birthday Clearing!
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
