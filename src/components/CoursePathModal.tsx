import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  MoreVertical,
  Check,
  ChevronsRight,
  RotateCcw,
  BookOpen,
  Swords,
  GitFork,
  Flag,
} from 'lucide-react';
import { BoardTheme } from '../data/eliteData';
import {
  COURSE_UNITS,
  EXAMPLE_OPENING_STATS,
  PathNode,
} from '../data/lessonPathData';
import { ChessBoard } from './ChessBoard';
import { ChessPiece } from './ChessPieces';
import { ChibiCoach } from './ChibiCoach';
import { LEARN_TO_PLAY_ARROWS, LEARN_TO_PLAY_FEN } from './CoursesView';
import { playChessSound } from '../utils/audio';

interface CoursePathModalProps {
  open: boolean;
  courseTitle: string;
  theme: BoardTheme;
  soundEnabled: boolean;
  completedNodeIds: string[];
  onClose: () => void;
  onCompleteNode: (nodeId: string, reward: number) => void;
  onResetPath: () => void;
}

function renderNodeGlyph(node: PathNode, active: boolean, completed: boolean) {
  if (completed) return <Check className="w-7 h-7 text-white" strokeWidth={3.2} />;
  if (node.icon === 'advance') return <ChevronsRight className="w-8 h-8 text-white" />;
  if (node.icon === 'review') return <BookOpen className="w-7 h-7 text-white/90" />;
  if (node.icon === 'swords') return <Swords className="w-7 h-7 text-white/90" />;
  if (node.icon === 'fork') return <GitFork className="w-7 h-7 text-white/90" />;

  const pieceMap: Record<string, 'r' | 'b' | 'q' | 'n' | 'p' | 'k'> = {
    rook: 'p', // matches PDF p25 white pawn hero glyph inside first node
    bishop: 'b',
    queen: 'q',
    knight: 'n',
    pawn: 'p',
    king: 'k',
  };
  const pieceType = pieceMap[node.icon] ?? 'p';
  return (
    <ChessPiece
      color="w"
      type={pieceType}
      className={`w-9 h-9 ${active ? 'opacity-100 drop-shadow-[0_2px_2px_rgba(0,0,0,0.28)]' : 'opacity-80'}`}
    />
  );
}

/**
 * Exact smooth S-curve x-positions matching DESIGNSAMPLE.pdf p24 & p25
 * (left → mid-left → center → mid-left → left) inside a 320px coordinate column.
 */
function getNodeCenterX(index: number): number {
  const wave = [62, 102, 74, 108, 66, 98];
  return wave[index % wave.length];
}

const NODE_ROW_HEIGHT = 104;

