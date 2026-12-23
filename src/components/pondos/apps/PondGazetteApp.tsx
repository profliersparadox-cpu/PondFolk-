import React, { useMemo, useState } from 'react';
import {
  Newspaper,
  Pin,
  Sparkles,
  CheckCircle2,
  X,
  ArrowUpRight,
  ZoomIn,
  Gift,
  BookOpen,
  Feather,
  Trophy,
  MessageSquare,
  Users,
  Archive,
  CloudSun,
} from 'lucide-react';
import { useGameState } from '../../../context/GameStateContext';
import { IMAGE_ASSETS } from '../../../data/imageAssets';
import { CORE_FRIENDS } from '../../../data/storylineArc';
import { OpenAppFn, PondOSPrefs } from '../types';
import { usePondEvidence } from '../PondEvidenceContext';
import { usePondMailAch } from '../PondMailAchContext';
import {
  GAZETTE_ARTICLES,
  GAZETTE_ISSUES,
  GazetteArticle,
  GazetteSectionId,
} from './gazetteData';

interface PondGazetteAppProps {
  prefs: PondOSPrefs;
  onUpdatePrefs: (patch: Partial<PondOSPrefs>) => void;
  onOpenApp: OpenAppFn;
}

const SECTION_TABS: { id: GazetteSectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'front', label: 'Front Page', icon: Newspaper },
  { id: 'headlines', label: 'Headlines', icon: Feather },
  { id: 'gossip', label: 'Gossip Column', icon: MessageSquare },
  { id: 'sports', label: 'Sports Desk', icon: Trophy },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'people', label: 'People', icon: BookOpen },
  { id: 'archives', label: 'Archives', icon: Archive },
];