export const CoursePathModal: React.FC<CoursePathModalProps> = ({
  open,
  courseTitle,
  theme,
  soundEnabled,
  completedNodeIds,
  onClose,
  onCompleteNode,
  onResetPath,
}) => {
  const [activeNode, setActiveNode] = useState<PathNode | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedExampleId, setSelectedExampleId] = useState<string>('ex-italian');
  const [showMenu, setShowMenu] = useState(false);
  const [showLeaveSheet, setShowLeaveSheet] = useState(false);
  const [celebratingNode, setCelebratingNode] = useState<PathNode | null>(null);

  const allNodes = useMemo(() => COURSE_UNITS.flatMap((u) => u.nodes), []);
  const totalExercises = useMemo(() => 90, []);
  const completedExercises = useMemo(
    () =>
      allNodes
        .filter((n) => completedNodeIds.includes(n.id))
        .reduce((s, n) => s + n.exercises, 0),
    [allNodes, completedNodeIds],
  );
  const remainingExercises = Math.max(0, totalExercises - completedExercises);
  const progressPct = Math.min(100, Math.round((completedExercises / totalExercises) * 100));

  const nextRecommendedNode = useMemo(() => {
    return allNodes.find((n) => !completedNodeIds.includes(n.id)) ?? allNodes[0];
  }, [allNodes, completedNodeIds]);

  if (!open) return null;

  const startNode = (node: PathNode) => {
    setActiveNode(node);
    setStepIdx(0);
    setCelebratingNode(null);
    playChessSound('tap', soundEnabled);
  };

  const currentStep = activeNode ? activeNode.steps[stepIdx] : null;
  const lessonProgressPct = activeNode
    ? Math.round(((stepIdx + 1) / Math.max(1, activeNode.steps.length)) * 100)
    : 0;

  const handleContinue = () => {
    if (!activeNode) return;
    if (stepIdx < activeNode.steps.length - 1) {
      setStepIdx((s) => s + 1);
      playChessSound('move', soundEnabled);
    } else {
      const finished = activeNode;
      onCompleteNode(finished.id, finished.reward);
      playChessSound('win', soundEnabled);
      setActiveNode(null);
      setCelebratingNode(finished);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 18 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-50 flex flex-col bg-[#0B0B0E] safe-pt safe-pb"
      >
        {/* ============ STAGE B: GUIDED INTERACTIVE COACH LESSON (PDF p27, p35) ============ */}
        {activeNode && currentStep ? (
          <div className="flex flex-col h-full bg-[#0B0B0E]">
            {/* Top slim bar: white chevron left + thick progress pill */}
            <header className="flex items-center gap-3 px-4 h-12 shrink-0 max-w-[460px] w-full mx-auto">
              <button
                type="button"
                onClick={() => setShowLeaveSheet(true)}
                className="p-1.5 -ml-1.5 rounded-xl text-white hover:bg-[#1D1C20] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Leave lesson"
              >
                <ChevronLeft className="w-6 h-6" strokeWidth={2.8} />
              </button>
              <div className="flex-1 h-2.5 rounded-full bg-[#242228] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#D94654]"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(10, lessonProgressPct)}%` }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <span className="font-clock text-xs text-[#A6A0A8] w-8 text-right">
                {stepIdx + 1}/{activeNode.steps.length}
              </span>
            </header>

            <div className="flex-1 overflow-y-auto flex flex-col items-center justify-start sm:justify-center no-scrollbar">
              <div className="w-full max-w-[460px] px-4 pt-1 flex flex-col">
                <h2 className="font-display text-[17px] font-extrabold text-white tracking-tight mb-0.5">
                  {currentStep.title}
                </h2>
                <ChibiCoach
                  mood={currentStep.mood}
                  text={currentStep.text}
                  highlight={currentStep.highlight}
                  size="md"
                  variant="side"
                  flushBottom={!currentStep.showExampleData}
                />
              </div>

              {/* Exact DESIGNSAMPLE.pdf p35 Example Data Priority Cards */}
              {currentStep.showExampleData ? (
                <div className="w-full max-w-[460px] px-4 space-y-3.5 pt-2">
                  <div className="text-xs font-medium text-[#A69FA4]">Example data</div>
                  {EXAMPLE_OPENING_STATS.map((stat, idx) => {
                    const selected = selectedExampleId === stat.id;
                    const isFirst = Boolean(stat.badge);
                    const drawPct = 14;
                    const lossPct = Math.max(0, 100 - stat.winPct - drawPct);
                    return (
                      <motion.button
                        key={stat.id}
                        type="button"
                        onClick={() => setSelectedExampleId(stat.id)}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.08, duration: 0.26 }}
                        className={`relative w-full text-left rounded-2xl p-3 flex items-center gap-3.5 border-[1.5px] transition-colors cursor-pointer ${
                          isFirst
                            ? 'bg-[#1B1215] border-[#C93D4C]'
                            : 'bg-[#131317] border-[#26252D]'
                        }`}
                      >
                        {stat.badge && (
                          <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-md bg-[#C93D4C] text-[10.5px] font-bold text-white shadow">
                            {stat.badge}
                          </span>
                        )}
                        <div className="w-[74px] h-[74px] rounded-xl overflow-hidden shrink-0 border border-[#26252D]">
                          <ChessBoard
                            fen={stat.fen}
                            theme={theme}
                            showCoords={false}
                            interactive={false}
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-extrabold text-[15px] text-white truncate">
                              {stat.title}
                            </span>
                            <span
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                selected ? 'border-white' : 'border-[#70696E]'
                              }`}
                            >
                              {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between font-clock">
                            <span className="text-[18px] font-extrabold text-[#F06B78]" style={{ color: isFirst ? '#F06B78' : '#FFFFFF' }}>
                              {stat.winPct}%{' '}
                              <span className="text-[11px] font-medium text-[#A69FA4]">Won</span>
                            </span>
                            <span className="text-[11px] text-[#A69FA4]">{stat.games} games</span>
                          </div>
                          {/* Exact 3-segment win/draw/loss bar matching PDF p35 */}
                          <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-[#242228]">
                            <motion.div
                              className="h-full bg-[#4ADE80]"
                              initial={{ width: 0 }}
                              animate={{ width: `${stat.winPct}%` }}
                              transition={{ duration: 0.45, delay: 0.1 + idx * 0.08 }}
                            />
                            <div className="h-full bg-[#64748B]" style={{ width: `${drawPct}%` }} />
                            <div className="h-full bg-[#F87171]" style={{ width: `${lossPct}%` }} />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              ) : (
                /* Full-bleed edge-to-edge chessboard sitting flush directly under coach torso */
                <div className="w-full max-w-[460px] shrink-0 sm:rounded-2xl overflow-hidden border-y sm:border border-[#26252D]">
                  <ChessBoard
                    fen={currentStep.fen}
                    theme={theme}
                    openRings={currentStep.openRings}
                    highlightSquares={currentStep.highlightSquares}
                    arrows={currentStep.arrows}
                    interactive={false}
                  />
                </div>
              )}
            </div>

            {/* Bottom Skip + Pinned Full-Width Tactile 3D Continue */}
            <div className="w-full max-w-[460px] mx-auto px-4 pt-1 pb-3 space-y-1.5 shrink-0">
              <button
                type="button"
                onClick={handleContinue}
                className="w-full py-1.5 text-xs font-bold text-[#F06B78] hover:text-white transition-colors cursor-pointer"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-3d-rose w-full py-3 rounded-2xl text-[15px] font-extrabold cursor-pointer min-h-[48px]"
              >
                {currentStep.ctaLabel ?? 'Continue'}
              </button>
            </div>

            {/* Exact PDF "Leave this session?" Spring Bottom Sheet */}
            <AnimatePresence>
              {showLeaveSheet && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-[2px]"
                  onClick={() => setShowLeaveSheet(false)}
                >
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                    className="w-full max-w-md rounded-t-3xl bg-[#131317] border-t border-[#26252D] p-5 pb-7 space-y-3 safe-pb"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="w-10 h-1 rounded-full bg-[#3A3740] mx-auto mb-2" />
                    <h3 className="font-display text-lg font-extrabold text-white">
                      Leave this session?
                    </h3>
                    <p className="text-xs text-[#A69FA4] leading-relaxed">
                      If you leave, this tile will start again from the beginning.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowLeaveSheet(false)}
                      className="btn-3d-rose w-full py-3.5 rounded-2xl text-sm font-extrabold cursor-pointer"
                    >
                      Continue session
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLeaveSheet(false);
                        setActiveNode(null);
                      }}
                      className="w-full py-2.5 text-sm font-bold text-[#A69FA4] hover:text-white cursor-pointer"
                    >
                      Leave
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* ============ STAGE A: EXACT DESIGNSAMPLE.pdf p24/p25 WINDING S-CURVE COURSE MAP ============ */
          <div className="flex flex-col h-full">
            {/* Full-bleed rose-pink checkerboard header matching PDF p25 */}
            <header className="rose-checker-band border-b border-[#8C1F2B] px-4 pt-3 pb-4 shrink-0">
              <div className="max-w-lg mx-auto space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 -ml-2 rounded-xl text-white hover:bg-black/20 cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center"
                    aria-label="Back to courses"
                  >
                    <ChevronLeft className="w-7 h-7" strokeWidth={2.8} />
                  </button>
                  <span className="font-display text-sm font-bold text-[#22090D] opacity-0">
                    {courseTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowMenu(true)}
                    className="p-2 -mr-2 rounded-xl text-white hover:bg-black/20 cursor-pointer min-h-[42px] min-w-[42px] flex items-center justify-center"
                    aria-label="Course options"
                  >
                    <MoreVertical className="w-6 h-6" />
                  </button>
                </div>

                {/* Course summary card with square knight-arrows preview & checkered finish flag */}
                <div className="flex items-center gap-4">
                  <div className="w-[82px] h-[82px] rounded-2xl overflow-hidden border-2 border-[#8C1F2B]/60 shadow-[0_8px_18px_rgba(0,0,0,0.35)] shrink-0">
                    <ChessBoard
                      fen={LEARN_TO_PLAY_FEN}
                      theme={theme}
                      showCoords={false}
                      arrows={LEARN_TO_PLAY_ARROWS}
                      interactive={false}
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-[12px] font-semibold text-[#2E0B10]">
                      Chess Fundamentals
                    </div>
                    <h1 className="font-display font-extrabold text-[22px] text-[#1D070A] leading-tight truncate">
                      {courseTitle}
                    </h1>
                    <div className="text-[12.5px] font-bold text-[#2E0B10] font-clock">
                      {remainingExercises} exercises to the finish
                    </div>
                    <div className="flex items-center gap-1 pt-0.5">
                      <div className="flex-1 h-3.5 rounded-full bg-white/90 overflow-hidden shadow-inner border border-black/15">
                        <motion.div
                          className="h-full rounded-full checker-bar-fill"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(12, progressPct)}%` }}
                          transition={{ duration: 0.45 }}
                        />
                      </div>
                      <span className="w-7 h-7 rounded-lg bg-[#2B0C10]/85 flex items-center justify-center text-white shrink-0 -ml-2 border border-white/40 shadow">
                        <Flag className="w-4 h-4 fill-white" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Scrollable Continuous S-Curve Stepping Stone Map */}
            <div className="flex-1 overflow-y-auto px-4 py-5 no-scrollbar">
              <div className="max-w-lg mx-auto space-y-6 pb-8">
                {COURSE_UNITS.map((unit, uIdx) => {
                  const totalHeight = unit.nodes.length * NODE_ROW_HEIGHT;
                  // Build continuous smooth cubic Bezier curve connecting every node center
                  const pathD = unit.nodes
                    .map((_, idx) => {
                      const cx = getNodeCenterX(idx);
                      const cy = idx * NODE_ROW_HEIGHT + NODE_ROW_HEIGHT / 2;
                      if (idx === 0) return `M ${cx} ${cy}`;
                      const prevX = getNodeCenterX(idx - 1);
                      const prevY = (idx - 1) * NODE_ROW_HEIGHT + NODE_ROW_HEIGHT / 2;
                      const midY = (prevY + cy) / 2;
                      return `C ${prevX} ${midY}, ${cx} ${midY}, ${cx} ${cy}`;
                    })
                    .join(' ');

                  return (
                    <div key={unit.id} className="space-y-4">
                      {/* Exact DESIGNSAMPLE.pdf p24/p25 bordered Unit Header Box */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: uIdx * 0.06 }}
                        className="rounded-2xl bg-[#0F0F13] border-[1.5px] border-[#C93D4C] px-5 py-4 text-center shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
                      >
                        <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#F06B78]">
                          {unit.chapterLabel}
                        </div>
                        <div className="font-display text-[17px] font-extrabold text-white mt-0.5">
                          {unit.title}
                        </div>
                      </motion.div>

                      {/* Smooth SVG Winding Track + 3D Circular Stepping-Stone Discs */}
                      <div
                        className="relative w-full max-w-[340px] mx-auto"
                        style={{ height: `${totalHeight}px` }}
                      >
                        <svg
                          viewBox={`0 0 340 ${totalHeight}`}
                          className="absolute inset-0 w-full h-full pointer-events-none"
                          aria-hidden="true"
                        >
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#26242B"
                            strokeWidth="12"
                            strokeLinecap="round"
                          />
                        </svg>

                        {unit.nodes.map((node, nIdx) => {
                          const completed = completedNodeIds.includes(node.id);
                          const isNext = nextRecommendedNode.id === node.id;
                          const cx = getNodeCenterX(nIdx);
                          const topY = nIdx * NODE_ROW_HEIGHT + NODE_ROW_HEIGHT / 2;

                          return (
                            <motion.button
                              key={node.id}
                              type="button"
                              onClick={() => startNode(node)}
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                delay: 0.05 + nIdx * 0.05,
                                type: 'spring',
                                stiffness: 320,
                                damping: 24,
                              }}
                              style={{ top: `${topY}px`, left: `${cx - 42}px` }}
                              className="group absolute -translate-y-1/2 flex items-center gap-5 text-left cursor-pointer focus:outline-none w-[290px]"
                            >
                              {/* Halo pedestal base matching PDF p25 */}
                              <div className="relative w-[84px] h-[84px] flex items-center justify-center shrink-0">
                                <span
                                  aria-hidden="true"
                                  className={`absolute inset-1 rounded-full ${
                                    isNext
                                      ? 'bg-[#46161C]/90'
                                      : completed
                                        ? 'bg-[#173A2A]/90'
                                        : 'bg-[#201F25]'
                                  }`}
                                />
                                {isNext && (
                                  <motion.span
                                    aria-hidden="true"
                                    animate={{ scale: [1, 1.18, 1], opacity: [0.6, 0.15, 0.6] }}
                                    transition={{ duration: 2.2, repeat: Infinity }}
                                    className="absolute inset-0 rounded-full border-2 border-[#D44452]"
                                  />
                                )}
                                <div
                                  className={`relative w-[68px] h-[64px] rounded-full flex items-center justify-center border-b-[6px] transition-transform duration-100 group-active:translate-y-1 ${
                                    isNext
                                      ? 'bg-[#C93D4C] border-[#781B25] shadow-[0_8px_20px_rgba(201,61,76,0.4)]'
                                      : completed
                                        ? 'bg-[#3BA55D] border-[#1F6B38]'
                                        : 'bg-[#5A5863] border-[#383640] group-hover:bg-[#6A6874]'
                                  }`}
                                >
                                  {renderNodeGlyph(node, isNext || completed, completed)}
                                </div>
                              </div>

                              <span
                                className={`font-display text-[17px] font-extrabold leading-tight ${
                                  isNext || completed ? 'text-white' : 'text-[#847E85]'
                                }`}
                              >
                                {node.title}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pinned Bottom Full-Width 3D Start Button matching PDF p24/p25 */}
            <div className="bg-[#0B0B0E]/95 backdrop-blur-md px-4 pt-2 pb-4 shrink-0 safe-pb">
              <div className="max-w-lg mx-auto">
                <button
                  type="button"
                  onClick={() => startNode(nextRecommendedNode)}
                  className="btn-3d-rose w-full py-3.5 rounded-2xl text-[16px] font-extrabold cursor-pointer min-h-[54px]"
                >
                  Start
                </button>
              </div>
            </div>

            {/* Course Options Bottom Sheet */}
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-end justify-center bg-black/72"
                  onClick={() => setShowMenu(false)}
                >
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                    className="w-full max-w-md rounded-t-3xl bg-[#131317] border-t border-[#26252D] p-5 pb-7 space-y-3 safe-pb"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="w-10 h-1 rounded-full bg-[#3A3740] mx-auto mb-1" />
                    <div className="text-sm font-display font-extrabold text-white">{courseTitle}</div>
                    <button
                      type="button"
                      onClick={() => {
                        onResetPath();
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#1A1A20] hover:bg-[#AD303C]/25 border border-[#26252D] text-left cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-[#F06B78]" />
                      <div>
                        <div className="text-sm font-bold text-white">Reset progress</div>
                        <div className="text-[11px] text-[#A69FA4]">Reset exercises to zero</div>
                      </div>
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Completion Celebration Modal */}
            <AnimatePresence>
              {celebratingNode && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-4"
                  onClick={() => setCelebratingNode(null)}
                >
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="w-full max-w-sm rounded-3xl bg-[#131317] border-[1.5px] border-[#C93D4C] p-6 space-y-4 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ChibiCoach
                      variant="centered"
                      mood="happy"
                      text={`Clean work clearing ${celebratingNode.title}. That pattern wins real games.`}
                      highlight={celebratingNode.title}
                      size="md"
                    />
                    <div className="py-3 rounded-2xl bg-[#1A1A20] border border-[#26252D]">
                      <div className="text-xs text-[#A69FA4]">Lesson Reward</div>
                      <div className="font-clock text-2xl font-extrabold text-white mt-1">
                        +{celebratingNode.reward} $CHESS
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCelebratingNode(null)}
                      className="btn-3d-rose w-full py-3.5 rounded-2xl text-sm font-extrabold cursor-pointer"
                    >
                      Back to Path
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