export const PondGazetteApp: React.FC<PondGazetteAppProps> = ({
  prefs,
  onUpdatePrefs,
  onOpenApp,
}) => {
  const {
    playerName,
    dayNumber,
    season,
    weather,
    timePhase,
    storyBeat,
    cricketBestScore,
    solvedDeductions,
    discoveredBoats,
    unlockCollectible,
    triggerBirthdayFinale,
    pushToast,
  } = useGameState();
  const { pinEvidence, hasEvidence } = usePondEvidence();
  const { recordGazetteViewed } = usePondMailAch();

  React.useEffect(() => {
    recordGazetteViewed();
  }, [recordGazetteViewed]);

  const [section, setSection] = useState<GazetteSectionId>('front');
  const [selectedIssueNum, setSelectedIssueNum] = useState<number>(1);
  const [readingArticle, setReadingArticle] = useState<GazetteArticle | null>(null);
  const [revealedCorrectionIds, setRevealedCorrectionIds] = useState<string[]>([]);
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; caption: string } | null>(null);

  const unlockedIssues = useMemo(() => {
    return GAZETTE_ISSUES.filter((iss) => {
      if (iss.issueNumber === 6) {
        return storyBeat >= 34 || solvedDeductions.length >= 2 || discoveredBoats.length >= 5;
      }
      if (iss.issueNumber === 5) return storyBeat >= 20 || solvedDeductions.length >= 1;
      return storyBeat >= iss.minBeat;
    });
  }, [storyBeat, solvedDeductions.length, discoveredBoats.length]);

  const activeIssue =
    unlockedIssues.find((i) => i.issueNumber === selectedIssueNum) ||
    unlockedIssues[unlockedIssues.length - 1] ||
    GAZETTE_ISSUES[0];

  const availableArticles = useMemo(() => {
    const unlockedNums = new Set(unlockedIssues.map((i) => i.issueNumber));
    return GAZETTE_ARTICLES.filter((a) => unlockedNums.has(a.issueNumber));
  }, [unlockedIssues]);

  const frontLead =
    availableArticles.find((a) => a.issueNumber === activeIssue.issueNumber && a.isFeatured) ||
    availableArticles.find((a) => a.isFeatured) ||
    availableArticles[0];

  const frontSecondary = availableArticles.filter((a) => a.id !== frontLead?.id && a.section !== 'archives').slice(0, 4);

  const sectionArticles = useMemo(() => {
    if (section === 'front') return frontSecondary;
    return availableArticles.filter((a) => a.section === section);
  }, [section, availableArticles, frontSecondary]);

  const pinArticleToBoard = (article: GazetteArticle) => {
    const pinId = `gz_pin_${article.id}`;
    pinEvidence({
      id: pinId,
      title: article.pinLabel,
      caption: article.subhead,
      sourceApp: 'gazette',
      sourceLabel: 'The Pond Gazette',
      category: 'Gazette',
      investigation:
        article.section === 'gossip'
          ? 'suspicious'
          : article.issueNumber === 6
          ? 'birthday'
          : 'celebration',
      imageAsset: article.photoAsset,
    });
  };

  const revealCorrection = (articleId: string) => {
    if (!revealedCorrectionIds.includes(articleId)) {
      setRevealedCorrectionIds((prev) => [...prev, articleId]);
      pushToast('Editorial Correction Found!', 'A tiny ink note was tucked into the print margin.');
    }
  };

  const handleClassifiedClick = () => {
    if (prefs.gazetteSecretFound) return;
    onUpdatePrefs({ gazetteSecretFound: true });
    unlockCollectible('stamp_quill');
    pushToast('Hidden Classified Discovered!', 'You spotted the secret margin advertisement & earned a stamp!');
  };

  const votedName = prefs.electionVote
    ? CORE_FRIENDS.find((f) => f.id === prefs.electionVote)?.name
    : null;

  return (
    <div className="relative flex flex-col h-full min-h-0 bg-[#EFE4CA] overflow-hidden">
      {/* Classic Vintage Broadsheet Masthead */}
      <header className="shrink-0 bg-[#FBF6E8] border-b-4 border-double border-[#231A12] px-4 pt-2.5 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[#5A4834] border-b border-[#231A12]/25 pb-1">
          <span>{activeIssue.volLabel} · Day {dayNumber}</span>
          <span className="capitalize inline-flex items-center gap-1">
            <CloudSun className="w-3 h-3" /> {season} · {timePhase} · {weather}
          </span>
          <span>Price: One Honey Drop</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1.5 pb-1">
          <div>
            <h1 className="font-serif text-2xl sm:text-4xl font-black tracking-tight text-[#1E150E] leading-none">
              The Pond Gazette
            </h1>
            <p className="font-serif italic text-[11px] text-[#6A533E]">
              “All the village ripples, gossip, wickets & quiet mysteries fit to print”
            </p>
          </div>

          {/* Edition Picker */}
          <div className="flex flex-wrap items-center gap-1">
            {unlockedIssues.map((iss) => {
              const active = iss.issueNumber === activeIssue.issueNumber;
              return (
                <button
                  key={iss.issueNumber}
                  type="button"
                  onClick={() => {
                    setSelectedIssueNum(iss.issueNumber);
                    setSection('front');
                  }}
                  className={`px-2 py-1 rounded border text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#231A12] border-[#231A12] text-[#FBF6E8]'
                      : iss.issueNumber === 6
                      ? 'bg-[#FDF2D2] border-[#B07228] text-[#5B3A0E]'
                      : 'bg-[#F3E9D2] border-[#4A3828]/30 text-[#3B2B1E] hover:bg-[#E7D8B5]'
                  }`}
                >
                  {iss.issueNumber === 6 ? 'EXTRA!' : `#0${iss.issueNumber}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto pt-1.5 border-t border-[#231A12]/25">
          {SECTION_TABS.map(({ id, label, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`shrink-0 px-2.5 py-1 rounded-t border border-b-0 text-[11px] font-serif font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#EFE4CA] border-[#231A12]/55 text-[#1E150E]'
                    : 'bg-transparent border-transparent text-[#6A533E] hover:bg-[#F3E8CE]'
                }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Scrollable Broadsheet Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#EFE4CA]">
        <div className="max-w-4xl mx-auto bg-[#FBF6E8] border-2 border-[#3C2F22] shadow-[0_6px_22px_rgba(38,26,14,0.16)] p-4 sm:p-6 space-y-5">
          {section === 'front' && frontLead && (
            <>
              {/* Special Edition Banner */}
              {activeIssue.issueNumber === 6 && (
                <div className="p-3 rounded bg-[#FDF2D2] border-2 border-[#B07228] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-serif font-bold text-sm text-[#4A2E0B] inline-flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[#B07228]" />
                    Keepsake Issue: Happy Birthday, {playerName}!
                  </span>
                  <button
                    type="button"
                    onClick={triggerBirthdayFinale}
                    className="pondfolk-btn-honey px-3 py-1 text-xs"
                  >
                    Launch Birthday Celebration
                  </button>
                </div>
              )}

              {/* Featured Lead Article */}
              <article className="grid grid-cols-1 md:grid-cols-12 gap-4 border-b-2 border-[#231A12]/35 pb-5">
                <div className="md:col-span-7 space-y-2.5 flex flex-col">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9A3D2F]">
                    {frontLead.kicker} · {frontLead.dateStamp}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReadingArticle(frontLead)}
                    className="text-left group cursor-pointer"
                  >
                    <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#1E150E] leading-tight group-hover:underline">
                      {frontLead.headline}
                    </h2>
                  </button>
                  <p className="font-serif italic text-sm text-[#5A4430]">
                    {frontLead.subhead}
                  </p>
                  <p className="font-serif text-xs sm:text-sm text-[#2C2119] leading-relaxed flex-1">
                    {frontLead.body[0]}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setReadingArticle(frontLead)}
                      className="pondfolk-btn-parchment px-3 py-1.5 text-xs"
                    >
                      Read Full Dispatch
                    </button>
                    <button
                      type="button"
                      onClick={() => pinArticleToBoard(frontLead)}
                      className="pondfolk-btn-honey px-3 py-1.5 text-xs inline-flex items-center gap-1"
                    >
                      <Pin className="w-3 h-3" />
                      {hasEvidence(`gz_pin_${frontLead.id}`) ? 'Pinned ✓' : 'Pin to Board'}
                    </button>
                  </div>
                </div>

                {frontLead.photoAsset && (
                  <figure className="md:col-span-5 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomPhoto({
                          src: IMAGE_ASSETS[frontLead.photoAsset!],
                          caption: frontLead.photoCaption || frontLead.headline,
                        })
                      }
                      className="group relative rounded border border-[#231A12]/55 overflow-hidden bg-[#231A12] cursor-pointer"
                    >
                      <img
                        src={IMAGE_ASSETS[frontLead.photoAsset]}
                        alt={frontLead.headline}
                        className="w-full h-48 md:h-56 object-cover sepia-[0.22] contrast-[1.03] transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#1E150E]/75 text-[#FBF6E8] text-[9px] font-mono inline-flex items-center gap-1">
                        <ZoomIn className="w-3 h-3" /> Enlarge
                      </span>
                    </button>
                    <figcaption className="text-[10px] font-serif italic text-[#6A533E] leading-snug">
                      {frontLead.photoCaption}
                    </figcaption>
                  </figure>
                )}
              </article>

              {/* Multi-Column Newspaper Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:divide-x divide-[#231A12]/25">
                {frontSecondary.slice(0, 3).map((art, i) => (
                  <article
                    key={art.id}
                    className={`flex flex-col gap-2 ${i === 1 ? 'md:px-3' : i === 2 ? 'md:pl-3' : 'md:pr-2'}`}
                  >
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#8C4E32]">
                      {art.kicker}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReadingArticle(art)}
                      className="text-left cursor-pointer group"
                    >
                      <h3 className="font-serif font-bold text-base text-[#1E150E] leading-snug group-hover:underline">
                        {art.headline}
                      </h3>
                    </button>
                    <p className="font-serif text-xs text-[#3B2B1E] leading-relaxed flex-1 line-clamp-4">
                      {art.body[0]}
                    </p>
                    <button
                      type="button"
                      onClick={() => setReadingArticle(art)}
                      className="text-[11px] font-mono font-bold text-[#3F6B43] hover:underline self-start cursor-pointer"
                    >
                      Continue reading →
                    </button>
                  </article>
                ))}
              </div>

              {/* Bottom Editorial Strip: Live Stats + Hidden Classified */}
              <footer className="border-t-2 border-[#231A12]/40 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                <div className="p-2.5 border border-[#231A12]/25 bg-[#F4EAD2]/80">
                  <span className="font-mono font-bold uppercase text-[9px] text-[#6A533E] block">
                    Live Sports Box
                  </span>
                  <span className="font-serif text-[#2C2119]">
                    Best Over: <strong>{cricketBestScore} runs</strong>
                    {votedName ? ` · Chair Poll: ${votedName}` : ' · Election Open!'}
                  </span>
                </div>

                <div className="p-2.5 border border-[#231A12]/25 bg-[#F4EAD2]/80">
                  <span className="font-mono font-bold uppercase text-[9px] text-[#6A533E] block">
                    Case Desk Progress
                  </span>
                  <span className="font-serif text-[#2C2119]">
                    Boats Logged: <strong>{discoveredBoats.length}/9</strong> · Deductions:{' '}
                    <strong>{solvedDeductions.length}/4</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleClassifiedClick}
                  className={`p-2.5 border text-left cursor-pointer transition-colors ${
                    prefs.gazetteSecretFound
                      ? 'border-[#3F6B43]/45 bg-[#E2EDD4]'
                      : 'border-dashed border-[#8A4E2E]/55 bg-[#FDF3D8] hover:bg-[#FCE8B2]'
                  }`}
                >
                  <span className="font-mono font-bold uppercase text-[9px] text-[#8A4E2E] flex items-center gap-1">
                    {prefs.gazetteSecretFound ? (
                      <><CheckCircle2 className="w-3 h-3 text-[#3F6B43]" /> Margin Secret Noted</>
                    ) : (
                      <><Sparkles className="w-3 h-3" /> Faint Margin Classified (Click!)</>
                    )}
                  </span>
                  <span className="font-serif italic text-[#2C2119]">
                    “Check Leaf · Wave · Star inside the oak dial.”
                  </span>
                </button>
              </footer>
            </>
          )}

          {/* Individual Section Listing View */}
          {section !== 'front' && (
            <div className="space-y-4">
              <div className="border-b-2 border-[#231A12]/35 pb-2 flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-[#1E150E] capitalize">
                  {SECTION_TABS.find((t) => t.id === section)?.label}
                </h2>
                <span className="text-[10px] font-mono text-[#6A533E]">
                  {sectionArticles.length} clipping(s)
                </span>
              </div>

              {sectionArticles.length === 0 ? (
                <p className="font-serif italic text-sm text-[#7A634C] py-6 text-center">
                  New reports for this desk will go to press as the story progresses.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sectionArticles.map((art) => (
                    <article
                      key={art.id}
                      className={`p-4 rounded border flex flex-col gap-2.5 ${
                        art.isSecretArchive
                          ? 'bg-[#F3E9D4] border-[#7A5E3A]/55'
                          : 'bg-[#FFFBF0] border-[#231A12]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] font-mono uppercase text-[#8C4E32]">
                        <span>{art.kicker}</span>
                        <span>{art.dateStamp}</span>
                      </div>

                      {art.photoAsset && (
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPhoto({
                              src: IMAGE_ASSETS[art.photoAsset!],
                              caption: art.photoCaption || art.headline,
                            })
                          }
                          className="rounded border border-[#231A12]/35 overflow-hidden bg-[#231A12] cursor-pointer"
                        >
                          <img
                            src={IMAGE_ASSETS[art.photoAsset]}
                            alt={art.headline}
                            className="w-full h-36 object-cover sepia-[0.25]"
                          />
                        </button>
                      )}

                      <h3 className="font-serif font-bold text-lg text-[#1E150E] leading-snug">
                        {art.headline}
                      </h3>
                      <p className="font-serif italic text-xs text-[#5A4430]">
                        {art.subhead}
                      </p>
                      <p className="font-serif text-xs text-[#2C2119] leading-relaxed line-clamp-3 flex-1">
                        {art.body[0]}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setReadingArticle(art)}
                          className="pondfolk-btn-parchment px-3 py-1 text-[11px]"
                        >
                          Open Clipping
                        </button>
                        <button
                          type="button"
                          onClick={() => pinArticleToBoard(art)}
                          className="pondfolk-btn-honey px-2.5 py-1 text-[11px] inline-flex items-center gap-1"
                        >
                          <Pin className="w-3 h-3" /> Pin
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Individual Article Reading Window */}
      {readingArticle && (
        <div
          className="absolute inset-0 z-40 bg-[#231A12]/55 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
          onClick={() => setReadingArticle(null)}
        >
          <article
            role="dialog"
            aria-label={readingArticle.headline}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-full rounded-xl bg-[#FBF6E8] border-2 border-[#231A12] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-4 py-2.5 bg-[#EFE2C4] border-b border-[#231A12]/30 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#6A4A2E]">
                The Pond Gazette · {readingArticle.kicker}
              </span>
              <button
                type="button"
                onClick={() => setReadingArticle(null)}
                aria-label="Close article"
                className="w-7 h-6 rounded border border-[#8A3B2F]/35 bg-[#F2CEC4] hover:bg-[#E2A898] flex items-center justify-center text-[#5A2018] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="border-b border-[#231A12]/25 pb-3 space-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#1E150E] leading-tight">
                  {readingArticle.headline}
                </h2>
                <p className="font-serif italic text-sm text-[#5A4430]">
                  {readingArticle.subhead}
                </p>
                <p className="text-[11px] font-mono text-[#7A634C]">
                  {readingArticle.byline} · {readingArticle.dateStamp}
                </p>
              </div>

              {readingArticle.photoAsset && (
                <figure className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      setZoomPhoto({
                        src: IMAGE_ASSETS[readingArticle.photoAsset!],
                        caption: readingArticle.photoCaption || readingArticle.headline,
                      })
                    }
                    className="w-full rounded border border-[#231A12]/40 overflow-hidden bg-[#231A12] cursor-pointer"
                  >
                    <img
                      src={IMAGE_ASSETS[readingArticle.photoAsset]}
                      alt={readingArticle.headline}
                      className="w-full h-56 object-cover sepia-[0.2]"
                    />
                  </button>
                  <figcaption className="text-[10px] font-serif italic text-[#6A533E]">
                    {readingArticle.photoCaption} (click photo to enlarge)
                  </figcaption>
                </figure>
              )}

              <div className="space-y-3 font-serif text-sm text-[#231A12] leading-relaxed whitespace-pre-line">
                {readingArticle.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {readingArticle.editorMargin && (
                <div className="p-3 rounded bg-[#F1E6CA] border-l-4 border-[#8A4E2E] font-serif italic text-xs text-[#3B2B1E]">
                  {readingArticle.editorMargin}
                </div>
              )}

              {readingArticle.correctionNote && (
                <button
                  type="button"
                  onClick={() => revealCorrection(readingArticle.id)}
                  className="w-full text-left p-3 rounded border border-dashed border-[#9A3D2F]/50 bg-[#FDF2E8] hover:bg-[#FCE5D4] cursor-pointer"
                >
                  <div className="text-[10px] font-mono font-bold uppercase text-[#9A3D2F]">
                    {revealedCorrectionIds.includes(readingArticle.id)
                      ? 'Printer’s Ink Correction'
                      : 'Tiny Smudged Footnote (Click to read)'}
                  </div>
                  {revealedCorrectionIds.includes(readingArticle.id) && (
                    <p className="font-serif text-xs text-[#3A1F18] mt-1">
                      {readingArticle.correctionNote}
                    </p>
                  )}
                </button>
              )}
            </div>

            <div className="shrink-0 p-3 border-t border-[#231A12]/25 bg-[#EFE2C4]/80 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => pinArticleToBoard(readingArticle)}
                className="pondfolk-btn-honey px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Pin className="w-3.5 h-3.5" />
                {hasEvidence(`gz_pin_${readingArticle.id}`)
                  ? 'Pinned to Bulletin Board ✓'
                  : 'Pin to Bulletin Board'}
              </button>

              {readingArticle.linkedApp && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenApp(readingArticle.linkedApp!);
                    setReadingArticle(null);
                  }}
                  className="pondfolk-btn-teal px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  {readingArticle.linkedAppLabel || 'Open Linked App'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </article>
        </div>
      )}

      {/* Enlarged Vintage Print Lightbox */}
      {zoomPhoto && (
        <div
          className="absolute inset-0 z-50 bg-[#1B140E]/82 flex items-center justify-center p-4"
          onClick={() => setZoomPhoto(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full rounded-xl bg-[#FBF6E8] border-2 border-[#231A12] p-4 shadow-2xl space-y-2.5"
          >
            <button
              type="button"
              onClick={() => setZoomPhoto(null)}
              aria-label="Close photograph"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF1D8] border border-[#231A12]/40 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={zoomPhoto.src}
              alt={zoomPhoto.caption}
              className="w-full h-72 object-cover rounded border border-[#231A12]/45 sepia-[0.18]"
            />
            <p className="font-serif italic text-xs text-[#4A3828] text-center">
              {zoomPhoto.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
